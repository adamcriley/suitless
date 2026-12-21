// Runs the REAL game code (data.js, battle.html, camp.html) inside Node with no browser, so thousands of fights
// take seconds. There is no second copy of the rules here: change a card in battle.html and the tester sees it.
// How: each page's script runs in a sandbox with a pretend page (a "document" that accepts updates and shows nothing).
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ROOT = new URL('../../', import.meta.url);
const read = f => readFileSync(new URL(f, ROOT), 'utf8').replace(/\r\n/g, '\n');
const lastScript = html => html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'));
// Small hooks added to the code as it loads. If the game code moves, this stops with a clear message instead of guessing.
function hook(src, find, put, file){
  if(src.split(find).length !== 2) throw new Error(`Tester setup: expected to find "${find}" exactly once in ${file}. Update tools/playtest/engine.mjs.`);
  return src.replace(find, () => put);
}
const COURTS = new vm.Script(read('courts.js'), {filename:'courts.js'});
const DUNG = new vm.Script(read('dungeons.js'), {filename:'dungeons.js'});
const DATA = new vm.Script(read('data.js'), {filename:'data.js'});
// startTurn runs in the background, so its crashes are caught and kept for the report.
const BATTLE = new vm.Script(hook(hook(lastScript(read('battle.html')), 'async function startTurn(){', 'function startTurn(){return startTurn0().catch(e=>{window.CRASH??=e})} async function startTurn0(){', 'battle.html'), 'function render(){', 'function render(){if(window.NODRAW)return;', 'battle.html'), {filename:'battle.html', lineOffset:read('battle.html').slice(0, read('battle.html').lastIndexOf('<script>')).split('\n').length - 1});
const CAMP = new vm.Script(hook(hook(lastScript(read('camp.html')), 'const save=SL.load();', 'let save=SL.load();', 'camp.html'), 'function autoBuild(id){', 'window.AUTO=(s,id)=>{save=s;return autoBuild(id).deck};function autoBuild(id){', 'camp.html'), {filename:'camp.html'});

function fakeElement(){
  const el = {innerHTML:'', textContent:'', className:'', title:'', hidden:false, disabled:false, style:{setProperty(){}}, dataset:{}, children:[],
    classList:{add(){},remove(){},toggle(){},contains:()=>false}, setAttribute(){}, getAttribute:()=>null, insertAdjacentHTML(){}, addEventListener(){}, remove(){ el.parent?.children.splice(el.parent.children.indexOf(el),1); },
    appendChild(c){ c.parent = el; el.children.push(c); }, focus(){}, scrollIntoView(){}, closest:()=>null, querySelector:()=>fakeElement(), querySelectorAll:()=>[], get lastElementChild(){ return el.children.at(-1); }};
  return el;
}
// Repeatable randomness: the same seed always gives the same fight, so any problem in the report can be replayed.
export function seeded(a){
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function sandbox(rand, hash = '', store = {}){
  const els = {};
  const w = {console, location:{hash}, innerWidth:390, innerHeight:844, SLFAST:true, NODRAW:true,
    setTimeout:f => { queueMicrotask(f); return 0; }, clearTimeout(){}, matchMedia:()=>({matches:false, addEventListener(){}}), addEventListener(){}, requestAnimationFrame(){},
    localStorage:{getItem:k=>store[k]??null, setItem(k,v){store[k]=String(v)}, removeItem(k){delete store[k]}},
    document:{getElementById:id => id==='kwpop'||id==='zoom' ? null : els[id] ??= fakeElement(), createElement:fakeElement, querySelector:fakeElement, querySelectorAll:()=>[], addEventListener(){}, head:fakeElement(), body:fakeElement(), documentElement:fakeElement()}};
  w.window = w; w.globalThis = w; w.els = els; w.store = store;
  vm.createContext(w);
  vm.runInContext('Math', w).random = rand;
  COURTS.runInContext(w); DUNG.runInContext(w); DATA.runInContext(w);
  return w;
}
// Just the shared data and save logic (cards, stages, rewards, shop).
export const gameData = (rand = Math.random) => sandbox(rand).SL;
// A fight on stage n (1-20 the Discard, 21-100 the courts) from a save. 'daily/wildfire/45': the daily challenge's rule on stage 45 (a practice fight). draw=true also runs the screen-drawing code, to catch crashes there.
export function openBattle(save, stage, rand, draw = false, steady = false){
  const w = sandbox(rand, stage==='dungeon' ? '#dungeon' : String(stage).startsWith('daily') ? '#' + stage : '#stage-' + stage + (steady ? '/steady' : ''), {'suitless.save':JSON.stringify(save)});
  w.NODRAW = !draw; if(TUNED) for(const c in TUNED) Object.assign(w.COURTS.TUNE[c] || w.DUNGEONS.TUNE[c], TUNED[c]);
  BATTLE.runInContext(w);
  return w;
}
// Try court fights at other difficulty numbers without touching courts.js (for --only tune).
export const setTune = t => { TUNED = t; };
let TUNED = null;
// Camp's "Recommended build" for one character.
let camp = null;
export function recommended(save, id){
  if(!camp){ camp = sandbox(Math.random, '', {'suitless.save':JSON.stringify(save)}); CAMP.runInContext(camp); }
  return {...camp.AUTO(save, id)};
}
// Camp's setUp(): how well a party's decks feed a card (for --only worth).
export function setUps(save, decks){
  if(!camp) recommended(save, 'hero');
  const out = {}; for(const d of decks) for(const k in d) out[k] ??= camp.setUp(k, decks); return out;
}
// All battle mechanics (the C list in battle.html), for the card check.
export function battleCards(){
  const SL = gameData(); return openBattle(SL.newGame('boy','Bot','H'), 1, seeded(1)).SLB.C;
}
// The first ultimates (ULT in battle.html), to check camp's copy of their names and text (first, firstX in data.js SKILLS).
export function battleUlts(){
  const SL = gameData(); return openBattle(SL.newGame('boy','Bot','H'), 1, seeded(1)).SLB.ULT;
}
