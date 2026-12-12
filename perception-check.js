const p = require('F:/WhaleGirlPet/work/source/src/perception.js');
const apps = [
  ['Code', ''], ['Visual Studio Code', ''], ['腾讯会议', ''], ['zoom.exe', ''],
  ['chrome.exe', '腾讯会议 - Google Chrome'], ['chrome.exe', 'GitHub - Google Chrome'],
  ['WeChat', ''], ['WINWORD.EXE', ''], ['Spotify.exe', ''], ['steam.exe', ''],
  ['clash-verge.exe', ''], ['DeepSeek Harness', '']
];
console.log('CLASSIFY');
for (const [app, title] of apps) console.log(`${app}${title ? ' | ' + title : ''} -> ${p.classifyApp(app, title)}`);

console.log('\nSITUATIONS');
let state = p.createPerceptionState();
const t0 = Date.now();
const samples = [
  { now: t0, app: 'Code', title: '', idleSeconds: 0 },
  { now: t0 + 8 * 60000, app: 'Code', title: '', idleSeconds: 0 },
  { now: t0 + 12 * 60000, app: '腾讯会议', title: '', idleSeconds: 0 },
  { now: t0 + 25 * 60000, app: '腾讯会议', title: '', idleSeconds: 0 },
  { now: t0 + 40 * 60000, app: '腾讯会议', title: '', idleSeconds: 600 },
  { now: t0 + 55 * 60000, app: 'Code', title: '', idleSeconds: 0 }
];
for (const s of samples) {
  const out = p.updatePerception(state, s);
  console.log(JSON.stringify({ category: out.category, label: out.label, quiet: out.quiet, away: out.away, returned: out.returned, minutes: out.sessionMinutes, summary: out.summary }, null, 0));
}
