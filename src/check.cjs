const assert=require('node:assert/strict'), data=require('./data.json'),icons=require('./icons.json');
const p=require('./planner')(data), layout=require('./layout');
const cost=(id,n=1,plans=p.defaults)=>p.calculate(id,n,plans);
assert.deepEqual(cost('minecraft:iron_ingot').sources,{'minecraft:cobblestone':72});
assert.equal(cost('minecraft:quartz',4).sources['minecraft:cobblestone'],8);
assert.equal(cost('minecraft:stone').sources['minecraft:cobblestone'],1);
assert.equal(cost('create:brass_ingot',2).sources['create:zinc_ore'],1);
assert.deepEqual(cost('create:bar_of_chocolate').sources,{'minecraft:milk':250,'minecraft:cocoa_beans':1,'minecraft:sugar_cane':1});
const precision=p.defaults['create:precision_mechanism'].r;
assert.equal(precision.yield,.8);
assert.deepEqual(precision.inputs,{'create:golden_sheet':1,'create:cogwheel':5,'create:large_cogwheel':5,'minecraft:iron_nugget':5});
assert.deepEqual(p.defaults['create:sturdy_sheet'].r.steps,[['filling','minecraft:lava',500],['pressing'],['pressing']]);
const shared=p.solve({'minecraft:flint':'splashing/gravel#0'});
assert.equal(cost('create:andesite_alloy',1,shared).sources['minecraft:cobblestone'],9);
assert.equal(new Set(data.recipes.map(r=>r.key)).size,data.recipes.length);
let n=0, blocked=[];
for(const id of Object.keys(data.items)){
  assert(p.defaults[id]&&icons[id],id);
  for(const r of p.options[id]){
    const plans=p.solve({[id]:r.key});
    if(!plans[id]){blocked.push(r.key);continue}
    const c=cost(id,64,plans),g=layout(id,plans);
    assert.equal(c.ids.size,g.nodes.length);
    assert(Object.values(c.sources).every(n=>Number.isFinite(n)&&n>0));
    for(const a of g.nodes) {
      const ra=plans[a.id].r;
      assert(ra.source||Object.keys(ra.inputs).length);
      for(const k of Object.keys(ra.inputs))assert(g.nodes.find(b=>b.id===k).x<a.x);
      for(const b of g.nodes)if(a!==b)assert(Math.abs(a.x-b.x)>=g.width||Math.abs(a.y-b.y)>=g.height,id);
    }
    n++;
  }
}
console.log(Object.keys(data.items).length,'items,',n,'plans. Cyclic options blocked:',blocked);
