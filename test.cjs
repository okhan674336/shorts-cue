const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const code = fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
let file;
class Element {
   get valueAsNumber(){return this.value === "" ? NaN : Number(this.value)}
  constructor(){this.style={};this.children=[]}
  append(child){this.children.push(child)}
  replaceChildren(){this.children=[]}
  insertRow(){const r=new Element();this.append(r);return r}
  createTHead(){return this.insertRow()}
  createTBody(){return this.insertRow()}
  click(){this.onclick?.()}
}
const els = {};
const get = id => els[id] ??= new Element();
const ctx = {document:{getElementById:get,createElement:()=>new Element(),addEventListener(){}},
  URL:{createObjectURL(f){file=f}}, Blob, TextDecoder, setTimeout(){},confirm:()=>true};
get("pause").value=0; get("mode").value="script"; get("subtitles").value="";
get('pace').value=150;get('target').value=58;get('script').value='';
vm.runInNewContext(code,ctx);
assert.equal(get('save').disabled,true);
get('demo').click();
assert.equal(get('list').children.length,5);
get('script').value='Hello world\r\n\nहवा में\n';
get('pace').value=120;
get('target').value=2;
ctx.render();
assert.equal(get('status').textContent,'Right on target.');
get('save').click();
file.text().then(text => assert.equal(text, '1\r\n00:00:00,000 --> 00:00:01,000\r\nHello world\r\n\r\n2\r\n00:00:01,000 --> 00:00:02,000\r\nहवा में\r\n'));
const timed=ctx.plan('a\nb\nc\nd\ne\nf\ng',137,1);
assert.equal(timed.end,Math.round(7*60000/137));
assert.ok(timed.left<0);
timed.cues.slice(1).forEach((cue,i)=>assert.equal(cue.start,timed.cues[i].end));
assert.equal(ctx.stamp(3600123),'01:00:00,123');
assert.equal(ctx.plan('  \n  ',100,10).words,0);
assert.throws(()=>ctx.plan('ok',0,10),/whole numbers/);
get('target').value=0;
ctx.render();
assert.equal(get('status').className,'error');
assert.equal(get('save').disabled,true);
assert.equal(get('save').onclick,null);

const test = require('node:test');
const raw = '1\r\n00:00:01,000 --> 00:00:02,500\r\nA & B\r\nहवा में\r\n\r\n2\r\n00:00:03,000 --> 00:00:04,000\r\n<end>\r\n';

test('pause between nonempty lines only, without drift', () => {
  const plan = ctx.plan('a\n\nb\nc', 137, 5, 350);
  assert.equal(plan.cues[0].start, 0);
  assert.equal(plan.cues[1].start - plan.cues[0].end, 350);
  assert.equal(plan.end, Math.round(180000 / 137) + 700);
  assert.equal(plan.left, 5000 - plan.end);
  assert.equal(ctx.plan('one', 120, 1, 100).end, 500);
  for (const value of [-1, 2.3, 60001, NaN]) {
    assert.throws(() => ctx.plan('x', 120, 60, value), /pause/);
  }
});

test('SRT preserves timing, Unicode and multiline captions across a round trip', () => {
  const copy = ctx.adjustSrt('\uFEFF' + raw, 0, 4);
  assert.equal(copy.left, 0);
  assert.equal(ctx.toSrt(copy.cues), raw);
  const shifted = ctx.adjustSrt(raw, -1000, 4);
  assert.equal(shifted.cues[0].start, 0);
  assert.equal(shifted.cues[1].start - shifted.cues[0].end, 500);
  assert.equal(shifted.end, 3000);
  assert.equal(ctx.adjustSrt(raw, 500, 4).left, -500);
  assert.equal(ctx.toVtt(shifted.cues),
    'WEBVTT\n\n00:00:00.000 --> 00:00:01.500\nA &amp; B\nहवा में\n\n00:00:02.000 --> 00:00:03.000\n&lt;end&gt;\n');
});

test('invalid timings and missing text identify the offending cue', () => {
  assert.throws(() => ctx.adjustSrt(raw, -1001, 4), /Cue 1 starts before/);
  assert.throws(() => ctx.adjustSrt(raw.replace('03,000', '02,499'), 0, 4), /Cue 2 overlaps/);
  assert.throws(() => ctx.adjustSrt(raw.replace('04,000', '03,000'), 0, 4), /Cue 2 must end/);
  assert.throws(() => ctx.adjustSrt(raw.replace('03,000', '60,000'), 0, 4), /Cue 2 needs/);
  assert.throws(() => ctx.adjustSrt(raw.replace('<end>', ''), 0, 4), /Cue 2 has no text/);
  assert.throws(() => ctx.adjustSrt(raw, 1.5, 4), /Shift/);
  assert.throws(() => ctx.adjustSrt(raw, 0, 0), /target/);
});

test('SRT file loading, download and invalidation', async () => {
  get('mode').value = 'srt';
  get('target').value = 4;
  const input = {files: [new Blob([raw])]};
  await get('file').onchange({target:input});
  assert.equal(get('status').textContent, 'Right on target.');
  get('save').click();
  assert.equal(await file.text(), raw);
  get('vtt').click();
  assert.match(await file.text(), /^WEBVTT\n\n00:00:01\.000/);
  get('shift').value = -1001;
  ctx.render();
  for (const id of ['save', 'vtt']) {
    assert.equal(get(id).disabled, true);
    assert.equal(get(id).onclick, null);
  }
});
