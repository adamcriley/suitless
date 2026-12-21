// Suitless play stats and cloud saves: receives finished fights from the game and adds them to this Google Sheet, one row per
// fight (the Fights tab). It also keeps players' characters (the Saves tab), under a save name and PIN, so they can carry on
// from another phone or browser. The PIN itself never arrives: only a fingerprint of the name and PIN (Key).
//
// Setup (once, about 10 minutes):
//   1. Make a new Google Sheet (sheets.new). Name it "Suitless play stats".
//   2. In the sheet: Extensions > Apps Script. Delete what's there, paste this whole file, press Save.
//   3. Deploy > New deployment > the gear icon > Web app.
//        Description: Suitless   Execute as: Me   Who has access: Anyone
//      Press Deploy, then Authorize access and pick your account. Google warns that it hasn't checked the app:
//      press Advanced, then "Go to … (unsafe)". It's your own script, and it can only touch this one sheet.
//   4. Copy the "Web app" address (it ends in /exec) and put it in SEND_URL in data.js.
//   Changing this script later: Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy. The address stays the same.
//
// Cloud saves arrived on 21 December 2026: if the game says "Can't reach the cloud", the script needs that New version.
//
// Anyone who reads the game's code can find the address, so this only accepts things shaped like real fights,
// and it can't read or change anything else in your Drive. Someone sending junk on purpose would show up as odd rows.

const SHEET = 'Fights';
const HEAD = ['Received', 'Player', 'Fight #', 'Playthrough', 'Balance', 'Played at', 'Suit', 'Stage', 'Result', 'Grade', 'Score', 'Rounds', 'Damage taken', 'Allies fallen', 'Seconds', 'Party', 'Guest', 'Data'];
const ID = /^[a-z0-9]{1,16}$/;

