const $=s=>document.querySelector(s);
const svgPaths={
 menu:'M3 5h18v14H3z M9 5v14',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
 back:'M20 12H4m7-7-7 7 7 7',sliders:'M3 7h4m4 0h10M3 17h11m4 0h3M7 4h4v6H7zM14 14h4v6h-4z',
 folder:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
 trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 check:'M5 12l4 4L19 6',
 x:'M5 5l14 14M5 19 19 5',minus:'M5 12h14',plus:'M5 12h14M12 5v14',
 fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',star:'M12 2 15 9 22 9.5 16.6 14.3 18.3 21 12 17.4 5.7 21 7.4 14.3 2 9.5 9 9Z',
 next:'M9 6l6 6-6 6',down:'M5 9l7 7 7-7',list:'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1',
 branch:'M5 5v11q0 3 3 3h11M5 12h7q3 0 3-3V4M12 7l3-3 3 3M16 16l3 3-3 3'
};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+svgPaths[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon));
const ops={
 crushing:['粉碎','crushing_wheel'],milling:['研磨','millstone'],pressing:['辊压','mechanical_press'],
 compacting:['盆内压实','mechanical_press'],packing:['压块打包','mechanical_press'],mixing:['搅拌','mechanical_mixer'],charging:['电弧充能','createaddition:tesla_coil'],molding:['模具压制','createdieselgenerators:mold'],
 heated:['加热搅拌','mechanical_mixer'],superheated:['超级加热','mechanical_mixer'],
 splashing:['鼓风洗涤','encased_fan'],haunting:['鼓风缠魂','encased_fan'],filling:['注液','spout'],emptying:['排液','item_drain'],
 item_application:['贴合','deployer'],deploying:['机械手装配','deployer'],sequenced_assembly:['序列装配','sequenced_gearshift'],
 mechanical_crafting:['动力合成','mechanical_crafter'],cutting:['动力锯切割','mechanical_saw'],
 sandpaper_polishing:['砂纸打磨','sand_paper'],smelting:['熔炼','minecraft:furnace'],blasting:['高炉熔炼','minecraft:blast_furnace'],
 smoking:['烟熏','minecraft:smoker'],campfire_cooking:['营火烹饪','minecraft:campfire'],component:['基础合成','minecraft:crafting_table'],generator:['遇水冷却','minecraft:water_bucket']
};
Object.assign(ops,{stonecutting:['切石','minecraft:stonecutter'],hammering:['锤击','createdieselgenerators:hammer'],wire_cutting:['剪线','createdieselgenerators:wire_cutters'],smithing:['锻造','minecraft:smithing_table'],distillation:['蒸馏','create:mechanical_mixer'],fermenting:['发酵','create:mechanical_mixer'],casting:['浇铸','create:mechanical_press'],blessing:['紫晶祝福','minecraft:amethyst_shard'],fusion:['融合锻造','minecraft:smithing_table'],vein:['矿脉开掘','createoreexcavation:vein'],drilling:['钻井采掘','createoreexcavation:drill'],rolling:['轧机','createaddition:rolling_mill'],extracting:['矿物提取','createoreexcavation:extractor']});
const opEnglish={stonecutting:'Stonecutting',hammering:'Hammering',wire_cutting:'Wire Cutting',crushing:'Crushing',milling:'Milling',pressing:'Pressing',compacting:'Basin Compacting',packing:'Packing',mixing:'Mixing',charging:'Arc Charging',molding:'Compression Molding',heated:'Heated Mixing',superheated:'Superheated Mixing',splashing:'Bulk Washing',haunting:'Bulk Haunting',filling:'Filling',emptying:'Draining',item_application:'Item Application',deploying:'Deploying',sequenced_assembly:'Sequenced Assembly',mechanical_crafting:'Mechanical Crafting',cutting:'Mechanical Sawing',sandpaper_polishing:'Sandpaper Polishing',smelting:'Smelting',blasting:'Blasting',smoking:'Smoking',campfire_cooking:'Campfire Cooking',component:'Crafting',generator:'Water Cooling',smithing:'Smithing',distillation:'Distillation',fermenting:'Fermenting',casting:'Casting',blessing:'Amethyst Blessing',fusion:'Fusion Forging',vein:'Ore Vein Extraction',drilling:'Drilling',rolling:'Rolling Mill',extracting:'Ore Extraction'};
const sourceEnglish={
 '附属模组原料':'Add-on Material','开采':'Mining','外部库存':'External Stock','库存黄铜粒':'Stored Brass Nuggets',
 '外部材料':'External Material','骨粉种植':'Bone Meal Farm','自然采集':'Foraging','紫晶洞生长':'Amethyst Geode',
 '树场':'Tree Farm','种植农场':'Crop Farm','竹场加工':'Bamboo Farm','烈焰人塔':'Blaze Farm','骷髅塔':'Skeleton Farm',
 '采集':'Gathering','泥巴滴水':'Mud Drying','凋灵骷髅塔':'Wither Skeleton Farm','水 + 岩浆':'Water + Lava',
 '溺尸塔':'Drowned Farm','泥土增殖':'Dirt Farming','石匠交易':'Mason Trade','养鸡场':'Chicken Farm',
 '村民交易':'Villager Trade','末影人塔':'Enderman Farm','女巫塔':'Witch Farm','僵尸猪灵塔':'Zombified Piglin Farm',
 '养蜂场':'Bee Farm','鱿鱼塔':'Squid Farm','铁傀儡塔':'Iron Golem Farm','牧师交易':'Cleric Trade','滴水石锥':'Pointed Dripstone',
 '养牛场':'Cattle Farm','岩浆怪农场':'Magma Cube Farm','奶牛场':'Dairy Farm','巨型绯红菌':'Huge Crimson Fungus',
 '守卫者塔':'Guardian Farm','猪灵交易':'Piglin Bartering','流浪商人':'Wandering Trader','雪傀儡':'Snow Golem',
 '蜘蛛塔':'Spider Farm','无限水源':'Infinite Water','牧羊场':'Sheep Farm','凋灵农场':'Wither Farm',
 '酿造台':'Brewing Stand','外部供给':'External Supply','种植':'Farming','外部原料':'External Ingredient'
};
const modNames={
 createaddition:['机械动力：附魔工业','Create Crafts & Additions'],createdieselgenerators:['柴油动力','Create Diesel Generators'],
 aeronautics:['航空学','Create Aeronautics'],offroad:['航空学 · 越野','Aeronautics · Offroad'],simulated:['航空学 · 模拟','Aeronautics · Simulated'],
 createoreexcavation:['矿石开掘','Create Ore Excavation'],supplementaries:['实用物品','Supplementaries'],create_jetpack:['喷气背包','Create Jetpack'],
 cataclysm:['灾变','L_Ender’s Cataclysm'],create_cataclysm:['灾变 · 机械动力','Cataclysm · Create'],cataclysm_tools:['灾变 · 工具','Cataclysm Tools'],create:['机械动力','Create']
};
const t=(zh,en)=>locale==='en'?en:zh;
const countText=(n,zh,en,plural=en+'s')=>n+t(zh,' '+(n===1?en:plural));
const modName=m=>modNames[m]?t(...modNames[m]):m;
const items=DATA.items,planner=makePlanner(DATA),{defaults,options}=planner;
let locale=loadSetting('locale','zh');
const name=id=>locale==='en'?(items[id]?.en||items[id]?.name||String(id).split(':').pop().replaceAll('_',' ')):(items[id]?.name||items[id]?.en||String(id).split(':').pop().replaceAll('_',' '));
const img=(id,size=24)=>'<img draggable="false" width="'+size+'" height="'+size+'" alt="" src="'+(ICON[id]||ICON['minecraft:stone']||Object.values(ICON)[0]||'')+'">';
// Some add-on recipes share a base operation but use a different machine.
function operation(r){
  if(r.key?.includes('/rolling/'))return 'rolling';
  if(r.key?.includes('/compression_molding/'))return 'molding';
  if(r.key?.includes('/stonecutting/'))return 'stonecutting';
  if(r.key?.includes('/hammering/'))return 'hammering';
  if(r.key?.includes('/wire_cutting/'))return 'wire_cutting';
  return r.op;
}
function proc(r){
  if(r.source)return t(r.source,sourceEnglish[r.source]||'External Supply');
  const op=operation(r);
  return t(ops[op]?.[0]||'配方',opEnglish[op]||'Recipe');
}
function tool(r){
  const machine=ops[operation(r)]?.[1]||'mechanical_crafter';
  const id=machine.includes(':')?machine:'create:'+machine;
  return ICON[id]?img(id,19):'';
}
const qty=(id,n)=>Number(n.toFixed(3)).toLocaleString('en-US')+(items[id].fluid?' mB':'');
const pct=p=>Number((p*100).toFixed(2))+'%';
const iconName=(id,n)=>img(id)+name(id)+(n?' × '+qty(id,n):'');
const hot=['create:andesite_alloy','minecraft:iron_ingot','minecraft:gold_ingot','minecraft:quartz','create:precision_mechanism','create:brass_ingot','create:bar_of_chocolate','create:sturdy_sheet','create:track','create:crushing_wheel'];
const aliases={'minecraft:cobblestone':'原石 鹅卵石','minecraft:gravel':'沙砾','create:shaft':'传动轴','create:cogwheel':'小齿轮','create:andesite_alloy':'安山岩合金','create:golden_sheet':'黄金板','create:bar_of_chocolate':'巧克力棒 巧克力','minecraft:quartz':'石英','minecraft:lava':'熔岩','create:track':'铁路 铁轨'};
for(const metal of ['gold','copper','iron','zinc']){
  const id='create:crushed_raw_'+metal;
  aliases[id]='粉碎粗'+items[id].name.slice(2,3);
}
aliases['minecraft:gravel']='砂砾';
aliases['minecraft:lava']='岩浆';
const ids=Object.keys(items).sort((a,b)=>name(a).localeCompare(name(b),locale));
const isBatchProduct=id=>options[id].some(r=>r.op&&r.op!=='component');
const products=ids.filter(isBatchProduct);
function loadSetting(key,fallback){
  try{return JSON.parse(localStorage.getItem('lines.'+key))??fallback}catch{return fallback}
}
function save(key,val){try{localStorage.setItem('lines.'+key,JSON.stringify(val))}catch{}}
const defaultStageCache=new Map();
function stageKeys(id,planMap=defaults){
  if(planMap===defaults&&defaultStageCache.has(id))return new Set(defaultStageCache.get(id));
  const keys=new Set(),seen=new Set();
  function visit(item){
    const r=planMap[item]?.r;
    if(!r||seen.has(r.source?'source:'+item:r.key))return;
    if(r.source){keys.add('source:'+item);return}
    seen.add(r.key);
    Object.keys(r.inputs).forEach(visit);
    keys.add(r.key);
  }
  visit(id);if(planMap===defaults)defaultStageCache.set(id,[...keys]);return keys;
}
const availableMods=[...new Set(Object.values(options).flat().map(r=>r.mod).filter(Boolean))].sort();
const profileStore=loadSetting('profiles',null);
const migrateBuilt=()=>{
  const migrated=new Set();
  for(const saved of loadSetting('built',[])){
    if(DATA.recipes.some(r=>r.key===saved)){migrated.add(saved);continue}
    if(items[saved])stageKeys(saved).forEach(key=>migrated.add(key));
  }
  return [...migrated];
};
const profiles=Array.isArray(profileStore)&&profileStore.length?profileStore:[{id:'default',name:'存档 1',built:migrateBuilt(),visibleMods:loadSetting('visibleMods',availableMods)}];
let activeProfileId=loadSetting('activeProfile',profiles[0].id);
if(!profiles.some(p=>p.id===activeProfileId))activeProfileId=profiles[0].id;
let activeProfile=profiles.find(p=>p.id===activeProfileId);
let built=new Set(activeProfile.built||[]);
function persistProfiles(){activeProfile.built=[...built];save('profiles',profiles);save('activeProfile',activeProfileId)}
function profileMods(){return new Set(activeProfile.visibleMods??availableMods)}
let prefs=loadSetting('prefs',{gap:60,stroke:2.5}),filter=0;
let target=hot[0],pins={},plans=defaults,amount=1,calc,diagram;
function displayProfileName(p){
  const number=p.autoNumber??(p.customName?null:/^存档 (\d+)$/.exec(p.name)?.[1]);
  return number?t('存档 ','Save ')+number:p.name;
}
function syncProfileButton(){
  const button=$('#saveMenu');
  button.innerHTML=svg('folder')+'<span></span>'+svg('down');
  button.querySelector('span').textContent=displayProfileName(activeProfile);
  button.title=t('管理存档','Manage saves')+' · '+displayProfileName(activeProfile);
}
function localize(){
  document.documentElement.lang=t('zh-CN','en');
  for(const el of document.querySelectorAll('[data-en]')){
    el.dataset.zh??=el.textContent;
    el.textContent=t(el.dataset.zh,el.dataset.en);
  }
  for(const el of document.querySelectorAll('[data-en-title]')){
    el.dataset.zhTitle??=el.title;
    el.title=t(el.dataset.zhTitle,el.dataset.enTitle);
  }
  document.title='CREATE · '+$('#brandTitle').textContent;
  $('#q').placeholder=t('搜索物品、工艺或 ID','Search items, processes or IDs');
  $('#q').setAttribute('aria-label',t('搜索物品','Search items'));
  $('#qty').setAttribute('aria-label',t('目标产量','Target output'));
  syncProfileButton();
}
function switchProfile(id){const next=profiles.find(p=>p.id===id);if(!next)return;activeProfileId=id;activeProfile=next;built=new Set(next.built||[]);pins={};plans=defaults;stack.length=0;filter=0;document.querySelectorAll('#filters button').forEach((b,i)=>b.classList.toggle('chosen',i===0));persistProfiles();syncProfileButton();catalog();render()}
localize();
const stack=[],cam={x:0,y:0,s:1},stage=$('#stage'),world=$('#world'),dialog=$('dialog');
const narrow=()=>window.innerWidth<=900;
function stageStatus(id,planMap=defaults){
  const keys=stageKeys(id,planMap),done=[...keys].filter(key=>built.has(key)).length;
  return {total:keys.size,done,complete:keys.size>0&&done===keys.size,partial:done>0&&done<keys.size};
}
function catalog(){
  const groups=new Map();
  const visibleMods=profileMods();
  const candidates=ids;
  const checkedFor=id=>options[id].some(r=>built.has(r.source?'source:'+id:r.key));
  const routeCheckedCount=id=>{
    const keys=stageKeys(id);let count=0;
    for(const key of built)if(keys.has(key))count++;
    return count;
  };
  let filtered=candidates.filter(id=>filter!==2||checkedFor(id));
  if(filter===1){filtered=filtered.filter(id=>routeCheckedCount(id)>0);filtered.sort((a,b)=>routeCheckedCount(b)-routeCheckedCount(a)||name(a).localeCompare(name(b),locale))}
  function add(label,id){if(!groups.has(label))groups.set(label,[]);if(!groups.get(label).includes(id))groups.get(label).push(id)}
  for(const id of filtered){
    const recipe=options[id].find(r=>r.op&&r.op!=='component');
    if(!recipe&&!hot.includes(id))continue;
    const selected=recipe||defaults[id].r;
    add(proc(selected),id);
  }
  for(const mod of visibleMods)for(const id of filtered){const ns=id.split(':')[0];if(!isBatchProduct(id)&&ns!=='minecraft'&&ns!=='create'&&!ns.startsWith('tag')&&(options[id]||[]).some(r=>r.mod===mod))add(modName(mod),id)}
  const count=[...groups.values()].flat().length;
  $('#total').textContent=count;
  $('#catalog').innerHTML=[...groups].map(([group,list])=>'<details open><summary>'+svg('down')+group+'<small>'+list.length+'</small></summary>'+list.map(id=>{
    const status=stageStatus(id),plan=defaults[id];
    return '<button data-go="'+id+'" class="row '+(id===target?'active':'')+'">'+img(id,28)+'<span>'+name(id)+'</span>'+(checkedFor(id)?svg('star'):status.partial?'<em class="partial">'+status.done+'/'+status.total+'</em>':plan.external?'':'<em>∞</em>')+'</button>';
  }).join('')+'</details>').join('')||'<p>'+t('标记物品可将它加入“可生产物品”目录','Mark a step to see its products here.')+'</p>';
  const completed=products.filter(checkedFor).length;
  $('#progress').innerHTML='<span>'+svg('star')+t('可生产物品','Producible')+'</span><b>'+completed+' / '+products.length+'</b>';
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
  persistProfiles();catalog();paint();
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
  const byproducts=(r.outputs||[]).filter(o=>o.id!==id&&!calc.ids.has(o.id));
  const chance=outcomes.length===1&&outcomes[0].p<1?pct(outcomes[0].p):outcomes.length>1 ?t('浮动','Var.'):'';
  const title=name(id)+' · '+proc(r)+(r.source?'':'\n'+describe(r)+t('\n点击工艺切换配方','\nClick the process to change recipes'));
  return '<article class="node '+style+'" data-id="'+id+'" style="left:'+n.x+'px;top:'+(n.y-diagram.height/2)+'px" title="'+title+'">'+
    '<button class="item" data-go="'+id+'"><span class="tag">'+(r.source?(r.renewable?'∞':t('外部','Ext.')):chance|| (stageBuilt?'✓':status.partial?status.done+'/'+status.total:''))+'</span><strong data-amount="'+id+'">×'+qty(id,amountNeeded)+'</strong>'+
    img(id,r.source?52:46)+'<b>'+name(id)+'</b></button>'+
    '<div class="process-row"><button class="process" data-pick="'+id+'">'+(r.op?tool(r):'')+'<span>'+proc(r)+(r.loops>1?' ×'+r.loops:'')+'</span>'+(options[id].length>1?svg('down'):'')+'</button>'+
    '<button class="stage-check '+(stageBuilt?'checked':'')+'" data-build="'+id+'" aria-label="'+t((stageBuilt?'取消':'标记')+name(id)+'的'+proc(r)+'环节',(stageBuilt?'Unmark ':'Mark ')+name(id)+' · '+proc(r))+'" aria-pressed="'+stageBuilt+'" title="'+(r.source?t('单独标记此资源来源','Toggle this source'):t('单独标记此加工环节','Toggle this step'))+'" >'+(stageBuilt?'✓':'')+'</button></div>'+ (byproducts.length?'<div class="byproducts" aria-label="'+t('副产物','Byproducts')+'" >'+byproducts.map(o=>'<button class="byproduct-card" data-go="'+o.id+'">'+img(o.id,18)+'<span>'+name(o.id)+' ×'+qty(o.id,o.n)+(o.p<1?' · '+pct(o.p):'')+'</span></button>').join('')+'</div>':'')+'</article>';
}
function batch(r){
  if(r.source)return '<label>'+t('获取方式','Source')+'</label>'+proc(r);
  const result=r.outputs.filter(o=>o.id===target);
  const inputs=Object.entries(r.inputs).map(([id,n])=>'<button data-go="'+id+'">'+iconName(id,n)+'</button>').join('<i>+</i>');
  const yieldText=result.map(o=>qty(target,o.n)+(o.p<1?' · '+pct(o.p):'')).join(' + ');
  return '<label>'+t('每批','Per batch')+'</label>'+inputs+'<span>→</span><button data-pick="'+target+'">'+tool(r)+proc(r)+(r.loops>1?' × '+countText(r.loops,' 轮','cycle'):'')+'</button><span>→</span><b>'+img(target)+name(target)+' × '+yieldText+'</b>';
}
function paint(animate=false){
  const plan=plans[target],r=plan.r;
  calc=planner.calculate(target,amount,plans);
  diagram=layout(target,plans,prefs.gap,portrait(),t(144,178));
  world.style.setProperty('--card-width',diagram.width+'px');
  const external=plan.external>0;
  $('#heading').innerHTML='<h1>'+name(target)+'</h1><span class="badge '+(external?'finite':'')+'">'+(external?t('需外供','External supply'):t('∞ 可再生','∞ Renewable'))+'</span>';
  $('#batch').innerHTML=batch(r);
  $('#back').disabled=!stack.length;
  $('#reset').hidden=!Object.keys(pins).length;
  const status=stageStatus(target,plans);
  $('#star').innerHTML=svg('star');$('#star').classList.toggle('on',status.complete);$('#star').classList.toggle('partial',status.partial);
  $('#star').setAttribute('aria-pressed',String(status.complete));
  $('#star').title=status.complete?t('整条产线已解决，点击取消','Unmark the entire line'):
    status.partial?t('已解决 '+status.done+'/'+status.total+' 个环节，点击补全整条产线',status.done+'/'+status.total+' steps marked. Click to mark all.'):
    t('标记整条产线（包含 '+status.total+' 个加工环节）','Mark the entire line ('+countText(status.total,'','step')+')');
  $('#recipes').innerHTML=svg('branch')+(r.source&&options[target].length===1?t('来源','Source'):t('配方','Recipes'))+' · '+options[target].length+svg('down');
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
  $('#qty').value=amount;$('#unit').textContent=items[target].fluid?'mB':t('个',amount===1?'item':'items');
  $('#list').innerHTML=svg('list')+t('工序清单','Steps')+' · '+Object.keys(calc.runs).length+svg('next');
  $('#materials').innerHTML='<label>'+(calc.stochastic?t('预计原料','Est. inputs'):t('所需原料','Inputs'))+'</label>'+Object.entries(calc.sources).reverse().map(([id,n])=>'<button data-pick="'+id+'" class="material '+(plans[id].external?'finite':'')+'">'+img(id,26)+name(id)+'<strong>× '+qty(id,n)+'</strong></button>').join('');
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
  if(r.source)return proc(r);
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
  const condition={
    haunting:t('鼓风机经过灵魂火或灵魂营火','Fan blowing through soul fire or a soul campfire'),
    splashing:t('鼓风机经过水','Fan blowing through water'),
    mixing:t('动力搅拌器 + 工作盆','Mechanical Mixer + Basin'),
    heated:t('动力搅拌器 + 工作盆 · 烈焰人燃烧室加热','Mechanical Mixer + Basin · Heated Blaze Burner'),
    superheated:t('动力搅拌器 + 工作盆 · 超级加热','Mechanical Mixer + Basin · Superheated Blaze Burner'),
    packing:t('辊压机 + 工作盆','Mechanical Press + Basin'),
    compacting:t('辊压机 + 工作盆','Mechanical Press + Basin'),
    generator:t('岩浆源接触水，水可循环','Lava source touching water. Water can be reused.')
  }[operation(r)];
  if(r.source)return '<p>'+proc(r)+' · '+(r.renewable?t('可持续供应','Renewable'):t('需要外部供应','Requires external supply'))+'</p>';
  let out=condition?'<small>'+condition+'</small>':'';
  const chips=entries=>entries.map(([id,n,p])=>'<button data-go="'+id+'">'+iconName(id,n)+(p<1?'<em>'+pct(p)+'</em>':'')+'</button>').join('');
  out+='<div class="chips"><label>' +t('投入','Inputs')+'</label>'+chips(Object.entries(r.inputs))+'</div>';
  if(r.steps){
    const base=name(Object.keys(r.inputs)[0]);
    out+='<div class="steps">'+t('以 '+base+' 为底材，以下顺序执行 '+r.loops+' 轮','Start with '+base+'. Follow these steps for '+countText(r.loops,'','cycle')+'.')+r.steps.map(([op,id,n],i)=>'<div>'+(i+1)+' '+tool({op})+proc({op})+(id?'<button data-go="'+id+'">'+iconName(id,n)+'</button>':'')+'</div>').join('')+'</div>';
  }
  if(r.grid)out+='<div class="grid" style="grid-template-columns:repeat('+r.grid[0].length+',36px)">'+r.grid.flat().map(id=>id?'<button data-go="'+id+'" title="'+name(id)+'">'+img(id)+'</button>':'<i></i>').join('')+'</div>';
  out+='<div class="chips"><label>' +t('产出','Outputs')+'</label>'+chips(r.outputs.slice(0,r.steps?1:undefined).map(o=>[o.id,o.n,o.p]))+'</div>';
  if(r.steps&&r.outputs.length>1)out+='<details><summary>' +t('其他结果 · 互斥','Alternate outcomes · mutually exclusive')+'</summary><div class="chips">'+chips(r.outputs.slice(1).map(o=>[o.id,o.n,o.p]))+'</div></details>';
  else {const byproducts=r.outputs.filter(o=>o.id!==r.outputs[0]?.id);if(byproducts.length)out+='<div class="chips byproduct-list"><label>' +t('副产物','Byproducts')+'</label>'+byproducts.map(o=>'<button class="byproduct-card" data-go="'+o.id+'">'+img(o.id,20)+'<span>'+name(o.id)+' × '+qty(o.id,o.n)+(o.p<1?' · '+pct(o.p):'')+'</span></button>').join('')+'</div>'}
  return out;
}
function showRecipes(id){
  const selected=plans[id].r.key;
  const rows=options[id].map((r,i)=>{
    const current=selected===r.key;
    const next={...pins,[id]:r.key},test=current?plans:planner.solve(next);
    const disabled=!test[target]||!test[id];
    return '<div class="option '+(current?'current':'')+'"><div class="optionhead">'+(r.op?tool(r):'')+'<b>'+proc(r)+'</b><small>'+(disabled?t('循环依赖','Circular dependency'):test[id].external?t('需外供','External supply'):t('∞ 可再生','∞ Renewable'))+'</small><button data-choice="'+i+'" '+(disabled||current?'disabled':'')+'>'+(current?t('已选用','Selected'):t('选用','Select'))+'</button></div>'+details(r)+'</div>';
  });
  modal(img(id,32)+name(id)+' · '+countText(options[id].length,' 种来源','source'),rows.join(''));
  $('#contents .current')?.scrollIntoView({block:'nearest'});
  $('#contents').querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
    const key=options[id][+b.dataset.choice].key;
    pins={...pins,[id]:key};plans=planner.solve(pins);
    dialog.close();render();
  });
}
$('#recipes').onclick=()=>showRecipes(target);
$('#list').onclick=()=>{
  modal(t('工序清单','Production steps')+' · '+name(target)+' × '+qty(target,amount),
    '<p>'+t('按每批投入和产出列示。相同工序的多种产出合并计算。','Inputs and outputs are shown per batch. Outputs from the same step are counted together.')+
    (calc.stochastic?t('概率产出按期望值估算，批次向上取整，实际产量会波动。',' Batch counts use expected yields and round up. Actual output may vary.'):'')+'</p>'+
    calc.order.map((r,i)=>'<div class="option"><div class="optionhead"><b>'+String(i+1).padStart(2,'0')+' &nbsp; '+name(r.id)+'</b><span>'+proc(r)+'</span><em>'+(r.source?qty(r.id,calc.counts[r.id]):countText(calc.runs[r.key],' 批','batch','batches'))+'</em></div>'+details(r)+'</div>').join(''));
};

