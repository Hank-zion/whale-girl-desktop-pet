import argparse
import json
import sys
import time

import sounddevice as sd
import vosk

# Vosk 的中文小模型按单字组成词表，受限语法必须用空格分开每个字。
GRAMMAR_PHRASES = ["鲸 小 深", "小 深", "大 肥 鱼", "鲸 小 鲸", "小 鲸", "鲸 深"]
WAKE_TEXTS = ["鲸小深", "小深", "大肥鱼", "鲸小鲸", "小鲸", "鲸深"]


def emit(line):
    print(line, flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", required=True)
    parser.add_argument("--device", default=None)
    args = parser.parse_args()

    vosk.SetLogLevel(-1)
    model = vosk.Model(args.model)
    recognizer = vosk.KaldiRecognizer(
        model, 16000, json.dumps(GRAMMAR_PHRASES, ensure_ascii=False)
    )

    heard = False
    try:
        with sd.RawInputStream(
            samplerate=16000,
            blocksize=4000,
            dtype="int16",
            channels=1,
            device=args.device,
        ) as stream:
            emit("LISTENING")
            while True:
                data, overflowed = stream.read(4000)
                if overflowed:
                    emit("AUDIO_OVERFLOW")
                if recognizer.AcceptWaveform(bytes(data)):
                    text = (json.loads(recognizer.Result()).get("text") or "").strip()
                    heard = False
                    if not text:
                        continue
                    compact = text.replace(" ", "")
                    if any(phrase in compact for phrase in WAKE_TEXTS):
                        emit("WAKE:" + compact)
                        return
                else:
                    partial = (json.loads(recognizer.PartialResult()).get("partial") or "").strip()
                    if partial and not heard:
                        heard = True
                        emit("DETECTED")
    except Exception as exc:
        emit("ERR:" + str(exc))
        raise


if __name__ == "__main__":
    main()
