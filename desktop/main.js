// Afișare Primăria Veche — aplicația desktop (Windows / macOS).
// Pornește serverul, pune ecranul panoului pe monitorul ales (pe tot ecranul) și deschide aplicația de control.
// Stabilitate: paza ecranului (repornire automată dacă se blochează), paznic independent, actualizări automate.
const { app, BrowserWindow, screen, Tray, Menu, nativeImage, powerSaveBlocker, shell, desktopCapturer } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

// Datele (playlist, fișiere, setări, parolă) rămân în folderul vechi „Afișare Druțu”,
// ca redenumirea aplicației să nu piardă nimic la actualizare. Trebuie înainte de orice getPath('userData').
app.setPath('userData', path.join(app.getPath('appData'), 'Afișare Druțu'));

// ---------- O SINGURĂ COPIE, DAR NU UNA ÎNGHEȚATĂ ----------
// Dacă aplicația pare deja pornită, verificăm că răspunde. Dacă nu răspunde (copie înghețată),
// o închidem și pornim din nou curat — altfel „nu se deschide aplicația” și panoul rămâne blocat.
// Pornit de sarcina programată Windows (al doilea paznic): dacă panoul a fost oprit intenționat în ultima oră,
// nu-l pornim; după o oră, îl pornim din nou (scopul e ca panoul să meargă mereu).
const FROM_TASK = process.argv.includes('--paznic');
if (FROM_TASK) {
  try { const st = fs.statSync(path.join(app.getPath('userData'), 'oprit-intentionat')); if (Date.now() - st.mtimeMs < 3600e3) { app.quit(); process.exit(0); } } catch {}
}
// O actualizare se instalează chiar acum? Atunci nu pornim peste instalator (ar strica instalarea), indiferent cine
// ne-a pornit: paznicul din Windows sau un om care a dat dublu-clic pe iconiță. Instalatorul pornește el aplicația la final.
// Ne uităm chiar după programul de instalare, nu doar la ceas: cât așteaptă „Da”-ul din Windows sau copiază fișiere, el există.
try {
  const mark = path.join(app.getPath('userData'), 'se-actualizeaza');
  const age = Date.now() - fs.statSync(mark).mtimeMs;
  if (age < 15 * 60000 && process.platform === 'win32') {
    const running = () => /"Afisare-Primaria-Veche-[^"]*\.exe"/i.test(String(require('child_process').spawnSync('tasklist', ['/FO', 'CSV', '/NH'], { windowsHide: true, timeout: 8000 }).stdout || ''));
    const note = (m) => { try { fs.appendFileSync(path.join(app.getPath('userData'), 'app.log'), new Date().toISOString() + ' ' + m + '\n'); } catch {} };
    let installing = running(), waited = 0;
    // instalatorul tocmai ne-a pornit și se închide în câteva clipe, sau încă lucrează: îi lăsăm până la 90 de secunde
    while (installing && waited < 90) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5000); waited += 5; installing = running(); }
    if (installing) { note('pornire amânată: instalatorul actualizării încă lucrează (aștept să termine)'); app.quit(); process.exit(0); }
    if (waited) note('am așteptat ' + waited + ' s să se închidă instalatorul, apoi am pornit normal');
  }
} catch {}
if (!app.requestSingleInstanceLock()) {
  // o copie rulează deja: o întrebăm de 4 ori (cât timp poate abia porni) înainte s-o declarăm înghețată
  const http = require('http');
  const ping = () => new Promise((res) => { const r = http.get({ host: '127.0.0.1', port: 8080, path: '/api/ping', timeout: 5000 }, (x) => { x.resume(); res(true); }); r.on('timeout', () => { r.destroy(); res(false); }); r.on('error', () => res(false)); });
  (async () => {
    for (let i = 0; i < 4; i++) { if (await ping()) { app.quit(); process.exit(0); } await new Promise((r) => setTimeout(r, 6000)); }
    try { fs.appendFileSync(path.join(app.getPath('userData'), 'app.log'), new Date().toISOString() + ' copie înghețată găsită la pornire: o închid și pornesc din nou\n'); } catch {}
    if (process.platform === 'win32') {
      const k = spawn('taskkill', ['/F', '/T', '/IM', path.basename(process.execPath), '/FI', 'PID ne ' + process.pid], { windowsHide: true });
      k.on('exit', () => setTimeout(() => { app.relaunch(); app.exit(0); }, 3000)); k.on('error', () => { app.quit(); process.exit(0); });
    } else { app.quit(); process.exit(0); }
  })();
  return;
}
// Placa video a căzut de mai multe ori → afișare fără accelerare grafică (mai sigur pe Intel UHD).
const SAFE_GFX = path.join(app.getPath('userData'), 'grafica-sigura');
// Pe Windows (MINIX cu Intel UHD) placa video a înghețat imaginea de mai multe ori: implicit afișăm fără
// accelerare grafică. Dacă cineva vrea neapărat accelerarea, creează fișierul „grafica-accelerata” în folderul datelor.
const FAST_GFX = path.join(app.getPath('userData'), 'grafica-accelerata');
if (fs.existsSync(SAFE_GFX) || (process.platform === 'win32' && !fs.existsSync(FAST_GFX))) app.disableHardwareAcceleration();
// ferestrele noastre desenează mereu, chiar dacă Windows crede că sunt acoperite (altfel imaginea se poate opri)
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');   // video cu sunet fără click
process.env.PANOU_DATA = app.getPath('userData');                                // playlist + fișiere încărcate

