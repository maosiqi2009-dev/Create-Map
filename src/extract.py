"""python3 extract.py path/to/create-1.21.1-6.0.6.jar [minecraft directory]"""
import json, zipfile, sys, itertools, collections, re
from pathlib import Path
base=Path(__file__).parent
mc=Path(sys.argv[2]) if len(sys.argv)>2 else Path.home()/'Library/Application Support/minecraft'
z=zipfile.ZipFile(sys.argv[1])
van=zipfile.ZipFile(mc/'versions/1.21.1/1.21.1.jar')
h=json.load(open(mc/'assets/indexes/17.json'))['objects']['minecraft/lang/zh_cn.json']['hash']
zh=json.loads((mc/'assets/objects'/h[:2]/h).read_bytes())
en=json.loads(van.read('assets/minecraft/lang/en_us.json'))
for dic,lang in [(zh,'zh_cn'),(en,'en_us')]: dic.update(json.loads(z.read('assets/create/lang/'+lang+'.json')))
def load(z,ns):
    p=f'data/{ns}/recipe/'
    return {k[len(p):-5]:json.loads(z.read(k)) for k in sorted(z.namelist()) if k.startswith(p) and k.endswith('.json')}
cr=load(z,'create')
v=load(van,'minecraft')
M='minecraft:'
C='create:'
tags={
 'minecraft:smelts_to_glass':'sand red_sand','minecraft:logs':'oak_log', 'c:cobblestones':'cobblestone','c:dusts/obsidian':C+'powdered_obsidian','c:eggs':'egg','c:ender_pearls':'ender_pearl',
 'c:flours/wheat':C+'wheat_flour','c:gems/lapis':'lapis_lazuli','c:glass_blocks':'glass','c:glass_panes':'glass_pane',
 'c:obsidians':'obsidian','c:plates/obsidian':C+'sturdy_sheet','c:rods/wooden':'stick','c:stones':'stone',
 'c:strings':'string','c:stripped_logs':'stripped_oak_log','c:stripped_woods':'stripped_oak_wood',
 'create:pulpifiable':'bamboo sugar_cane oak_sapling','create:sleepers':'stone_slab smooth_stone_slab andesite_slab',
 'minecraft:convertable_to_mud':'dirt','minecraft:dirt':'dirt','minecraft:leaves':'oak_leaves',
 'minecraft:planks':'oak_planks','minecraft:sand':'sand red_sand','minecraft:wool':'white_wool',
 'c:gems/quartz':'quartz','c:dusts/redstone':'redstone','minecraft:logs_that_burn':'oak_log',
 'minecraft:oak_logs':'oak_log','minecraft:coals':'charcoal','c:honey':C+'honey','c:milk':'milk',
 'c:ores/zinc':C+'zinc_ore '+C+'deepslate_zinc_ore','c:ingots/netherite':'netherite_ingot'
}
for metal in 'copper iron gold zinc brass'.split():
    ns=C if metal in ['zinc','brass'] else M
    tags.update({'c:ingots/'+metal:ns+metal+'_ingot','c:nuggets/'+metal:(C if metal=='copper' else ns)+metal+'_nugget',
      'c:plates/'+metal:C+('golden' if metal=='gold' else metal)+'_sheet',
      'c:raw_materials/'+metal:ns+'raw_'+metal,'c:storage_blocks/raw_'+metal:ns+'raw_'+metal+'_block'})
def parse(x):
    if isinstance(x,list):return sum((parse(a) for a in x),[])
    if 'item' in x:return [x['item']]
    if 'fluid' in x:
        if x['fluid']=='create:potion':return ['potion:'+x['components']['minecraft:potion_contents']['potion'].split(':')[1]]
        return [x['fluid']]
    return [s if ':' in s else M+s for s in tags[x.get('tag',x.get('fluid_tag'))].split()]
recipes=[]
seen=set()
def add(key,op,inputs,outputs,**extra):
    if not inputs or all(o['id'] in inputs for o in outputs):return
    sig=(op,tuple(sorted(inputs.items())),str(outputs),str(extra.get('steps')))
    if sig in seen:return
    seen.add(sig)
    recipes.append(dict(key=key,op=op,inputs=dict(inputs),outputs=outputs,**extra))
