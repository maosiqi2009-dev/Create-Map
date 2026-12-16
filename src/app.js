const $=s=>document.querySelector(s);
const svgPaths={
 menu:'M3 5h18v14H3z M9 5v14',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
 back:'M20 12H4m7-7-7 7 7 7',sliders:'M3 7h4m4 0h10M3 17h11m4 0h3M7 4h4v6H7zM14 14h4v6h-4z',
 x:'M5 5l14 14M5 19 19 5',minus:'M5 12h14',plus:'M5 12h14M12 5v14',
 fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',star:'M12 2 15 9 22 9.5 16.6 14.3 18.3 21 12 17.4 5.7 21 7.4 14.3 2 9.5 9 9Z',
 next:'M9 6l6 6-6 6',down:'M5 9l7 7 7-7',list:'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1',
 branch:'M5 5v11q0 3 3 3h11M5 12h7q3 0 3-3V4M12 7l3-3 3 3M16 16l3 3-3 3'
};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+svgPaths[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon));
const ops={
 crushing:['粉碎','crushing_wheel'],milling:['研磨','millstone'],pressing:['辊压','mechanical_press'],
 compacting:['盆内压实','mechanical_press'],packing:['压块打包','mechanical_press'],mixing:['搅拌','mechanical_mixer'],
 heated:['加热搅拌','mechanical_mixer'],superheated:['超级加热','mechanical_mixer'],
 splashing:['鼓风洗涤','encased_fan'],haunting:['鼓风缠魂','encased_fan'],filling:['注液','spout'],emptying:['排液','item_drain'],
 item_application:['贴合','deployer'],deploying:['机械手装配','deployer'],sequenced_assembly:['序列装配','sequenced_gearshift'],
 mechanical_crafting:['动力合成','mechanical_crafter'],cutting:['动力锯切割','mechanical_saw'],
 sandpaper_polishing:['砂纸打磨','sand_paper'],smelting:['熔炼','minecraft:furnace'],blasting:['高炉熔炼','minecraft:blast_furnace'],
 smoking:['烟熏','minecraft:smoker'],campfire_cooking:['营火烹饪','minecraft:campfire'],component:['基础合成','minecraft:crafting_table'],generator:['遇水冷却','minecraft:water_bucket']
};
const items=DATA.items,planner=makePlanner(DATA),{defaults,options}=planner;
const name=id=>items[id].name;
const img=(id,size=24)=>'<img draggable="false" width="'+size+'" height="'+size+'" alt="" src="'+ICON[id]+'">';
const proc=r=>r.source||ops[r.op][0];
const tool=op=>{const t=ops[op][1];return img(t.includes(':')?t:'create:'+t,19)};
const qty=(id,n)=>Number(n.toFixed(3)).toLocaleString('en-US')+(items[id].fluid?' mB':'');
const pct=p=>Number((p*100).toFixed(2))+'%';
const iconName=(id,n)=>img(id)+name(id)+(n?' × '+qty(id,n):'');
const hot=['create:andesite_alloy','minecraft:iron_ingot','minecraft:gold_ingot','minecraft:quartz','create:precision_mechanism','create:brass_ingot','create:bar_of_chocolate','create:sturdy_sheet','create:track','create:crushing_wheel'];
const aliases={'minecraft:cobblestone':'原石 鹅卵石','minecraft:gravel':'沙砾','create:shaft':'传动轴','create:cogwheel':'小齿轮','create:andesite_alloy':'安山岩合金','create:golden_sheet':'黄金板','create:bar_of_chocolate':'巧克力棒 巧克力','minecraft:quartz':'石英','minecraft:lava':'熔岩','create:track':'铁路 铁轨'};
for(const metal of ['gold','copper','iron','zinc']){
  const id='create:crushed_raw_'+metal;
  aliases[id]='粉碎粗'+name(id).slice(2,3);
}
aliases['minecraft:gravel']='砂砾';
aliases['minecraft:lava']='岩浆';
const ids=Object.keys(items).sort((a,b)=>name(a).localeCompare(name(b),'zh'));
const products=ids.filter(id=>options[id].some(r=>r.op&&r.op!=='component'));
function loadSetting(key,fallback){
  try{return JSON.parse(localStorage.getItem('lines.'+key))??fallback}catch{return fallback}
}
function save(key,val){try{localStorage.setItem('lines.'+key,JSON.stringify(val))}catch{}}
function stageKeys(id,planMap=defaults){
  const keys=new Set(),seen=new Set();
  function visit(item){
    const r=planMap[item]?.r;
    if(!r||seen.has(r.source?'source:'+item:r.key))return;
    if(r.source){keys.add('source:'+item);return}
    seen.add(r.key);
    Object.keys(r.inputs).forEach(visit);
    keys.add(r.key);
  }
  visit(id);return keys;
}
const built=new Set();
for(const saved of loadSetting('built',[])){
  if(DATA.recipes.some(r=>r.key===saved)){built.add(saved);continue}
  // Migrate the previous item-level marks to complete default upstream chains.
  if(items[saved])stageKeys(saved).forEach(key=>built.add(key));
}
let prefs=loadSetting('prefs',{gap:60,stroke:2.5}),filter=0;
let target=hot[0],pins={},plans=defaults,amount=1,calc,diagram;
const stack=[],cam={x:0,y:0,s:1},stage=$('#stage'),world=$('#world'),dialog=$('dialog');
const narrow=()=>window.innerWidth<=900;
function stageStatus(id,planMap=defaults){
  const keys=stageKeys(id,planMap),done=[...keys].filter(key=>built.has(key)).length;
  return {total:keys.size,done,complete:keys.size>0&&done===keys.size,partial:done>0&&done<keys.size};
}
function catalog(){
  const groups=new Map();
  function add(label,id){
    if(!groups.has(label))groups.set(label,[]);
    groups.get(label).push(id);
  }
  for(const id of [...new Set([...hot,...products,...built])]){
    if(!items[id])continue;
    const status=stageStatus(id);
    if(filter===1&&defaults[id].external||filter===2&&!status.done)continue;
    const op=defaults[id].r.op;
    const group=op==='sequenced_assembly'||op==='mechanical_crafting'?ops[op][0]:hot.includes(id)?'常用产线':proc(defaults[id].r);
    add(group,id);
  }
  const count=[...groups.values()].flat().length;
  $('#total').textContent=count;
  $('#catalog').innerHTML=[...groups].map(([group,list])=>'<details open><summary>'+svg('down')+group+'<small>'+list.length+'</small></summary>'+list.map(id=>
    '<button data-go="'+id+'" class="row '+(id===target?'active':'')+'">'+img(id,28)+'<span>'+name(id)+'</span>'+(status.complete?svg('star'):status.partial?'<em class="partial">'+status.done+'/'+status.total+'</em>':defaults[id].external?'':'<em>∞</em>')+'</button>').join('')+'</details>').join('')||'<p>点击物品旁的 ☆ 标记整条产线</p>';
  const completed=products.filter(id=>stageStatus(id).complete).length;
  $('#progress').innerHTML='<span>'+svg('star')+'已建产线</span><b>'+completed+' / '+products.length+'</b>';
}
$('#filters').onclick=e=>{
  if(e.target.tagName!=='BUTTON')return;
  [...e.currentTarget.children].forEach((b,i)=>{b.classList.toggle('chosen',b===e.target);if(b===e.target)filter=i});
  catalog();$('#catalog').scrollTop=0;
};
function side(show){
  document.body.classList.toggle(narrow()?'open':'hide',narrow()?show:!show);
}
$('#menu').onclick=()=>side(narrow()?!document.body.classList.contains('open'):document.body.classList.contains('hide'));
$('#closeMenu').onclick=()=>side(false);
$('#star').onclick=()=>{
  const keys=stageKeys(target,plans),status=stageStatus(target,plans);
  if(status.complete)keys.forEach(key=>built.delete(key));else keys.forEach(key=>built.add(key));
  save('built',[...built]);catalog();paint();
};
function apply(){
  world.style.transform='translate('+cam.x+'px,'+cam.y+'px) scale('+cam.s+')';
  $('#zoom').textContent=Math.round(cam.s*100)+'%';
}
function fit(){
  cam.s=Math.min(1.2,(stage.clientWidth-48)/diagram.w,(stage.clientHeight-42)/diagram.h);
  cam.s=Math.max(.05,cam.s);
  cam.x=(stage.clientWidth-diagram.w*cam.s)/2;cam.y=(stage.clientHeight-diagram.h*cam.s)/2;apply();
}
function zoom(s,x=stage.clientWidth/2,y=stage.clientHeight/2){
  s=Math.max(.06,Math.min(3,s));
  cam.x=x-(x-cam.x)*s/cam.s;cam.y=y-(y-cam.y)*s/cam.s;cam.s=s;apply();
}
$('#minus').onclick=()=>zoom(cam.s/1.2);$('#plus').onclick=()=>zoom(cam.s*1.2);
$('#zoom').onclick=()=>zoom(1);$('#fit').onclick=fit;
stage.onwheel=e=>{
  e.preventDefault();const r=stage.getBoundingClientRect();
  zoom(cam.s*Math.exp(-Math.max(-150,Math.min(e.deltaY,150))*(e.ctrlKey?.009:.002)),e.clientX-r.left,e.clientY-r.top);
};
let drag,pinch;
const touches=new Map();
function fingers(){
  const [a,b]=touches.values(),r=stage.getBoundingClientRect();
  return {x:(a.x+b.x)/2-r.left,y:(a.y+b.y)/2-r.top,d:Math.hypot(a.x-b.x,a.y-b.y)};
}
stage.onpointerdown=e=>{
  if(e.button!==0)return;
  if(e.pointerType==='touch'){
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(touches.size>1){
      for(const id of touches.keys())stage.setPointerCapture(id);
      drag=null;pinch=fingers();return;
    }
  }
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:cam.x,b:cam.y};
};
stage.onpointermove=e=>{
  if(touches.has(e.pointerId)){
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&touches.size>1){
      const f=fingers();
      cam.x+=f.x-pinch.x;cam.y+=f.y-pinch.y;
      zoom(cam.s*f.d/Math.max(1,pinch.d),f.x,f.y);
      pinch=f;return;
    }
  }
  if(!drag||drag.id!==e.pointerId)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;
  if(Math.hypot(x,y)<5&&!drag.moved)return;
  drag.moved=true;stage.setPointerCapture(e.pointerId);
  cam.x=drag.a+x;cam.y=drag.b+y;apply();
};
stage.onpointerup=stage.onpointercancel=e=>{
  touches.delete(e.pointerId);
  if(touches.size<2)pinch=null;
  drag=null;
};
stage.ondblclick=e=>{if(!e.target.closest('.node'))fit()};
const portrait=()=>stage.clientWidth<stage.clientHeight&&stage.clientWidth<660;
new ResizeObserver(()=>{
  if(!diagram)return;
  if(!!diagram.vertical!==portrait())paint();
  fit();
}).observe(stage);
function node(n){
  const id=n.id,r=plans[id].r,amountNeeded=calc.counts[id];
  const stageBuilt=built.has(r.source?'source:'+id:r.key),status=stageStatus(id,plans);
  const style=(r.source?(r.renewable?'infinite':'outside'):'')+(id===target?' target':'')+(qty(id,amountNeeded).length>4?' long':'');
  const outcomes=r.outputs?.filter(o=>o.id===id)||[];
  const chance=outcomes.length===1&&outcomes[0].p<1?pct(outcomes[0].p):outcomes.length>1?'浮动':'';
  const title=name(id)+' · '+proc(r)+(r.source?'':'\n'+describe(r)+'\n点击工艺切换配方');
  return '<article class="node '+style+'" data-id="'+id+'" style="left:'+n.x+'px;top:'+(n.y-diagram.height/2)+'px" title="'+title+'">'+
    '<button class="item" data-go="'+id+'"><span class="tag">'+(r.source?(r.renewable?'∞':'外部'):chance|| (stageBuilt?'✓':status.partial?status.done+'/'+status.total:''))+'</span><strong data-amount="'+id+'">×'+qty(id,amountNeeded)+'</strong>'+
    img(id,r.source?52:46)+'<b>'+name(id)+'</b></button>'+
    '<div class="process-row"><button class="process" data-pick="'+id+'">'+(r.op?tool(r.op):'')+proc(r)+(r.loops>1?' ×'+r.loops:'')+(options[id].length>1?svg('down'):'')+'</button>'+
    '<button class="stage-check '+(stageBuilt?'checked':'')+'" data-build="'+id+'" aria-label="'+(stageBuilt?'取消':'标记')+name(id)+'的'+proc(r)+'环节" aria-pressed="'+stageBuilt+'" title="单独标记此'+(r.source?'资源来源':'加工环节')+'">'+(stageBuilt?'✓':'')+'</button>'+'</div></article>';
}
function batch(r){
  if(r.source)return '<label>获取方式</label>'+r.source;
  const result=r.outputs.filter(o=>o.id===target);
  const inputs=Object.entries(r.inputs).map(([id,n])=>'<button data-go="'+id+'">'+iconName(id,n)+'</button>').join('<i>+</i>');
  const yieldText=result.map(o=>qty(target,o.n)+(o.p<1?' · '+pct(o.p):'')).join(' + ');
  return '<label>每批</label>'+inputs+'<span>→</span><button data-pick="'+target+'">'+tool(r.op)+proc(r)+(r.loops>1?' × '+r.loops+' 轮':'')+'</button><span>→</span><b>'+img(target)+name(target)+' × '+yieldText+'</b>';
}
function paint(animate=false){
  const t=plans[target],r=t.r;
  calc=planner.calculate(target,amount,plans);
  diagram=layout(target,plans,prefs.gap,portrait());
  const external=t.external>0;
  $('#heading').innerHTML='<h1>'+name(target)+'</h1><span class="badge '+(external?'finite':'')+'">'+(external?'需外供':'∞ 可再生')+'</span>';
  $('#batch').innerHTML=batch(r);
  $('#back').disabled=!stack.length;
  $('#reset').hidden=!Object.keys(pins).length;
  const status=stageStatus(target,plans);
  $('#star').innerHTML=svg('star');$('#star').classList.toggle('on',status.complete);$('#star').classList.toggle('partial',status.partial);
  $('#star').setAttribute('aria-pressed',String(status.complete));
  $('#star').title=status.complete?'整条产线已解决，点击取消':status.partial?'已解决 '+status.done+'/'+status.total+' 个环节，点击补全整条产线':'标记整条产线（包含 '+status.total+' 个加工环节）';
  $('#recipes').innerHTML=svg('branch')+(r.source&&options[target].length===1?'来源':'配方')+' · '+options[target].length+svg('down');
  const paths=diagram.paths.map(({parts})=>parts.map(p=>'<path d="'+p.d+'" '+(p.arrow?'marker-end="url(#tip)"':'')+'/>').join('')).join('');
  const links=diagram.vertical?'<g transform="matrix(0 1 1 0 0 0)">'+paths+'</g>':paths;
  world.style.width=diagram.w+'px';world.style.height=diagram.h+'px';
  world.innerHTML='<svg class="wires" width="'+diagram.w+'" height="'+diagram.h+'" stroke-width="'+prefs.stroke+'"><defs><marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" orient="auto" markerWidth="4.4" markerHeight="4.4"><path d="M0 0L10 5L0 10Z" fill="currentColor" stroke="none"/></marker></defs>'+links+'</svg>'+diagram.nodes.map(node).join('');
  world.classList.toggle('route-enter',animate);
  if(animate){
    world.querySelectorAll('.node').forEach((el,i)=>el.style.setProperty('--i',Math.min(i,18)));
    world.querySelectorAll('.wires path').forEach((path,i)=>{
      const length=path.getTotalLength();
      path.style.setProperty('--wire-length',length);
      path.style.setProperty('--wire-i',Math.min(i,30));
    });
  }
  syncSummary();
}
function syncSummary(){
  $('#qty').value=amount;$('#unit').textContent=items[target].fluid?'mB':'个';
  $('#list').innerHTML=svg('list')+'工序清单 · '+Object.keys(calc.runs).length+svg('next');
  $('#materials').innerHTML='<label>'+(calc.stochastic?'预计原料':'所需原料')+'</label>'+Object.entries(calc.sources).reverse().map(([id,n])=>'<button data-pick="'+id+'" class="material '+(plans[id].external?'finite':'')+'">'+img(id,26)+name(id)+'<strong>× '+qty(id,n)+'</strong></button>').join('');
}
function render(){
  paint(true);fit();
  document.querySelectorAll('.row').forEach(b=>b.classList.toggle('active',b.dataset.go===target));
}
function go(id){
  const searching=!results.hidden;
  hideSearch();dialog.close();if(narrow())side(false);
  if(target===id){if(searching)fit();else showRecipes(id);return}
  stack.push({target,pins,plans,amount,cam:{...cam}});
  target=id;pins={};plans=defaults;amount=items[id].fluid?plans[id].r.yield:1;render();
  $('.row.active')?.scrollIntoView({block:'nearest'});
}
function back(){
  if(!stack.length)return;
  let prev=stack.pop();
  ({target,pins,plans,amount}=prev);render();Object.assign(cam,prev.cam);apply();
}
$('#back').onclick=back;
$('#reset').onclick=()=>{pins={};plans=defaults;render()};
function setAmount(v){
  amount=Math.max(1,Math.min(Math.round(Number(v))||1,99999999));
  calc=planner.calculate(target,amount,plans);
  world.querySelectorAll('[data-amount]').forEach(el=>{
    const id=el.dataset.amount,n=calc.counts[id]||0;
    el.textContent='×'+qty(id,n);
    el.closest('.node')?.classList.toggle('long',qty(id,n).length>4);
  });
  syncSummary();
}
$('#qty').onchange=e=>setAmount(e.target.value);
$('#qty').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
$('#less').onclick=()=>setAmount(amount-1);$('#more').onclick=()=>setAmount(amount+1);

