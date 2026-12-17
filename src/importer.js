const RECIPE_OPS=new Set(['crushing','milling','pressing','compacting','packing','mixing','heated','superheated','splashing','haunting','filling','emptying','item_application','deploying','sequenced_assembly','mechanical_crafting','cutting','sandpaper_polishing','smelting','blasting','smoking','campfire_cooking','component','generator','charging','fermenting','molding','distillation']);
function recipeOp(value){
  const raw=String(value||'component').split(':').pop().toLowerCase();
  const aliases={粉碎:'crushing',研磨:'milling',辊压:'pressing',压块打包:'packing',搅拌:'mixing',加热搅拌:'heated',超级加热:'superheated',鼓风洗涤:'splashing',鼓风缠魂:'haunting',机械手装配:'deploying',动力锯切割:'cutting',序列装配:'sequenced_assembly',动力合成:'mechanical_crafting',贴合:'item_application',风扇:'splashing',fan_splashing:'splashing',fan_haunting:'haunting',fan_smoking:'smoking',fan_blasting:'blasting',fan_smelting:'smelting',crafting_shaped:'component',crafting_shapeless:'component',crafting:'component',stonecutting:'component',rolling:'pressing',basin_fermenting:'fermenting',bulk_fermenting:'fermenting',compression_molding:'molding'};
  const op=aliases[raw]||raw;
  return RECIPE_OPS.has(op)?op:'component';
}
function importRecipeJSON(raw,filename='recipes.json'){
  if(!raw||typeof raw!=='object')throw Error('JSON 根节点必须是对象');
  const filenameMod=String(filename).split('/').slice(-3,-2)[0]||'';
  const rawItems=raw.items||raw.nodes||raw.materials||[];
  const items={},icons={...(raw.icons||{})};
  const addItem=(id,entry={})=>{
    if(!id)return;
    id=String(id);
    if(!items[id])items[id]={name:String(entry.name||entry.n||entry.title||id.split(':').pop().replaceAll('_',' ')),en:String(entry.en||entry.enName||''),...(entry.fluid?{fluid:true}:{})};
    const item=items[id];
    const source=entry.source||entry.src;
    if(source)item.source=String(source);
    if(entry.renewable!==undefined||entry.renew!==undefined||entry.inf!==undefined)item.renew=entry.renewable??entry.renew??(entry.inf==='infinite'||entry.inf==='inf');
    if(entry.penalty!==undefined)item.penalty=Number(entry.penalty)||0;
    if(entry.icon)item.icon=entry.icon;
    if(entry.icon)icons[id]=entry.icon;
  };
  if(Array.isArray(rawItems)){for(const entry of rawItems)if(entry&&typeof entry==='object')addItem(entry.id||entry.key,entry)}
  else if(rawItems&&typeof rawItems==='object'){for(const [id,entry] of Object.entries(rawItems))addItem(id,entry&&typeof entry==='object'?entry:{name:String(entry)})}
  const recipes=[];
  const rawRecipes=Array.isArray(raw.recipes)?raw.recipes:(Array.isArray(raw.edges)?raw.edges:[]);
  function addRecipe(recipe,key,mod){
    const recipeKey=String(recipe.key||recipe.rk||key);
    const op=recipeOp(recipe.op||recipe.type||recipe.m||recipe.method||recipe.machine);
    if(recipe.inputs&&recipe.outputs){
      for(const id of Object.keys(recipe.inputs))addItem(id);
      for(const out of recipe.outputs)addItem(out.id);
      recipes.push({...recipe,key:recipeKey,op,mod:recipe.mod||mod||recipe.namespace||inferMod(recipeKey,op),inputs:{...recipe.inputs},outputs:recipe.outputs.map(out=>({id:String(out.id),n:Math.max(.001,Number(out.n)||1),p:Math.max(.001,Math.min(1,Number(out.p)||1))}))});
      return;
    }
    const from=recipe.f||recipe.from||recipe.input, to=recipe.t||recipe.to||recipe.output;
    if(from&&to){
      addItem(from);addItem(to);
      const countIn=Math.max(.001,Number(recipe.i??recipe.qty)||1),rawOut=Math.max(.001,Number(recipe.o??recipe.out)||1);
      const chanceMatch=String(recipe.r||recipe.ratio||'').match(/([\d.]+)\s*%/);
      const p=chanceMatch?Math.max(.001,Math.min(1,Number(chanceMatch[1])/100)):1;
      recipes.push({key:recipeKey,op,mod:recipe.mod||mod||inferMod(recipeKey,op),inputs:{[from]:countIn},outputs:[{id:String(to),n:rawOut,p}],...(recipe.alt?{penalty:.25}:{})});
      return;
    }
    const direct=convertMinecraftRecipe(recipe,recipeKey,mod||recipe.namespace||filenameMod);
    if(direct){
      for(const [id,item] of Object.entries(direct.items))addItem(id,item);
      recipes.push(...direct.recipes);
    }
  }
  rawRecipes.forEach((r,index)=>addRecipe(r,'recipe-'+index,filenameMod));
  if(!rawRecipes.length&&raw.type)addRecipe(raw,String(raw.id||filename.replace(/\.json$/i,'')),filenameMod);
  if(!recipes.length)throw Error('没有找到可识别的完整配方或单条配方');
  const produced=new Set(recipes.flatMap(r=>r.outputs.map(o=>o.id)));
  const consumed=new Set(recipes.flatMap(r=>Object.keys(r.inputs)));
  for(const id of consumed)if(!produced.has(id)&&!items[id].source){items[id].source='外部原料';items[id].renew=false;}
  const seen=new Set();
  const clean=recipes.filter((r,index)=>{
    if(Object.keys(r.inputs).some(id=>!items[id])||r.outputs.some(o=>!items[o.id]))throw Error('第 '+(index+1)+' 条配方引用了缺失物品');
    const key=r.key+'|'+r.op+'|'+JSON.stringify(r.inputs)+'|'+JSON.stringify(r.outputs);
    if(seen.has(key))return false;seen.add(key);return true;
  });
  const output={format:'create-lines/2',modpack:raw.modpack||raw.server||raw.profile||raw.name||'',items,recipes:clean,icons};
  return {data:output,modpack:String(output.modpack||''),recipeCount:clean.length};
}
function inferMod(key,op){
  const first=String(key||'').split(/[/:]/)[0];
  if(first==='vanilla'||first==='minecraft')return 'minecraft';
  return RECIPE_OPS.has(first)||first==='component'||first==='generator'?'create':first||'create';
}
function ingredientChoices(value){
  if(typeof value==='string')return [[value.includes(':')?value:'minecraft:'+value]];
  if(Array.isArray(value))return value.flatMap(ingredientChoices);
  if(!value||typeof value!=='object')return [];
  if(value.item||value.id)return [[String(value.item||value.id)]];
  if(value.tag||value.ingredient||value.items)return ingredientChoices(value.ingredient||value.items||{item:'tag:'+value.tag});
  return [];
}
function convertMinecraftRecipe(raw,key,namespace=''){
  const type=String(raw.type||'');
  if(!type||raw.pattern||raw.key||raw.ingredient&&raw.result===undefined)return null;
  const groups=raw.ingredients||raw.ingredient||[];
  const list=Array.isArray(groups)?groups:[groups];
  const alternatives=list.map(ingredientChoices);
  if(!alternatives.length||alternatives.some(a=>!a.length))return null;
  let outputs=raw.results||raw.result||raw.output;
  if(!Array.isArray(outputs))outputs=[outputs];
  outputs=outputs.map(o=>typeof o==='string'?{id:o}:o).filter(o=>o&&(o.id||o.item||o.fluid));
  if(!outputs.length)return null;
  const op=recipeOp(type), mod=namespace||type.split(':')[0]||'minecraft';
  const itemMap={};
  const recipes=[];
  function visit(index,inputs,choice){
    if(index===alternatives.length){
      const normalized={};
      for(const id of Object.keys(inputs)){normalized[id]=(normalized[id]||0)+1;itemMap[id]={name:id.startsWith('tag:')?'标签 '+id.slice(4):id.split(':').pop().replaceAll('_',' '),source:id.startsWith('tag:')?'匹配该标签的任意材料':'外部原料',renew:false};}
      const resultOutputs=outputs.map(o=>{
        const id=String(o.id||o.item||o.fluid);itemMap[id]={name:id.split(':').pop().replaceAll('_',' ')};
        return {id,n:Number(o.count??o.amount)||1,p:Number(o.chance)||1};
      });
      recipes.push({key:key+'#'+choice,op,mod,inputs:normalized,outputs:resultOutputs});return;
    }
    for(let i=0;i<alternatives[index].length;i++){
      const id=alternatives[index][i][0],next={...inputs,[id]:(inputs[id]||0)+1};visit(index+1,next,choice+'-'+i);
    }
  }
  visit(0,{},'0');
  return {items:itemMap,recipes};
}
function scanRecipeFiles(files){
  const candidates=[],single=[];
  for(const file of files){
    if(!file.name.toLowerCase().endsWith('.json'))continue;
    if(file.size>30*1024*1024)continue;
    candidates.push({file,relative:file.webkitRelativePath||file.name});
  }
  return Promise.all(candidates.map(async entry=>{
    try{return {...entry,raw:JSON.parse(await entry.file.text())}}catch{return {...entry,raw:null}}
  })).then(entries=>{
    const profiles=[];let dataPack=[];
    for(const entry of entries){
      if(!entry.raw)continue;
      const raw=entry.raw;
      if((Array.isArray(raw.recipes)||Array.isArray(raw.edges))&&(raw.items||raw.nodes||raw.materials)){
        try{const parsed=importRecipeJSON(raw,entry.relative);profiles.push({name:String(raw.server||raw.modpack||raw.profile||raw.name||entry.file.name.replace(/\.json$/i,'')),data:parsed.data,files:[entry.relative],recipeCount:parsed.recipeCount,kind:'profile'});}catch{}
      }else if(raw.type){dataPack.push(entry)}
    }
    if(dataPack.length){
      const normalized=[];
      for(const entry of dataPack){
        const leaf=entry.relative.match(/(?:^|\/)([^/]+)\/recipe\/([^/]+)\.json$/i);
        const namespace=leaf?.[1]||entry.raw.type.split(':')[0]||'unknown';
        normalized.push({type:entry.raw.type,id:entry.raw.id,key:namespace+'/'+(leaf?.[2]||entry.file.name),...entry.raw,namespace});
      }
      try{
        const parsed=importRecipeJSON({name:'数据包配方',recipes:normalized},'datapack.json');
        const rootName=entries.find(x=>x.relative.includes('/'))?.relative.split('/')[0]||'数据包配方';
        profiles.push({name:rootName+'（数据包）',data:parsed.data,files:dataPack.map(x=>x.relative),recipeCount:parsed.recipeCount,kind:'datapack'});
      }catch(error){single.push(error.message)}
    }
    return {profiles,scanned:entries.length,errors:single};
  });
}
if(typeof module!=='undefined')module.exports={importRecipeJSON,scanRecipeFiles,recipeOp};
