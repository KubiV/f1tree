#!/usr/bin/env node
// Sestaví data/circuit-maps.json: vlastní náčrtky tratí, polohy zatáček, boxy a tribuny.
//
//   node scripts/build-circuit-maps.mjs <složka-cache>
//
// Zdroje (chybějící soubory se stáhnou do cache):
//   tracks.geojson      osa tratě        github.com/bacinger/f1-circuits (MIT)
//   osm-<id>.json       tribuny, boxy    © přispěvatelé OpenStreetMap (ODbL)
//   mv-<klíč>.json      čísla zatáček    api.multiviewer.app (jen poloha, přichytí se na osu tratě)
// Kde čísla zatáček chybí (mv: 0), odvodí se z křivosti tratě a směrů v data/circuits.json.
import{readFile,writeFile,mkdir}from'node:fs/promises';
import{existsSync}from'node:fs';
import path from'node:path';

const ROOT=path.resolve(import.meta.dirname,'..'),C=path.resolve(process.argv[2]||'.circuit-cache');
// id: [geojson, multiviewer]
const SRC={'albert-park':['au-1953',10],shanghai:['cn-2004',49],suzuka:['jp-1962',46],bahrain:['bh-2002',63],jeddah:['sa-2021',149],miami:['us-2022',151],imola:['it-1953',6],monaco:['mc-1929',22],catalunya:['es-1991',15],'gilles-villeneuve':['ca-1978',23],'red-bull-ring':['at-1969',19],silverstone:['gb-1948',2],spa:['be-1925',7],hungaroring:['hu-1986',4],zandvoort:['nl-1948',55],monza:['it-1922',39],madring:['es-2026',0],baku:['az-2016',144],'marina-bay':['sg-2008',61],americas:['us-2012',9],mexico:['mx-1962',65],interlagos:['br-1940',14],'las-vegas':['us-2023',152],lusail:['qa-2004',150],'yas-marina':['ae-2009',70],sepang:['my-1999',0],nurburgring:['de-1927',72],hockenheimring:['de-1932',34],'istanbul-park':['tr-2005',59],portimao:['pt-2008',147],mugello:['it-1914',0],'paul-ricard':['fr-1969',28],'magny-cours':['fr-1960',0]};
const MAX_STAND=130;   // m od osy tratě; dál už jde o jiné sportoviště
// směry zatáček podle mapy na Wikimedia Commons, když v circuits.json nesedí
const DIRS={madring:'LRRRLLRLRRLRLRLLRLRLRR'};
// geojson tu začíná jinde než na dnešní cílové rovince: start = začátek kola v telemetrii + posun v m
const START={silverstone:120,monaco:40};
// objekty z OSM u trati, které k závodu nepatří: kurty v Miami, hřiště v Albert Parku, baseball v Mexiku
const NO_STANDS=new Set(['miami','albert-park']),NOT_RACE=/dugout|berma|gimnasio/i;
const MIN_AREA=120;    // m², menší bezejmenné lavičky vynechat
const UA={'User-Agent':'circuit-sketch/1.0'};
const read=async f=>JSON.parse(await readFile(f,'utf8'));
async function cached(name,get){
  const f=path.join(C,name);
  if(!existsSync(f)){const r=await get();if(!r.ok)throw new Error(`${name}: HTTP ${r.status}`);const j=await r.json();if(j.remark)throw new Error(`${name}: ${j.remark}`);await writeFile(f,JSON.stringify(j))}
  return read(f);
}
const osm=(id,c)=>cached(`osm-${id}.json`,()=>{
  const X=c.map(p=>p[0]),Y=c.map(p=>p[1]),b=[Math.min(...Y)-.004,Math.min(...X)-.005,Math.max(...Y)+.004,Math.max(...X)+.005];
  const q=`[out:json][timeout:25][bbox:${b}];(nwr["building"~"grandstand|stands|bleachers|tribune"];nwr["leisure"~"bleachers|grandstand"];nwr["man_made"~"grandstand|bleachers"];way["highway"="raceway"];);out tags geom;`;
  return fetch('https://overpass-api.de/api/interpreter',{method:'POST',headers:UA,body:new URLSearchParams({data:q}),signal:AbortSignal.timeout(30000)});
});

