'use strict';
/* =========================================================
   瞬看 —— 一个“普通”的视频网站
   互动越多，越不正常。
   ========================================================= */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------------- icons ---------------- */
const ICONS = {
  menu: 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z',
  search: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.1-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  upload: 'M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4zM14 13h-3v3H9v-3H6v-2h3V8h2v3h3v2z',
  bell: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z',
  home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  shorts: 'M8 5v14l11-7z',
  subs: 'M20 8H4V6h16v2zm-2-6H6v2h12V2zm4 10v8c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2v-8c0-1.1.9-2 2-2h16c1.1 0 2 .9 2 2zm-6 4l-6-3.27v6.53L16 16z',
  history: 'M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z',
  later: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z',
  like: 'M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z',
  dislike: 'M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z',
  share: 'M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z',
  pause: 'M6 19h4V5H6v14zm8-14v14h4V5h-4z',
  play: 'M8 5v14l11-7z',
  volume: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02z',
  fullscreen: 'M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z',
};
const svg = n => `<svg viewBox="0 0 24 24"><path d="${ICONS[n]}"/></svg>`;
$$('[data-svg]').forEach(e => e.innerHTML = svg(e.dataset.svg));

/* ---------------- data ---------------- */
const CHANNELS = {
  cat: { name: '喵星人日记', color: '#f59e0b', subs: '128万' },
  food: { name: '阿杰的厨房', color: '#ef4444', subs: '86.3万' },
  travel: { name: '走遍世界', color: '#3b82f6', subs: '203万' },
  game: { name: '像素玩家', color: '#22c55e', subs: '54.1万' },
  music: { name: '午夜电台', color: '#8b5cf6', subs: '312万' },
  tech: { name: '科技小林', color: '#0ea5e9', subs: '97.8万' },
  fit: { name: '每日健身', color: '#14b8a6', subs: '41.2万' },
  vlog: { name: '小雨的日常', color: '#ec4899', subs: '23.6万' },
  it: { name: '它', color: '#1a0000', subs: '1' },
};
const VIDEOS = [
  { ch: 'cat', scene: 'cat', title: '我家猫第一次见到黄瓜的反应😂', views: '342万', ago: '3天前', dur: '4:12', thumb: '吓到了!', cat: '萌宠' },
  { ch: 'food', scene: 'food', title: '10分钟搞定！超简单的番茄炒蛋', views: '89万', ago: '1周前', dur: '10:05', thumb: '10分钟!', cat: '美食' },
  { ch: 'travel', scene: 'aurora', title: '一个人去冰岛自驾｜极光真的太美了', views: '156万', ago: '2周前', dur: '18:47', thumb: '', cat: '旅行' },
  { ch: 'game', scene: 'game', title: '挑战100天极限生存，第37天发现了奇怪的东西', views: '67万', ago: '5天前', dur: '32:10', thumb: '第37天', cat: '游戏' },
  { ch: 'music', scene: 'lofi', title: '深夜学习用 lofi 音乐 ☕ 3小时不间断', views: '1203万', ago: '1年前', dur: '3:00:00', thumb: '', cat: '音乐' },
  { ch: 'tech', scene: 'tech', title: '新手机开箱！这个价格真的值吗？', views: '45万', ago: '2天前', dur: '12:33', thumb: '值吗?', cat: '科技' },
  { ch: 'fit', scene: 'fit', title: '每天15分钟 在家燃脂训练 | 无需器械', views: '28万', ago: '3周前', dur: '15:20', thumb: '15MIN', cat: '健身' },
  { ch: 'vlog', scene: 'room', title: '搬进新家的第一周 🏠 房间改造大公开', views: '12万', ago: '4天前', dur: '14:02', thumb: '新家!', cat: '生活' },
  { ch: 'cat', scene: 'catwall', title: '橘猫半夜一直盯着墙角看…', views: '8.7万', ago: '1天前', dur: '2:58', thumb: '', cat: '萌宠' },
  { ch: 'food', scene: 'street', title: '街头小吃探店｜这家老店开了30年', views: '33万', ago: '6天前', dur: '16:40', thumb: '30年', cat: '美食' },
  { ch: 'travel', scene: 'sunset', title: '日落时分的海边 4K 治愈风景', views: '210万', ago: '8个月前', dur: '1:02:15', thumb: '', cat: '旅行' },
  { ch: 'vlog', scene: 'camp', title: '周末vlog｜和朋友去山里露营🏕️', views: '9.4万', ago: '2周前', dur: '21:36', thumb: '', cat: '生活' },
];
const ALT = [
  ['我家猫第一次见到黄瓜的反应😂😂', '我家猫最近总盯着镜头后面', '它不肯再进那个房间了', '它知道你在看'],
  ['10分钟搞定！超简单的番茄炒蛋（重新上传）', '冰箱里多了一份不是我买的肉', '今天做给你吃 你会来吗', '你闻到了吗'],
  ['一个人去冰岛自驾｜极光里好像有东西', '一个人去冰岛自驾｜车里不止一个人', '它跟着车走了四十公里', '它现在到你那边了'],
  ['挑战100天极限生存，第38天', '第38天 我不应该打开那扇门', '第 ??? 天 它学会了我的声音', '第 0 天'],
  ['深夜学习用 lofi 音乐 ☕（第2小时有人在说话）', '深夜 lofi（不要戴耳机听第2小时）', '不要在凌晨 3 点听这首', '你听见它在叫你的名字了吗'],
  ['新手机开箱！前置摄像头一直亮着？', '我的手机自己拍了照片', '这些照片里站在我床边的是谁', '看看你的摄像头'],
  ['每天15分钟 在家燃脂训练 | 无需器械', '跟着我做 不要停下来', '不要停下来 不要停下来 不要停下来', '它在数你的心跳'],
  ['搬进新家的第二周 有人在敲墙', '墙里面是空的', '我们找到了上一任房主', '欢迎回家'],
  ['橘猫半夜一直盯着墙角看… 它在看什么', '墙角那里站着一个人', '它已经在那里站了三天', '它现在站在你的墙角'],
  ['街头小吃探店｜这家店昨天关门了', '老板说他从来没见过我', '这条街在地图上不存在', '你也在这条街上'],
  ['日落时分的海边 4K 治愈风景（太阳没有落下去）', '海里有很多人在招手', '他们一直在往岸上走', '回头'],
  ['周末vlog｜和朋友去山里露营', '帐篷外面有脚步声', '我们只来了四个人 但有五个睡袋', '[视频已被删除]'],
];
VIDEOS.forEach((v, i) => { v.id = i; v.hs = 0; });
const LIVE = { id: 99, ch: 'it', scene: 'live', title: '你的房间 · 直播中', views: '1 人正在观看', ago: '直播中', dur: 'LIVE', thumb: '', cat: '直播', hs: 3, live: true };

const NORMAL_CMTS = [
  ['小鱼干', '哈哈哈哈哈哈笑死我了'], ['路人甲', '第一！'], ['momo', '博主更新好勤快，爱了'], ['阿星', '看完心情好多了，谢谢分享'],
  ['今天也要加油', '收藏了，以后慢慢看'], ['Kevin', '背景音乐叫什么？求'], ['橘子汽水', '这期质量好高啊'], ['不吃香菜', '三连支持一下'],
  ['夜猫子', '每天睡前必看'], ['小王同学', '00:42 那里太真实了哈哈'],
];
const CREEPY_CMTS = {
  1: [['夜猫子', '有人注意到 2:13 窗户里的东西吗？'], ['阿星', '博主这期怎么一直不说话'], ['路人甲', '是我的错觉吗，结尾好像多了一个人'], ['momo', '画面右边那个影子是道具吗']],
  2: [['匿名用户', '为什么所有评论都是同一分钟发的'], ['momo', '博主已经三周没回私信了，有人联系得上吗'], ['???', '你也看到了，对吧'], ['橘子汽水', '我暂停在 6:66 ……算了，不说了'], ['夜猫子', '现在是{time}，你怎么还没睡？']],
  3: [['它', '{time}。我也没睡。'], ['小鱼干', '楼上的，你身后那个是谁'], ['匿名用户', '不要再点了。真的。不要再点了。'], ['█████', '你的屏幕是 {screen}，对吧'], ['路人甲', '这个评论区只剩你一个活人了'], ['???', '它喜欢你点视频的样子']],
  4: [['它', '我看到你了'], ['它', '我看到你了'], ['它', '你的房间好暗'], ['它', '你为什么不开灯'], ['它', '回头'], ['它', '让我进来'], ['它', '我就在你后面']],
};
const SUBS = {
  2: ['……', '你还在吗？', '（听不清的低语）', '……别出声'],
  3: ['它看得见你。', '不要回头。', '现在是{time}。', '你为什么还不关掉？', '它正在靠近。', '我们都在看着你。'],
  4: ['我看到你了。', '我看到你了。', '让我进来。', '回头。', '就在你后面。'],
  live: ['这是你。', '你看见了吗？', '你身后。', '别回头。', '它离你只有一步了。', '它很喜欢你的房间。'],
};

function nowStr() {
  const d = new Date(), h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0');
  const p = h < 5 ? '凌晨' : h < 9 ? '早上' : h < 12 ? '上午' : h < 14 ? '中午' : h < 18 ? '下午' : h < 23 ? '晚上' : '深夜';
  return `${p} ${h}:${m}`;
}
const fill = s => s.replace(/\{time\}/g, nowStr()).replace(/\{screen\}/g, `${screen.width}×${screen.height}`);
function zalgo(s, n = 2) {
  const marks = [0x0300, 0x0301, 0x0302, 0x0303, 0x0308, 0x030a, 0x0316, 0x0317, 0x031c, 0x0324, 0x0329, 0x0334, 0x0335, 0x0336, 0x0337, 0x0338, 0x035c, 0x0361];
  return [...s].map(c => c + Array.from({ length: Math.floor(Math.random() * n) }, () => String.fromCharCode(pick(marks))).join('')).join('');
}

/* ---------------- state ---------------- */
const KEY = 'shunkan_v1';
const S = { level: 0, stage: 0, clicks: 0, plays: 0, likes: 0, comments: 0, first: Date.now(), visits: 0, finale: false };
let lastAct = 0;
(function load() {
  const q = new URLSearchParams(location.search);
  if (q.has('reset')) { try { localStorage.removeItem(KEY); } catch (e) { } history.replaceState(null, '', location.pathname); }
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
  if (q.has('level')) { S.level = +q.get('level') || 0; S.finale = false; }
  S.visits++; S.stage = 0;
})();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
const stageOf = l => l < 10 ? 0 : l < 25 ? 1 : l < 45 ? 2 : l < 68 ? 3 : l < 100 ? 4 : 5;
function bump(n) {
  if (S.finale) return;
  S.level = clamp(S.level + n, 0, 100);
  lastAct = Date.now();
  updateStage(); save();
}
function updateStage() {
  const ns = stageOf(S.level);
  while (S.stage < ns && !S.finale) enterStage(S.stage + 1, false);
}

