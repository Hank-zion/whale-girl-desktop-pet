using System;
using System.IO;
using System.Text;
using System.Collections.Generic;
using System.Diagnostics;
using System.Threading;
using System.Runtime.InteropServices;
using System.Web.Script.Serialization;

public sealed class WindowTarget {
  public string[] names { get; set; }
  public string path { get; set; }
  public string appId { get; set; }
  public bool activate { get; set; }
  public bool observeOnly { get; set; }
}

public static class PetDesktop {
  private static readonly StringComparer Same = StringComparer.OrdinalIgnoreCase;
  private static readonly JavaScriptSerializer Json = new JavaScriptSerializer();
  [DllImport("kernel32.dll", CharSet=CharSet.Unicode, ExactSpelling=true)]
  private static extern int GetApplicationUserModelId(IntPtr process, ref uint length, StringBuilder id);
  [DllImport("user32.dll")]
  private static extern void keybd_event(byte key,byte scan,uint flags,UIntPtr info);

  private static bool Matches(Process process, WindowTarget target) {
    try {
      if (!String.IsNullOrEmpty(target.appId)) {
        var id = new StringBuilder(512);
        uint size = (uint)id.Capacity;
        return GetApplicationUserModelId(process.Handle,ref size,id)==0 && Same.Equals(target.appId,id.ToString());
      }
      if (!Array.Exists(target.names, n => Same.Equals(n,process.ProcessName))) return false;
      return String.IsNullOrEmpty(target.path) || Same.Equals(process.MainModule.FileName,target.path);
    } catch (Exception) { return false; }
  }

  private static bool IsTargetWindow(IntPtr h, WindowTarget target) {
    if (!PetWindow.Visible(h)) return false;
    uint pid;
    if (PetWindow.GetWindowThreadProcessId(h,out pid)==0 || pid==0) return false;
    try {
      using(var owner=Process.GetProcessById((int)pid)) {
        return Matches(owner,target) && (!Same.Equals(owner.ProcessName,"explorer") || PetWindow.Folder(h));
      }
    } catch (Exception) { return false; }
  }

  private static bool IsFront(WindowTarget target) {
    IntPtr h=PetWindow.GetForegroundWindow();
    return IsTargetWindow(h,target) && h==PetWindow.GetForegroundWindow();
  }

  private static string Probe(WindowTarget target) {
    if (target==null || target.names==null || (target.names.Length==0 && String.IsNullOrEmpty(target.appId))) return "unavailable";
    var time=Stopwatch.StartNew();
    IntPtr initial=PetWindow.GetForegroundWindow();
    bool attempted=false;
    string state;
    do {
      if (IsFront(target)) return "foreground";
      state="not_found";
      // Packaged apps are identified by AppUserModelID only at the foreground.
      // Never restore an arbitrary host window.
      foreach(string name in target.names) {
        if (String.IsNullOrEmpty(name)) continue;
        foreach(var p in Process.GetProcessesByName(name)) using(p) {
          try {
            if (!Matches(p,target)) continue;
            if (state=="not_found") state="process_only";
            IntPtr h=p.MainWindowHandle;
            if (h==IntPtr.Zero || !PetWindow.IsWindowVisible(h)) continue;
            if (Same.Equals(name,"explorer") && !PetWindow.Folder(h)) continue;
            uint id;
            if (PetWindow.GetWindowThreadProcessId(h,out id)==0 || id!=p.Id) continue;
            bool iconic=PetWindow.IsIconic(h);
            if (iconic) { if(state!="background") state="minimized"; }
            else if (PetWindow.Visible(h)) state="background";
            else continue;
            if (target.activate && !target.observeOnly && !Same.Equals(name,"explorer") &&
                !attempted && time.ElapsedMilliseconds>=500 && PetWindow.GetForegroundWindow()==initial) {
              attempted=true;
              if (iconic) PetWindow.ShowWindowAsync(h,9);
              PetWindow.SetForegroundWindow(h);
            }
          } catch (Exception) { continue; }
        }
      }
      if (target.observeOnly || time.ElapsedMilliseconds>=4500) break;
      Thread.Sleep(130);
    } while(true);
    if (IsFront(target)) return "foreground";
    return String.IsNullOrEmpty(target.appId) ? state : "unavailable";
  }