const hyp=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// uzavřená lomená čára -> n bodů po stejné vzdálenosti (Catmull-Rom)
function smooth(P,step=5){
  const n=P.length,D=[];
  // dostředivá parametrizace: dlouhá rovinka vedle krátkého úseku nesmí vlnit
  for(let i=0;i<n;i++){
    const Z=[P[(i+n-1)%n],P[i],P[(i+1)%n],P[(i+2)%n]],T=[0];for(let k=0;k<3;k++)T.push(T[k]+Math.sqrt(hyp(Z[k],Z[k+1])));
    const mix=(A,B,ta,tb,t)=>[0,1].map(j=>((tb-t)*A[j]+(t-ta)*B[j])/(tb-ta));
    for(let k=0;k<12;k++){
      const t=T[1]+(T[2]-T[1])*k/12,a=[0,1,2].map(j=>mix(Z[j],Z[j+1],T[j],T[j+1],t));
      D.push(mix(mix(a[0],a[1],T[0],T[2],t),mix(a[1],a[2],T[1],T[3],t),T[1],T[2],t));
    }
  }
  let L=0;for(let i=0;i<D.length;i++)L+=hyp(D[i],D[(i+1)%D.length]);
  return resample(D,Math.round(L/step));
}
function resample(D,m){
  const S=[0];for(let i=0;i<D.length;i++)S.push(S[i]+hyp(D[i],D[(i+1)%D.length]));
  const L=S[D.length],out=[];let i=0;
  for(let k=0;k<m;k++){const s=k*L/m;while(S[i+1]<s)i++;const t=(s-S[i])/((S[i+1]-S[i])||1),a=D[i],b=D[(i+1)%D.length];out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
  return out;
}
// natočení na úseku ±w bodů kolem i (kladné = doprava, osa y míří dolů)
const turnAt=(R,i,w)=>{const n=R.length,a=R[(i-w+n)%n],b=R[i],c=R[(i+w)%n],u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]];return Math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1])};
// podobnostní transformace Q->P přes všechny posuny začátku
function align(P,Q){
  const n=P.length,mean=A=>[0,1].map(j=>A.reduce((s,p)=>s+p[j],0)/n),mp=mean(P),mq=mean(Q);
  const p=P.map(a=>[a[0]-mp[0],a[1]-mp[1]]),q=Q.map(a=>[a[0]-mq[0],a[1]-mq[1]]);
  const vp=p.reduce((s,a)=>s+a[0]**2+a[1]**2,0),vq=q.reduce((s,a)=>s+a[0]**2+a[1]**2,0);
  let best={e:Infinity};
  for(const dir of[1,-1])for(let o=0;o<n;o++){
    let re=0,im=0;
    for(let i=0;i<n;i++){const a=q[i],b=p[((o+dir*i)%n+n)%n];re+=a[0]*b[0]+a[1]*b[1];im+=a[0]*b[1]-a[1]*b[0]}
    const e=vp-(re*re+im*im)/vq;
    if(e<best.e)best={e,re:re/vq,im:im/vq,o,dir};
  }
  const f=a=>{const x=a[0]-mq[0],y=a[1]-mq[1];return[x*best.re-y*best.im+mp[0],x*best.im+y*best.re+mp[1]]};
  return{f,rms:Math.sqrt(Math.max(0,best.e)/n),dir:best.dir,o:best.o/n};
}
// bez předlohy: vyber tc vrcholů křivosti tak, aby seděly směry L/P
function fromCurvature(R,dirs){
  const n=R.length,w=6,K=R.map((_,i)=>turnAt(R,i,w)),pk=[];
  for(let i=0;i<n;i++){let ok=Math.abs(K[i])>.06;for(let d=-4;d<=4&&ok;d++)if(d&&(Math.abs(K[(i+d+n)%n])>Math.abs(K[i])||(d<0&&K[(i+d+n)%n]===K[i])))ok=false;if(ok)pk.push([i,K[i]])}
  const m=dirs.length,B=Array.from({length:m+1},()=>Array(pk.length+1).fill(-1e9)),F=B.map(r=>r.map(()=>0));B[0].fill(0);
  for(let a=1;a<=m;a++)for(let b=1;b<=pk.length;b++){
    B[a][b]=B[a][b-1];
    const good=(pk[b-1][1]>0?'R':'L')===dirs[a-1],v=B[a-1][b-1]+Math.min(1,Math.abs(pk[b-1][1]))+(good?0:-1.5);
    if(v>B[a][b]){B[a][b]=v;F[a][b]=1}
  }
  const out=[];for(let a=m,b=pk.length;a>0&&b>0;b--)if(F[a][b]){out.unshift(pk[b-1][0]);a--}
  return out;
}