/* ---------------- toast ---------------- */
let toastT;
function toast(msg, ms = 3200) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms);
}

/* =========================================================
   AUDIO (Web Audio, all synthesized)
   ========================================================= */
const A = { ctx: null, master: null, noise: null, drone: null, droneGain: null, music: 0, hb: 0 };
function audio() {
  if (!A.ctx) {
    try { A.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    A.master = A.ctx.createGain(); A.master.gain.value = .55; A.master.connect(A.ctx.destination);
    const len = A.ctx.sampleRate * 2; A.noise = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
    const d = A.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  if (A.ctx.state === 'suspended') A.ctx.resume();
  return A.ctx;
}
function tone(freq, dur, { type = 'triangle', vol = .12, when = 0, detune = 0 } = {}) {
  const c = A.ctx; if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + when;
  o.type = type; o.frequency.value = freq; o.detune.value = detune;
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .015); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  o.connect(g); g.connect(A.master); o.start(t0); o.stop(t0 + dur + .05);
}
function noiseBurst(dur = .3, vol = .2, freq = 3000, type = 'bandpass') {
  const c = A.ctx; if (!c) return;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t0 = c.currentTime;
  s.buffer = A.noise; s.loop = true; f.type = type; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(A.master); s.start(t0, Math.random()); s.stop(t0 + dur + .05);
}
function setDrone(v, low = false) {
  const c = A.ctx; if (!c) return;
  if (!A.drone) {
    A.droneGain = c.createGain(); A.droneGain.gain.value = 0;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 200;
    const o1 = c.createOscillator(), o2 = c.createOscillator(), o3 = c.createOscillator();
    o1.type = o2.type = 'sawtooth'; o3.type = 'sine';
    o1.frequency.value = 55; o2.frequency.value = 55.8; o3.frequency.value = 77.8;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .09; lg.gain.value = 110;
    lfo.connect(lg); lg.connect(lp.frequency);
    [o1, o2, o3].forEach(o => { o.connect(lp); o.start(); }); lfo.start();
    lp.connect(A.droneGain); A.droneGain.connect(A.master);
    A.drone = { o1, o2, o3 };
  }
  const t = c.currentTime;
  A.droneGain.gain.cancelScheduledValues(t); A.droneGain.gain.setValueAtTime(A.droneGain.gain.value, t);
  A.droneGain.gain.linearRampToValueAtTime(v, t + 4);
  if (low) { A.drone.o1.frequency.linearRampToValueAtTime(41, t + 6); A.drone.o2.frequency.linearRampToValueAtTime(43.6, t + 6); A.drone.o3.frequency.linearRampToValueAtTime(58.3, t + 6); }
}
function heartbeat(v = .5) { tone(62, .22, { type: 'sine', vol: v }); tone(52, .28, { type: 'sine', vol: v * .8, when: .2 }); }
function startHeartbeat() {
  if (A.hb) return;
  const beat = () => { if (S.stage >= 4) heartbeat(.35 + (S.level - 68) / 80); A.hb = setTimeout(beat, clamp(1100 - (S.level - 68) * 18, 420, 1100)); };
  beat();
}
function screech(dur = 1.5) {
  const c = A.ctx; if (!c) return;
  const t0 = c.currentTime, sh = c.createWaveShaper(), g = c.createGain();
  const curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(x * 6); } sh.curve = curve;
  g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.55, t0 + .03); g.gain.linearRampToValueAtTime(0, t0 + dur);
  sh.connect(g); g.connect(A.master);
  [620, 1180, 1530, 1790, 2260].forEach(f => {
    const o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; l.frequency.value = rand(18, 40); lg.gain.value = f * .15;
    l.connect(lg); lg.connect(o.frequency); o.frequency.linearRampToValueAtTime(f * .6, t0 + dur);
    o.connect(sh); o.start(t0); l.start(t0); o.stop(t0 + dur); l.stop(t0 + dur);
  });
  noiseBurst(dur, .5, 2500, 'highpass');
  tone(40, dur, { type: 'square', vol: .4 });
}
let zhVoice = null;
function loadVoice() { try { zhVoice = speechSynthesis.getVoices().find(v => /zh/i.test(v.lang)) || null; } catch (e) { } }
if ('speechSynthesis' in window) { loadVoice(); speechSynthesis.onvoiceschanged = loadVoice; }
function whisper(text, pitch = .1, rate = .55, vol = .9) {
  if (!('speechSynthesis' in window)) return;
  try {
    const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-CN'; u.pitch = pitch; u.rate = rate; u.volume = vol;
    if (zhVoice) u.voice = zhVoice; speechSynthesis.speak(u);
  } catch (e) { }
}
/* video soundtrack: cheerful → detuned → minor → dread */
function startMusic() {
  stopMusic(); if (!audio()) return;
  let step = 0;
  const tick = () => {
    const s = PL.v && PL.v.scene === 'live' ? 4 : S.stage;
    let beat = 230;
    if (s <= 1) {
      const pat = [0, 4, 7, 12, 7, 4, 2, 9], n = pat[step % 8];
      const det = s === 1 && Math.random() < .06 ? -110 : 0;
      tone(523.25 * 2 ** (n / 12), .35, { vol: .07, detune: det });
      if (step % 4 === 0) tone(130.8 * 2 ** ([0, 5, 7, 0][(step / 4) % 4 | 0] / 12), .6, { type: 'sine', vol: .12 });
    } else if (s === 2) {
      beat = 320;
      const pat = [0, 4, 7, 12, 7, 4, 2, 9], n = pat[step % 8];
      if (step % 7 !== 6) tone(440 * 2 ** (n / 12), .5, { vol: .06, detune: rand(-60, 60) });
      if (step % 4 === 0) tone(110, .9, { type: 'sine', vol: .12, detune: rand(-30, 30) });
    } else if (s === 3) {
      beat = 480;
      const pat = [0, 3, 7, 10, 7, 3, 1, 6], n = pat[step % 8];
      tone(261.6 * 2 ** (n / 12), .9, { type: 'sine', vol: .07, detune: rand(-25, 25) });
      if (Math.random() < .12) noiseBurst(.4, .08, 800);
    } else {
      beat = 760;
      tone(110, 1.4, { type: 'sawtooth', vol: .035 }); tone(116.5, 1.4, { type: 'sawtooth', vol: .035 });
      if (Math.random() < .25) noiseBurst(.6, .1, 400, 'lowpass');
    }
    step++; A.music = setTimeout(tick, beat);
  };
  tick();
}
function stopMusic() { clearTimeout(A.music); A.music = 0; }

/* =========================================================
   CANVAS PAINTING
   ========================================================= */
const NOISE = Array.from({ length: 4 }, () => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const x = cv.getContext('2d'), id = x.createImageData(128, 128);
  for (let i = 0; i < 128 * 128; i++) { const v = Math.random() * 255; id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
  x.putImageData(id, 0, 0); return cv;
});
function lg(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; }
function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); c.fill(); }
function circ(c, x, y, r) { ell(c, x, y, r, r); }
function hash(n) { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }
function addNoise(c, w, h, a, mode = 'overlay') {
  c.save(); c.globalAlpha = a; c.globalCompositeOperation = mode;
  c.fillStyle = c.createPattern(pick(NOISE), 'repeat'); c.translate(-rand(0, 128), -rand(0, 128));
  c.fillRect(0, 0, w + 128, h + 128); c.restore();
}
function drawStatic(c, w, h) { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); addNoise(c, w, h, 1, 'source-over'); c.fillStyle = 'rgba(0,0,0,.3)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 2); }
function glitchSlices(c, w, h, n) {
  for (let i = 0; i < n; i++) {
    const sy = rand(0, h), sh = rand(4, h * .12);
    try { c.drawImage(c.canvas, 0, sy, w, sh, rand(-w * .06, w * .06), sy, w, sh); } catch (e) { }
  }
}

