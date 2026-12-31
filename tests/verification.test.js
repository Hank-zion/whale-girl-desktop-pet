'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { verifyApp, identify, probeWindow } = require('../src/window-check');
const { receipt, controlVolume } = require('../src/volume-control');
const { executeAction } = require('../src/action-win');
const main = fs.readFileSync(path.join(__dirname, '../src/main.js'),'utf8').replace(/\r\n/g,'\n');
const exe = 'F:\\Apps\\Tencent\\Weixin.exe';
const link = 'C:\\Test\\微信.lnk';
function simulate(status, options={}) {
  const audit=[], opened=[], targets=[];
  const c=vm.createContext({
    controlEnabled: options.enabled !== false,
    readCustomApps:()=>[{label:'微信',id:'wx',path:link}],
    APP_URL_RE:/^[a-z]+:\/\//i,
    shell:{
      readShortcutLink: l=>{ assert.equal(l,link); return {target:exe}; },
      openPath: async l=>{opened.push(l);return options.error || '';}
    },
    auditControl:entry=>audit.push(entry),
    verifyApp:spec=>verifyApp(spec,async target=>{ targets.push(target);return status; }),
    setTimeout:fn=>fn()
  });
  vm.runInContext(main.slice(main.indexOf('async function launchCustomAppById('),main.indexOf('// Map a foreground app name')),c);
  return {audit, opened, targets, c};
}
test('微信快捷方式解析到 Weixin.exe，只有目标窗口在前台才报告成功',async()=>{
  for(const status of ['foreground','background','minimized','process_only','not_found','unavailable']){
    const {c,audit,opened,targets}=simulate(status);
    const result=await c.launchCustomAppById('wx');
    assert.deepEqual(opened,[link]);
    assert.deepEqual(targets,[{path:exe,names:['Weixin']}]);
    assert.equal(result.ok,status==='foreground');
    assert.equal(result.verified,status==='foreground');
    assert.equal(audit[0].ok,result.ok);
    assert.equal(audit[0].status,status);
    assert.equal(JSON.stringify(audit).includes('Tencent'),false);
    if (!result.ok) assert.doesNotMatch(result.error,/已打开|已完成|已在前台/);
  }
});
test('控制关闭、没有白名单和系统启动报错均不会核验或谎报',async()=>{
  const off=simulate('foreground',{enabled:false});
  assert.equal((await off.c.launchCustomAppById('wx')).ok,false);
  assert.deepEqual(off.opened,[]);
  const bad=simulate('foreground',{error:'file not found'});
  assert.equal((await bad.c.launchCustomAppById('unknown')).ok,false);
  assert.equal((await bad.c.launchCustomAppById('wx')).ok,false);
  assert.equal(bad.audit[0].status,'launch_failed');
  assert.deepEqual(bad.targets,[]);
});
test('批量启动首项未确认时不执行余项',async()=>{
  const {c,opened}=simulate('background');
  const result=await c.runSkill({apps:[{id:'wx'},{id:'wx'}]});
  assert.equal(result.ok,false);
  assert.equal(result.opened,0);
  assert.equal(opened.length,1);
});
test('禁止把启动器进程、模糊名称和超时视为目标窗口',async()=>{
  for(const name of ['explorer','powershell','cmd','Update','Weix*','A?','launcher']){
    assert.equal(identify({executable:'C:\\Example\\'+name+'.exe'}),null);
  }
  assert.equal(identify({executable:'Weixin.exe'}),null);
  assert.equal(identify({app:'__proto__'}),null);
  assert.equal((await verifyApp({label:'未知'},async()=>'foreground')).ok,false);
  assert.equal((await verifyApp({app:'wechat',label:'微信'},async()=>{throw Error('timeout');})).ok,false);
});
test('Windows 核验组件固定，传入的路径和名称不拼进命令',async()=>{
  const target=identify({executable:exe});
  const status=await probeWindow(target,{run:(file,args,options,callback)=>{
    assert.match(file,/pet-desktop\.exe$/);
    assert.deepEqual(args,['window']);
    assert.equal(JSON.parse(options.env.WHALE_WINDOW_TARGET).path,exe);
    callback(null,'background\r\n');
  }});
  assert.equal(status,'background');
  assert.equal(await probeWindow(target,{run:(cmd,args,o,cb)=>cb(Error('timed out'),'foreground')}),'unavailable');
});
test('内置应用启动器返回 0 但没有前台窗口时仍然失败',async()=>{
  function spawn(){
    const child = new EventEmitter();
    process.nextTick(()=>{child.emit('spawn');child.emit('close',0);});
    return child;
  }
  const op={type:'open_app',args:{app:'calculator'}};
  assert.equal((await executeAction(op,{spawn})).ok,false);
  const r=await executeAction(op,{spawn,verifyApp:s=>verifyApp(s,async()=>'not_found')});
  assert.equal(r.ok,false);
  assert.equal(r.status,'not_found');
});
test('音量读回值必须匹配操作；重复静音不会切换开关',async()=>{
  const state={before:0.5,after:0.5,muted:false,silent:false};
  assert.equal(receipt('up',state).ok,false);
  assert.equal(receipt('down',state).ok,false);
  assert.equal(receipt('mute',state).ok,false);
  assert.equal(receipt('up',{...state,after:0.6}).verified,true);
  assert.equal(receipt('down',{...state,after:0.4}).verified,true);
  assert.match(receipt('up',{...state,before:1,after:1}).message,/最大/);
  assert.match(receipt('down',{...state,before:0,after:0}).message,/最低/);
  assert.equal(receipt('mute',{...state,silent:true}).verified,true);
  const result=await controlVolume('mute',(file,args,options,cb)=>{
    assert.equal(options.env.WHALE_AUDIO_REQUEST,'mute');
    assert.match(file,/pet-desktop\.exe$/);
    assert.deepEqual(args,['volume']);
    const native=fs.readFileSync(path.join(__dirname,'../src/pet-desktop.cs'),'utf8');
    assert.match(native,/if\(!muted\) PetAudio\.Mute\(\)/);
    assert.doesNotMatch(native,/SetMute\(false/);
    cb(null,JSON.stringify({...state,muted:true,silent:true}));
  });
  assert.match(result.message,/原本就是静音/);
  const failed=await controlVolume('up',(file,args,opts,cb)=>cb(Error('timeout')));
  assert.equal(failed.ok,false);
});
test('媒体键回执只能说明已发送，不能声称已经播放',async()=>{
  function spawn(){
    const child = new EventEmitter();
    process.nextTick(()=>child.emit('close',0));
    return child;
  }
  const result=await executeAction({type:'media',args:{command:'next'}},{spawn});
  assert.equal(result.status,'sent');
  assert.equal(result.verified,false);
  assert.doesNotMatch(result.message,/已切换|已完成/);
});