await mkdir(C,{recursive:true});
const G=Object.fromEntries((await cached('tracks.geojson',()=>fetch('https://raw.githubusercontent.com/bacinger/f1-circuits/master/f1-circuits.geojson'))).features.map(f=>[f.properties.id,f.geometry.coordinates]));
const META=Object.fromEntries((await read(path.join(ROOT,'data/circuits.json'))).map(c=>[c.id,c]));
const OUT={};
for(const[id,[gid,mv]]of Object.entries(SRC)){
  const ll=G[gid].map(p=>p.slice(0,2)).filter((p,i,a)=>hyp(p,a[(i+1)%a.length])>1e-6);
  const la0=ll.reduce((s,p)=>s+p[1],0)/ll.length,lo0=ll[0][0],kx=111320*Math.cos(la0*Math.PI/180),ky=110574;
  const xy=(lo,la)=>[(lo-lo0)*kx,-(la-la0)*ky];
  let R=smooth(ll.map(p=>xy(...p))),n=R.length,idx=[],info='';
  const m=META[id],dirs=(m.turns||[]).map(t=>t[2]);
  if(mv){
    const M=await cached(`mv-${mv}.json`,()=>fetch(`https://api.multiviewer.app/api/v1/circuits/${mv}/2025`,{headers:UA}));
    let Q=M.x.map((x,i)=>[x/10,-M.y[i]/10]);if(hyp(Q[0],Q.at(-1))<2)Q.pop();
    const a=align(resample(R,400),resample(Q,400));
    if(a.dir<0){R=[R[0],...R.slice(1).reverse()]}
    idx=M.corners.filter(c=>!c.letter).sort((x,y)=>x.number-y.number).map(c=>{
      const p=a.f([c.trackPosition.x/10,-c.trackPosition.y/10]);let b=0;
      for(let i=1;i<n;i++)if(hyp(R[i],p)<hyp(R[b],p))b=i;return b});
    const q0=a.f(Q[0]);let b0=0;for(let i=1;i<n;i++)if(hyp(R[i],q0)<hyp(R[b0],q0))b0=i;
    if(START[id]){const k=(b0+Math.round(START[id]/5))%n;R=[...R.slice(k),...R.slice(0,k)];idx=idx.map(i=>(i-k+n)%n)}
    info=`rms ${a.rms.toFixed(0)} m, start ${(a.o>.5?a.o-1:a.o).toFixed(3)}${a.dir<0?' OBRÁCENO':''}`;
  }else{idx=fromCurvature(R,DIRS[id]?[...DIRS[id]]:dirs);info='z křivosti'}
  if(idx.some((v,i)=>i&&v<=idx[i-1]))info+=' !POŘADÍ '+idx;
  const geo=idx.map((i,j)=>{const g=Math.min(...[-1,1].map(o=>{const v=Math.abs((idx[(j+o+idx.length)%idx.length])-i);return Math.min(v,n-v)})),w=Math.min(5,Math.floor((g-1)/2));let b=0;for(let d=-w;d<=w;d++){const k=turnAt(R,(i+d+n)%n,6);if(Math.abs(k)>Math.abs(b))b=k}return b});
  const bad=geo.map((k,i)=>dirs[i]&&(k>0?'R':'L')!==dirs[i]?`T${i+1} ${dirs[i]}→${k>0?'R':'L'}(${Math.round(k*57.3)}°)`:'').filter(Boolean);

  const E=(await osm(id,ll)).elements,near=p=>{let b=1e9,bi=0;for(let i=0;i<n;i++){const d=hyp(R[i],p);if(d<b){b=d;bi=i}}return[b,bi]};
  const stands=[];
  for(const e of E){
    const t=e.tags;if(t.highway==='raceway'||t.building==='stadium'||t.leisure==='pitch'||NO_STANDS.has(id)||NOT_RACE.test(t.name||''))continue;
    const rings=(e.type==='relation'?(e.members||[]).filter(x=>x.role==='outer'):[e]).map(x=>x.geometry?.filter(Boolean).map(g=>xy(g.lon,g.lat))).filter(g=>g?.length>3);
    for(const g of rings){
      const mid=[0,1].map(j=>g.reduce((s,p)=>s+p[j],0)/g.length),[d,i]=near(mid);if(d>MAX_STAND)continue;
      const area=Math.abs(g.reduce((s,p,k)=>{const r=g[(k+1)%g.length];return s+p[0]*r[1]-r[0]*p[1]},0))/2;if(area<MIN_AREA&&!t.name&&!t.ref)continue;
      stands.push({n:(t.name||t.ref||'').normalize('NFKC').trim(),g,i,d});
    }
  }
  const pits=E.filter(e=>e.tags.highway==='raceway'&&/pit|box|stands|bokszutca/i.test([e.tags.name,e.tags.raceway,e.tags.service,e.tags.description].join(' '))&&!/pit straight|support|west circuit|stowe|national|T13/i.test(e.tags.name||'')&&e.geometry)
    .map(e=>e.geometry.map(g=>xy(g.lon,g.lat))).filter(g=>g.every(p=>near(p)[0]<120));
  const all=[...R,...stands.flatMap(s=>s.g),...pits.flat()],pad=130;
  const x0=Math.min(...all.map(p=>p[0]))-pad,y0=Math.min(...all.map(p=>p[1]))-pad;
  const q=p=>[Math.round(p[0]-x0),Math.round(p[1]-y0)];
  const q1=p=>[+(p[0]-x0).toFixed(1),+(p[1]-y0).toFixed(1)];
  // stejnojmenné díly jedné tribuny patří k sobě; nejbližší zatáčka v metrech po trati
  const by=new Map();for(const s of stands){const k=s.n||Symbol();(by.get(k)||by.set(k,[]).get(k)).push(s)}
  const L=[...by.values()].map(a=>{
    const i=a.sort((u,v)=>u.d-v.d)[0].i;let bt=0,bd=1e9;idx.forEach((v,j)=>{const d=Math.min((v-i+n)%n,(i-v+n)%n);if(d<bd){bd=d;bt=j+1}});
    const sf=Math.min(i,n-i);return{i,o:{n:a[0].n,t:!idx.length?-1:sf<bd?0:bt,g:a.map(s=>s.g.map(q).flat())}}}).sort((a,b)=>a.i-b.i).map(a=>a.o);
  OUT[id]={w:Math.round(Math.max(...all.map(p=>p[0]))+pad-x0),h:Math.round(Math.max(...all.map(p=>p[1]))+pad-y0),
    p:R.filter((_,i)=>i%2===0).map(q1).flat(),t:idx.map((i,j)=>[...q(R[i]),geo[j]>0?1:-1]),pit:pits.map(g=>g.map(q).flat()),s:L};
  console.log(`${id}: ${(n*5/1000).toFixed(2)}/${m.len} km, ${info}, zatáčky ${idx.length}/${m.tc}, tribuny ${L.length} (${L.filter(s=>s.n).length} se jménem), boxy ${pits.length}${bad.length?'\n    směr: '+bad.join(' '):''}`);
}
await writeFile(path.join(ROOT,'data/circuit-maps.json'),JSON.stringify(OUT));