function newProfile(name=''){
  let number=1;
  while(profiles.some(p=>p.name==='存档 '+number||p.name==='Save '+number))number++;
  const id='save-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
  const label=name?{name,customName:true}:{name:'存档 '+number,autoNumber:number};
  return {id,...label,built:[],visibleMods:[...availableMods]};
}
function showProfiles(){
  const rows=profiles.map(p=>{
    const active=p===activeProfile;
    const marks=countText(p.built?.length||0,' 个已标记步骤','marked step');
    const mods=countText((p.visibleMods??availableMods).length,' 个附属模组','add-on');
    return '<div class="profile-row '+(active?'current':'')+'">'+
      '<button class="profile-select" aria-pressed="'+active+'">'+svg('folder')+
      '<span class="profile-info"><b></b><small>'+marks+' · '+mods+'</small></span>'+
      (active?'<span class="profile-active">'+svg('check')+t('当前','Active')+'</span>':'')+'</button>'+
      '<button class="delete-profile">'+svg('trash')+'</button></div>';
  });
  modal(t('存档管理','Manage saves'),
    '<div class="profile-picker">'+rows.join('')+'</div>'+
    '<form class="new-profile"><input id="newProfileName" maxlength="30" autocomplete="off" placeholder="'+t('输入存档名称','Save name')+'" aria-label="'+t('存档名称','Save name')+'">'+
    '<button id="createProfile" class="boxed">'+svg('plus')+t('新建存档','New save')+'</button></form>'+
    '<p class="profile-note">'+t('每个存档独立保存产线标记和附属模组选择。','Each save keeps its own marked steps and add-on selection.')+'</p>');
  document.querySelectorAll('.profile-row').forEach((row,i)=>{
    const profile=profiles[i],label=displayProfileName(profile);
    const select=row.querySelector('.profile-select'),remove=row.querySelector('.delete-profile');
    row.querySelector('b').textContent=label;
    select.title=label;
    select.onclick=()=>{
      if(profile!==activeProfile)switchProfile(profile.id);
      dialog.close();
    };
    remove.title=t('删除存档','Delete save')+' · '+label;
    remove.setAttribute('aria-label',remove.title);
    remove.onclick=()=>confirmDelete(profile);
  });
  $('.new-profile').onsubmit=e=>{
    e.preventDefault();
    const profile=newProfile($('#newProfileName').value.trim());
    profiles.push(profile);
    switchProfile(profile.id);
    showProfiles();
  };
  $('.profile-row.current').scrollIntoView({block:'nearest'});
}
function confirmDelete(profile){
  const last=profiles.length===1;
  modal(t('删除存档？','Delete save?'),
    '<p class="delete-confirm"><b></b>'+t(' 的产线标记和附属模组选择将永久删除。',' and its marked steps and add-on selection will be permanently deleted.')+
    (last?t('这是最后一个存档，删除后将自动新建一个空白存档。',' A new blank save will replace this last save.'):'')+'</p>'+
    '<div class="confirm-actions"><button id="cancelDelete" class="boxed">'+t('取消','Cancel')+'</button>'+
    '<button id="confirmDelete" class="danger-button">'+svg('trash')+t('确认删除','Delete permanently')+'</button></div>');
  $('.delete-confirm b').textContent='“'+displayProfileName(profile)+'”';
  $('#cancelDelete').onclick=showProfiles;
  $('#cancelDelete').focus();
  $('#confirmDelete').onclick=()=>{
    const index=profiles.indexOf(profile);
    profiles.splice(index,1);
    if(!profiles.length)profiles.push(newProfile());
    if(profile===activeProfile)switchProfile((profiles[index]||profiles[index-1]).id);
    else persistProfiles();
    showProfiles();
  };
}
$('#saveMenu').onclick=showProfiles;
function showSettings(){
  const visible=profileMods();
  const reps={createaddition:'createaddition:copper_rod',createdieselgenerators:'createdieselgenerators:diesel_engine',aeronautics:'aeronautics:andesite_propeller',offroad:'offroad:large_tire',simulated:'simulated:gimbal_sensor',createoreexcavation:'createoreexcavation:vein_finder',supplementaries:'supplementaries:globe',create_jetpack:'create_jetpack:jetpack',cataclysm:'cataclysm:abyss_eye',create_cataclysm:'cataclysm:abyss_eye'};
  const mods=availableMods.length?'<h3>'+t('左侧目录显示附属模组','Add-ons in the catalog')+'</h3><div class="mod-toggles">'+availableMods.map(m=>{
    const count=products.filter(id=>options[id].some(r=>r.mod===m)).length;
    return '<label class="mod-tile"><input type="checkbox" data-mod="'+m+'" '+(visible.has(m)?'checked':'')+'>'+
      '<span class="mod-icon">'+img(reps[m]||Object.keys(items).find(id=>id.startsWith(m+':'))||'minecraft:stone',32)+'</span>'+
      '<span class="mod-copy"><b>'+modName(m)+'</b><small>'+countText(count,' 件可生产物品','producible item')+'</small></span><i class="mod-check">✓</i></label>';
  }).join('')+'</div>':'';
  modal(t('视图设置','Settings'),
    '<label class="range">'+t('界面语言','Language')+'<select id="locale"><option value="zh">'+t('简体中文','Chinese (Simplified)')+'</option><option value="en">English</option></select></label>'+
    '<label class="range">'+t('连线粗细','Line thickness')+'<input type="range" min="1.5" max="4" step=".5" value="'+prefs.stroke+'" id="stroke"></label>'+
    '<label class="range">'+t('列间距','Column spacing')+'<input type="range" min="40" max="120" value="'+prefs.gap+'" id="gap"></label>'+mods+
    '<p>'+t('滚轮缩放，拖动画布，双击空白居中。点击物品查看上游，点击工艺切换配方。按 / 搜索，Esc 返回。','Scroll to zoom, drag to pan, or double-click the background to center the diagram. Click an item to see its inputs or a process to change recipes. Press / to search and Esc to go back.')+'</p>'+
    '<p>NeoForge 1.21.1 · Create 6.0.6<br>'+t('产量按配方计算，不包含机器、工具和燃料消耗。','Recipe estimates exclude machines, tools and fuel.')+'</p>');
  $('#locale').value=locale;
  $('#locale').onchange=e=>{
    locale=e.target.value;
    save('locale',locale);
    localize();
    ids.sort((a,b)=>name(a).localeCompare(name(b),locale));
    hideSearch();
    results.replaceChildren();
    catalog();
    paint();fit();
    showSettings();
    $('#locale').focus();
  };
  $('#contents').querySelectorAll('[data-mod]').forEach(box=>box.onchange=()=>{activeProfile.visibleMods=[...$('#contents').querySelectorAll('[data-mod]:checked')].map(x=>x.dataset.mod);persistProfiles();catalog()});
  for(const k of ['gap','stroke'])$('#'+k).oninput=e=>{prefs[k]=+e.target.value;save('prefs',prefs);render()};
}
$('#settings').onclick=showSettings;
const q=$('#q'),results=$('#results');
let matches=[],cursor=0;
function hideSearch(){q.value='';results.hidden=true;q.setAttribute('aria-expanded','false');q.blur()}
function search(){
  let text=q.value.trim().toLowerCase();
  const score=id=>{
    const all=[items[id].name.toLowerCase(),items[id].en.toLowerCase(),id,id.split(':')[1],...(aliases[id]||'').split(' ')];
    if(all.includes(text))return 0;
    if(all.some(x=>x.startsWith(text)))return 1;
    if(all.some(x=>x.includes(text)))return 2;
    return options[id].some(r=>proc(r).toLowerCase().includes(text))?3:4;
  };
  matches=text?ids.filter(id=>score(id)<4).sort((a,b)=>score(a)-score(b)||name(a).length-name(b).length):hot;
  cursor=0;results.hidden=false;q.setAttribute('aria-expanded','true');
  results.innerHTML=matches.map((id,i)=>'<button role="option" aria-selected="'+(!i)+'" data-go="'+id+'">'+img(id,30)+'<span>'+name(id)+'</span><small>'+proc(defaults[id].r)+'</small>'+svg('next')+'</button>').join('')||'<p>'+t('未找到物品','No items found')+'</p>';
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
    persistProfiles();catalog();paint();return;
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
window.__api={focusItem:go,fitAll:fit,IT:items,PROD:options,cam,exitFocus:back,get state(){return {target,plans,diagram,calc,profile:activeProfile,built:[...built]}}};
