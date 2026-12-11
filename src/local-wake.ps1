param([switch]$Test)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
Add-Type -AssemblyName System.Speech

try {
    $culture = [Globalization.CultureInfo]::GetCultureInfo('zh-CN')
    $engine = New-Object System.Speech.Recognition.SpeechRecognitionEngine($culture)

    $choices = New-Object System.Speech.Recognition.Choices
    foreach ($word in @('鲸小深', '小深', '大肥鱼', '大肥魚', '鲸小鲸', '小鲸', '鲸深')) {
        [void]$choices.Add($word)
    }
    $builder = New-Object System.Speech.Recognition.GrammarBuilder
    [void]$builder.Append($choices)
    $builder.Culture = $culture
    $grammar = New-Object System.Speech.Recognition.Grammar($builder)
    $grammar.Name = 'WakeWord'
    $engine.LoadGrammar($grammar)

    # 额外加载听写语法，降低“词组太死”导致的漏唤醒。
    try {
        $dictation = New-Object System.Speech.Recognition.DictationGrammar
        $dictation.Name = 'Dictation'
        $engine.LoadGrammar($dictation)
    } catch {
        [Console]::Out.WriteLine('DICTATION_UNAVAILABLE')
        [Console]::Out.Flush()
    }

    if ($Test) {
        [Console]::Out.WriteLine('READY')
        [Console]::Out.Flush()
        exit 0
    }

    $script:wakeStopping = $false

    $engine.add_SpeechDetected({
        param($sender, $eventArgs)
        [Console]::Out.WriteLine('DETECTED')
        [Console]::Out.Flush()
    })

    $engine.add_RecognizeCompleted({
        param($sender, $eventArgs)
        [Console]::Out.WriteLine('COMPLETED:' + $eventArgs.Error)
        [Console]::Out.Flush()
        if (-not $script:wakeStopping) {
            try {
                $sender.RecognizeAsync([System.Speech.Recognition.RecognizeMode]::Multiple)
            } catch {
                [Console]::Out.WriteLine('RESTART_ERR:' + $_.Exception.Message)
                [Console]::Out.Flush()
            }
        }
    })

    $engine.add_SpeechRecognitionRejected({
        param($sender, $eventArgs)
        if ($eventArgs.Result) {
            $text = [string]$eventArgs.Result.Text
            $confidence = [string]$eventArgs.Result.Confidence
            [Console]::Out.WriteLine('REJECT:' + $text + ':' + $confidence)
            [Console]::Out.Flush()
        }
    })

    $handler = {
        param($sender, $eventArgs)
        if (-not $eventArgs.Result) { return }
        $text = [string]$eventArgs.Result.Text
        $confidence = [double]$eventArgs.Result.Confidence
        $isWake = $eventArgs.Result.Grammar.Name -eq 'WakeWord' -or $text -match '鲸小深|小深|大肥鱼|大肥魚|鲸小鲸|小鲸|鲸深'
        if ($isWake -and $confidence -ge 0.15) {
            $script:wakeStopping = $true
            [Console]::Out.WriteLine('WAKE:' + $text)
            [Console]::Out.Flush()
            try { $sender.RecognizeAsyncStop() } catch { }
        }
    }
    $engine.add_SpeechRecognized($handler)

    $engine.SetInputToDefaultAudioDevice()
    $engine.RecognizeAsync([System.Speech.Recognition.RecognizeMode]::Multiple)
    [Console]::Out.WriteLine('LISTENING')
    [Console]::Out.Flush()
    while ($true) {
        Start-Sleep -Milliseconds 200
    }
} catch {
    [Console]::Out.WriteLine('ERR:' + $_.Exception.Message)
    [Console]::Out.Flush()
    exit 1
}