function drawCat(c, x, y, s, t, back) {
  c.fillStyle = '#f08a24';
  ell(c, x, y, s * .55, s * .33);
  const hx = x - s * .48, hy = y - s * .32;
  // tail
  c.strokeStyle = '#f08a24'; c.lineWidth = s * .1; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + s * .5, y); c.quadraticCurveTo(x + s * .9, y - s * .2, x + s * .75 + Math.sin(t * 4) * s * .15, y - s * .6); c.stroke();
  circ(c, hx, hy, s * .28);
  c.beginPath(); c.moveTo(hx - s * .25, hy - s * .1); c.lineTo(hx - s * .2, hy - s * .45); c.lineTo(hx - s * .02, hy - s * .25); c.fill();
  c.beginPath(); c.moveTo(hx + s * .25, hy - s * .1); c.lineTo(hx + s * .2, hy - s * .45); c.lineTo(hx + s * .02, hy - s * .25); c.fill();
  c.fillStyle = '#d4731a'; for (let i = 0; i < 3; i++) c.fillRect(x - s * .15 + i * s * .15, y - s * .3, s * .05, s * .2);
  if (!back) {
    c.fillStyle = '#fff'; circ(c, hx - s * .1, hy - s * .02, s * .08); circ(c, hx + s * .1, hy - s * .02, s * .08);
    c.fillStyle = '#111'; circ(c, hx - s * .1, hy - s * .02, s * .045); circ(c, hx + s * .1, hy - s * .02, s * .045);
    c.fillStyle = '#e66'; circ(c, hx, hy + s * .08, s * .03);
  }
}
const PAINT = {
  cat(c, w, h, t) {
    c.fillStyle = lg(c, 0, 0, 0, h, ['#ffe6b8', '#ffb27a']); c.fillRect(0, 0, w, h);
    c.fillStyle = '#e7966b'; c.fillRect(0, h * .72, w, h);
    c.fillStyle = '#fff6'; c.fillRect(w * .62, h * .12, w * .25, h * .35);
    c.save(); c.translate(w * .22, h * .8); c.rotate(-.2); c.fillStyle = '#3f9b3f'; ell(c, 0, 0, w * .12, h * .045); c.restore();
    const j = Math.max(0, Math.sin(t * 3)) * h * .1;
    drawCat(c, w * .62, h * .7 - j, h * .38, t, false);
  },
  catwall(c, w, h, t) {
    c.fillStyle = '#1b2232'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#222b3e'; c.beginPath(); c.moveTo(w * .78, 0); c.lineTo(w, 0); c.lineTo(w, h); c.lineTo(w * .78, h * .78); c.fill();
    c.fillStyle = '#141a26'; c.beginPath(); c.moveTo(0, h * .78); c.lineTo(w * .78, h * .78); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    c.fillStyle = 'rgba(150,170,220,.12)'; c.beginPath(); c.moveTo(w * .1, h * .1); c.lineTo(w * .3, h * .1); c.lineTo(w * .45, h * .9); c.lineTo(w * .2, h * .9); c.fill();
    drawCat(c, w * .32, h * .86, h * .3, t * .2, true);
    c.fillStyle = 'rgba(0,255,120,.6)'; c.font = `${h * .07}px monospace`; c.fillText('NIGHT CAM 03:12', w * .03, h * .08);
  },
  food(c, w, h, t) {
    c.fillStyle = lg(c, 0, 0, w, h, ['#8a5a36', '#5e3a20']); c.fillRect(0, 0, w, h);
    c.strokeStyle = '#0002'; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(0, i * h / 8 + 5); c.lineTo(w, i * h / 8); c.stroke(); }
    c.fillStyle = '#f4f4f4'; ell(c, w * .5, h * .58, w * .3, h * .3); c.fillStyle = '#e2e2e2'; ell(c, w * .5, h * .58, w * .22, h * .22);
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#ffd23f' : '#e2382b'; ell(c, w * .5 + Math.cos(i * 2.3) * w * .1, h * .58 + Math.sin(i * 1.7) * h * .1, w * .05, h * .05, i); }
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3;
    for (let k = 0; k < 3; k++) { c.beginPath(); for (let y = 0; y < h * .3; y += 4) c.lineTo(w * (.42 + k * .08) + Math.sin(y * .08 + t * 3 + k) * 6, h * .38 - y); c.stroke(); }
    c.fillStyle = '#c9a26b'; c.save(); c.translate(w * .85, h * .5); c.rotate(.3); c.fillRect(-3, -h * .4, 6, h * .8); c.fillRect(10, -h * .4, 6, h * .8); c.restore();
  },
  aurora(c, w, h, t) {
    c.fillStyle = lg(c, 0, 0, 0, h, ['#020617', '#0b1d3a', '#12305a']); c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) c.fillRect(hash(i) * w, hash(i + 9) * h * .6, 1.5, 1.5);
    c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      c.strokeStyle = `rgba(${40 + k * 40},255,${150 + k * 30},.25)`; c.lineWidth = h * .12;
      c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * (.25 + k * .08) + Math.sin(x * .012 + t * .8 + k) * h * .08); c.stroke();
    }
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#05070c'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .72); c.lineTo(w * .2, h * .55); c.lineTo(w * .38, h * .7); c.lineTo(w * .6, h * .5); c.lineTo(w * .82, h * .68); c.lineTo(w, h * .6); c.lineTo(w, h); c.fill();
    c.fillStyle = '#dfe7f2'; c.fillRect(0, h * .88, w, h);
  },
  game(c, w, h, t) {
    c.fillStyle = '#8fd3ff'; c.fillRect(0, 0, w, h);
    const b = Math.round(h / 12);
    for (let x = 0; x < w; x += b) for (let y = Math.round(h * .62 / b) * b; y < h; y += b) {
      const top = y === Math.round(h * .62 / b) * b; c.fillStyle = top ? '#4caf50' : (hash(x * 7 + y) > .8 ? '#6d4c33' : '#8b5e3c'); c.fillRect(x, y, b, b);
    }
    c.fillStyle = '#5c5c5c'; c.fillRect(w * .68, h * .3, w * .3, h * .32); c.fillStyle = '#000'; c.fillRect(w * .76, h * .4, w * .12, h * .22);
    const px = w * .3 + Math.sin(t) * w * .05;
    c.fillStyle = '#f1c27d'; c.fillRect(px, h * .38, b, b); c.fillStyle = '#3b82f6'; c.fillRect(px, h * .38 + b, b, b * 1.2); c.fillStyle = '#1e3a8a'; c.fillRect(px, h * .38 + b * 2.2, b, b * .8);
    c.fillStyle = '#fff'; c.fillRect(w * .1, h * .1, b * 3, b); c.fillRect(w * .5, h * .15, b * 4, b);
  },
  lofi(c, w, h, t) {
    c.fillStyle = lg(c, 0, 0, w, h, ['#2e1a47', '#5b3a7a']); c.fillRect(0, 0, w, h);
    c.fillStyle = '#1b1030'; c.fillRect(w * .58, h * .1, w * .32, h * .45); c.fillStyle = '#f7f1c6'; circ(c, w * .8, h * .25, h * .06);
    c.fillStyle = '#ffffff30'; for (let i = 0; i < 15; i++) c.fillRect(w * .58 + hash(i) * w * .32, h * .1 + hash(i + 3) * h * .45, 1.5, 1.5);
    const g = c.createRadialGradient(w * .2, h * .45, 5, w * .2, h * .45, w * .35); g.addColorStop(0, 'rgba(255,200,120,.55)'); g.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3a2350'; c.fillRect(0, h * .68, w, h * .05);
    c.fillStyle = '#e8b04b'; c.beginPath(); c.moveTo(w * .15, h * .45); c.lineTo(w * .25, h * .45); c.lineTo(w * .22, h * .35); c.lineTo(w * .18, h * .35); c.fill();
    c.fillStyle = 'rgba(255,255,255,.7)';
    for (let i = 0; i < 24; i++) { const bh = (Math.sin(t * 3 + i * .7) * .5 + .5) * h * .15 + 4; c.fillRect(w * .1 + i * w * .033, h * .92 - bh, w * .02, bh); }
  },
  tech(c, w, h, t) {
    c.fillStyle = lg(c, 0, 0, 0, h, ['#0f172a', '#1e293b']); c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(56,189,248,.08)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(w * .5, h * .5); c.arc(w * .5, h * .5, w, i + t * .1, i + t * .1 + .2); c.fill(); }
    c.save(); c.translate(w * .5, h * .52); c.rotate(Math.sin(t) * .12);
    c.fillStyle = '#111'; c.beginPath(); c.roundRect(-h * .2, -h * .38, h * .4, h * .76, 14); c.fill();
    c.fillStyle = lg(c, 0, -h * .35, 0, h * .35, ['#6366f1', '#ec4899']); c.beginPath(); c.roundRect(-h * .18, -h * .35, h * .36, h * .7, 10); c.fill();
    c.fillStyle = '#000'; circ(c, 0, -h * .31, 4); c.restore();
  },
  fit(c, w, h, t) {
    c.fillStyle = lg(c, 0, 0, 0, h, ['#5eead4', '#0f766e']); c.fillRect(0, 0, w, h);
    c.fillStyle = '#134e4a'; c.fillRect(0, h * .82, w, h);
    const a = (Math.sin(t * 6) * .5 + .5), x = w * .4, y = h * .3, s = h * .5;
    c.strokeStyle = '#fff'; c.lineWidth = s * .06; c.lineCap = 'round';
    c.fillStyle = '#fff'; circ(c, x, y, s * .1);
    c.beginPath(); c.moveTo(x, y + s * .1); c.lineTo(x, y + s * .55); c.stroke();
    c.beginPath(); c.moveTo(x, y + s * .2); c.lineTo(x - s * .35 * Math.cos(a * 2.2 - .6), y + s * .2 - s * .35 * Math.sin(a * 2.2 - .6)); c.stroke();
    c.beginPath(); c.moveTo(x, y + s * .2); c.lineTo(x + s * .35 * Math.cos(a * 2.2 - .6), y + s * .2 - s * .35 * Math.sin(a * 2.2 - .6)); c.stroke();
    c.beginPath(); c.moveTo(x - s * (.08 + a * .2), y + s * 1.03); c.lineTo(x, y + s * .55); c.lineTo(x + s * (.08 + a * .2), y + s * 1.03); c.stroke();
  },
  room(c, w, h, t) {
    c.fillStyle = '#fde2e4'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d4a373'; c.fillRect(0, h * .75, w, h);
    c.fillStyle = '#bde0fe'; c.fillRect(w * .1, h * .15, w * .25, h * .35); c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeRect(w * .1, h * .15, w * .25, h * .35);
    c.beginPath(); c.moveTo(w * .225, h * .15); c.lineTo(w * .225, h * .5); c.stroke();
    c.fillStyle = '#fff'; c.fillRect(w * .45, h * .55, w * .4, h * .22); c.fillStyle = '#a2d2ff'; c.fillRect(w * .45, h * .5, w * .12, h * .08);
    c.fillStyle = '#c08a5a'; c.fillRect(w * .05, h * .62, w * .12, h * .15); c.fillRect(w * .18, h * .66, w * .1, h * .11);
    c.fillStyle = '#2d6a4f'; ell(c, w * .92, h * .58, w * .04, h * .12);
  },
  street(c, w, h, t) {
    c.fillStyle = lg(c, 0, 0, 0, h, ['#1b1030', '#3a1d3a']); c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2a2a'; c.fillRect(0, h * .78, w, h);
    c.fillStyle = '#5a2d1a'; c.fillRect(w * .25, h * .45, w * .5, h * .33); c.fillStyle = '#c0392b'; c.fillRect(w * .22, h * .4, w * .56, h * .07);
    for (let i = 0; i < 5; i++) {
      const lx = w * (.12 + i * .19), ly = h * .2 + Math.sin(t * 2 + i) * 4;
      const g = c.createRadialGradient(lx, ly, 2, lx, ly, h * .15); g.addColorStop(0, 'rgba(255,80,40,.6)'); g.addColorStop(1, 'rgba(255,80,40,0)');
      c.fillStyle = g; c.fillRect(lx - h * .15, ly - h * .15, h * .3, h * .3); c.fillStyle = '#e63946'; ell(c, lx, ly, h * .05, h * .065);
    }
    c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 3;
    for (let k = 0; k < 2; k++) { c.beginPath(); for (let y = 0; y < h * .2; y += 4) c.lineTo(w * (.45 + k * .1) + Math.sin(y * .1 + t * 3) * 5, h * .45 - y); c.stroke(); }
  },
  sunset(c, w, h, t) {
    c.fillStyle = lg(c, 0, 0, 0, h * .6, ['#ff7e5f', '#feb47b', '#ffd194']); c.fillRect(0, 0, w, h * .6);
    c.fillStyle = '#ffef9f'; c.beginPath(); c.arc(w * .5, h * .6, h * .15, Math.PI, 0); c.fill();
    c.fillStyle = lg(c, 0, h * .6, 0, h, ['#355c8a', '#1d3557']); c.fillRect(0, h * .6, w, h);
    c.fillStyle = 'rgba(255,230,160,.5)';
    for (let i = 0; i < 14; i++) { const y = h * .63 + i * h * .028, ww = w * (.25 - i * .012) * (1 + Math.sin(t * 2 + i) * .15); c.fillRect(w * .5 - ww / 2, y, ww, 2); }
  },
  camp(c, w, h, t) {
    c.fillStyle = lg(c, 0, 0, 0, h, ['#0b1026', '#1d2b53']); c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) c.fillRect(hash(i + 3) * w, hash(i + 11) * h * .5, 1.5, 1.5);
    c.fillStyle = '#0a1f14'; for (let i = 0; i < 9; i++) { const x = i * w / 8, th = h * (.35 + hash(i) * .2); c.beginPath(); c.moveTo(x - w * .07, h * .78); c.lineTo(x, h * .78 - th); c.lineTo(x + w * .07, h * .78); c.fill(); }
    c.fillStyle = '#132a1c'; c.fillRect(0, h * .78, w, h);
    c.fillStyle = '#f97316'; c.beginPath(); c.moveTo(w * .2, h * .85); c.lineTo(w * .35, h * .5); c.lineTo(w * .5, h * .85); c.fill();
    c.fillStyle = '#7c2d12'; c.beginPath(); c.moveTo(w * .32, h * .85); c.lineTo(w * .35, h * .62); c.lineTo(w * .38, h * .85); c.fill();
    const f = 1 + Math.sin(t * 15) * .1 + Math.random() * .1;
    const g = c.createRadialGradient(w * .7, h * .8, 2, w * .7, h * .8, h * .3 * f); g.addColorStop(0, 'rgba(255,170,60,.6)'); g.addColorStop(1, 'rgba(255,120,30,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffb703'; ell(c, w * .7, h * .78, w * .03 * f, h * .08 * f); c.fillStyle = '#fb5607'; ell(c, w * .7, h * .8, w * .02, h * .05 * f);
  },
  live(c, w, h, t) {
    c.fillStyle = '#08090b'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(110,130,170,.16)'; c.fillRect(w * .07, h * .14, w * .17, h * .36);
    c.strokeStyle = '#000'; c.lineWidth = 4; c.strokeRect(w * .07, h * .14, w * .17, h * .36); c.beginPath(); c.moveTo(w * .155, h * .14); c.lineTo(w * .155, h * .5); c.stroke();
    c.fillStyle = 'rgba(110,130,170,.07)'; c.beginPath(); c.moveTo(w * .07, h * .82); c.lineTo(w * .3, h * .82); c.lineTo(w * .4, h); c.lineTo(w * .1, h); c.fill();
    const g = c.createRadialGradient(w * .55, h * .48, 5, w * .55, h * .48, w * .32); g.addColorStop(0, 'rgba(140,170,255,.32)'); g.addColorStop(1, 'rgba(140,170,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#9fb3f0'; c.fillRect(w * .46, h * .36, w * .18, h * .2);
    c.fillStyle = '#0d0d10'; c.fillRect(w * .53, h * .56, w * .04, h * .06); c.fillRect(w * .32, h * .62, w * .46, h * .04); c.fillRect(w * .34, h * .66, w * .02, h * .3); c.fillRect(w * .74, h * .66, w * .02, h * .3);
    // you, sitting
    c.fillStyle = '#020203'; circ(c, w * .55, h * .5, h * .075);
    c.beginPath(); c.moveTo(w * .47, h * .95); c.quadraticCurveTo(w * .47, h * .6, w * .55, h * .58); c.quadraticCurveTo(w * .63, h * .6, w * .63, h * .95); c.fill();
    c.fillRect(w * .5, h * .7, w * .1, h * .3);
  },
};
const FIGPOS = { cat: [.12, .74], catwall: [.84, .74], food: [.08, .45], aurora: [.72, .7], game: [.82, .62], lofi: [.74, .52], tech: [.86, .9], fit: [.8, .82], room: [.36, .76], street: [.86, .8], sunset: [.62, .62], camp: [.9, .8], live: [.76, .7], face: [.5, .5] };