const DATA = app.getPath('userData');
const LOG = path.join(DATA, 'app.log');
const STOP = path.join(DATA, 'oprit-intentionat');
function log(m) { try { fs.appendFileSync(LOG, new Date().toISOString() + ' ' + m + '\n'); if (fs.statSync(LOG).size > 2e6) fs.renameSync(LOG, LOG + '.old'); } catch {} }
process.on('uncaughtException', (e) => log('eroare: ' + (e && e.stack || e)));      // nu lăsăm o eroare să oprească panoul
process.on('unhandledRejection', (e) => log('eroare (promise): ' + (e && e.stack || e)));

const server = require('../server.js');
const URL = `http://localhost:${server.PORT}`;
const ICON = path.join(__dirname, '..', 'public', 'icon-512.png');
let player = null, control = null, tray = null, quitting = false;

// ---------- ecrane ----------
function displays() {
  const prim = screen.getPrimaryDisplay().id;
  return screen.getAllDisplays()
    .sort((a, b) => a.bounds.x - b.bounds.x || a.bounds.y - b.bounds.y)
    .map((d) => ({ id: String(d.id), w: d.size.width, h: d.size.height, primary: d.id === prim, bounds: d.bounds, sf: d.scaleFactor, label: String(d.label || '') }));
}
function targetDisplay() {
  const list = displays();
  const chosen = server.settings().display;
  // Windows a renumerotat ecranele (după o repornire sau o reconectare HDMI): codul salvat nu mai există, dar
  // sunt tot două ecrane → panoul e cel secundar. Îl ținem minte, ca tableta să nu mai arate un avertisment fals.
  if (chosen && list.length === 2 && !list.some((d) => d.id === chosen)) {
    const panel = list.find((d) => !d.primary);
    if (panel && panel.id !== chosen) { try { server.setDisplay(panel.id); log('ecranul panoului a primit alt cod în Windows: l-am actualizat'); } catch {} }
  }
  return list.find((d) => d.id === chosen)                  // ecranul ales în aplicație
    || list.find((d) => !d.primary)                         // altfel: ecranul secundar (de obicei HDMI spre panou)
    || list[0];
}
// Numele ecranelor, la fel peste tot: panoul LED = „Ecran afară”, restul = „Ecran tabletă”.
function roleOf(d) { const t = targetDisplay(); return t && d.id === t.id ? 'Ecran afară' : 'Ecran tabletă'; }
function displayInfo() {
  const list = displays(), chosen = server.settings().display, t = targetDisplay();
  return {
    count: list.length,
    chosenMissing: !!chosen && !list.some((d) => d.id === chosen),
    onPrimary: !!(t && t.primary && list.length > 1),
    onlyPrimary: list.length === 1,
    target: t ? `${t.w}×${t.h}${t.primary ? ' (principal)' : ''}` : '',
  };
}
// ---------- CE SE VEDE DE FAPT PE PANOU ----------
// „Pagina” = ce desenează aplicația. „Ecranul” = ce compune Windows pe ecranul de afară (ce pleacă pe HDMI).
// Dacă pagina are imagine și ecranul e negru, problema e între aplicație și Windows; se vede în Jurnal, cu cifre.
async function pageImage() { if (!player || player.isDestroyed()) return null; try { return await player.webContents.capturePage(); } catch { return null; } }
let shotFails = 0, shotPause = 0;
async function screenImage() {
  if (Date.now() < shotPause) return null;
  try {
    const d = targetDisplay();
    const list = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 480, height: 270 } });
    const src = list.find((x) => String(x.display_id) === d.id) || (list.length === 1 ? list[0] : null);
    const ok = src && src.thumbnail && !src.thumbnail.isEmpty();
    if (ok) shotFails = 0; else if (++shotFails >= 3) { shotFails = 0; shotPause = Date.now() + 3600000; }   // nu merge: o oră de pauză
    return ok ? src.thumbnail : null;
  } catch { if (++shotFails >= 3) { shotFails = 0; shotPause = Date.now() + 3600000; } return null; }
}
function luma(img) {                                         // luminozitatea medie 0–255 a unei imagini micșorate
  try { const b = img.resize({ width: 32, height: 18 }).toBitmap(); let s = 0, n = 0; for (let i = 0; i + 3 < b.length; i += 4) { s += (b[i] + b[i + 1] + b[i + 2]) / 3; n++; } return n ? Math.round(s / n) : -1; } catch { return -1; }
}
let lastCheck = 'încă neverificat';
async function checkPanelImage() {
  if (quitting || !player || player.isDestroyed() || panelLost) return;
  const [p, sc] = [await pageImage(), await screenImage()];
  const lp = p ? luma(p) : -1, ls = sc ? luma(sc) : -1;
  const t = new Date().toLocaleTimeString('ro-RO');
  const before = lastCheck.replace(/^\S+ /, '');
  const now = ls < 0 ? `ecranul nu poate fi fotografiat; aplicația desenează ${lp}/255`
    : lp > 14 && ls < 4 ? `ATENȚIE: aplicația desenează (${lp}/255), dar pe ecranul de afară e negru (${ls}/255)`
    : `aplicația desenează ${lp}/255, pe ecranul de afară se vede ${ls}/255`;
  if (/^ATENȚIE/.test(now) && !/^ATENȚIE/.test(before)) { log('verificarea panoului: ' + now + ' · ' + spotText()); try { server.addEvent('Aplicația desenează, dar ecranul de afară e negru (vezi Jurnalul tehnic)'); } catch {} }
  if (!/^ATENȚIE/.test(now) && /^ATENȚIE/.test(before)) log('verificarea panoului: imaginea a revenit pe ecranul de afară');
  lastCheck = t + ' ' + now;
}
setInterval(() => { checkPanelImage().catch(() => {}); }, 10 * 60000); setTimeout(() => { checkPanelImage().catch(() => {}); }, 90000);

