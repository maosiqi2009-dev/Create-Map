import json,base64,subprocess,concurrent.futures,sys
from pathlib import Path
base=Path(__file__).parent
items=json.load(open(base/'data.json'))['items']
aliases={'minecraft:milk':'minecraft:milk_bucket','create:tea':'create:builders_tea'}
tools='create:mechanical_press create:mechanical_saw create:mechanical_mixer create:crushing_wheel create:encased_fan create:millstone create:mechanical_crafter create:spout create:item_drain create:sand_paper create:deployer create:sequenced_gearshift minecraft:furnace minecraft:crafting_table minecraft:blast_furnace minecraft:smoker minecraft:campfire minecraft:lava_bucket minecraft:water_bucket'.split()
def get(id):
    k=aliases.get(id,'minecraft:potion' if id.startswith('potion:') else id)
    for folder,sep in [('icons3','_'),('icons','__')]:
        f=Path('/tmp')/folder/(k.replace(':',sep)+'.png')
        if f.exists() and f.stat().st_size>300:return id,f.read_bytes()
    for size in [96,128]:
        r=subprocess.run(['curl','-fsL','--max-time','15',f'https://blocksitems.com/api/v2/items/{k}/icon.png?size={size}'],capture_output=True)
        if r.stdout.startswith(b'\x89PNG'):return id,r.stdout
    print('missing',id,flush=True)
    return id,None
with concurrent.futures.ThreadPoolExecutor(6) as pool:
    icons={k:'data:image/png;base64,'+base64.b64encode(b).decode() for k,b in pool.map(get,sorted(set(items)|set(tools))) if b}
(base/'icons.json').write_text(json.dumps(icons))
print(len(icons))
