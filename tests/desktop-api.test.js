'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {listStartApps,helper}=require('../src/desktop-api');
const {identify,verifyApp,probeWindow}=require('../src/window-check');
const main=fs.readFileSync(path.join(__dirname,'../src/main.js'),'utf8').replace(/\r\n/g,'\n');
test('应用目录只接收合法名称和应用 ID，不接收网址和路径',async()=>{
 const good={Name:'计算器',AppID:'Package_123!App'};
 const bad=['file:///c:/demo','foo"bar','bad\nx','https://demo','x\\y',null,''].map(AppID=>({Name:'bad',AppID}));
 const found=await listStartApps((file,args,opts,cb)=>{
  assert.equal(file,helper);assert.deepEqual(args,['apps']);cb(null,JSON.stringify([good,...bad]));
 });
 assert.deepEqual(found,[good]);
});
test('组件异常或运行超时后保留快捷方式扫描，不执行备用脚本',async()=>{
 for(const f of [()=>{throw Error('missing')},(file,args,o,cb)=>cb(new Error('timeout')),(file,args,o,cb)=>cb(null,'bad')]){
  assert.deepEqual(await listStartApps(f),[]);
 }
 assert.equal(await probeWindow({names:['Demo']},{run:()=>{throw Error('missing')}}),'unavailable');
});
test('扫描保留已有配置、扫描期间新添应用和快捷方式优先级',async()=>{
 const current=[{label:'已有',path:'old',id:'1'}];
 const c=vm.createContext({path:path.win32,crypto:require('node:crypto'),process:{env:{APPDATA:'D:\\Test'}},
  readCustomApps:()=>[...current],customAppsPublic:()=>[...current],writeCustomApps:a=>current.splice(0,current.length,...a),
  fs:{readdirSync:()=>[{isDirectory:()=>false,name:'本地.lnk'}]},APP_URL_RE:/^https?:/,SAFE_APP_URL_RE:/^https:/,
  listStartApps:async()=>{current.push({label:'刚添加',path:'keep',id:'2'});return [{Name:'已有',AppID:'X!A'},{Name:'本地',AppID:'X!L'},{Name:'商店项',AppID:'X!B'},{Name:'重复',AppID:'X!B'}]}}
 );
 vm.runInContext(main.slice(main.indexOf('const APP_SKIP_RE'),main.indexOf('function auditControl(')),c);
 const result=await c.scanCustomApps();
 assert.equal(result.added,2);assert.equal(current[1].path,'keep');assert.match(current[2].path,/本地\.lnk$/);assert.equal(current[3].path,'shell:AppsFolder\\X!B');
 assert.equal((await c.scanCustomApps()).added,0);
});
test('商店应用只按完整 AppID 验证，未确认时不报成功',async()=>{
 const appId='Package_123!App';
 assert.deepEqual(identify({appId}),{names:[],appId});
 assert.equal(identify({appId:'https://x'}),null);
 assert.equal(identify({appId:'explorer.exe'}),null);
 for (const state of ['foreground','background','unavailable','sent']) {
   const r=await verifyApp({appId,label:'应用'},t=>{assert.equal(t.appId,appId);return state;});
   assert.equal(r.verified,state==='foreground');
 }
});
test('五个桌面操作入口均不调用 PowerShell',()=>{
 for(const file of ['main','desktop-api','window-check','action-win','volume-control']){
   const src=fs.readFileSync(path.join(__dirname,'../src/'+file+'.js'),'utf8');
   assert.doesNotMatch(src,/powershell\.exe|Get-StartApps|window-probe\.ps1|runPowerShell|ExecutionPolicy/i);
 }
});

