from pathlib import Path
import json
root=Path(__file__).resolve().parent
read=lambda file:(root/file).read_text()
html=read('index.html')
for key,file in [('STYLE','style.css'),('DATA','data.json'),('ICON','icons.json'),('PLANNER','planner.js'),('APP','app.js')]:
    content=read(file)
    if file.endswith('.json'):content=json.dumps(json.loads(content),ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
    if key=='APP':content=read('layout.js')+'\n'+content
    html=html.replace('/*'+key+'*/',content)
for dest in (root.parent, root.parent/'output'):
    (dest/'create-lines.html').write_text(html)