def convert(key,r,op):
    extra={}
    if r.get('heat_requirement'):op=r['heat_requirement']
    seq='sequence' in r
    outs=r['results'] if 'results' in r else [r['result']]
    den=sum(o.get('chance',1) for o in outs) if seq else 1
    outputs=[dict(id=o['id'],n=o.get('count',o.get('amount',1)),p=o.get('chance',1)/den) for o in outs]
    if 'pattern' in r:xs=[r['key'][c] for c in ''.join(r['pattern']) if c!=' ']
    elif 'ingredient' in r:xs=[r['ingredient']]
    else:xs=r['ingredients']
    if seq:
        extra['loops']=r['loops']
        xs += [s['ingredients'][1] for s in r['sequence'] if len(s['ingredients'])>1]
    def amount(x):return x.get('amount',1) if isinstance(x,dict) else 1
    for pos,ids in enumerate(itertools.product(*map(parse,xs))):
        inputs=collections.Counter()
        for i,(x,id) in enumerate(zip(xs,ids)):
            inputs[id]+=amount(x)*(r['loops'] if seq and i else 1)
        if key=='crushing/gravel':extra['penalty']=0.1
        if key=='mixing/cardboard_pulp' and len(inputs)>2:continue
        if seq:
            steps=[]
            j=1
            for s in r['sequence']:
                step=[s['type'].split(':')[1]]
                if len(s['ingredients'])>1:
                    step.extend([ids[j],amount(xs[j])])
                    j+=1
                steps.append(step)
            extra['steps']=steps
        if op=='mechanical_crafting':
            extra['grid']=[[parse(r['key'][c])[0] if c!=' ' else '' for c in row] for row in r['pattern']]
        if key in ['splashing/stained_glass','splashing/stained_glass_pane','splashing/wool']:
            inputs={M+'red_'+{'splashing/stained_glass':'stained_glass','splashing/stained_glass_pane':'stained_glass_pane','splashing/wool':'wool'}[key]:1}
        add(key+'#'+str(pos),op,inputs,outputs,**extra)
heat={'smelting','blasting','smoking','campfire_cooking'}
for k,r in cr.items():
    ns,op=r['type'].split(':')
    if 'compat' in k or (r.get('neoforge:conditions') and k not in ['crushing/netherrack','crushing/diorite']) or k.count('/')!=1 or (op=='crushing' and k.endswith('_recycling')):continue
    if ns=='minecraft' and op not in heat:continue
    if op in ['toolbox_dyeing','item_copying'] or 'copper' in k and op=='deploying':continue
    if k=='item_application/bound_cardboard_inworld':continue
    try:convert(k,r,op)
    except KeyError as err: print('skip',k,err)
for k,r in v.items():
    op=r['type'].split(':')[1]
    if op in ('smelting','blasting') and r['result']['id'].split(':')[1] in 'iron_ingot copper_ingot gold_ingot redstone lapis_lazuli quartz diamond emerald coal glass stone smooth_stone brick charcoal dried_kelp terracotta nether_brick green_dye lime_dye'.split():
        if type(r['ingredient'])==dict and r['ingredient'].get('item','').endswith(('sword','helmet','axe','shovel','hoe','boots','leggings','chestplate','armor')):continue
        try:convert('vanilla/'+k,r,op)
        except KeyError as err: print('heat',k,err)
for k,r in cr.items():
    if k in ['crafting/kinetics/brass_hand','crafting/kinetics/fluid_pipe','crafting/materials/rose_quartz']:convert(k,r,'component')
for k in 'stone_slab smooth_stone_slab andesite_slab glass_bottle stick glowstone clay torch lantern campfire snow_block amethyst_block magma_block'.split():
    if k in v:
        try:convert('component/'+k,v[k],'component')
        except KeyError as err:print(k,err)
def simple(op,out,n,**args):
    def ns(id):return C+id[1:] if id.startswith('_') else M+id
    add(op+'/'+out+'/'+'_'.join(args),op,{ns(k):v for k,v in args.items()},[dict(id=ns(out),n=n,p=1)])
for m in 'gold iron copper _zinc _brass'.split():
    simple('packing',m+'_ingot',1,**{('_copper' if m=='copper' else m)+'_nugget':9})
    simple('packing',m+'_block',1,**{m+'_ingot':9})
simple('cutting','stripped_oak_log',1,oak_log=1)
simple('cutting','oak_planks',6,stripped_oak_log=1)
simple('cutting','stripped_oak_wood',1,oak_wood=1)
simple('component','oak_wood',3,oak_log=4)
simple('generator','obsidian',1,lava=1000)
simple('packing','redstone_block',1,redstone=9)
simple('packing','lapis_block',1,lapis_lazuli=9)
simple('packing','coal_block',1,coal=9)
simple('packing','bone_block',1,bone_meal=9)
simple('packing','sandstone',1,sand=4)
simple('component','glass_pane',16,glass=6)
simple('component','stone_bricks',4,stone=4)
simple('smelting','cracked_stone_bricks',1,stone_bricks=1)

