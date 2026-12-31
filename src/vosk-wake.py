import argparse
import json
import queue
import sys
import threading
from array import array

import sounddevice as sd
import vosk

# Vosk 的中文小模型按单字组成词表，受限语法必须用空格分开每个字。
# 让模型可以拒绝无关语音，保留唯一的唤醒词。
GRAMMAR_PHRASES = ["大 肥 鱼", "[unk]"]
WAKE_TEXT = "大肥鱼"
MIN_CONFIDENCE = 0.8
SAMPLE_RATE = 16000
WDMKS_SAMPLE_RATE = 48000
BLOCK_MS = 50
BLOCK_SAMPLES = SAMPLE_RATE * BLOCK_MS // 1000
# 只在内存中短暂保留本段最后 4 秒的单声道 int16 音频。
MAX_SEGMENT_BYTES = 4 * SAMPLE_RATE * 2


def emit(line):
    print(line, flush=True)


class WakeDetector:
    def __init__(self, model):
        self.model = model
        self.recognizer = vosk.KaldiRecognizer(
            model, SAMPLE_RATE, json.dumps(GRAMMAR_PHRASES, ensure_ascii=False)
        )
        self.recognizer.SetWords(True)
        self.heard = False
        self.segment = bytearray()
        # Prime the independent decoder with generated silence while the microphone
        # is opening. It never sees live audio until the first pass has succeeded.
        self.verifier = None
        self.warmup = threading.Thread(target=self._prepare_verifier, daemon=True)
        self.warmup.start()

    def _prepare_verifier(self):
        try:
            decoder = vosk.KaldiRecognizer(self.model, SAMPLE_RATE)
            decoder.AcceptWaveform(bytes(2 * SAMPLE_RATE * 2))
            decoder.FinalResult()
            decoder.Reset()
            self.verifier = decoder
        except Exception:
            # Fall back to a fresh verifier. Never skip the second pass.
            self.verifier = None

    def confirmed(self, pcm):
        # 限定词表可能给近音词满分。仅在命中后用本地通用词表复核。
        # 这个中文小模型常把「大肥鱼」转写成同音的「大肥腴」。
        self.warmup.join()
        check = self.verifier
        if check is None:
            check = vosk.KaldiRecognizer(self.model, SAMPLE_RATE)
        try:
            check.AcceptWaveform(pcm)
            full = json.loads(check.FinalResult()).get("text") or ""
        finally:
            check.Reset()
        return "".join(full.split()) in (WAKE_TEXT, "大肥腴", "大肥魚")

    def feed(self, pcm):
        self.segment.extend(pcm)
        if len(self.segment) > MAX_SEGMENT_BYTES:
            del self.segment[:-MAX_SEGMENT_BYTES]
        if self.recognizer.AcceptWaveform(pcm):
            result = json.loads(self.recognizer.Result())
            self.heard = False
            segment, self.segment = self.segment, bytearray()
            compact = "".join((result.get("text") or "").split())
            if not compact:
                return False
            if compact != WAKE_TEXT:
                emit("REJECT:not-exact")
                return False
            words = result.get("result") or []
            if (len(words) != len(WAKE_TEXT) or
                    not all(float(w.get("conf", 0)) >= MIN_CONFIDENCE for w in words)):
                emit("REJECT:confidence")
                return False
            if not self.confirmed(bytes(segment)):
                emit("REJECT:second-pass")
                return False
            emit("WAKE:" + WAKE_TEXT)
            return True
        partial = (json.loads(self.recognizer.PartialResult()).get("partial") or "").strip()
        if partial and not self.heard:
            self.heard = True
            emit("DETECTED")
        return False


def listen_blocking(detector, device):
    with sd.RawInputStream(
        samplerate=SAMPLE_RATE,
        blocksize=BLOCK_SAMPLES,
        dtype="int16",
        channels=1,
        device=device,
    ) as stream:
        emit("LISTENING")
        while True:
            data, overflowed = stream.read(BLOCK_SAMPLES)
            if overflowed:
                emit("AUDIO_OVERFLOW")
            if detector.feed(bytes(data)):
                return


def wdmks_candidates():
    devices = sd.query_devices()
    hostapis = sd.query_hostapis()
    candidates = []
    for index, device in enumerate(devices):
        channels = int(device["max_input_channels"])
        if channels <= 0:
            continue
        api = str(hostapis[device["hostapi"]]["name"])
        if "WDM-KS" not in api:
            continue
        name = str(device["name"] or "")
        lower = name.lower()
        if any(word in lower for word in ("output", "speaker", "line in", "aux")):
            continue
        if any(word in name for word in ("扬声器", "立体声", "输出")):
            continue
        if not any(word in lower for word in ("mic", "input")) and not any(
            word in name for word in ("麦克风", "话筒")
        ):
            continue
        score = 0
        if "array" in lower or "阵列" in name:
            score -= 10
        if "realtek" in lower:
            score -= 5
        candidates.append((score, index, channels))
    candidates.sort(key=lambda item: (item[0], item[1]))
    return candidates


class WdmksCapture:
    """callback 采集 48k 立体声，混成单声道并降采样为 Vosk 需要的 16k 单声道。"""

    def __init__(self, channels):
        self.channels = channels
        self.queue = queue.Queue(maxsize=64)
        self.leftover = array("h")
        self.statuses = []

    def callback(self, indata, frames, time_info, status):
        if status:
            self.statuses.append(str(status))
        samples = array("h")
        samples.frombytes(bytes(indata))
        mono = array("h")
        if self.channels == 1:
            mono = samples
        else:
            step = self.channels
            for index in range(0, len(samples), step):
                total = 0
                for channel in range(step):
                    total += samples[index + channel]
                mono.append(total // step)
        self.leftover.extend(mono)
        usable = (len(self.leftover) // 3) * 3
        if usable:
            decimated = self.leftover[:usable:3]
            del self.leftover[:usable]
            try:
                self.queue.put_nowait(decimated.tobytes())
            except queue.Full:
                pass


def listen_wdmks(detector):
    errors = []
    for _, index, channels in wdmks_candidates():
        use_channels = min(2, channels)
        capture = WdmksCapture(use_channels)
        try:
            with sd.RawInputStream(
                samplerate=WDMKS_SAMPLE_RATE,
                blocksize=WDMKS_SAMPLE_RATE * BLOCK_MS // 1000,
                dtype="int16",
                channels=use_channels,
                device=index,
                callback=capture.callback,
            ):
                emit("LISTENING")
                while True:
                    try:
                        pcm = capture.queue.get(timeout=0.25)
                    except queue.Empty:
                        continue
                    if capture.statuses:
                        status = capture.statuses.pop(0)
                        if "overflow" in status.lower():
                            emit("AUDIO_OVERFLOW")
                    if detector.feed(pcm):
                        return
        except Exception as exc:
            errors.append(f"device {index}: {exc}")
    raise RuntimeError("WDM-KS fallback failed: " + ("; ".join(errors) or "no input device"))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", required=True)
    parser.add_argument("--device", default=None)
    args = parser.parse_args()

    vosk.SetLogLevel(-1)
    model = vosk.Model(args.model)
    detector = WakeDetector(model)
    try:
        if args.device is not None:
            listen_blocking(detector, args.device)
            return
        try:
            listen_blocking(detector, None)
        except Exception as primary_error:
            try:
                listen_wdmks(detector)
            except Exception as fallback_error:
                raise RuntimeError(f"{primary_error}; {fallback_error}") from fallback_error
    except Exception as exc:
        emit("ERR:" + str(exc))
        raise


if __name__ == "__main__":
    main()
