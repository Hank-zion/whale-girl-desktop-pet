const fs=require('node:fs');
const {spawnSync}=require('node:child_process');
const path=require('node:path');
const compiler=path.join(process.env.SystemRoot,'Microsoft.NET','Framework64','v4.0.30319','csc.exe');
const result=spawnSync(compiler,['/nologo','/target:winexe','/platform:x64','/optimize+','/reference:System.Web.Extensions.dll','/reference:Microsoft.CSharp.dll','/out:'+path.join(__dirname,'src','pet-desktop.exe'),path.join(__dirname,'src','pet-desktop.cs')],{cwd:__dirname,stdio:'inherit'});
if (result.error) throw result.error;
process.exitCode=result.status===0 ? 0 : 1;