simple('component','_brass_nugget',9,_brass_ingot=1)
allids={x for r in recipes for x in list(r['inputs'])+[o['id'] for o in r['outputs']]}
products={o['id'] for r in recipes for o in (r['outputs'][:1] if 'steps' in r else r['outputs']) if o['id'] not in r['inputs']}
def name(id,d):
    for p in ('block.','item.','fluid.'):
        k=p+id.replace(':','.')
        if k in d:return d[k]
    return id.split(':')[1].replace('_',' ').title()
items={i:dict(name=name(i,zh),en=name(i,en)) for i in sorted(allids)}
for k,n in {'milk':'牛奶','wheat':'小麦','potion:strength':'力量药水','potion:night_vision':'夜视药水','potion:harming':'伤害药水','create:chocolate':'巧克力液','create:honey':'蜂蜜液','create:tea':'建筑工人茶液'}.items():
    items[k if ':' in k else M+k]['name']=n
for i in items:
    if i.startswith('potion:') or i in [M+'water',M+'lava',M+'milk',C+'chocolate',C+'tea',C+'honey']:items[i]['fluid']=True
def source(ids,desc,penalty=0,renew=True):
    for key in ids.split():
        id=key if ':' in key else M+key
        if id in items:items[id].update(source=desc,renew=renew,penalty=penalty)
source('cobblestone','水 + 岩浆')
source('water','无限水源')
source('lava','滴水石锥')
source('oak_log oak_leaves apple oak_sapling','树场')
source('bamboo beetroot cactus cocoa_beans kelp potato sea_pickle sugar_cane sweet_berries wheat red_mushroom brown_mushroom','种植农场')
source('allium azure_bluet blue_orchid cornflower dandelion fern large_fern lilac lily_of_the_valley orange_tulip oxeye_daisy peony pink_tulip poppy red_tulip rose_bush short_grass sunflower tall_grass white_tulip','骨粉种植')
source('milk','奶牛场')
source('bone','骷髅塔')
source('egg','养鸡场')
source('honey_bottle','养蜂场',5)
source('white_wool','牧羊场')
source('ink_sac','鱿鱼塔')
source('prismarine_crystals','守卫者塔',6)
source('magma_cream','岩浆怪农场')
source('ender_pearl','末影人塔')
source('blaze_rod','烈焰人塔')
source('amethyst_cluster','紫晶洞生长')
source('dripstone_block','石匠交易',9)
source('snowball','雪傀儡')
source('dirt','泥土增殖')
source('wither_rose','凋灵农场')
source('nether_wart_block','巨型绯红菌')
source('copper_ingot','溺尸塔',3)
source('redstone glowstone_dust gunpowder','女巫塔',15)
source('gold_nugget','僵尸猪灵塔',25)
source('iron_ingot','铁傀儡塔',25)
source('quartz','猪灵交易',25)
source('lapis_lazuli','牧师交易',15)
source('emerald','村民交易',15)
source('calcite','采集',1,False)
source('granite diorite','自然采集',3,False)
source('terracotta','石匠交易',25)
source('clay_ball','泥巴滴水',20)
source('string','蜘蛛塔',20)
source('coal','凋灵骷髅塔',20)
source('leather','养牛场',20)
source('amethyst_shard','紫晶洞生长',20)
source('honey_block','养蜂场',8)
source('netherrack deepslate','开采',0,False)
source('amethyst_block sandstone clay glowstone andesite','自然采集',20,False)
source('create:bar_of_chocolate create:builders_tea','外部库存',30,False)
source('red_sand','流浪商人',30)
source('bamboo_planks','竹场加工',4)
source('create:brass_nugget','库存黄铜粒',80,False)
for id,it in items.items():
    if id not in products and 'source' not in it:
        desc='外部材料'
        if id.startswith('potion:'):desc='酿造台'
        if id.endswith(('_ore','tuff','crimsite','asurine','ochrum','veridium','deepslate','netherrack')) or ':raw_' in id:desc='开采'
        source(id,desc,10 if id.endswith('_horse_armor') else 1 if 'deepslate' in id or ':raw_' in id else 0,False)
print(len(recipes),len(items),collections.Counter(r['op'] for r in recipes))
(base/'data.json').write_text(json.dumps(dict(items=items,recipes=recipes),ensure_ascii=False,indent=1))

