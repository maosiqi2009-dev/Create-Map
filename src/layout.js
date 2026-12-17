// Long edges receive their own lane through each intermediate column.
function layout(target,plans,gap=62,vertical=false,cardWidth=144) {
  const nodes={}, cols=[], width=vertical?160:cardWidth, height=vertical?cardWidth:160;
  function discover(id,level){
    if(nodes[id]?.level>=level)return;
    nodes[id]={id,level,up:[],down:[]};
    for(const k of Object.keys(plans[id].r.inputs))discover(k,level+1);
  }
  discover(target,0);
  function add(node){
    if(node.added)return;
    node.added=true;
    (cols[node.level]??=[]).push(node);
    for(const k of Object.keys(plans[node.id].r.inputs)){
      const u=nodes[k];
      let next=node;
      for(let i=node.level+1;i<u.level;i++){
        const a={level:i,up:[],down:[next],via:k};
        next.up.push(a);next=a;(cols[i]??=[]).push(a);
      }
      next.up.push(u);u.down.push(next);add(u);
    }
  }
  add(nodes[target]);
  const mean=(ns,f)=>ns.reduce((s,n)=>s+f(n),0)/ns.length;
  const index=col=>col.forEach((n,i)=>n.index=i);
  cols.forEach(index);
  for(let pass=0;pass<5;pass++){
    const side=pass%2?'up':'down';
    for(const col of pass%2?[...cols].reverse():cols){
      const score=n=>n[side].length?mean(n[side],s=>s.index):n.index;
      col.sort((a,b)=>score(a)-score(b));index(col);
    }
  }
  const size=n=>n.id?height+30:24;
  for(const col of cols){
    let y=-col.reduce((s,n)=>s+size(n),0)/2;
    for(const n of col){n.y=y+size(n)/2;y+=size(n)}
  }
  // Pack towards the barycentre, pooling neighbours if their bounds collide.
  for(let i=0;i<12;i++){
    for(const col of i%2?cols:[...cols].reverse()){
      const groups=[];
      let off=0;
      for(const n of col){
        const near=[...n.up,...n.down];
        n.offset=off+size(n)/2; off+=size(n);
        const ideal=near.length?mean(near,s=>s.y):n.y;
        let g={list:[n],sum:ideal-n.offset};
        while(groups.length && groups.at(-1).sum/groups.at(-1).list.length>g.sum/g.list.length){
          const b=groups.pop();g={list:b.list.concat(g.list),sum:b.sum+g.sum};
        }
        groups.push(g);
      }
      for(const g of groups)for(const n of g.list)n.y=n.offset+g.sum/g.list.length;
    }
  }
  // Keep outputs made by the same recipe beside one another in their layer.
  for(const col of cols){
    const groups=new Map();
    for(const n of col){
      const key=n.id?plans[n.id].r.key:'@'+n.via;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(n);
    }
    const ordered=[...groups.values()].sort((a,b)=>mean(a,n=>n.y)-mean(b,n=>n.y));
    col.splice(0,col.length,...ordered.flatMap(g=>g.sort((a,b)=>a.y-b.y)));
    let y=-col.reduce((sum,n)=>sum+size(n),0)/2;
    for(const n of col){n.y=y+size(n)/2;y+=size(n)}
  }
  const all=cols.flat(), min=Math.min(...all.map(n=>n.y-(n.id?height/2:3)));
  for(const n of all){n.x=(cols.length-1-n.level)*(width+gap);n.y=Math.round(n.y-min)}
  const paths=[];
  for(const col of cols){
    const joins=col.filter(n=>n.up.some(u=>u.y!==n.y));
    for(const n of col){
      if(!n.up.length)continue;
      const join=n.x-gap*(.28+.44*(joins.indexOf(n)+1)/(joins.length+1));
      const ys=[n.y,...n.up.map(u=>u.y)];
      const parts=n.up.map(u=>({from:u.id||u.via,d:'M'+(u.x+width)+' '+u.y+'H'+join}));
      parts.push({d:'M'+join+' '+Math.min(...ys)+'V'+Math.max(...ys)+'M'+join+' '+n.y+'H'+(n.id?n.x-5:n.x+width),arrow:!!n.id});
      paths.push({id:n.id||n.via,parts});
    }
  }
  const w=cols.length*(width+gap)-gap,h=Math.max(...all.map(n=>n.y+(n.id?height/2:3)));
  if(vertical){
    for(const n of Object.values(nodes)){
      [n.x,n.y]=[n.y-height/2,n.x+width/2];
    }
    return {nodes:Object.values(nodes),paths,width:height,height:width,w:h,h:w,vertical};
  }
  return {nodes:Object.values(nodes),paths,width,height,w,h,vertical};
}
if(typeof module!=='undefined')module.exports=layout;
