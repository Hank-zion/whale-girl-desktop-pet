using System;
using System.Globalization;
using System.Text;
using System.Threading;
using System.Speech.Recognition;

internal static class LocalWake
{
    private static SpeechRecognitionEngine engine;
    private static volatile bool stopping;

    private static void Main(string[] args)
    {
        try
        {
            Console.OutputEncoding = Encoding.UTF8;
            var culture = new CultureInfo("zh-CN");
            engine = new SpeechRecognitionEngine(culture);

            var choices = new Choices();
            foreach (var word in new[] { "鲸小深", "小深", "大肥鱼", "大肥魚", "鲸小鲸", "小鲸", "鲸深" })
            {
                choices.Add(word);
            }
            var builder = new GrammarBuilder(choices);
            builder.Culture = culture;
            var grammar = new Grammar(builder) { Name = "WakeWord" };
            engine.LoadGrammar(grammar);

            try
            {
                var dictation = new DictationGrammar { Name = "Dictation" };
                engine.LoadGrammar(dictation);
            }
            catch
            {
                Console.WriteLine("DICTATION_UNAVAILABLE");
                Console.Out.Flush();
            }

            if (Array.IndexOf(args, "--test") >= 0)
            {
                Console.WriteLine("READY");
                Console.Out.Flush();
                return;
            }

            engine.SpeechDetected += (sender, e) =>
            {
                Console.WriteLine("DETECTED");
                Console.Out.Flush();
            };

            engine.SpeechRecognitionRejected += (sender, e) =>
            {
                if (e.Result != null)
                {
                    Console.WriteLine("REJECT:" + e.Result.Text + ":" + e.Result.Confidence);
                    Console.Out.Flush();
                }
            };

            engine.SpeechRecognized += (sender, e) =>
            {
                if (e.Result == null) return;
                var text = e.Result.Text ?? string.Empty;
                var confidence = e.Result.Confidence;
                var isWake = e.Result.Grammar != null && e.Result.Grammar.Name == "WakeWord";
                if (!isWake)
                {
                    isWake = text.Contains("鲸小深") || text.Contains("小深") ||
                             text.Contains("大肥鱼") || text.Contains("大肥魚") ||
                             text.Contains("鲸小鲸") || text.Contains("小鲸") || text.Contains("鲸深");
                }
                if (isWake && confidence >= 0.15)
                {
                    stopping = true;
                    Console.WriteLine("WAKE:" + text);
                    Console.Out.Flush();
                    try { engine.RecognizeAsyncStop(); } catch { }
                }
            };

            engine.RecognizeCompleted += (sender, e) =>
            {
                Console.WriteLine("COMPLETED:" + e.Error);
                Console.Out.Flush();
                if (!stopping)
                {
                    try { engine.RecognizeAsync(RecognizeMode.Multiple); }
                    catch (Exception ex)
                    {
                        Console.WriteLine("RESTART_ERR:" + ex.Message);
                        Console.Out.Flush();
                    }
                }
            };

            engine.SetInputToDefaultAudioDevice();
            engine.RecognizeAsync(RecognizeMode.Multiple);
            Console.WriteLine("LISTENING");
            Console.Out.Flush();

            while (!stopping)
            {
                Thread.Sleep(200);
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine("ERR:" + ex.Message);
            Console.Out.Flush();
            Environment.ExitCode = 1;
        }
    }
}
