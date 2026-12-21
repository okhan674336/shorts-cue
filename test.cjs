const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const code = fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
let file;
class Element {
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
  URL:{createObjectURL(f){file=f}}, Blob, setTimeout(){},confirm:()=>true};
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
