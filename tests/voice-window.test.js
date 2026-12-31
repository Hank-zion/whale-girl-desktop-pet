'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(require.resolve('../src/renderer.js'), 'utf8');
const audio = vm.runInNewContext(source.slice(source.indexOf('function createVoiceDetector('),
  source.indexOf('async function startVoiceInput(')) + '\n({createVoiceDetector,levelVoice})');
const { probeWindow } = require('../src/window-check');
const { createSession } = require('../src/request-plan');
const { parseAction } = require('../src/action-parser');
test('窗口核验只调用固定组件，观察模式不抢焦点',async()=>{
  const status = await probeWindow({names:['Weixin']},{observeOnly:true,run:(cmd,args,opts,cb)=>{
    assert.match(cmd,/pet-desktop\.exe$/);
    assert.deepEqual(args,['window']);
    assert.equal(JSON.parse(opts.env.WHALE_WINDOW_TARGET).activate,false);
    cb(null,'minimized\r\n');
  }});
  assert.equal(status,'minimized');
});
for(const rate of [44100,48000]) {
  test('轻声、句中停顿和收尾 '+rate,()=>{
    const detect=audio.createVoiceDetector(rate);
    const frame=amp=>detect(Float32Array.from({length:4096},(_,i)=>amp*Math.sin(i*2*Math.PI*320/rate)));
    const run=(amp,n)=>Array.from({length:n},()=>frame(amp));
    assert.ok(run(0.001,12).every(s=>s==='wait'));
    assert.equal(run(0.009,5).filter(s=>s==='start').length,1);
    assert.ok(run(0.001,Math.ceil(1.15*rate/4096)).every(s=>s==='wait'));
    assert.ok(run(0.015,6).every(s=>s==='wait'));
    assert.ok(run(0,Math.ceil(1.4*rate/4096)).includes('finish'));
  });
}
test('短促杂音和静音不提交',()=>{
  const detect=audio.createVoiceDetector(48000);
  assert.equal(detect(new Float32Array(4096).fill(0.4)),'wait');
  const states=Array.from({length:142},()=>detect(new Float32Array(4096)));
  assert.ok(states.includes('empty'));
  assert.ok(!states.includes('start')&&!states.includes('finish'));
});
test('轻声有限增益，避免强音削波',()=>{
  for(const [peak,after] of [[0,0],[0.001,0.001],[0.01,0.04],[0.3,0.65],[0.95,0.95]]){
    const out=audio.levelVoice(new Float32Array([peak,-peak]));
    assert.ok(Math.abs(out[0]-after)<1e-6 && Math.abs(out[1]+after)<1e-6);
  }
});
test('带停顿和语气词的白名单命令走本地一次执行',()=>{
  for(const [input,id] of [['打开，计算器。','calculator'],['嗯，帮我打开一下微 信。','wechat'],['帮我把那个计算器打开一下吧。','calculator'],['打开微信，谢谢。','wechat']]){
    const result=createSession({parseAction,number:Number}).plan(input);
    assert.equal(result?.actions?.length,1,input);
    assert.equal(result.actions[0].args.app,id);
    assert.equal(result.actions[0].confirm,false);
  }
});
test('不猜谐音，不因口语清理执行疑问、引用、否定或未知应用',()=>{
  for(const input of ['帮我打开微星','帮我打开计算机','不要打开，微信','怎么打开微信','翻译：打开微信','打开微信，别打开计算器','嗯，先别打开计算器','打开微信并发送消息']){
    const result=createSession({parseAction,number:Number}).plan(input);
    assert.ok(!result?.actions?.some(a=>a.type==='open_app'||a.type==='open_custom_app'),input);
  }
});