function drawFigure(c, x, feetY, H, look, grin, t) {
  const hr = H * .075, hy = feetY - H + hr;
  c.save();
  c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowBlur = hr * .6;
  c.fillStyle = '#030303'; c.strokeStyle = '#030303';
  c.beginPath(); c.moveTo(x - hr * .45, hy + hr * .8);
  c.quadraticCurveTo(x - hr * 1.9, hy + hr * 1.5, x - hr * 1.7, hy + hr * 3); c.lineTo(x - hr * 1.2, feetY); c.lineTo(x + hr * 1.2, feetY);
  c.lineTo(x + hr * 1.7, hy + hr * 3); c.quadraticCurveTo(x + hr * 1.9, hy + hr * 1.5, x + hr * .45, hy + hr * .8); c.fill();
  c.lineWidth = hr * .32; c.lineCap = 'round';
  [-1, 1].forEach(sd => {
    const sw = Math.sin(t * .9 + sd) * hr * .2;
    c.beginPath(); c.moveTo(x + sd * hr * 1.55, hy + hr * 2); c.quadraticCurveTo(x + sd * hr * 2.4, hy + H * .4, x + sd * hr * 2.05 + sw, hy + H * .78); c.stroke();
    c.lineWidth = hr * .1;
    for (let f = -1; f <= 1; f++) { c.beginPath(); c.moveTo(x + sd * hr * 2.05 + sw, hy + H * .78); c.lineTo(x + sd * hr * (2.05 + f * .15) + sw, hy + H * .78 + hr * .9); c.stroke(); }
    c.lineWidth = hr * .32;
  });
  c.translate(x, hy); c.rotate(Math.sin(t * .6) * .08 + .14);
  ell(c, 0, 0, hr * .85, hr * 1.08);
  c.shadowBlur = hr * .3; c.shadowColor = 'rgba(255,255,230,.8)';
  c.fillStyle = 'rgba(240,240,225,.95)';
  const lx = (look ? look.x : 0) * hr * .1, ly = (look ? look.y : 0) * hr * .08;
  circ(c, -hr * .32 + lx, -hr * .05 + ly, hr * .09); circ(c, hr * .32 + lx, -hr * .05 + ly, hr * .09);
  if (grin) {
    c.strokeStyle = 'rgba(240,235,220,.9)'; c.lineWidth = hr * .05;
    c.beginPath(); c.arc(0, hr * .1, hr * .55, .18 * Math.PI, .82 * Math.PI); c.stroke();
    for (let i = -4; i <= 4; i++) { const a = Math.PI / 2 + i * .14, r = hr * .55; c.beginPath(); c.moveTo(Math.cos(a) * r, hr * .1 + Math.sin(a) * r); c.lineTo(Math.cos(a) * r * .86, hr * .1 + Math.sin(a) * r * .86); c.stroke(); }
  }
  c.restore();
}

function drawFace(c, w, h, t, k = .5) {
  c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
  const R = Math.min(w, h) * .44 * (1 + k * .15);
  const cx = w / 2 + (Math.random() - .5) * k * R * .12, cy = h * .53 + (Math.random() - .5) * k * R * .12;
  const g = c.createRadialGradient(cx, cy - R * .25, R * .1, cx, cy, R * 1.05);
  g.addColorStop(0, '#d8d4c4'); g.addColorStop(.55, '#8a8574'); g.addColorStop(1, 'rgba(0,0,0,1)');
  c.fillStyle = g; ell(c, cx, cy, R * .7, R);
  // veins
  c.strokeStyle = 'rgba(60,20,30,.35)'; c.lineWidth = R * .006;
  for (let i = 0; i < 14; i++) { c.beginPath(); let x = cx + (hash(i) - .5) * R * .9, y = cy - R * .7 + hash(i + 2) * R * .4; c.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (hash(i * 9 + j) - .5) * R * .12; y += R * .06; c.lineTo(x, y); } c.stroke(); }
  [-1, 1].forEach(sd => {
    const ex = cx + sd * R * .27, ey = cy - R * .17;
    const eg = c.createRadialGradient(ex, ey, 1, ex, ey, R * .3); eg.addColorStop(0, '#000'); eg.addColorStop(.6, 'rgba(0,0,0,.95)'); eg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = eg; ell(c, ex, ey + R * .03, R * .23, R * .3);
    c.fillStyle = '#000'; ell(c, ex, ey + R * .02, R * .13, R * .2);
    c.strokeStyle = 'rgba(15,0,0,.85)'; c.lineWidth = R * .025;
    c.beginPath(); c.moveTo(ex - sd * R * .03, ey + R * .18); for (let y = 0; y < R * .7; y += R * .05) c.lineTo(ex - sd * R * .03 + Math.sin(y * .05 + sd) * R * .02, ey + R * .18 + y); c.stroke();
    c.fillStyle = '#fff'; circ(c, ex + (Math.random() - .5) * R * .01, ey + R * .02, R * .022);
  });
  c.fillStyle = 'rgba(0,0,0,.5)'; ell(c, cx, cy + R * .12, R * .06, R * .04);
  const mh = R * .34 * (1 + .12 * Math.sin(t * 25) * k);
  c.fillStyle = '#000'; ell(c, cx, cy + R * .5, R * .27, mh);
  c.fillStyle = '#cdc5a8';
  for (let i = -5; i <= 5; i++) {
    const tx = cx + i * R * .045, top = cy + R * .5 - mh * Math.sqrt(1 - (i / 6) ** 2), bot = cy + R * .5 + mh * Math.sqrt(1 - (i / 6) ** 2);
    c.beginPath(); c.moveTo(tx - R * .02, top); c.lineTo(tx + R * .02, top); c.lineTo(tx, top + R * (.08 + hash(i + 5) * .06)); c.fill();
    c.beginPath(); c.moveTo(tx - R * .02, bot); c.lineTo(tx + R * .02, bot); c.lineTo(tx, bot - R * (.07 + hash(i + 8) * .05)); c.fill();
  }
  c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(160,40,40,.5)'; c.fillRect(0, 0, w, h); c.restore();
  addNoise(c, w, h, .35);
  glitchSlices(c, w, h, Math.floor(k * 6));
}

/* o: {fig, look, grin, dark, red, noise, glitch, text, textEvil, flash} */
function drawScene(c, w, h, scene, t, o = {}) {
  if (scene === 'face') { drawFace(c, w, h, t, o.k ?? .3); }
  else (PAINT[scene] || PAINT.room)(c, w, h, t);
  if (o.dark) { c.fillStyle = `rgba(0,0,0,${o.dark})`; c.fillRect(0, 0, w, h); }
  if (o.fig && scene !== 'face') {
    const p = FIGPOS[scene] || [.8, .7], f = o.fig;
    const x = lerp(p[0] * w, w * .5, f * f), feet = lerp(p[1] * h, h * 1.3, f), H = lerp(h * .28, h * 1.6, f);
    drawFigure(c, x, feet, H, o.look, o.grin, t);
  }
  if (o.red) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(255,${Math.round(255 - o.red * 230)},${Math.round(255 - o.red * 230)},1)`; c.fillRect(0, 0, w, h); c.restore(); }
  if (scene === 'live') {
    c.font = `bold ${h * .055}px monospace`; c.fillStyle = (t % 1.2 < .7) ? '#f00' : 'transparent'; c.fillText('● REC', w * .03, h * .09);
    c.fillStyle = 'rgba(220,255,220,.85)'; const d = new Date();
    c.fillText(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${d.toTimeString().slice(0, 8)}`, w * .55, h * .09);
    c.fillText('CAM 02 · 你的房间', w * .03, h * .95);
  }
  const txt = o.textEvil ? ['救我', '别看', '回头', '它在', '看你'][(scene.length) % 5] : o.text;
  if (txt) {
    c.save(); c.font = `900 ${h * .17}px "Microsoft YaHei","PingFang SC",sans-serif`; c.lineJoin = 'round';
    c.lineWidth = h * .03; c.strokeStyle = '#000'; c.strokeText(txt, w * .05, h * .88);
    c.fillStyle = o.textEvil ? '#c00' : '#fff'; c.fillText(txt, w * .05, h * .88); c.restore();
  }
  if (o.noise) addNoise(c, w, h, o.noise);
  if (o.glitch) glitchSlices(c, w, h, o.glitch);
}
const HS_OPTS = [
  {}, {},
  { fig: .2, dark: .12, noise: .06 },
  { fig: .42, dark: .42, noise: .14, red: .12, textEvil: true },
  { fig: .82, dark: .6, noise: .22, red: .4, grin: true, textEvil: true, glitch: 2 },
];

