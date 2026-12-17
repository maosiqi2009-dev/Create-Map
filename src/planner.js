// Each recipe consumes ALL inputs. Recipes for the same item are alternatives.
function makePlanner({items, recipes}) {
  const options = {}, uses = {};
  for (const [id,item] of Object.entries(items)) {
    options[id] = []; uses[id] = [];
    if (item.source) options[id].push({key:'@'+id, id, inputs:{}, yield:1,
      source:item.source, renewable:item.renew, penalty:item.penalty || 0});
  }
  for (const r of recipes) {
    for (const id of Object.keys(r.inputs)) uses[id].push(r);
    const yields = {};
    for (const o of r.outputs) yields[o.id] = (yields[o.id] || 0) + o.n * o.p;
    for (const [id,y] of Object.entries(yields)) {
      if (id in r.inputs || y <= 0) continue;
      // Failure rewards are visible in assembly details, never suggested as production.
      if (r.steps && id !== r.outputs[0].id) continue;
      options[id].push({...r,id,yield:y,penalty:(r.penalty||0)+(r.outputs[0].id===id?0:0.4)});
    }
  }
  // A positive cost for each operation leaves unseeded recycling loops unreachable.
  // Prefer a completely renewable plan, then minimise external inputs, then work.
  function rank(r,plans) {
    let external = (r.source && !r.renewable) || r.vein ? 1 : 0;
    let work = r.penalty + (r.source ? 0 : 1);
    for (const id of Object.keys(r.inputs)) {
      if (!plans[id]) return null;
      external += plans[id].external;
      work += plans[id].work;
    }
    return {r,external,work};
  }
  function compare(a,b) {return (a.external-b.external) || (a.work-b.work)}
  const ids=Object.keys(items);
  function solve(pins={}) {
    const plans={};
    for(let i=0;i<ids.length;i++){
      let changed=false;
      for(const id of ids) for(const r of options[id]){
        if(pins[id] && pins[id]!==r.key) continue;
        const p=rank(r,plans);
        if(p && (!plans[id] || compare(p,plans[id])<0)){
          plans[id]=p; changed=true;
        }
      }
      if(!changed) break;
    }
    return plans;
  }
  // Missing ingredients are external inputs, not a reason to drop their downstream recipes.
  function externalInput(id) {
    options[id].push({key:'@'+id,id,inputs:{},yield:1,source:'外部供给',renewable:false,penalty:0});
  }
  for(const id of ids) if(!options[id].length) externalInput(id);
  let defaults=solve();
  // An unseeded conversion loop can still be browsed. Never add fallbacks for pinned plans.
  const unresolved=ids.filter(id=>!defaults[id]);
  if(unresolved.length){
    for(const id of unresolved) externalInput(id);
    defaults=solve();
  }
  for (const list of Object.values(options)) list.sort((a,b)=>{
    const l=rank(a,defaults),r=rank(b,defaults);
    return l&&r ? compare(l,r) : Number(!l)-Number(!r);
  });
  // Plan batches downstream first. Multiple outputs from one machine run share its inputs.
  function calculate(target, amount, plans) {
    const order=[],seen=new Set(),ids=new Set(),counts={},runs={},sources={};
    let stochastic=false;
    function visit(id){
      ids.add(id);
      const r=plans[id].r;
      if(seen.has(r.key)) return;
      seen.add(r.key);
      for(const k of Object.keys(r.inputs)) visit(k);
      order.push(r);
    }
    visit(target);
    counts[target]=amount;
    for(const r of [...order].reverse()){
      if(r.source){sources[r.id]=counts[r.id];continue}
      const selected=r.outputs.filter(o=>ids.has(o.id) && plans[o.id].r.key===r.key);
      if(selected.some(o=>o.p<1)) stochastic=true;
      const n=Math.max(...selected.map(o=>Math.ceil(counts[o.id]/plans[o.id].r.yield-1e-9)));
      runs[r.key]=n;
      for (const [id,v] of Object.entries(r.inputs)) counts[id]=(counts[id]||0)+n*v;
    }
    return {order,counts,runs,sources,stochastic,ids};
  }
  return {defaults,solve,calculate,options,uses};
}
if(typeof module!=='undefined') module.exports=makePlanner;
