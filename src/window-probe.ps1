$ErrorActionPreference = 'Stop'
$target = ConvertFrom-Json -InputObject $env:WHALE_WINDOW_TARGET
Add-Type -TypeDefinition @'
using System;
using System.Text;
using System.Runtime.InteropServices;
public static class PetWindow {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr h, int cmd);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetClassName(IntPtr h, StringBuilder s, int count);
  [DllImport("dwmapi.dll")] public static extern int DwmGetWindowAttribute(IntPtr h, int attr, out int value, int size);
  public static bool Visible(IntPtr h) {
    int cloaked;
    return h != IntPtr.Zero && IsWindowVisible(h) && !IsIconic(h)
      && (DwmGetWindowAttribute(h, 14, out cloaked, 4) != 0 || cloaked == 0);
  }
  public static bool Folder(IntPtr h) {
    var s = new StringBuilder(128);
    GetClassName(h,s,s.Capacity);
    return s.ToString() == "CabinetWClass" || s.ToString() == "ExploreWClass";
  }
}
'@
function Test-PetProcess($process) {
  if (!$process -or $target.names -notcontains $process.ProcessName) { return $false }
  if ($target.path) {
    try { return $process.Path -eq $target.path } catch { return $false }
  }
  return $true
}
function Test-PetForeground {
  $h = [PetWindow]::GetForegroundWindow()
  if (![PetWindow]::Visible($h)) { return $false }
  [uint32]$ownerId = 0
  [void][PetWindow]::GetWindowThreadProcessId($h, [ref]$ownerId)
  $owner = Get-Process -Id $ownerId -ErrorAction SilentlyContinue
  if (!(Test-PetProcess $owner)) { return $false }
  if ($owner.ProcessName -eq 'explorer' -and ![PetWindow]::Folder($h)) { return $false }
  return $h -eq [PetWindow]::GetForegroundWindow()
}

$watch = [Diagnostics.Stopwatch]::StartNew()
$initial = [PetWindow]::GetForegroundWindow()
$attempted = $false
do {
  if (Test-PetForeground) { Write-Output 'foreground'; return }
  $state = 'not_found'
  foreach ($candidate in @(Get-Process -Name $target.names -ErrorAction SilentlyContinue)) {
    if (!(Test-PetProcess $candidate)) { continue }
    if ($state -eq 'not_found') { $state = 'process_only' }
    $h = $candidate.MainWindowHandle
    if ($h -eq [IntPtr]::Zero -or ![PetWindow]::IsWindowVisible($h)) { continue }
    if ($candidate.ProcessName -eq 'explorer' -and ![PetWindow]::Folder($h)) { continue }
    if ([PetWindow]::IsIconic($h)) { $state = 'minimized' }
    elseif ([PetWindow]::Visible($h)) { $state = 'background' }
    else { continue }
    # One attempt for the exact target only. Never activate by a partial title.
    if ($target.activate -eq $true -and !$attempted -and $watch.ElapsedMilliseconds -ge 500 -and
        $initial -eq [PetWindow]::GetForegroundWindow()) {
      [uint32]$ownerId = 0
      [void][PetWindow]::GetWindowThreadProcessId($h, [ref]$ownerId)
      if ($ownerId -ne $candidate.Id) { continue }
      $attempted = $true
      if ([PetWindow]::IsIconic($h)) { [void][PetWindow]::ShowWindowAsync($h,9) }
      [void][PetWindow]::SetForegroundWindow($h)
    }
  }
  if ($target.observeOnly) { break }
  Start-Sleep -Milliseconds 200
} while ($watch.ElapsedMilliseconds -lt 4500)
if (Test-PetForeground) { Write-Output 'foreground' } else { Write-Output $state }