/* =========================================================
   HOME / GRID
   ========================================================= */
const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
function chOf(v) { return CHANNELS[v.ch]; }
function titleOf(v) {
  if (S.finale) return '我看到你了';
  if (v.live) return v.title;
  if (v.hs === 0) return v.title;
  const t = ALT[v.id][v.hs - 1];
  return v.hs >= 4 ? zalgo(t, 2) : t;
}
function metaOf(v) {
  const hs = S.finale ? 5 : v.hs;
  const views = v.live ? v.views : [`${v.views}次观看`, v.id % 3 === 0 ? '1 次观看' : `${v.views}次观看`, '0 次观看', '1 人正在观看', '你', '你'][hs];
  const ago = v.live ? '直播中' : [v.ago, v.ago, '刚刚', nowStr(), '现在', '一直'][hs];
  const dur = v.live ? 'LIVE' : [v.dur, v.dur, '66:66', '--:--', '∞', '∞'][hs];
  const ch = hs >= 4 ? '它' : chOf(v).name;
  return { views, ago, dur, ch };
}
function lookFor(v, cv) {
  const r = cv.getBoundingClientRect(); const p = FIGPOS[v.scene] || [.8, .6];
  const dx = mouse.x - (r.left + r.width * p[0]), dy = mouse.y - (r.top + r.height * .45);
  const d = Math.hypot(dx, dy) || 1; return { x: dx / d, y: dy / d };
}
function thumbOpts(v, extra) {
  if (S.finale) return { k: .2 };
  const o = Object.assign({}, HS_OPTS[Math.min(4, v.hs)], { text: v.thumb }, extra || {});
  if (v.live) Object.assign(o, { fig: .45, noise: .25, dark: .1, textEvil: false, text: '' });
  return o;
}
function drawThumb(v, t = 0, extra) {
  if (!v.ctx) return;
  const o = thumbOpts(v, extra); o.look = lookFor(v, v.cv);
  drawScene(v.ctx, v.cv.width, v.cv.height, S.finale ? 'face' : v.scene, t, o);
}
function buildCard(v) {
  const el = document.createElement('div'); el.className = 'card';
  el.innerHTML = `<div class="thumb"><canvas width="480" height="270"></canvas><span class="dur"></span></div>
  <div class="meta"><div class="ch-av"></div><div class="info"><h3 class="title"></h3><div class="ch-name"></div><div class="stats"></div></div></div>`;
  v.el = el; v.cv = el.querySelector('canvas'); v.ctx = v.cv.getContext('2d');
  let raf = 0, t0 = 0, hoverBumped = 0;
  el.addEventListener('mouseenter', () => {
    if (Date.now() - hoverBumped > 4000) { hoverBumped = Date.now(); bump(.4); }
    // a one-frame flash of something that shouldn't be there
    const flash = S.stage >= 1 && v.hs < 3 && Math.random() < (S.stage === 1 ? .25 : .4);
    t0 = performance.now();
    const loop = now => {
      const t = (now - t0) / 1000, el2 = now - t0;
      drawThumb(v, t, flash && el2 > 600 && el2 < 690 ? { fig: .55, dark: .35, noise: .2 } : null);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  });
  el.addEventListener('mouseleave', () => { cancelAnimationFrame(raf); drawThumb(v, 0); });
  el.addEventListener('click', () => openWatch(v));
  refreshCard(v);
  return el;
}
function refreshCard(v, anim) {
  if (!v.el) return;
  const m = metaOf(v), ch = chOf(v);
  const tEl = v.el.querySelector('.title');
  tEl.textContent = titleOf(v);
  v.el.querySelector('.ch-name').textContent = m.ch;
  v.el.querySelector('.stats').textContent = v.live ? m.views : `${m.views} · ${m.ago}`;
  const d = v.el.querySelector('.dur'); d.textContent = m.dur; d.classList.toggle('live', !!v.live);
  const av = v.el.querySelector('.ch-av');
  const hs = S.finale ? 5 : v.hs;
  av.style.background = hs >= 4 ? '#2a0000' : hs >= 3 ? '#333' : ch.color;
  av.textContent = hs >= 4 ? '' : m.ch[0];
  if (anim) { tEl.classList.remove('glitching'); void tEl.offsetWidth; tEl.classList.add('glitching'); }
  drawThumb(v, 0);
}
let currentFilter = '全部', searchQuery = '';
function visibleVideos() {
  let list = VIDEOS.slice();
  if (S.stage >= 3 || S.finale) list.unshift(LIVE);
  if (currentFilter === '你') return [LIVE];
  if (currentFilter !== '全部' && currentFilter !== '最近上传') list = list.filter(v => v.cat === currentFilter || v.live);
  if (searchQuery) {
    if (S.stage >= 2) list = list.filter(v => v.live || v.hs >= 2);
    else list = list.filter(v => (v.title + chOf(v).name + v.cat).toLowerCase().includes(searchQuery.toLowerCase()));
  }
  return list;
}
function renderGrid() {
  const g = $('#grid'); g.innerHTML = '';
  visibleVideos().forEach(v => { if (!v.el) buildCard(v); g.appendChild(v.el); refreshCard(v); });
}
function setBanner(html) { $('#banner').innerHTML = html ? `<div class="bn">${html}</div>` : ''; }

/* chips + sidebar */
const CHIPS = ['全部', '游戏', '音乐', '美食', '萌宠', '旅行', '生活', '科技', '健身', '直播', '最近上传'];
function renderChips() {
  const c = $('#chips'); c.innerHTML = '';
  let chips = CHIPS.slice();
  if (S.finale) chips = chips.map(() => '你');
  else if (S.stage >= 3) chips = ['全部', '你', ...chips.slice(1).map(x => x === '直播' ? '直播（你）' : x)];
  else if (S.stage >= 2) chips = chips.map(x => x === '直播' ? '直播（1）' : x);
  chips.forEach((name, i) => {
    const b = document.createElement('button'); b.className = 'chip' + (name === currentFilter || (i === 0 && currentFilter === '全部') ? ' on' : '');
    b.textContent = name;
    b.onclick = () => {
      bump(1.5);
      currentFilter = name.startsWith('直播') ? '直播' : name; searchQuery = '';
      if (currentFilter === '直播' && S.stage < 3) { setBanner(S.stage >= 2 ? '现在有 1 个直播。它只为你一个人播。' : '当前没有正在进行的直播。'); }
      else setBanner('');
      renderChips(); renderGrid();
    };
    c.appendChild(b);
  });
}
const NAV = [['home', '首页'], ['shorts', '短视频'], ['subs', '订阅'], null, ['history', '历史记录'], ['later', '稍后观看'], ['like', '赞过的视频']];
const NAV_ALT = { 3: { '历史记录': '你的历史', '稍后观看': '没有以后了', '赞过的视频': '它赞过的你' }, 4: { '首页': '不是家', '短视频': '短暂的', '订阅': '被订阅', '历史记录': '你的历史', '稍后观看': '没有以后了', '赞过的视频': '它赞过的你' } };
function renderSidebar() {
  const sb = $('#sidebar'); let h = '';
  NAV.forEach((n, i) => {
    if (!n) { h += '<div class="nav-sep"></div>'; return; }
    let label = n[1];
    if (S.finale) label = '你'; else if (NAV_ALT[S.stage] && NAV_ALT[S.stage][label]) label = NAV_ALT[S.stage][label];
    h += `<div class="nav-item ${i === 0 ? 'on' : ''}" data-nav="${n[1]}">${svg(n[0])}<span>${label}</span></div>`;
  });
  h += '<div class="nav-sep"></div><div class="nav-title">订阅</div>';
  Object.entries(CHANNELS).forEach(([k, c]) => {
    if (k === 'it' && S.stage < 3 && !S.finale) return;
    const name = S.stage >= 4 || S.finale ? '它' : c.name;
    h += `<div class="nav-item nav-ch"><div class="mini-av" style="background:${S.stage >= 4 ? '#2a0000' : c.color}"></div><span>${name}</span></div>`;
  });
  sb.innerHTML = h;
  sb.querySelectorAll('.nav-item').forEach(el => el.onclick = () => {
    bump(1.5);
    if (el.dataset.nav === '首页') { goHome(); return; }
    const msgs = [['暂无更多内容', '登录后即可查看'], ['暂无更多内容', '这里好像少了点什么'], ['你的记录已被其他人查看过', '有 1 位访客正在浏览你的记录'], ['记录：你 · 你 · 你 · 你 · 你', '你 03:13 观看了「你的房间」'], ['没有用的', '它已经看过所有内容了']];
    toast(pick(msgs[Math.min(4, S.stage)]));
  });
}

/* notifications */
let badgeN = 3;
function notifs() {
  const base = [['阿杰的厨房 上传了：10分钟搞定！超简单的番茄炒蛋', '1 周前'], ['喵星人日记 上传了：我家猫第一次见到黄瓜的反应😂', '3 天前'], ['走遍世界 正在直播：冰岛黑沙滩', '2 小时前']];
  if (S.finale) return Array.from({ length: 12 }, () => ['它 上传了：你', '现在']);
  if (S.stage >= 4) return Array.from({ length: 10 }, () => [pick(['它 正在看着你', '它 回复了你：我看到你了', '它 就在你身后', '它 订阅了你']), '现在']);
  const n = base.slice();
  if (S.stage >= 1) n.unshift(['小雨的日常 上传了：[无标题]', '刚刚']);
  if (S.stage >= 2) n.unshift(['未知频道 订阅了你', '刚刚'], ['有人回复了你：你还在吗？', '刚刚']);
  if (S.stage >= 3) n.unshift(['它 上传了：你的房间（直播中）', nowStr()], ['它 正在看着你', '现在']);
  return n;
}
function renderNotifs() {
  const p = $('#notifPanel');
  p.innerHTML = '<h4>通知</h4>' + notifs().map(([a, b]) => `<div class="notif"><span class="dot"></span><div>${a}<small>${b}</small></div></div>`).join('');
}
function setBadge(n) { badgeN = n; $('#badge').textContent = n > 99 ? '99+' : n; }

/* =========================================================
   WATCH PAGE / PLAYER
   ========================================================= */
const pcv = $('#playerCanvas'), pctx = pcv.getContext('2d');
const PL = { v: null, raf: 0, t: 0, prog: 0, playing: false, last: 0, buffer: 0, faceUntil: 0, staticUntil: 0, subT: 3, subUntil: 0, liked: false };
const parseDur = d => d.split(':').reduce((a, b) => a * 60 + +b, 0) || 600;
const fmt = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`; };

function openWatch(v) {
  audio();
  S.plays++; bump(v.live ? 12 : 7);
  if (S.finale) v = Object.assign({}, v, { scene: 'face' });
  PL.v = v; PL.t = 0; PL.prog = 0; PL.buffer = 0; PL.subT = 3; PL.liked = false; PL.faceUntil = 0; PL.staticUntil = 0;
  $('#layout').style.display = 'none'; $('#watch').style.display = ''; window.scrollTo(0, 0);
  $('#backBtn').style.transform = ''; fleeCount = 0;
  const m = metaOf(v), ch = chOf(v);
  $('#wTitle').textContent = titleOf(v);
  $('#wCh').textContent = m.ch;
  $('#wSubs').textContent = S.stage >= 4 || S.finale ? '1 位订阅者：你' : S.stage >= 2 ? `${ch.subs}位订阅者（-${Math.floor(rand(10, 99))}）` : `${ch.subs}位订阅者`;
  const av = $('#wAv'); av.style.background = S.stage >= 3 ? '#2a0000' : ch.color; av.textContent = S.stage >= 4 ? '' : m.ch[0];
  $('#subBtn').textContent = '订阅'; $('#subBtn').classList.remove('on');
  $('#likeBtn').classList.remove('on');
  $('#likeCount').textContent = S.finale || S.stage >= 4 ? '它' : S.stage >= 2 ? '666' : (1 + (v.id * 37 % 90) / 10).toFixed(1) + '万';
  let desc = `${m.views} · ${m.ago}\n感谢观看！喜欢的话记得点赞、订阅、打开小铃铛 🔔\n#${v.cat} #日常 #推荐`;
  if (S.stage >= 2) desc += '\n\n[本视频的部分片段无法解释]';
  if (S.stage >= 3) desc = `上传者：它\n上传时间：${nowStr()}\n地点：你的房间\n\n它一直在等你点开这个视频。`;
  if (S.stage >= 4 || S.finale) desc = zalgo('我看到你了 我看到你了 我看到你了 我看到你了 我看到你了', 3);
  $('#wDesc').textContent = desc;
  renderComments(v);
  renderRecs(v);
  PL.playing = true; $('#playBtn').innerHTML = svg('pause');
  startMusic();
  cancelAnimationFrame(PL.raf); PL.last = 0; PL.raf = requestAnimationFrame(playerFrame);
}
function goHome() {
  cancelAnimationFrame(PL.raf); stopMusic(); PL.v = null;
  $('#watch').style.display = 'none'; $('#layout').style.display = '';
  $('#subtitle').style.display = 'none';
  searchQuery = ''; currentFilter = '全部';
  renderChips(); renderSidebar(); renderGrid();
  if (S.finale) afterlifeBanner(); else if (S.stage < 3) setBanner('');
}
function showSub(text, ms = 2600) {
  const s = $('#subtitle'); s.textContent = fill(text); s.style.display = 'block'; PL.subUntil = performance.now() + ms;
}
function playerLook() {
  const r = pcv.getBoundingClientRect(); const dx = mouse.x - (r.left + r.width / 2), dy = mouse.y - (r.top + r.height * .4);
  const d = Math.hypot(dx, dy) || 1; return { x: dx / d, y: dy / d };
}
function playerFrame(ts) {
  const dt = PL.last ? Math.min(.1, (ts - PL.last) / 1000) : 0; PL.last = ts;
  const v = PL.v; if (!v) return;
  const s = v.scene === 'live' ? 4 : S.stage, now = performance.now();
  if (PL.playing) {
    if (PL.buffer > 0) { PL.buffer -= dt; }
    else {
      PL.t += dt;
      PL.prog = s >= 3 && !S.finale ? Math.max(0, PL.prog + (PL.t < 2 ? dt : -dt * .7)) : PL.prog + dt;
      if (s === 1 && Math.random() < dt * .06) PL.prog += 30;
      // random events
      if (s >= 2 && Math.random() < dt * (s >= 4 ? .4 : .14)) { PL.staticUntil = now + rand(70, 320); noiseBurst(.25, .12, 2000); }
      if (s >= 4 && Math.random() < dt * .35) { PL.faceUntil = now + rand(80, 160); }
      if (s === 2 && Math.random() < dt * .05) { PL.buffer = rand(1.5, 3); showSub(pick(SUBS[2]), 2500); }
      PL.subT -= dt;
      if (PL.subT <= 0 && (s >= 3 || v.scene === 'live' || S.finale)) {
        PL.subT = rand(4, 7);
        showSub(S.finale ? '你现在是我们的一部分了。' : pick(v.scene === 'live' ? SUBS.live : SUBS[Math.min(4, s)]));
        if (s >= 4 && Math.random() < .4) whisper(pick(['我看到你了', '回头', '让我进来']));
      }
    }
  }
  if (now > PL.subUntil) $('#subtitle').style.display = 'none';
  $('#spinner').style.display = PL.buffer > 0 ? 'block' : 'none';

  const W = 960, H = 540, t = PL.t;
  let o = {};
  if (S.finale) o = { k: .25 + Math.min(.6, t * .03) };
  else if (v.scene === 'live') o = { fig: clamp(.12 + t * .028, 0, .97), dark: .1, noise: .25, red: S.stage >= 4 ? .3 : 0, grin: t > 14 };
  else if (s === 1) o = (t % 9 > 6 && t % 9 < 6.09) ? { fig: .38, dark: .2 } : {};
  else if (s === 2) o = { fig: .15 + Math.min(.18, t * .005), dark: .15, noise: .07 };
  else if (s === 3) o = { fig: clamp(.28 + t * .02, 0, .86), dark: .5, noise: .15, red: .14, textEvil: true };
  else if (s >= 4) o = { fig: .9, dark: .62, noise: .25, red: .42, grin: true, glitch: 3, textEvil: true };
  o.look = playerLook();
  if (now < PL.staticUntil) drawStatic(pctx, W, H);
  else if (now < PL.faceUntil) drawFace(pctx, W, H, t, .7);
  else drawScene(pctx, W, H, v.scene, t, o);

  const dur = parseDur(v.dur);
  $('#bar').style.width = (S.finale ? 99 : clamp(PL.prog / dur * 100, 0, 100)) + '%';
  $('#timeLbl').textContent = `${fmt(PL.prog)} / ${S.finale || s >= 4 ? '∞' : v.live ? '直播' : v.dur}`;
  PL.raf = requestAnimationFrame(playerFrame);
}
function renderComments(v) {
  const list = $('#commentList'); list.innerHTML = '';
  let cm = [];
  const seed = v.id;
  for (let i = 0; i < 6; i++) cm.push(NORMAL_CMTS[(seed * 3 + i * 7) % NORMAL_CMTS.length]);
  const s = S.finale ? 4 : v.live ? Math.max(3, S.stage) : S.stage;
  if (s >= 1) cm.splice(1, 0, ...CREEPY_CMTS[1].slice(0, 1 + (seed % 2)));
  if (s >= 2) { cm.splice(0, 2); cm.splice(1, 0, ...CREEPY_CMTS[2].slice(0, 3)); }
  if (s >= 3) { cm = cm.slice(0, 2).concat(CREEPY_CMTS[3]); }
  if (s >= 4) { cm = Array.from({ length: 14 }, () => pick(CREEPY_CMTS[4])); }
  cm.forEach(([n, t], i) => addComment(n, fill(t), s >= 3 && n === '它', i));
  $('#cCount').textContent = s >= 4 ? '∞ 条评论' : s >= 3 ? '1 条评论（只有你）' : `${cm.length * 17 + seed * 3} 条评论`;
}
function addComment(name, text, evil, i = 0, prepend) {
  const el = document.createElement('div'); el.className = 'cmt';
  const color = evil || name === '它' ? '#200' : name === '你' ? '#7b5cd6' : `hsl(${(name.charCodeAt(0) * 47) % 360},55%,50%)`;
  const ago = name === '它' ? '现在' : name === '你' ? '刚刚' : ['2 天前', '5 小时前', '1 周前', '3 天前', '刚刚'][i % 5];
  el.innerHTML = `<div class="ch-av" style="background:${color}">${name === '它' ? '' : name[0]}</div><div><b>@${name}</b><span class="t">${ago}</span><p></p><div class="act">👍 ${name === '它' ? '' : Math.floor(hash(i + name.length) * 900)} &nbsp; 回复</div></div>`;
  el.querySelector('p').textContent = text;
  const list = $('#commentList');
  if (prepend) list.prepend(el); else list.appendChild(el);
  return el;
}
function renderRecs(cur) {
  const r = $('#recList'); r.innerHTML = '';
  const list = (S.stage >= 3 ? [LIVE] : []).concat(VIDEOS.filter(v => v !== cur && v.id !== cur.id));
  list.forEach(v => {
    const el = document.createElement('div'); el.className = 'rec';
    const m = metaOf(v);
    el.innerHTML = `<canvas width="336" height="188"></canvas><div><div class="title"></div><div class="ch-name">${m.ch}</div><div class="stats">${m.views}</div></div>`;
    el.querySelector('.title').textContent = titleOf(v);
    const cv = el.querySelector('canvas'), o = thumbOpts(v); o.look = { x: 1, y: 0 };
    drawScene(cv.getContext('2d'), 336, 188, S.finale ? 'face' : v.scene, 1, o);
    el.onclick = () => openWatch(v);
    r.appendChild(el);
  });
}