// ---------- REPORNIREA ÎNTREGII APLICAȚII (ultima treaptă, cel mult o dată la 30 de minute) ----------
function relaunchApp(why) {
  const mark = path.join(DATA, 'repornire-automata');
  let last = 0; try { last = fs.statSync(mark).mtimeMs; } catch {}
  if (Date.now() - last < 1800000 || !app.isPackaged) { log('ar trebui repornită aplicația (' + why + '), dar am repornit-o deja în ultimele 30 de minute'); return false; }
  try { fs.writeFileSync(mark, new Date().toISOString() + ' ' + why); } catch {}
  log('repornesc toată aplicația: ' + why);
  try { server.addEvent('Am repornit aplicația: ' + why); } catch {}
  quitting = true; stopWatchdog(true); app.relaunch(); app.exit(0);
  return true;
}
// Sănătatea fișierelor: la fiecare minut verificăm că programul mai poate deschide fișiere. Dacă nu (3 minute la rând),
// repornim aplicația — exact ce făcea până acum un om, de mână, când panoul rămânea negru.
let fsBad = 0;
setInterval(() => {
  if (quitting) return;
  if (server.fsCheck()) { fsBad = 0; return; }
  if (++fsBad >= 3) { fsBad = 0; relaunchApp('fișierele nu mai pot fi deschise (' + (server.fileStats().lastError || 'eroare necunoscută') + ')'); }
}, 60000);

// Pe ce ecran stă acum fereastra panoului și dacă îl acoperă tot.
function playerSpot() {
  const d = targetDisplay(), b = player.getBounds();
  let on = ''; try { on = String(screen.getDisplayMatching(b).id); } catch {}
  const same = Math.abs(b.x - d.bounds.x) <= 2 && Math.abs(b.y - d.bounds.y) <= 2 && Math.abs(b.width - d.bounds.width) <= 2 && Math.abs(b.height - d.bounds.height) <= 2;
  const full = player.isFullScreen();
  // corect = e pe ecranul panoului ȘI (e pe tot ecranul sau are exact dimensiunile lui)
  return { d, b, on, full, same, ok: on === d.id && (full || same) };
}
function spotText() {
  try {
    const s = playerSpot();
    return `fereastra ${s.b.x},${s.b.y} ${s.b.width}×${s.b.height} pe ecranul ${s.on}${s.full ? ' (tot ecranul)' : ''}; panoul = ${s.d.id} la ${s.d.bounds.x},${s.d.bounds.y} ${s.d.bounds.width}×${s.d.bounds.height}; ecrane: ` +
      displays().map((x) => `${x.id}${x.primary ? '*' : ''}${x.label ? ' „' + x.label + '”' : ''} ${x.bounds.x},${x.bounds.y} ${x.bounds.width}×${x.bounds.height} @${Math.round(x.sf * 100)}%`).join(' | ') +
      `; vizibilă=${player.isVisible()} minimizată=${player.isMinimized()} deasupra=${player.isAlwaysOnTop()}`;
  } catch (e) { return 'necunoscut: ' + e.message; }
}
function placePlayer(force) {
  if (!player || player.isDestroyed()) return;
  const s = playerSpot();
  if (s.ok && !force) return;                               // e deja unde trebuie: nu o mai scoatem de pe ecran degeaba
  const d = s.d;
  player.setFullScreen(false);
  player.setBounds(d.bounds);
  player.setBounds(d.bounds);                               // a doua oară: dacă ecranele au scalări diferite, abia acum iese exact
  player.setFullScreen(true);
}
let playerOpenedAt = 0;
function openPlayer() {
  try { openPlayerNow(); } catch (e) {
    // nu rămânem niciodată fără ecran: dacă deschiderea eșuează (ex. Windows încă pornește ecranele), mai încercăm
    log('nu am putut deschide ecranul panoului: ' + e.message); player = null;
    if (!quitting) setTimeout(() => !player && openPlayer(), 10000);
  }
}
function openPlayerNow() {
  const d = targetDisplay();
  playerOpenedAt = Date.now();
  player = new BrowserWindow({
    ...d.bounds, frame: false, show: false, backgroundColor: '#000000', title: 'Afișare Primăria Veche — Ecran afară',
    skipTaskbar: true, autoHideMenuBar: true, fullscreenable: true,
    // sesiune separată: ecranul de afară are legăturile lui cu serverul și nu poate fi blocat de aplicația de pe tabletă
    webPreferences: { backgroundThrottling: false, partition: 'persist:ecran-afara' },
  });
  player.loadURL(URL + '/player.html');
  player.once('ready-to-show', () => { if (!panelPresent()) { checkPanel(); return; } player.show(); placePlayer(true); if (displays().length > 1 && !targetDisplay().primary) player.setAlwaysOnTop(true, 'screen-saver'); });
  player.webContents.on('render-process-gone', (_e, det) => { log('ecranul s-a oprit: ' + det.reason); gfxCrash('ecran ' + det.reason); restartPlayer('proces grafic oprit'); });
  player.webContents.on('did-fail-load', () => setTimeout(() => player && !player.isDestroyed() && player.reload(), 3000));
  let hang = null;
  player.on('unresponsive', () => { hang = setTimeout(() => restartPlayer('blocat'), 20000); });
  player.on('responsive', () => clearTimeout(hang));
  player.on('closed', () => { player = null; if (!quitting) setTimeout(() => !player && openPlayer(), 2000); });   // nu rămâne niciodată fără ecran
}
let restarting = false;
function restartPlayer(why) {
  if (restarting) return; restarting = true;
  log('repornesc ecranul: ' + why); try { server.addEvent('Ecranul panoului repornit (' + why + ')'); } catch {}
  const old = player; player = null;
  try { if (old && !old.isDestroyed()) { old.removeAllListeners('closed'); old.destroy(); } } catch {}
  setTimeout(() => { restarting = false; if (!player) openPlayer(); }, 1500);
}
// paza ecranului: playerul trimite „semn de viață” la 10 s
let reloads = 0, noLiveSince = 0;
let offSince = 0;
setInterval(() => {
  if (quitting || restarting) return;
  // fereastra panoului lipsește cu totul (închisă, distrusă sau n-a putut porni) → o deschidem din nou
  if (!player || player.isDestroyed()) { player = null; log('ecranul panoului lipsea: îl deschid'); try { server.addEvent('Ecranul panoului lipsea: l-am pornit din nou'); } catch {} return openPlayer(); }
  // ultima plasă de siguranță: ecranul panoului nu e legat de 5 minute, deși l-am tot repornit →
  // repornim toată aplicația (exact ce ar face un om la fața locului), cel mult o dată la 30 de minute
  if (server.livePlayers() > 0) offSince = 0; else offSince = offSince || Date.now();
  if (offSince && Date.now() - offSince > 300000 && app.isPackaged) { offSince = Date.now(); if (relaunchApp('ecranul panoului e oprit de 5 minute și nu-și revine')) return; }
  const age = server.beatAge();
  if (age == null) {                              // nu a dat încă niciun semn de viață de la pornirea aplicației
    if (Date.now() - playerOpenedAt > 180000) restartPlayer('nu a pornit în 3 minute');
    return;
  }
  if (age > 120000 || reloads >= 2) { reloads = 0; return restartPlayer('fără semn de viață ' + Math.round(age / 1000) + ' s'); }
  if (age > 45000) { reloads++; log('reîncarc ecranul (fără semn de viață)'); player.reload(); }
  else reloads = 0;
  // legătura în timp real lipsește 2 minute, deși ecranul trimite semne de viață → îl reîncărcăm
  if (age < 30000 && server.livePlayers && server.livePlayers() === 0) {
    noLiveSince = noLiveSince || Date.now();
    if (Date.now() - noLiveSince > 120000) { noLiveSince = 0; log('ecranul nu mai primea schimbările (legătură ruptă): îl reîncarc'); try { server.addEvent('Ecranul panoului nu mai primea schimbările: l-am reîncărcat'); } catch {} player.reload(); }
  } else noLiveSince = 0;
  // imagine înghețată: semnele de viață vin, dar ecranul nu mai desenează cadre (placa video blocată)
  const fa = server.frameAge ? server.frameAge() : null;
  if (fa != null && fa > 60000 && age < 30000 && player.isVisible() && !panelLost) {
    log('imagine înghețată de ' + Math.round(fa / 1000) + ' s: repornesc ecranul');
    try { server.addEvent('Imaginea de pe panou înghețase: am repornit ecranul'); } catch {}
    gfxCrash('imagine înghețată'); restartPlayer('imagine înghețată');
  }
}, 15000);