function describe(r){
  if(r.source)return r.source;
  const a=Object.entries(r.inputs).map(([id,n])=>name(id)+' × '+qty(id,n)).join(' + ');
  const b=r.outputs.map(o=>name(o.id)+' × '+qty(o.id,o.n)+(o.p<1?' ('+pct(o.p)+')':'')).join(' + ');
  return a+' → '+b;
}
function modal(title,html){
  $('h2').innerHTML=title;
  $('#contents').innerHTML=html;
  if(!dialog.open)dialog.showModal();
  $('#contents').scrollTop=0;
}
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{
  const rect=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))dialog.close();
};
function details(r){
  const condition={haunting:'鼓风机经过灵魂火或灵魂营火',splashing:'鼓风机经过水',mixing:'动力搅拌器 + 工作盆',heated:'动力搅拌器 + 工作盆 · 烈焰人燃烧室加热',superheated:'动力搅拌器 + 工作盆 · 超级加热',packing:'辊压机 + 工作盆',compacting:'辊压机 + 工作盆',generator:'岩浆源接触水，水可循环'}[r.op];
  if(r.source)return '<p>'+r.source+' · '+(r.renewable?'可持续供应':'需要外部供应')+'</p>';
  let out=condition?'<small>'+condition+'</small>':'';
  const chips=entries=>entries.map(([id,n,p])=>'<button data-go="'+id+'">'+iconName(id,n)+(p<1?'<em>'+pct(p)+'</em>':'')+'</button>').join('');
  out+='<div class="chips"><label>投入</label>'+chips(Object.entries(r.inputs))+'</div>';
  if(r.steps){
    out+='<div class="steps">以 '+name(Object.keys(r.inputs)[0])+' 为底材，以下顺序执行 '+r.loops+' 轮'+r.steps.map(([op,id,n],i)=>'<div>'+(i+1)+' '+tool(op)+proc({op})+(id?'<button data-go="'+id+'">'+iconName(id,n)+'</button>':'')+'</div>').join('')+'</div>';
  }
  if(r.grid)out+='<div class="grid" style="grid-template-columns:repeat('+r.grid[0].length+',36px)">'+r.grid.flat().map(id=>id?'<button data-go="'+id+'" title="'+name(id)+'">'+img(id)+'</button>':'<i></i>').join('')+'</div>';
  out+='<div class="chips"><label>产出</label>'+chips(r.outputs.slice(0,r.steps?1:undefined).map(o=>[o.id,o.n,o.p]))+'</div>';
  if(r.steps&&r.outputs.length>1)out+='<details><summary>其他结果 · 互斥</summary><div class="chips">'+chips(r.outputs.slice(1).map(o=>[o.id,o.n,o.p]))+'</div></details>';
  return out;
}
function showRecipes(id){
  const selected=plans[id].r.key;
  const rows=options[id].map((r,i)=>{
    const current=selected===r.key;
    const next={...pins,[id]:r.key},test=current?plans:planner.solve(next);
    const disabled=!test[target]||!test[id];
    return '<div class="option '+(current?'current':'')+'"><div class="optionhead">'+(r.op?tool(r.op):'')+'<b>'+proc(r)+'</b><small>'+(disabled?'循环依赖':test[id].external?'需外供':'∞ 可再生')+'</small><button data-choice="'+i+'" '+(disabled||current?'disabled':'')+'>'+(current?'已选用':'选用')+'</button></div>'+details(r)+'</div>';
  });
  modal(img(id,32)+name(id)+' · '+options[id].length+' 种来源',rows.join(''));
  $('#contents .current')?.scrollIntoView({block:'nearest'});
  $('#contents').querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
    const key=options[id][+b.dataset.choice].key;
    pins={...pins,[id]:key};plans=planner.solve(pins);
    dialog.close();render();
  });
}
$('#recipes').onclick=()=>showRecipes(target);
$('#list').onclick=()=>{
  modal('工序清单 · '+name(target)+' × '+qty(target,amount),
    '<p>按每批投入和产出列示。相同工序的多种产出合并计算。'+(calc.stochastic?'概率产出按期望值估算，批次向上取整，实际产量会波动。':'')+'</p>'+
    calc.order.map((r,i)=>'<div class="option"><div class="optionhead"><b>'+String(i+1).padStart(2,'0')+' &nbsp; '+name(r.id)+'</b><span>'+proc(r)+'</span><em>'+(r.source?qty(r.id,calc.counts[r.id]):calc.runs[r.key]+' 批')+'</em></div>'+details(r)+'</div>').join(''));
};
$('#settings').onclick=()=>{
  modal('视图与配方设置','<label class="range">连线粗细<input type="range" min="1.5" max="4" step=".5" value="'+prefs.stroke+'" id="stroke"></label><label class="range">列间距<input type="range" min="40" max="120" value="'+prefs.gap+'" id="gap"></label><div class="optionhead"><button id="importData">导入配方 JSON</button><button id="exportData">导出当前数据</button><button id="resetData">恢复内置配方</button><input id="dataFile" type="file" accept=".json,application/json" hidden></div><p id="dataMessage">可导入本工具导出的 JSON（items / recipes）。Minecraft 原始配方文件需要先转换；服务器脚本改写后的运行时配方也需要从服务器导出。</p><p>滚轮缩放，拖动画布，双击空白居中。点击图标查看上游，点击工艺切换配方。按 / 搜索，Esc 返回。</p><p>NeoForge 1.21.1 · Create 6.0.6<br>优先展示可再生加工路线。基础合成只用于衔接原料，木材等标签用代表材料展示。数量不计机器、工具和燃料消耗。</p>');
  $('#importData').onclick=()=>$('#dataFile').click();
  $('#dataFile').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    try{
      const next=JSON.parse(await file.text());
      if(!next||!next.items||typeof next.items!=='object'||!Array.isArray(next.recipes)||!next.recipes.length)throw Error('需要包含 items 对象和 recipes 数组的 JSON');
      const ids=new Set(Object.keys(next.items));
      for(const [i,r] of next.recipes.entries()){
        if(!r||typeof r!=='object'||!r.op||!r.outputs?.length||!r.inputs||r.outputs.some(o=>!ids.has(o.id))||Object.keys(r.inputs).some(id=>!ids.has(id)))throw Error('第 '+(i+1)+' 条配方缺少工艺、有效原料或产出');
      }
      localStorage.setItem('lines.data',JSON.stringify(next));
      $('#dataMessage').textContent='已导入 '+file.name+'，正在重新加载。';location.reload();
    }catch(err){$('#dataMessage').textContent='导入失败：'+err.message}
    e.target.value='';
  };
  $('#exportData').onclick=()=>{
    const blob=new Blob([JSON.stringify(DATA,null,2)],{type:'application/json'}),a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download='create-lines-recipes.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  $('#resetData').onclick=()=>{localStorage.removeItem('lines.data');location.reload()};
  for(const k of ['gap','stroke'])$('#'+k).oninput=e=>{prefs[k]=+e.target.value;save('prefs',prefs);render()};
};
const q=$('#q'),results=$('#results');
let matches=[],cursor=0;
function hideSearch(){q.value='';results.hidden=true;q.setAttribute('aria-expanded','false');q.blur()}
function search(){
  let text=q.value.trim().toLowerCase();
  const score=id=>{
    const all=[name(id),items[id].en.toLowerCase(),id,id.split(':')[1],...(aliases[id]||'').split(' ')];
    if(all.includes(text))return 0;
    if(all.some(x=>x.startsWith(text)))return 1;
    if(all.some(x=>x.includes(text)))return 2;
    return options[id].some(r=>proc(r).includes(text))?3:4;
  };
  matches=text?ids.filter(id=>score(id)<4).sort((a,b)=>score(a)-score(b)||name(a).length-name(b).length):hot;
  cursor=0;results.hidden=false;q.setAttribute('aria-expanded','true');
  results.innerHTML=matches.map((id,i)=>'<button role="option" aria-selected="'+(!i)+'" data-go="'+id+'">'+img(id,30)+'<span>'+name(id)+'</span><small>'+proc(defaults[id].r)+'</small>'+svg('next')+'</button>').join('')||'<p>未找到物品</p>';
  results.scrollTop=0;
}
q.onfocus=q.oninput=search;
q.onkeydown=e=>{
  if(e.isComposing||!matches.length)return;
  if(e.key==='Enter'){e.preventDefault();go(matches[cursor])}
  if(['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();
    results.children[cursor].setAttribute('aria-selected','false');
    cursor=(cursor+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length;
    results.children[cursor].setAttribute('aria-selected','true');
    results.children[cursor].scrollIntoView({block:'nearest'});
  }
};
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('.search')&&!results.hidden)hideSearch();
  if(narrow()&&!e.target.closest('aside,#menu'))side(false);
});
document.addEventListener('click',e=>{
  const stageButton=e.target.closest('[data-build]');
  if(stageButton){
    const id=stageButton.dataset.build;
    const r=plans[id].r;
    const key=r.source?'source:'+id:r.key;
    if(built.has(key))built.delete(key);else built.add(key);
    save('built',[...built]);catalog();paint();return;
  }
  const b=e.target.closest('[data-go],[data-pick]');
  if(!b)return;
  if(b.dataset.go)go(b.dataset.go);else showRecipes(b.dataset.pick);
});
document.onkeydown=e=>{
  if(dialog.open||e.isComposing)return;
  if(e.key==='Escape'){
    if(!results.hidden)hideSearch();
    else if(document.body.classList.contains('open'))side(false);
    else back();
  }
  if(e.key==='/'&&e.target.tagName!=='INPUT'){e.preventDefault();q.focus()}
};
catalog();render();
window.__api={focusItem:go,fitAll:fit,IT:items,PROD:options,cam,exitFocus:back,get state(){return {target,plans,diagram,calc}}};
