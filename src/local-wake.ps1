param([switch]$Test)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
Add-Type -AssemblyName System.Speech

$culture = [Globalization.CultureInfo]::GetCultureInfo('zh-CN')
$engine = New-Object System.Speech.Recognition.SpeechRecognitionEngine($culture)
$choices = New-Object System.Speech.Recognition.Choices
foreach ($word in @('鲸小深', '小深', '大肥鱼', '大肥魚', '鲸小鲸')) {
    [void]$choices.Add($word)
}
$builder = New-Object System.Speech.Recognition.GrammarBuilder
[void]$builder.Append($choices)
$builder.Culture = $culture
$grammar = New-Object System.Speech.Recognition.Grammar($builder)
$grammar.Name = 'WakeWord'
$engine.LoadGrammar($grammar)
$handler = {
    param($sender, $eventArgs)
    if ($eventArgs.Result -and $eventArgs.Result.Confidence -ge 0.35) {
        [Console]::Out.WriteLine('WAKE:' + $eventArgs.Result.Text)
        [Console]::Out.Flush()
        try { $sender.RecognizeAsyncStop() } catch { }
    }
}
$engine.add_SpeechRecognized($handler)

if ($Test) {
    [Console]::Out.WriteLine('READY')
    [Console]::Out.Flush()
    exit 0
}

$engine.SetInputToDefaultAudioDevice()
$engine.RecognizeAsync([System.Speech.Recognition.RecognizeMode]::Multiple)
[Console]::Out.WriteLine('LISTENING')
[Console]::Out.Flush()
while ($true) {
    Start-Sleep -Milliseconds 200
}