/* player controls */
$('#playBtn').onclick = e => {
  e.stopPropagation(); bump(1);
  PL.playing = !PL.playing; $('#playBtn').innerHTML = svg(PL.playing ? 'pause' : 'play');
  if (PL.playing) startMusic(); else stopMusic();
  if (!PL.playing && (S.stage >= 3 || (PL.v && PL.v.live))) {
    setTimeout(() => { if (!PL.v) return; PL.playing = true; $('#playBtn').innerHTML = svg('pause'); startMusic(); toast('你不能暂停。'); }, 1300);
  }
};
pcv.onclick = () => $('#playBtn').click();
$('#fsBtn').onclick = e => { e.stopPropagation(); const p = $('#player'); if (document.fullscreenElement) document.exitFullscreen(); else p.requestFullscreen && p.requestFullscreen(); };
$('#progress').onclick = e => {
  e.stopPropagation(); bump(1); if (!PL.v) return;
  const r = e.currentTarget.getBoundingClientRect(); PL.prog = (e.clientX - r.left) / r.width * parseDur(PL.v.dur);
  if (S.stage >= 2) { PL.staticUntil = performance.now() + 400; noiseBurst(.4, .15); }
};
$('#likeBtn').onclick = () => {
  S.likes++; bump(4);
  const b = $('#likeBtn'); b.classList.toggle('on');
  if (S.stage >= 4) { $('#likeCount').textContent = '它也喜欢你'; return; }
  if (S.stage >= 2) { $('#likeCount').textContent = String(666 + (b.classList.contains('on') ? -1 : 0)); if (S.stage >= 3) toast('它注意到你点赞了。'); return; }
  const n = parseFloat($('#likeCount').textContent); $('#likeCount').textContent = (n + (b.classList.contains('on') ? .1 : -.1)).toFixed(1) + '万';
};
$('#dislikeBtn').onclick = () => { bump(3); if (S.stage >= 2) toast(S.stage >= 3 ? '它不喜欢被讨厌。' : '感谢反馈'); };
$('#shareBtn').onclick = () => { bump(3); toast(S.stage >= 3 ? '不要把它带给别人。' : S.stage >= 1 ? '链接已复制（链接指向：你的房间）' : '链接已复制到剪贴板'); };
$('#subBtn').onclick = () => {
  bump(5); const b = $('#subBtn');
  b.classList.toggle('on'); b.textContent = b.classList.contains('on') ? '已订阅' : '订阅';
  if (b.classList.contains('on')) toast(S.stage >= 4 ? '你无法取消订阅它。' : S.stage >= 3 ? '它 也订阅了你。' : S.stage >= 2 ? '已订阅。有人同时订阅了你。' : '订阅成功！');
};
let fleeCount = 0;
$('#backBtn').onmouseenter = e => {
  if (S.stage >= 4 && !S.finale && fleeCount < 3) {
    fleeCount++; e.target.style.transform = `translate(${rand(100, 500)}px, ${rand(-10, 30)}px)`;
    if (fleeCount === 3) toast('……好吧，你可以走。暂时。');
  }
};
$('#backBtn').onclick = () => { bump(1); goHome(); };
$('#commentForm').onsubmit = e => {
  e.preventDefault();
  const inp = $('#commentInput'); const text = inp.value.trim(); if (!text) return;
  inp.value = ''; S.comments++; bump(6);
  addComment('你', text, false, 0, true);
  const s = S.stage;
  setTimeout(() => {
    let name, reply;
    if (S.finale) { name = '它'; reply = '我们一直都在一起。'; }
    else if (s === 0) { name = PL.v ? chOf(PL.v).name : '博主'; reply = pick(['谢谢支持❤️', '感谢观看～', '哈哈谢谢！下期见']); }
    else if (s === 1) { name = PL.v ? chOf(PL.v).name : '博主'; reply = '谢谢……你能看到它吗？'; }
    else if (s === 2) { name = '???'; reply = `你不该留下痕迹的。「${text}」……我记下了。`; }
    else if (s === 3) { name = '它'; reply = `「${text}」 —— ${nowStr()}，来自你的房间。`; }
    else { name = '它'; reply = [...text].reverse().join('') + ' ' + '我看到你了'; whisper(text, .05, .5); }
    const el = addComment(name, reply, s >= 3, 4, true);
    if (s >= 2) { el.classList.add('glitching'); }
  }, 1500 + Math.random() * 1500);
};
// at the end, the comment box starts typing by itself
$('#commentInput').addEventListener('focus', () => {
  if (S.stage < 4 || S.finale) return;
  const inp = $('#commentInput'), msg = '我能看到你'; let i = 0;
  const iv = setInterval(() => { if (i >= msg.length || document.activeElement !== inp) return clearInterval(iv); inp.value += msg[i++]; }, 320);
});

