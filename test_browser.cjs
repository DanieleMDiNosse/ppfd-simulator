// Integration test: Node + Chrome, no driver packages or network required.
const {spawn} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const {model, presets} = require('./physics.js');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ppfd-test-'));
const chrome = spawn(process.env.CHROME || 'google-chrome', [
  '--headless', '--disable-gpu', '--no-first-run', '--disable-background-networking',
  '--user-data-dir=' + profile, '--remote-debugging-pipe', 'about:blank'
], {stdio: ['ignore', 'ignore', 'inherit', 'pipe', 'pipe']});
const pending = new Map(), exceptions = [];
let sessionId, id = 0, buf = '';
function call(method, params = {}) {
  return new Promise((resolve, reject) => {
    pending.set(++id, {resolve, reject});
    chrome.stdio[3].write(JSON.stringify({id, method, params, sessionId}) + '\0');
  });
}
chrome.stdio[4].setEncoding('utf8').on('data', data => {
  const messages = (buf + data).split('\0');
  buf = messages.pop();
  for (const text of messages) {
    const msg = JSON.parse(text);
    if (msg.id) {
      const p = pending.get(msg.id);
      if (msg.error) p.reject(msg.error); else p.resolve(msg.result);
      pending.delete(msg.id);
    }
    if (msg.method === 'Runtime.exceptionThrown') exceptions.push(msg.params.exceptionDetails.text);
  }
});
async function ev(expression) {
  const result = await call('Runtime.evaluate', {expression, awaitPromise:true, returnByValue:true});
  if (result.exceptionDetails) throw Error(result.exceptionDetails.exception.description);
  return result.result.value;
}
async function load(url) {
  await call('Page.navigate', {url});
  await ev(`new Promise(done=>{if(document.readyState==='complete')done();else window.addEventListener('load',()=>done())})`);
}
async function exercise() {
  const el = id => document.getElementById(id);
  function set(id, v) {
    const slider = el('slider-' + id);
    slider.value = v;
    slider.dispatchEvent(new Event('input'));
  }
  const click = id => el(id).click();
  const read = () => +el('val-ppfd-big').textContent;
  const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const result = {presets:{}, doses:[]};
  for (const button of document.querySelectorAll('#preset-lamps-grid button')) {
    button.click();
    result.presets[button.id.slice(7)] = read();
  }
  click('preset-strip20');
  result.stripDli = el('metric-dli').textContent;
  result.stripMobile = el('mobile-mini-sub')?.textContent;
  click('preset-doc35');
  for (const h of [4,12,20]) {
    set('hours', h);
    result.doses.push(el('plant-dli-target').textContent);
  }
  set('hours', 12);
  click('btn-auto-z');
  result.snapped = read();
  set('power',150); set('beam',20);
  result.disabled = el('btn-auto-z').disabled && el('btn-mobile-opt').disabled;
  click('preset-spot8'); set('r',40); click('view-heatmap');
  await frame();
  result.spot = read();
  // Read an off-axis cell away from marker, labels and grid overlays.
  result.mapColor = window.mapColor;
  result.mapLabel = window.mapLabel;
  click('preset-board65'); click('btn-plane-normal'); set('z',5); set('r',12);
  await frame();
  click('view-chart'); await frame(); click('view-cone'); await frame();
  result.shared = read();
  click('btn-share-url');
  result.url = location.href;
  return result;
}
// Create, cancel, restore, edit and delete a real local preset in both layouts.
async function testPersonal(base, lang) {
  const click = selector => ev(`document.querySelector('${selector}').click()`);
  const panel = '#preset-editor';
  const isOpen = () => ev(`document.querySelector('${panel}').open`);
  const read = () => ev(`document.getElementById('val-ppfd-big').textContent`);
  const set = values => ev(`(() => {
    const form = document.getElementById('preset-form');
    for (const [key,value] of Object.entries(${JSON.stringify(values)})) {
      const field = form.elements.namedItem(key);
      field.value = value;
      field.dispatchEvent(new Event('input',{bubbles:true}));
    }
  })()`);
  assert.ok(await ev(`!!document.getElementById('new-preset')`), 'Missing preset editor');
  if (lang === 'it') await click('#btn-toggle-hud');
  assert.doesNotMatch(await ev(`document.getElementById('lbl-power').textContent`), /\$/);
  await click('#preset-sansi10');
  const before = await read();
  await click('#new-preset');
  assert.ok(await isOpen());
  assert.equal(await ev(`document.querySelector('#preset-editor').scrollWidth <= document.querySelector('#preset-editor').clientWidth`), true);
  assert.equal(await ev(`document.querySelector('[name=targetZCm]').value`), '30.48');
  await set({powerW: 40});
  await click('#cancel-preset');
  assert.equal(await read(), before);
  await click('#new-preset');
  const values = {label:'Balcone <b>1</b>', powerW:23.5, efficacyLmW:113, beamAngleDeg:95,
    forward:82, kConv:0.0173, geometry:'strip', targetZCm:27.25, targetRCm:-12,
    planeMode:'normal', photoperiodH:14.5, plantId:'custom', cmin:200, cmax:150};
  await set(values);
  await click('#save-preset');
  assert.ok(await isOpen(), 'reversed custom range');
  await set({cmax:350, powerW:9999});
  await click('#save-preset');
  assert.ok(await isOpen(), 'invalid power');
  await set({powerW:23.5});
  const preview = await ev(`document.getElementById('preset-preview').textContent`);
  await click('#save-preset');
  assert.equal(await isOpen(),false);
  const ppfd = await read();
  assert.ok(preview.includes(ppfd));
  const ref = model({...values, forward:0.82}, 'normal').ppfd(27.25,-12);
  assert.ok(Math.abs(+ppfd-ref) <= .05);
  await click('#btn-share-url');
  const shared = await ev('location.href');
  assert.ok(!shared.includes('Balcone'));
  await load(base + '?lang=' + lang + '&z=45');
  if (lang === 'it') await click('#btn-toggle-hud');
  assert.equal(await ev(`document.querySelector('.apply-preset').textContent`),values.label);
  await click('.apply-preset');
  assert.equal(await read(),ppfd);
  assert.deepEqual(await ev(`['slider-power','slider-efficacy','slider-beam','slider-opt-eff','slider-kconv',
    'source-geometry','slider-z','slider-r','slider-hours','select-plant','input-custom-min','input-custom-max']
    .map(id=>document.getElementById(id).value)`),
    ['23.5','113','95','82','0.0173','strip','27.25','-12','14.5','custom','200','350']);
  assert.ok(await ev(`document.getElementById('btn-plane-normal').classList.contains('active')`));
  await click('#new-preset');
  await set({label:'  BALCONE <b>1</b>  '});
  await click('#save-preset');
  assert.ok(await isOpen(), 'duplicate name');
  await click('#cancel-preset');
  await click('.edit-preset');
  await set({powerW:42, label:'Grow 42'});
  await click('#save-preset');
  assert.notEqual(await read(),ppfd);
  await load(shared);
  assert.equal(await read(), ppfd);
  assert.deepEqual(await ev(`[...document.querySelectorAll('.apply-preset')].map(e=>e.textContent)`), ['Grow 42']);
  await click('.edit-preset');
  await click('#delete-preset');
  assert.ok(await isOpen(), 'delete must require confirmation');
  await click('#confirm-delete');
  await load(base + '?lang=' + lang);
  assert.equal(await ev(`document.querySelectorAll('.apply-preset').length`),0);
  assert.deepEqual(exceptions, []);
}
async function main() {
  const {targetId} = await call('Target.createTarget', {url:'about:blank'});
  ({sessionId} = await call('Target.attachToTarget', {targetId, flatten:true}));
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Network.enable');
  await call('Network.setBlockedURLs', {urls:['https://*','http://*']});
  // Capture the actual square shelf bitmap before the overlays are painted.
  await call('Page.addScriptToEvaluateOnNewDocument', {source:`
    const text = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function(label, ...args) {
      if (label.includes('r=40cm') && label.includes('µmol')) window.mapLabel = label;
      return text.call(this,label,...args);
    };
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function(image, ...args) {
      if (image.width === 121 && image.height === 121) {
        window.mapColor = [...image.getContext('2d').getImageData(100,60,1,1).data];
      }
      return draw.call(this,image,...args);
    };`});
  for (const [file, width, height, lang] of [['index.html',1366,850,'en'], ['led-ppfd.html',390,844,'it']]) {
    await call('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile:width<600});
    const base = pathToFileURL(path.resolve(file)).href;
    await load(`${base}?lang=${lang}`);
    const toggle = `document.getElementById('pg-standalone-lang').click()`;
    await ev(toggle);
    assert.notEqual(await ev('getPlaygroundLang()'), lang);
    await ev(toggle);
    assert.equal(await ev('getPlaygroundLang()'), lang);
    const r = await ev(`(${exercise})()`);
    assert.deepEqual(exceptions, []);
    assert.equal(new Set(r.doses).size, 3, 'daily verdict must respond to hours');
    assert.ok(r.disabled, 'impossible heights must be disabled');
    assert.ok(r.snapped >= 120 && r.snapped <= 250);
    for (const [key, params] of Object.entries(presets)) {
      const ref = model(params,'horizontal').ppfd(params.targetZCm);
      assert.ok(Math.abs(r.presets[key]-ref) <= .05, key);
    }
    assert.ok(Math.abs(r.spot - model(presets.spot8,'horizontal').ppfd(25,40)) <= .005);
    assert.deepEqual(r.mapColor, [30,58,138,255]);
    assert.match(r.mapLabel, /0\.02 µmol/);
    assert.match(r.stripDli, /^<6 mol/);
    assert.match(r.stripMobile, /DLI <6 mol/);
    await load(r.url);
    assert.equal(await ev(`document.getElementById('slider-z').value`), '5');
    assert.equal(await ev(`+document.getElementById('val-ppfd-big').textContent`), r.shared);
    assert.equal(await ev(`document.getElementById('source-geometry').value`), 'panel');
    assert.deepEqual(exceptions, []);
    await load(`${base}?w=36&eff=75&beam=60&opt=41&k=0.019&z=30.48&plant=custom&cmin=200&cmax=300`);
    assert.equal(await ev(`+document.getElementById('val-ppfd-big').textContent`), 265.6);
    assert.equal(await ev(`document.getElementById('btn-auto-z').disabled`), false);
    assert.doesNotMatch(await ev(`document.getElementById('plant-dli-target').textContent`), /[0-9]/);
    assert.deepEqual(exceptions, []);
    await testPersonal(base,lang);
    console.log(file, width, lang, 'PASS: editor, storage, links, optics, presets:', Object.keys(r.presets).length);
  }
  await call('Page.addScriptToEvaluateOnNewDocument', {source:`
    Object.defineProperty(window, 'localStorage', {get(){throw new Error('Storage disabled')}});`});
  await load(pathToFileURL(path.resolve('index.html')).href + '?lang=it&z=25');
  assert.ok(await ev(`!document.getElementById('storage-warning').hidden`));
  await ev(`document.getElementById('new-preset').click();
    const label = document.querySelector('[name=label]');
    label.value='Solo sessione'; label.dispatchEvent(new Event('input',{bubbles:true}));
    document.getElementById('save-preset').click()`);
  assert.equal(await ev(`document.querySelector('.apply-preset').textContent`),'Solo sessione');
  assert.deepEqual(exceptions, []);
  console.log('PASS: session-only presets without local storage');
}
const timer = setTimeout(()=>{process.exitCode=1; chrome.kill();},30000);
chrome.on('close',()=>{
  clearTimeout(timer);
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:3});
  if (pending.size) process.exitCode = 1;
});
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>chrome.kill());