function doPost(e){
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);   // two phones sending at once take turns
  try {
    const body = (e && e.postData && e.postData.contents) || '';
    if(body.length > 200000) return reply('bad');
    let d; try { d = JSON.parse(body); } catch(err){ return reply('bad'); }
    if(d && d.game === 'suitless' && SAVEKINDS.indexOf(d.kind) >= 0) return saves(d);
    if(d && d.game === 'suitless' && d.kind === 'err') return errors(d);
    if(!d || d.game !== 'suitless' || !ID.test(String(d.player)) || !Array.isArray(d.fights) || d.fights.length > 50) return reply('bad');
    const sh = sheet(), last = sh.getLastRow();
    // Fights already received (a phone that lost its connection sends again): same player and fight number.
    const seen = new Set(last > 1 ? sh.getRange(2, 2, last - 1, 2).getValues().map(r => r[0] + '|' + r[1]) : []);
    const rows = [];
    for(const f of d.fights){
      if(!fine(f) || seen.has(d.player + '|' + f.n)) continue;
      seen.add(d.player + '|' + f.n);
      rows.push([new Date(), d.player, f.n, f.run, f.v, f.at, f.suit, f.stage, f.r, f.g || '', num(f.score), num(f.rounds), num(f.dmg), num(f.falls), num(f.sec),
        (f.party || []).join(' + '), f.guest || '', JSON.stringify(f)]);
    }
    if(rows.length) sh.getRange(last + 1, 1, rows.length, HEAD.length).setValues(rows);
    return reply('ok');
  } catch(err){
    return reply('error');   // the game keeps the fights and tries again later
  } finally {
    lock.releaseLock();
  }
}
// ---------- cloud saves ----------
// One row per character: the save name, its Key, the character's id, a few things to show in the game's list, and the save itself.
// Asking: auth (is the name free, or is this the right PIN?), list (this name's characters), load, save, del.
// 10 wrong PINs in a row lock a name for an hour. One name holds up to 20 characters.
const SAVES = 'Saves';
const SHEAD = ['Name', 'Key', 'Character', 'Hero', 'Suit', 'Progress', 'Saved at', 'Upd', 'Save'];
const SAVEKINDS = ['auth', 'list', 'load', 'save', 'del'];
const SAVENAME = /^[a-z0-9 _.'-]{2,16}$/, KEY = /^[0-9a-f]{64}$/, CID = /^[a-z0-9]{4,24}$/;
function saves(d){
  if(!SAVENAME.test(String(d.name)) || !KEY.test(String(d.key))) return json({r: 'bad'});
  const name = d.name, sh = savesSheet(), n = sh.getLastRow() - 1;
  const own = (n > 0 ? sh.getRange(2, 1, n, SHEAD.length).getValues() : []).map((r, i) => ({r: r, row: i + 2})).filter(x => String(x.r[0]) === name);
  const props = PropertiesService.getScriptProperties(), pk = 'tries:' + name, t = JSON.parse(props.getProperty(pk) || '{"n":0,"until":0}');
  if(t.until > Date.now()) return json({r: 'locked'});
  if(own.length && String(own[0].r[1]) !== d.key){
    t.n++; if(t.n >= 10){ t.n = 0; t.until = Date.now() + 3600000; }
    props.setProperty(pk, JSON.stringify(t));
    return json({r: t.until > Date.now() ? 'locked' : 'wrong'});
  }
  if(t.n || t.until) props.deleteProperty(pk);
  if(d.kind === 'auth') return json({r: own.length ? 'ok' : 'new'});
  if(d.kind === 'list') return json({r: 'ok', list: own.map(x => ({cid: String(x.r[2]), hero: String(x.r[3]), suit: String(x.r[4]), prog: String(x.r[5]), upd: Number(x.r[7])}))});
  if(!CID.test(String(d.cid))) return json({r: 'bad'});
  const it = own.filter(x => String(x.r[2]) === d.cid)[0];
  if(d.kind === 'load') return json(it ? {r: 'ok', save: String(it.r[8])} : {r: 'none'});
  if(d.kind === 'del'){ if(it) sh.deleteRow(it.row); return json({r: 'ok'}); }
  // save: keeps the newest copy (a phone that was offline for a while mustn't undo what another phone did since).
  if(typeof d.save !== 'string' || d.save.length > 45000 || typeof d.upd !== 'number' || !isFinite(d.upd)) return json({r: 'bad'});
  let s; try { s = JSON.parse(d.save); } catch(err){ return json({r: 'bad'}); }
  if(!s || s.cid !== d.cid || s.acct !== name) return json({r: 'bad'});
  if(!it && own.length >= 20) return json({r: 'full'});
  if(it && Number(it.r[7]) > d.upd) return json({r: 'old'});
  const row = [name, d.key, d.cid, text(d.hero, 16), text(d.suit, 1), text(d.prog, 60), new Date(), d.upd, d.save];
  if(it) sh.getRange(it.row, 1, 1, row.length).setValues([row]); else sh.getRange(sh.getLastRow() + 1, 1, 1, row.length).setValues([row]);
  return json({r: 'ok'});
}
// Text a player typed (their hero's name): short, and never read as a formula.
const text = (x, n) => { const s = String(x == null ? '' : x).slice(0, n); return /^[=+\-@]/.test(s) ? "'" + s : s; };
function savesSheet(){
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sh = book.getSheetByName(SAVES);
  if(!sh){ sh = book.insertSheet(SAVES); sh.appendRow(SHEAD); sh.setFrozenRows(1); sh.getRange('A:F').setNumberFormat('@'); sh.getRange('I:I').setNumberFormat('@'); }
  return sh;
}
const json = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

// ---------- crash log ----------
// Errors from players' phones (data.js noteErr), one row each: when, the page, the message, where in the code, how many times, the device.
const ERRSHEET = 'Errors', EHEAD = ['Received', 'Happened', 'Page', 'Message', 'Where', 'Times', 'Balance', 'Device'];
function errors(d){
  if(!Array.isArray(d.errs) || d.errs.length > 20) return reply('bad');
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sh = book.getSheetByName(ERRSHEET);
  if(!sh){ sh = book.insertSheet(ERRSHEET); sh.appendRow(EHEAD); sh.setFrozenRows(1); sh.getRange('A:H').setNumberFormat('@'); }
  const rows = d.errs.filter(e => e && typeof e.msg === 'string').map(e => [new Date().toISOString(), text(e.t, 16), text(e.page, 60), text(e.msg, 300), text(e.at, 120), Number(e.n) || 1, text(d.v, 16), text(d.dev, 200)]);
  if(rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, EHEAD.length).setValues(rows);
  return reply('ok');
}

// Opening the address in a browser shows this, which is a quick way to check the deployment works.
function doGet(){ return reply('Suitless play stats: ready. ' + Math.max(0, sheet().getLastRow() - 1) + ' fights so far.'); }

// A fight from the game: everything must look exactly like what data.js writes, or the row is skipped.
function fine(f){
  if(!f || typeof f !== 'object' || JSON.stringify(f).length > 20000) return false;
  const ids = a => Array.isArray(a) && a.length <= 3 && a.every(x => /^[a-z]{2,12}$/.test(x));
  return Number.isInteger(f.n) && f.n > 0 && ID.test(String(f.run)) && ID.test(String(f.v)) && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(f.at)
    && 'HDCS'.indexOf(f.suit) >= 0 && f.suit.length === 1 && Number.isInteger(f.stage) && f.stage >= 1 && f.stage <= 200
    && ['win', 'loss', 'left', 'skip'].indexOf(f.r) >= 0 && (f.g == null || /^[SABCD]$/.test(f.g)) && ids(f.party) && (f.guest == null || /^[a-z]{2,12}$/.test(f.guest));
}
const num = x => typeof x === 'number' && isFinite(x) ? x : '';
function sheet(){
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sh = book.getSheetByName(SHEET);
  if(!sh){ sh = book.insertSheet(SHEET); sh.appendRow(HEAD); sh.setFrozenRows(1); }
  return sh;
}
const reply = text => ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.TEXT);