/* =========================================================
   HEADER INTERACTIONS
   ========================================================= */
const SUGG = ['猫咪搞笑合集', '番茄炒蛋做法', '冰岛极光', 'lofi 学习音乐', '新手机测评', '在家健身', '露营vlog', '街头小吃'];
function suggestions(q) {
  if (S.finale) return ['我看到你了', '我看到你了', '我看到你了'];
  if (S.stage >= 4) return ['回头', '回头', '它在我后面', '我看到你了'];
  if (S.stage >= 3) return ['救救我', '它在我后面', '怎么离开这个网站', '为什么关不掉'];
  let l = SUGG.filter(s => !q || s.includes(q)).slice(0, 5);
  if (!l.length) l = SUGG.slice(0, 4);
  if (S.stage >= 2) l = l.slice(0, 3).concat(['怎么让它停下来', '半夜听到敲墙声', '感觉一直被人看着']);
  else if (S.stage >= 1) l = l.concat(['半夜猫盯着墙角']);
  return l;
}
function showSuggest() {
  const box = $('#suggest'), q = $('#searchInput').value.trim();
  box.innerHTML = suggestions(q).map(s => `<div>🔍 ${s}</div>`).join(''); box.style.display = 'block';
  box.querySelectorAll('div').forEach(d => d.onmousedown = () => { $('#searchInput').value = d.textContent.slice(3); $('#searchForm').requestSubmit(); });
}
$('#searchInput').addEventListener('focus', showSuggest);
$('#searchInput').addEventListener('input', () => { showSuggest(); if (Math.random() < .3) bump(.3); });
$('#searchInput').addEventListener('blur', () => setTimeout(() => $('#suggest').style.display = 'none', 150));
$('#searchForm').onsubmit = e => {
  e.preventDefault(); const q = $('#searchInput').value.trim(); if (!q) return;
  bump(5); $('#suggest').style.display = 'none'; $('#searchInput').blur();
  if (PL.v) goHome();
  searchQuery = q; currentFilter = '全部';
  const safe = q.replace(/[<>&]/g, '');
  if (S.finale) setBanner(`没有「${safe}」。只有你。`);
  else if (S.stage >= 3) setBanner(`没有找到「${safe}」。<br>但是我们找到了你。`);
  else if (S.stage >= 2) setBanner(`「${safe}」的搜索结果：0 条。<br><span class="muted">为你推荐了一些……别的东西。</span>`);
  else setBanner(`「${safe}」的搜索结果`);
  renderChips(); renderGrid();
};
$('#logo').onclick = () => { bump(1); goHome(); };
$('#menuBtn').onclick = () => { bump(1); const sb = $('#sidebar'); sb.style.display = sb.style.display === 'none' ? '' : 'none'; };
$('#uploadBtn').onclick = () => {
  bump(3);
  toast(S.finale ? '正在上传：你.mp4' : S.stage >= 3 ? '不需要上传。我们一直在录。' : S.stage >= 2 ? '上传失败：已存在一个名为「你」的视频' : '上传功能维护中，请稍后再试');
};
$('#bellBtn').onclick = e => {
  e.stopPropagation(); bump(2);
  const p = $('#notifPanel'); const open = p.style.display === 'block';
  if (!open) { renderNotifs(); setBadge(S.stage >= 4 ? badgeN + 13 : 0); }
  p.style.display = open ? 'none' : 'block';
};
document.addEventListener('click', e => { if (!e.target.closest('#notifPanel') && !e.target.closest('#bellBtn')) $('#notifPanel').style.display = 'none'; });
$('#avatar').onclick = () => {
  bump(2);
  const os = /Windows/.test(navigator.userAgent) ? 'Windows' : /Mac/.test(navigator.userAgent) ? 'Mac' : /Android/.test(navigator.userAgent) ? 'Android' : /iPhone|iPad/.test(navigator.userAgent) ? 'iPhone' : '电脑';
  const m = [
    '访客模式：登录以同步观看记录',
    S.visits > 1 ? '欢迎回来，访客。这是你第 ' + S.visits + ' 次来了。' : '访客模式：登录以同步观看记录',
    '你好，访客。我们知道你不是第一次来。',
    `你好，正在用 ${os} 的人。你的屏幕是 ${screen.width}×${screen.height}。`,
    '你不需要登录了。我们已经认识你了。',
  ];
  toast(S.finale ? '这是你现在的样子。' : m[Math.min(4, S.stage)]);
};

/* =========================================================
   GLOBAL INTERACTION TRACKING
   ========================================================= */
let moveAcc = 0, lastEyeDraw = 0;
document.addEventListener('mousemove', e => {
  moveAcc += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
  mouse.x = e.clientX; mouse.y = e.clientY;
  if (moveAcc > 4000) { moveAcc = 0; bump(.4); }
  // eyes in thumbnails follow the cursor
  if (S.stage >= 2 && performance.now() - lastEyeDraw > 90 && $('#watch').style.display === 'none') {
    lastEyeDraw = performance.now();
    VIDEOS.concat(LIVE).forEach(v => { if (v.el && (v.hs >= 2 || v.live) && v.el.isConnected && !v.el.matches(':hover')) drawThumb(v, 0); });
  }
});
document.addEventListener('click', () => { audio(); S.clicks++; bump(1.2); }, true);
document.addEventListener('scroll', () => { if (Math.random() < .05) bump(.3); }, { passive: true });
document.addEventListener('contextmenu', e => { if (S.stage >= 3) { e.preventDefault(); toast(S.stage >= 4 ? '没用的。' : '右键是没有用的。'); bump(2); } });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (S.stage >= 2) document.title = S.stage >= 3 ? '别走' : '(1) 你还在吗？'; return; }
  restoreTitle();
  if (S.finale) toast('我还在这里。');
  else if (S.stage >= 3) { toast('你刚才去哪了？我一直在这里等你。'); bump(3); }
  else if (S.stage >= 2) toast('欢迎回来。刚才有人替你继续看了。');
});
function restoreTitle() { document.title = S.finale ? '你' : S.stage >= 4 ? '我看到你了' : '瞬看 - 发现你喜欢的视频'; }
// passive escalation while engaged
setInterval(() => { if (lastAct && Date.now() - lastAct < 20000) bump(.6); }, 5000);

/* ghost cursor (someone else is here) */
const ghost = { x: 0, y: 0, on: false };
function ghostLoop() {
  if (ghost.on) {
    ghost.x = lerp(ghost.x, mouse.x - 40, .04); ghost.y = lerp(ghost.y, mouse.y + 30, .04);
    $('#ghostCursor').style.transform = `translate(${ghost.x}px,${ghost.y}px)`;
  }
  requestAnimationFrame(ghostLoop);
}
ghostLoop();

/* fullscreen noise layer */
const fxn = $('#fx-noise'), fxc = fxn.getContext('2d');
setInterval(() => { if (S.stage >= 3 || S.finale) { fxc.drawImage(pick(NOISE), -rand(0, 60), -rand(0, 60), 300, 300); } }, 90);