  private static dynamic DesktopShell() {
    return Activator.CreateInstance(Type.GetTypeFromProgID("Shell.Application",true));
  }
  private static string Applications() {
    dynamic shell=DesktopShell();
    dynamic folder=shell.NameSpace("shell:AppsFolder");
    var apps=new List<object>();
    var ids=new HashSet<string>(Same);
    foreach(dynamic item in folder.Items()) {
      try {
        string id=Convert.ToString(item.ExtendedProperty("System.AppUserModel.ID"));
        string name=Convert.ToString(item.Name);
        if(String.IsNullOrWhiteSpace(id) || String.IsNullOrWhiteSpace(name) || id.Length>512 ||
          id.IndexOfAny(new char[]{'\r','\n','\0','"','\\','/',':'})>=0 || !ids.Add(id)) continue;
        apps.Add(new {Name=name,AppID=id});
      } catch(Exception) { continue; }
    }
    return Json.Serialize(apps);
  }
  private static string Volume(string action) {
    float before=PetAudio.Level();
    bool muted=PetAudio.Muted();
    switch(action) {
      case "up": if(before<1) PetAudio.StepUp(); break;
      case "down": if(before>0) PetAudio.StepDown(); break;
      case "mute": if(!muted) PetAudio.Mute(); break;
      case "read": break;
      default: throw new ArgumentException();
    }
    return Json.Serialize(new {before=before,muted=muted,after=PetAudio.Level(),silent=PetAudio.Muted()});
  }
  private static string Media(byte key) {
    keybd_event(key,0,0,UIntPtr.Zero);
    keybd_event(key,0,2,UIntPtr.Zero);
    return "sent";
  }
  [STAThread]
  public static int Main(string[] args) {
    if(args.Length!=1) return 2;
    try {
      string result;
      switch(args[0]) {
        case "window": result=Probe(Json.Deserialize<WindowTarget>(Environment.GetEnvironmentVariable("WHALE_WINDOW_TARGET"))); break;
        case "apps": result=Applications(); break;
        case "volume": result=Volume(Environment.GetEnvironmentVariable("WHALE_AUDIO_REQUEST")); break;
        case "media-play_pause": result=Media(0xB3); break;
        case "media-next": result=Media(0xB0); break;
        case "media-prev": result=Media(0xB1); break;
        case "desktop": DesktopShell().MinimizeAll(); result="sent"; break;
        default: return 2;
      }
      using(var output=new StreamWriter(Console.OpenStandardOutput(),new UTF8Encoding(false))) {output.Write(result);}
      return 0;
    } catch (Exception) { return 1; }
  }
}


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
[ComImport,Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")]
class AudioDevices {}
[ComImport,Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IDevices {
  void EnumAudioEndpoints();
  void GetDefaultAudioEndpoint(int flow,int role,out IDevice result);
}
[ComImport,Guid("D666063F-1587-4E43-81F1-B948E807363F"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IDevice {
  void Activate(ref Guid id,uint context,IntPtr param,[MarshalAs(UnmanagedType.IUnknown)] out object result);
}
[ComImport,Guid("5CDF2C82-841E-4546-9722-0CF74078229A"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IEndpoint {
  void RegisterControlChangeNotify(); void UnregisterControlChangeNotify(); void GetChannelCount();
  void SetMasterVolumeLevel(); void SetMasterVolumeLevelScalar();
  void GetMasterVolumeLevel(); void GetMasterVolumeLevelScalar(out float level);
  void SetChannelVolumeLevel(); void SetChannelVolumeLevelScalar();
  void GetChannelVolumeLevel(); void GetChannelVolumeLevelScalar();
  void SetMute([MarshalAs(UnmanagedType.Bool)] bool value,IntPtr context);
  void GetMute([MarshalAs(UnmanagedType.Bool)] out bool value);
  void GetVolumeStepInfo();
  void VolumeStepUp(IntPtr context);
  void VolumeStepDown(IntPtr context);
}
public static class PetAudio {
  static IEndpoint endpoint;
  static PetAudio() {
    IDevice device;
    ((IDevices)new AudioDevices()).GetDefaultAudioEndpoint(0,1,out device);
    object audio;
    Guid id = typeof(IEndpoint).GUID;
    device.Activate(ref id,23,IntPtr.Zero,out audio);
    endpoint = (IEndpoint)audio;
  }
  public static float Level() { float level; endpoint.GetMasterVolumeLevelScalar(out level); return level; }
  public static bool Muted() { bool mute; endpoint.GetMute(out mute); return mute; }
  public static void Mute() { endpoint.SetMute(true,IntPtr.Zero); }
  public static void StepUp() { endpoint.VolumeStepUp(IntPtr.Zero); }
  public static void StepDown() { endpoint.VolumeStepDown(IntPtr.Zero); }
}
