// Suitless play stats: receives finished fights from the game and adds them to this Google Sheet, one row per fight.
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
// Opening the address in a browser shows this, which is a quick way to check the deployment works.
function doGet(){ return reply('Suitless play stats: ready. ' + Math.max(0, sheet().getLastRow() - 1) + ' fights so far.'); }

// A fight from the game: everything must look exactly like what data.js writes, or the row is skipped.
function fine(f){
  if(!f || typeof f !== 'object' || JSON.stringify(f).length > 20000) return false;
  const ids = a => Array.isArray(a) && a.length <= 3 && a.every(x => /^[a-z]{2,12}$/.test(x));
  return Number.isInteger(f.n) && f.n > 0 && ID.test(String(f.run)) && ID.test(String(f.v)) && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(f.at)
    && 'HDCS'.indexOf(f.suit) >= 0 && f.suit.length === 1 && Number.isInteger(f.stage) && f.stage >= 1 && f.stage <= 100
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