function addDrips(n) {
  const d = $('#fx-drips');
  for (let i = 0; i < n; i++) {
    const el = document.createElement('div'); el.className = 'drip';
    const w = rand(3, 11);
    el.style.left = rand(0, 100) + 'vw'; el.style.width = w + 'px';
    el.style.setProperty('--h', rand(30, 340) + 'px'); el.style.setProperty('--d', rand(6, 24) + 's');
    el.style.animationDelay = rand(0, 10) + 's';
    d.appendChild(el);
  }
}
function fxClass(cls, ms) { const a = $('#app'); a.classList.remove(cls); void a.offsetWidth; a.classList.add(cls); setTimeout(() => a.classList.remove(cls), ms); }

/* =========================================================
   STAGES
   ========================================================= */
function enterStage(s, silent) {
  S.stage = s;
  if (s >= 5) { finale(); return; }
  document.body.className = 's' + s;
  renderChips(); renderSidebar();
  if (s >= 2) setDrone([0, 0, .035, .08, .15][s], s >= 4);
  if (s >= 3) {
    ghost.on = true; $('#ghostCursor').style.display = 'block';
    if ($('#watch').style.display === 'none') renderGrid();
  }
  if (s >= 4) { addDrips(silent ? 40 : 25); startHeartbeat(); restoreTitle(); }
  if (silent) return;
  switch (s) {
    case 1:
      document.title = '(1) 有人在看你 - 瞬看'; setTimeout(restoreTitle, 1400);
      setBadge(badgeN + 1);
      break;
    case 2:
      toast('系统提示：部分视频暂时无法正常显示');
      fxClass('flicker', 400); setBadge(badgeN + 2);
      break;
    case 3:
      toast('检测到夜间环境，已为你自动开启深色模式 🌙', 4000);
      setBanner(`你今天已经观看了 ${Math.max(1, Math.round((Date.now() - S.first) / 60000))} 分钟。现在是 ${nowStr()}。<br>该休息了。<b>你身后的人也这么觉得。</b>`);
      fxClass('flicker', 400);
      break;
    case 4:
      fxClass('shake', 500); fxClass('invert', 120);
      noiseBurst(.6, .3, 1200);
      setTimeout(() => whisper('我看到你了', .05, .5), 400);
      setBanner('<b>我看到你了。</b>');
      setBadge(badgeN + 13);
      break;
  }
}

/* random haunting events */
function mutateOne() {
  const behind = VIDEOS.filter(v => v.hs < S.stage);
  if (!behind.length) return false;
  const v = pick(behind); v.hs = Math.min(S.stage, v.hs + 1);
  refreshCard(v, true);
  return true;
}
const EVENTS = {
  1: [
    () => mutateOne(),
    () => mutateOne(),
    () => { document.title = '(1) 有人在看你 - 瞬看'; setTimeout(restoreTitle, 1200); },
    () => setBadge(badgeN + 1),
  ],
  2: [
    () => mutateOne(), () => mutateOne(),
    () => fxClass('flicker', 400),
    () => { $('#searchInput').placeholder = '搜索：怎么离开这里'; setTimeout(() => $('#searchInput').placeholder = '搜索', 4000); },
    () => toast(pick(['小雨的日常 已经 312 天没有更新了', '有 1 位未知用户正在和你观看同一页面', '你的观看记录已同步至：未知设备'])),
    () => { setBadge(badgeN + 1); },
  ],
  3: [
    () => mutateOne(), () => mutateOne(),
    () => fxClass('flicker', 400),
    () => toast(pick([`现在是 ${nowStr()}。你身后很安静，对吧？`, '它刚刚看了你看过的所有视频。', '不要回头。', '有人在你的房间里观看此页面'])),
    () => { $('#logoText').textContent = '看你'; setTimeout(() => $('#logoText').textContent = '瞬看', 700); },
    () => { noiseBurst(.5, .06, 600); },
    () => { $('#searchInput').placeholder = '救救我'; },
  ],
  4: [
    () => { mutateOne(); mutateOne(); },
    () => fxClass('shake', 500),
    () => fxClass('invert', 90),
    () => whisper(pick(['我看到你了', '回头', '让我进来', '你跑不掉的']), .05, .5),
    () => toast(pick(['它 回复了你：我看到你了', '它 就在你身后', '回头', '回头', '我看到你了'])),
    () => { addDrips(6); },
    () => { window.scrollBy({ top: rand(-200, 300), behavior: 'smooth' }); },
    () => { $('#logoText').textContent = '看你'; },
    () => { setBadge(badgeN + 7); },
    () => { $('#searchInput').value = ''; let i = 0; const m = '我看到你了'; const iv = setInterval(() => { if (i >= m.length) return clearInterval(iv); $('#searchInput').value += m[i++]; }, 250); },
  ],
};
function hauntLoop() {
  if (!S.finale && S.stage >= 1 && EVENTS[S.stage]) pick(EVENTS[S.stage])();
  const base = [0, 9000, 6500, 4500, 2600][Math.min(4, S.stage)] || 9000;
  setTimeout(hauntLoop, base * rand(.6, 1.3));
}

/* =========================================================
   FINALE
   ========================================================= */
async function finale() {
  if (S.finale) return;
  S.finale = true; save();
  audio(); stopMusic(); cancelAnimationFrame(PL.raf); PL.v = null;
  try { speechSynthesis.cancel(); } catch (e) { }
  const F = $('#finale'), fc = $('#finaleCanvas'), ft = $('#finaleText'), c = fc.getContext('2d');
  fc.width = innerWidth; fc.height = innerHeight;
  F.style.display = 'block'; ft.textContent = '';
  // static
  let staticOn = true;
  const sloop = () => { if (!staticOn) return; drawStatic(c, fc.width, fc.height); requestAnimationFrame(sloop); };
  sloop(); noiseBurst(1.6, .25, 3000, 'lowpass');
  await sleep(1600); staticOn = false;
  c.fillStyle = '#000'; c.fillRect(0, 0, fc.width, fc.height);
  setDrone(.22, true);
  await sleep(1200);
  const mins = Math.max(1, Math.round((Date.now() - S.first) / 60000));
  const lines = [
    `你看了 ${S.plays} 个视频。`,
    `点击了 ${S.clicks} 次。`,
    `在这里待了 ${mins} 分钟。现在是 ${nowStr()}。`,
    '你一直以为，是你在看它们。',
    '……',
    '其实，一直是它们在看你。',
  ];
  for (const l of lines) {
    ft.textContent = '';
    for (const ch of l) { ft.textContent += ch; tone(rand(60, 90), .08, { type: 'square', vol: .03 }); await sleep(85); }
    if (l.length > 3) whisper(l, .1, .6, .7);
    await sleep(1500 + l.length * 60);
  }
  ft.textContent = '';
  await sleep(2200);  // silence before…
  // JUMPSCARE
  screech(1.6);
  const t0 = performance.now();
  await new Promise(res => {
    const loop = now => {
      const k = (now - t0) / 1500; if (k >= 1) return res();
      drawFace(c, fc.width, fc.height, k * 3, .5 + k * .8);
      if (Math.random() < .2) { c.globalCompositeOperation = 'difference'; c.fillStyle = '#fff'; c.fillRect(0, 0, fc.width, fc.height); c.globalCompositeOperation = 'source-over'; }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  c.fillStyle = '#000'; c.fillRect(0, 0, fc.width, fc.height);
  await sleep(2500);
  ft.style.color = '#a00'; ft.textContent = '感谢观看。';
  await sleep(2200);
  ft.textContent = '现在，轮到你上传了。'; whisper('现在，轮到你了', .05, .5);
  await sleep(2800);
  F.style.display = 'none'; ft.style.color = '';
  afterlife(false);
}
let uploadPct = 61, leaveTries = 0;
function afterlifeBanner() {
  setBanner(`<b>正在上传：你.mp4</b> &nbsp; <span id="upPct">${uploadPct}%</span><div class="upload-bar"><div id="upBar" style="width:${uploadPct}%"></div></div>
  <div class="muted small" style="margin-top:8px">上传完成后，你将出现在别人的首页上。<a id="leave">离开</a></div>`);
  $('#leave').onclick = e => {
    e.stopPropagation(); leaveTries++;
    if (leaveTries === 1) toast('你离不开的。');
    else if (leaveTries === 2) toast('……你真的想走吗？');
    else { toast('好吧。我们会想你的。下次见。'); setTimeout(() => { try { localStorage.removeItem(KEY); } catch (e) { } location.href = location.pathname + '?reset'; }, 1800); }
  };
}
function afterlife(returning) {
  document.body.className = 's5';
  $('#logoText').textContent = '看你'; restoreTitle();
  const fc = document.createElement('canvas'); fc.width = fc.height = 128; drawFace(fc.getContext('2d'), 128, 128, 0, 0);
  $$('.avatar').forEach(a => { a.style.backgroundImage = `url(${fc.toDataURL()})`; a.textContent = ''; });
  VIDEOS.forEach(v => v.hs = 4);
  ghost.on = true; $('#ghostCursor').style.display = 'block';
  if (!$('#fx-drips').children.length) addDrips(50);
  setDrone(.2, true); startHeartbeat();
  setBadge(666);
  goHome();
  setInterval(() => {
    if (uploadPct < 99) { uploadPct += 1; const p = $('#upPct'), b = $('#upBar'); if (p) { p.textContent = uploadPct + '%'; b.style.width = uploadPct + '%'; } }
  }, 2500);
  // the faces in the thumbnails breathe
  setInterval(() => { if ($('#watch').style.display === 'none') VIDEOS.concat(LIVE).forEach(v => { if (v.el && v.el.isConnected && Math.random() < .3) drawThumb(v, Math.random()); }); }, 700);
  if (returning) setTimeout(() => toast('你回来了。我们一直在等你。', 5000), 800);
}

/* =========================================================
   BOOT
   ========================================================= */
(function boot() {
  renderChips(); renderSidebar(); renderGrid(); setBadge(3);
  if (S.finale) { S.stage = 5; afterlife(true); }
  else {
    const target = stageOf(S.level);
    if (target >= 5) { S.level = 99; }
    for (let s = 1; s <= Math.min(4, stageOf(S.level)); s++) enterStage(s, true);
    VIDEOS.forEach(v => { v.hs = Math.max(0, S.stage - (v.id % 2)); });
    renderGrid();
    if (S.stage >= 3) setBanner(`你回来了。现在是 ${nowStr()}。<br><b>我们没有关灯。</b>`);
    else if (S.visits > 1 && S.stage >= 1) setTimeout(() => toast('欢迎回来。我们一直在等你。'), 1500);
  }
  // audio needs a gesture; resume drone once user interacts
  document.addEventListener('pointerdown', function once() {
    audio();
    if (S.finale) setDrone(.2, true);
    else if (S.stage >= 2) setDrone([0, 0, .035, .08, .15][S.stage], S.stage >= 4);
    document.removeEventListener('pointerdown', once);
  });
  setTimeout(hauntLoop, 5000);
  window.addEventListener('resize', () => { const fc = $('#finaleCanvas'); fc.width = innerWidth; fc.height = innerHeight; });
})();