// ---------- ECRANUL RĂMÂNE AL NOSTRU ----------
// La 5 secunde: dacă altă fereastră (ex. ScreenCloud) a acoperit panoul, dacă fereastra a fost ascunsă,
// minimizată sau mutată, o readucem deasupra, pe tot ecranul de afară.
let identUntil = 0, lastFix = 0, lastPlace = 0, places = [], placePause = 0;
// ---------- ECRANUL DE AFARĂ PIERDUT (HDMI) ----------
// Windows mai „pierde” uneori al doilea ecran. Atunci NU punem imaginea panoului peste aplicația de pe tabletă;
// o ascundem, încercăm la 2 minute să readucem ecranul („extinde ecranele”) și o punem la loc singuri când revine.
let panelLost = false, lastExtend = 0;
function panelPresent() {
  const list = displays();
  if (list.length > 1) return true;
  return !server.settings().display;                       // instalare nouă, un singur ecran: lucrăm pe el
}
function checkPanel() {
  const ok = panelPresent();
  awake.panel = ok;
  if (!ok && !panelLost) {
    panelLost = true; log('ecranul de afară nu mai e detectat (HDMI)');
    try { server.addEvent('Ecranul de afară nu mai e detectat (HDMI). Am ascuns imaginea de pe tabletă și încerc să-l readuc.'); server.notify(); } catch {}
    try { player && !player.isDestroyed() && player.hide(); } catch {}
  }
  if (!ok && process.platform === 'win32' && Date.now() - lastExtend > 120000) {
    lastExtend = Date.now();
    try { spawn('DisplaySwitch.exe', ['/extend'], { windowsHide: true, detached: true, stdio: 'ignore' }).unref(); } catch {}
  }
  if (ok && panelLost) {
    panelLost = false; log('ecranul de afară a revenit');
    try { server.addEvent('Ecranul de afară a revenit: imaginea e din nou pe panou'); server.notify(); } catch {}
    try { if (player && !player.isDestroyed()) { player.showInactive(); placePlayer(true); } } catch {}
  }
  return ok;
}
setInterval(() => {
  if (!player || player.isDestroyed() || restarting || Date.now() < identUntil) return;
  if (!checkPanel()) return;                                // fără panou: nu acoperim tableta
  let fixed = '';
  try {
    if (player.isMinimized()) { player.restore(); fixed = 'era minimizat'; }
    if (!player.isVisible()) { player.showInactive(); fixed = fixed || 'era ascuns'; }
    const sp = playerSpot(), d = sp.d;
    // o mutăm la loc cel mult o dată la 30 s; dacă tot nu „se prinde” după 5 încercări în 10 minute, ne oprim o jumătate
    // de oră (și scriem în jurnal), ca imaginea să nu pâlpâie la nesfârșit
    places = places.filter((t) => Date.now() - t < 600000);
    if (!sp.ok && Date.now() - lastPlace > 30000 && Date.now() > placePause) {
      if (places.length >= 5) { placePause = Date.now() + 1800000; log('fereastra panoului nu rămâne la locul ei după 5 mutări: mă opresc 30 de minute · ' + spotText()); }
      else { lastPlace = Date.now(); places.push(lastPlace); log('fereastra panoului nu e la locul ei: ' + spotText()); placePlayer(true); fixed = fixed || 'nu mai era pe tot ecranul de afară'; setTimeout(() => { try { log('după mutare: ' + spotText()); } catch {} }, 3000); }
    }
    // deasupra tuturor doar când panoul are ecranul lui; cu un singur ecran nu acoperim aplicația de control
    const own = displays().length > 1 && !d.primary;
    if (player.isAlwaysOnTop() !== own) player.setAlwaysOnTop(own, 'screen-saver');
    if (own) player.moveTop();
  } catch (e) { log('paza ecranului: ' + e.message); }
  if (fixed && Date.now() - lastFix > 60000) { lastFix = Date.now(); log('ecran readus în față: ' + fixed); try { server.addEvent('Ecranul panoului readus în față (' + fixed + ')'); } catch {} }
}, 5000);

// Alte programe de afișare care se bat cu noi pe același ecran: le închidem și le scoatem de la pornire.
const RIVALS = /screencloud/i;
function run(cmd, args) { return new Promise((res) => { let out = ''; const p = spawn(cmd, args, { windowsHide: true }); p.stdout.on('data', (d) => out += d); p.on('error', () => res('')); p.on('exit', () => res(out)); }); }
let rivalBusy = false, lastRunClean = 0;
async function closeRivals() {
  if (process.platform !== 'win32' || rivalBusy || server.settings().closeOthers === false) return;
  rivalBusy = true;
  try {
    const out = await run('tasklist', ['/FO', 'CSV', '/NH']);
    const names = [...new Set(out.split(/\r?\n/).map((l) => (l.match(/^"([^"]+)"/) || [])[1]).filter((n) => n && RIVALS.test(n)))];
    for (const n of names) {
      await run('taskkill', ['/F', '/T', '/IM', n]);
      log('am închis ' + n); server.addEvent('Am închis ' + n + ', care se bătea cu panoul pe ecran');
    }
    if (names.length) setTimeout(() => { try { placePlayer(true); player && player.moveTop(); } catch {} }, 1500);
    if (names.length || Date.now() - lastRunClean > 30 * 60000) {   // scos de la pornirea automată (doar pentru utilizatorul curent)
      lastRunClean = Date.now();
      const key = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run';
      const reg = await run('reg', ['query', key]);
      for (const line of reg.split(/\r?\n/)) {
        const m = line.match(/^\s{2,}(.+?)\s{2,}REG_\w+\s{2,}(.*)$/);
        if (m && (RIVALS.test(m[1]) || RIVALS.test(m[2]))) { await run('reg', ['delete', key, '/v', m[1], '/f']); log('scos de la pornire: ' + m[1]); server.addEvent('Am scos ' + m[1] + ' de la pornirea automată a Windows'); }
      }
    }
  } catch (e) { log('închidere alte programe: ' + e.message); }
  rivalBusy = false;
}
setTimeout(closeRivals, 5000); setInterval(closeRivals, 20000);

function identify() {
  identUntil = Date.now() + 4500;
  for (const [i, d] of displays().entries()) {
    const w = new BrowserWindow({ ...d.bounds, frame: false, transparent: true, alwaysOnTop: true, focusable: false, skipTaskbar: true });
    w.setAlwaysOnTop(true, 'screen-saver');
    const html = `<body style="margin:0;display:flex;align-items:center;justify-content:center;height:100vh;background:rgba(15,23,42,.85);color:#fff;font:900 30vh system-ui;flex-direction:column;text-align:center">${i + 1}<div style="font-size:12vh;font-weight:800">${roleOf(d)}</div></body>`;
    w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    setTimeout(() => !w.isDestroyed() && w.close(), 4000);
  }
}
function metrics() {
  const m = app.getAppMetrics();
  return { cpu: Math.round(m.reduce((s, x) => s + (x.cpu?.percentCPUUsage || 0), 0)), memMB: Math.round(m.reduce((s, x) => s + (x.memory?.workingSetSize || 0), 0) / 1024) };
}

// ---------- actualizări automate (GitHub Releases) ----------
const upd = { state: 'idle', version: '', percent: 0, error: '', auto: process.platform === 'win32' && app.isPackaged };
// Aplicația instalată „pentru toți utilizatorii” (în Program Files) nu se poate actualiza fără ca cineva să apese „Da”
// la întrebarea Windows. Atunci NU mai închidem aplicația singuri: versiunea nouă așteaptă butonul „Instalează acum”.
upd.needsAdmin = (() => { try { const e = process.execPath.toLowerCase(); return [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.ProgramW6432].filter(Boolean).some((d) => e.startsWith(d.toLowerCase() + path.sep)); } catch { return false; } })();
let updater = null;
function backupData(tag) {
  try {
    const dir = path.join(DATA, 'backup'); fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(path.join(DATA, 'data.json'), path.join(dir, `data-${server.VERSION}-inainte-de-${tag}-${Date.now()}.json`));
    const all = fs.readdirSync(dir).filter((f) => f.startsWith('data-')).sort();
    for (const f of all.slice(0, -10)) fs.unlinkSync(path.join(dir, f));   // păstrăm ultimele 10
  } catch (e) { log('backup eșuat: ' + e.message); }
}
function setupUpdater() {
  if (!upd.auto) return;
  try { updater = require('electron-updater').autoUpdater; } catch (e) { log('updater indisponibil: ' + e.message); upd.auto = false; return; }
  updater.autoDownload = true;
  updater.autoInstallOnAppQuit = false;
  // fiecare schimbare ajunge imediat pe ecranul principal (banda „Versiune nouă”)
  let lastPct = -10; const ping = () => { try { server.notify(); } catch {} };
  updater.on('checking-for-update', () => { upd.state = 'checking'; ping(); });
  updater.on('update-not-available', () => { upd.state = 'latest'; ping(); });
  let seenVer = '', gotVer = '';
  try { updater.logger = { info() {}, debug() {}, warn: (m) => log('updater (atenție): ' + String(m).slice(0, 300)), error: (m) => log('updater (eroare): ' + String(m).slice(0, 300)) }; } catch {}
  log('instalat în: ' + process.execPath);
  setTimeout(() => { try { log('la pornire: ' + spotText()); } catch {} }, 15000);
  updater.on('update-available', (i) => { upd.state = 'downloading'; upd.version = i.version; upd.percent = 0; lastPct = 0; if (seenVer !== i.version) { seenVer = i.version; log('versiune nouă: ' + i.version); } ping(); });
  updater.on('download-progress', (p) => { upd.state = 'downloading'; upd.percent = Math.round(p.percent); if (upd.percent - lastPct >= 5) { lastPct = upd.percent; ping(); } });
  updater.on('update-downloaded', (i) => { upd.state = 'ready'; upd.version = i.version; upd.percent = 100; if (gotVer !== i.version) { gotVer = i.version; log('descărcat: ' + i.version); } ping(); });
  updater.on('error', (e) => { upd.state = 'error'; upd.error = String(e && e.message || e).slice(0, 300); log('updater: ' + upd.error); ping(); });
  const check = () => updater.checkForUpdates().catch(() => {});
  setTimeout(check, 30000);
  setInterval(check, 5 * 60000);                             // verifică la fiecare 5 minute (și la fiecare deschidere a aplicației de control)
  // instalare automată imediat ce s-a descărcat: aplicația se repornește ~30 de secunde și panoul revine singur,
  // la slide-ul unde a rămas. Singura excepție: o redare „acum” (live) în desfășurare — atunci așteptăm să se termine.
  setInterval(() => {
    if (upd.state !== 'ready') return;
    const st = server.state ? server.state() : {};
    if (st.live) return;
    if (upd.needsAdmin) { if (!upd.told) { upd.told = true; log(`versiunea ${upd.version} e descărcată; aștept butonul „Instalează acum” (Windows cere confirmare, nu o instalez singur)`); ping(); } return; }
    // O instalare care nu reușește NU se mai repetă la nesfârșit. (17 dec.: instalarea 1.5.12 a eșuat ~180 de ori la rând,
    // la fiecare 5 minute, iar panoul a stat negru 4 minute din 5, o noapte întreagă.) Acum: o încercare automată;
    // dacă aplicația pornește tot pe versiunea veche, mai încearcă o singură dată pe zi, noaptea, de cel mult 3 ori.
    const a = readAttempt();
    if (a.version === upd.version && a.n > 0) {
      if (!upd.failed) {
        upd.failed = true; log(`instalarea automată a versiunii ${upd.version} nu a reușit (${a.n} încercări): nu mai repet; aștept noaptea sau instalarea de mână`);
        try { server.addEvent(`Actualizarea ${upd.version} nu s-a putut instala singură. Apasă „Instalează” la PC-ul panoului.`); } catch {}
        ping();
      }
      const h = new Date().getHours();
      if (a.n >= 3 || Date.now() - a.at < 20 * 3600e3 || h < 2 || h > 4) return;
    }
    installUpdate('automat');
  }, 60000);
}
const ATTEMPT = () => path.join(app.getPath('userData'), 'actualizare-incercata.json');
function readAttempt() { try { return JSON.parse(fs.readFileSync(ATTEMPT(), 'utf8')); } catch { return { version: '', n: 0, at: 0 }; } }
function installUpdate(how) {
  if (!updater || upd.state !== 'ready') return false;
  try { const a = readAttempt(); fs.writeFileSync(ATTEMPT(), JSON.stringify({ version: upd.version, n: (a.version === upd.version ? a.n : 0) + 1, at: Date.now() })); } catch {}
  log('instalez actualizarea ' + upd.version + ' (' + how + ')');
  backupData('v' + upd.version);
  try { fs.writeFileSync(path.join(app.getPath('userData'), 'se-actualizeaza'), upd.version); } catch {}   // paznicul din Windows așteaptă
  quitting = true;
  stopWatchdog(true);
  setImmediate(() => updater.quitAndInstall(true, true));   // instalare silențioasă + repornire
  return true;
}
// verificare după actualizare
function afterUpdateCheck() {
  try {
    const f = path.join(DATA, 'versiune.txt');
    const prev = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim() : '';
    if (prev && prev !== server.VERSION) { upd.justUpdated = { from: prev, to: server.VERSION }; log(`actualizat ${prev} → ${server.VERSION}`); }
    fs.writeFileSync(f, server.VERSION);
  } catch {}
}

global.panouDesktop = {
  list: () => displays().map(({ bounds, ...d }) => ({ ...d, role: roleOf(d) })),
  moveTo: () => placePlayer(true),
  spot: () => (player && !player.isDestroyed() ? spotText() : 'fereastra panoului nu există'),
  shot: async (what) => {
    const img = what === 'page' ? await pageImage() : (await screenImage()) || (await pageImage());
    return img && !img.isEmpty() ? img.resize({ width: 480 }).toJPEG(70) : null;
  },
  panelCheck: () => lastCheck,
  relaunch: (why) => relaunchApp(why),
  identify,
  openPath: (f) => shell.openPath(f),
  metrics,
  displayInfo,
  update: () => ({ ...upd }),
  updateAction: (a) => {
    if (a === 'check') { if (updater && !['downloading', 'ready'].includes(upd.state)) updater.checkForUpdates().catch(() => {}); return { ok: !!updater }; }
    if (a === 'install') return { ok: installUpdate('manual') };
    return { ok: false };
  },
};

// ---------- paznic independent ----------
let dog = null;
function startWatchdog() {
  try { fs.rmSync(STOP, { force: true }); } catch {}
  const args = process.argv.slice(1).filter((a) => !a.startsWith('--inspect'));   // aceleași argumente ca la pornire
  dog = spawn(process.execPath, [path.join(__dirname, 'watchdog.js'), String(process.pid), String(server.PORT), STOP, process.execPath, ...args],
    { detached: true, stdio: 'ignore', env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, windowsHide: true });
  dog.unref();
}
function stopWatchdog(temporarily) {
  try { if (!temporarily) fs.writeFileSync(STOP, new Date().toISOString()); } catch {}
  try { dog && dog.kill(); } catch {}
}

// ---------- control ----------
function openControl() {
  if (control && !control.isDestroyed()) { if (!controlOk) loadControl(); if (control.isMinimized()) control.restore(); control.show(); control.focus(); return; }
  controlOk = false;
  const prim = screen.getPrimaryDisplay().workArea;
  control = new BrowserWindow({ width: Math.min(1100, prim.width), height: Math.min(860, prim.height), x: prim.x + 40, y: prim.y + 40,
    title: 'Afișare Primăria Veche — Ecran tabletă', icon: ICON, backgroundColor: '#0b0c10', autoHideMenuBar: true,
    webPreferences: { backgroundThrottling: false } });                     // nu „adoarme” când e minimizată
  loadControl();
  control.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });   // linkuri externe în browser
  // Fereastra nu mai rămâne goală: dacă pagina nu s-a încărcat sau procesul ei a căzut, reîncercăm singuri.
  control.webContents.on('did-navigate', (_e, _u, code) => { controlOk = !code || code < 400; });
  control.webContents.on('did-fail-load', (_e, code, desc, _u, isMain) => { if (!isMain || code === -3) return; controlOk = false; log(`aplicația de control nu s-a încărcat (${code} ${desc}): reîncerc`); setTimeout(loadControl, 3000); });
  control.webContents.on('render-process-gone', (_e, det) => { controlOk = false; log('aplicația de control s-a oprit (' + det.reason + '): o reîncarc'); setTimeout(loadControl, 1500); });
  let hung = null;
  control.on('unresponsive', () => { clearTimeout(hung); hung = setTimeout(() => { log('aplicația de control nu răspunde de 30 s: o reîncarc'); loadControl(); }, 30000); });
  control.on('responsive', () => clearTimeout(hung));
  control.on('closed', () => { control = null; controlOk = false; });
}
let controlOk = false, controlTry = 0;
function loadControl() {
  if (!control || control.isDestroyed()) return;
  controlTry = Date.now();
  control.loadURL(URL + '/app.html#t=' + encodeURIComponent(server.localAdminToken())).catch(() => {});   // pe PC-ul panoului intră direct
}
// plasă de siguranță: fereastra e deschisă, dar pagina ei nu s-a încărcat în 20 de secunde → încă o încercare
setInterval(() => { if (control && !control.isDestroyed() && !controlOk && Date.now() - controlTry > 20000) { log('aplicația de control e goală: o reîncarc'); loadControl(); } }, 10000);

// ---------- MEREU PORNIT ----------
// 1) cât rulează aplicația, Windows nu are voie să adoarmă PC-ul sau să stingă ecranele;
// 2) în setările de alimentare ale Windows: repaus, hibernare și stingerea ecranului = Niciodată
//    (ca să nu adoarmă nici în cele câteva secunde dintre o repornire și pornirea aplicației).
const awake = { blockers: false, windows: null, at: 0 };
function keepAwake() {
  try {
    const a = powerSaveBlocker.start('prevent-display-sleep');
    const b = powerSaveBlocker.start('prevent-app-suspension');
    awake.blockers = powerSaveBlocker.isStarted(a) && powerSaveBlocker.isStarted(b);
  } catch {}
  if (process.platform !== 'win32') return;
  const sets = ['monitor-timeout-ac', 'monitor-timeout-dc', 'standby-timeout-ac', 'standby-timeout-dc', 'hibernate-timeout-ac', 'hibernate-timeout-dc'];
  let left = sets.length, bad = 0;
  for (const s of sets) {
    const p = spawn('powercfg', ['/change', s, '0'], { windowsHide: true });
    const done = (ok) => { if (!ok) bad++; if (--left === 0) { awake.windows = bad === 0; awake.at = Date.now(); } };
    p.on('error', () => done(false)); p.on('exit', (c) => done(c === 0));
  }
}
global.panouAwake = awake;

app.on('second-instance', (_e, argv) => { if (!argv.includes('--paznic')) openControl(); });   // pornirile paznicului nu deschid nimic

// ---------- AL DOILEA PAZNIC: sarcină programată Windows ----------
// Pornește aplicația la logare și o verifică la fiecare 5 minute. Dacă tot ce e în aplicație cade
// (inclusiv paznicul ei), Windows o pornește din nou. Nu cere drepturi de administrator.
function installTask() {
  if (process.platform !== 'win32' || !app.isPackaged) return;
  const tr = `"${process.execPath}" --paznic`;
  const mk = (name, extra) => new Promise((res) => {
    const p = spawn('schtasks', ['/Create', '/F', '/TN', name, '/TR', tr, ...extra], { windowsHide: true });
    p.on('exit', (c) => res(c === 0)); p.on('error', () => res(false));
  });
  Promise.all([mk('Afisare Primaria Veche - paznic', ['/SC', 'MINUTE', '/MO', '5']), mk('Afisare Primaria Veche - la pornire', ['/SC', 'ONLOGON', '/DELAY', '0001:00'])])
    .then(([a, b]) => { awake.task = a && b; log('sarcini programate Windows: ' + (a ? 'paznic ✓ ' : 'paznic ✗ ') + (b ? 'la pornire ✓' : 'la pornire ✗')); });
}
app.on('window-all-closed', () => { /* rămâne pornit în bara de sistem */ });
app.on('before-quit', () => { quitting = true; });
// numărăm căderile grafice; la 3 în 24 de ore trecem pe afișare fără accelerare grafică (de la următoarea pornire)
const gfxCrashes = [];
function gfxCrash(what) {
  const now = Date.now(); gfxCrashes.push(now);
  while (gfxCrashes.length && now - gfxCrashes[0] > 24 * 3600e3) gfxCrashes.shift();
  if (gfxCrashes.length >= 3 && !fs.existsSync(SAFE_GFX)) {
    try { fs.writeFileSync(SAFE_GFX, new Date().toISOString() + ' ' + what); } catch {}
    log('3 căderi grafice în 24 h: trec pe afișare fără accelerare grafică');
    try { server.addEvent('Placa video a căzut de 3 ori: trec pe afișarea sigură și repornesc aplicația'); } catch {}
    setTimeout(() => { quitting = true; stopWatchdog(true); app.relaunch(); app.exit(0); }, 3000);
  }
}
app.on('child-process-gone', (_e, d) => { if (d.type === 'GPU' && d.reason !== 'clean-exit') { log('procesul plăcii video s-a oprit: ' + d.reason); gfxCrash('GPU ' + d.reason); } });

app.whenReady().then(() => {
  try { fs.rmSync(path.join(app.getPath('userData'), 'se-actualizeaza'), { force: true }); } catch {}
  log(`pornit ${server.VERSION}${app.isHardwareAccelerationEnabled && !app.isHardwareAccelerationEnabled() ? ' (afișare fără accelerare grafică)' : ''}`);
  app.setLoginItemSettings({ openAtLogin: true });          // pornește singur cu Windows / macOS (și după o pană de curent)
  keepAwake();                                              // PC-ul și ecranele nu adorm niciodată
  installTask();                                            // al doilea paznic, în Windows
  afterUpdateCheck();
  server.start(() => {
    openPlayer(); openControl();
    startWatchdog(); setupUpdater();
    const img = nativeImage.createFromPath(ICON).resize({ width: 18, height: 18 });
    tray = new Tray(img);
    let shown = null;
    const buildTray = () => {
      const pin = server.initialPin();
      const key = String(pin) + upd.state;
      if (key === shown) return; shown = key;
      tray.setToolTip(pin ? `Afișare Primăria Veche · PIN ${pin}` : 'Afișare Primăria Veche');
      tray.setContextMenu(Menu.buildFromTemplate([
        { label: 'Deschide aplicația de control', click: openControl },
        { label: 'Reîncarcă ecranul panoului', click: () => player ? player.reload() : openPlayer() },
        { label: pin ? `PIN: ${pin}` : 'Parolă: setată de administrator', enabled: false },
        ...server.addresses().map((ip) => ({ label: `Din telefon: http://${ip}:${server.PORT}`, enabled: false })),
        ...(upd.state === 'ready' ? [{ label: `Instalează actualizarea ${upd.version}`, click: () => installUpdate('meniu') }] : []),
        { type: 'separator' },
        { label: 'Ieșire (oprește panoul)', click: () => { quitting = true; stopWatchdog(); app.exit(0); } },
      ]));
    };
    buildTray(); setInterval(buildTray, 3000);
    tray.on('click', openControl);
  }, (e) => { log('nu pot porni: ' + (e.code || e.message) + ' — ies; paznicul din Windows mă pornește din nou'); quitting = true; app.exit(1); });
  // fiecare apariție/dispariție a unui ecran se scrie în jurnal: așa se vede dacă legătura HDMI cu panoul cade
  screen.on('display-added', (_e, d) => { log(`ecran apărut în Windows: ${d.id} (${d.size.width}×${d.size.height})`); checkPanel(); placePlayer(); });
  screen.on('display-removed', (_e, d) => { log(`ecran dispărut din Windows: ${d.id} (${d.size.width}×${d.size.height})`); if (checkPanel()) placePlayer(); });
  screen.on('display-metrics-changed', () => { if (checkPanel()) placePlayer(); });
});
