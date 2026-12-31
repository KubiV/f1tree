#!/usr/bin/env node
// Sestaví data/circuit-shapes.json: tvary tratí, které nejsou v circuit-maps.json (hlavně zaniklé okruhy),
// včetně historických variant a sezon, kdy se jely.
//
//   node scripts/build-circuit-shapes.mjs [složka-cache]
//
// Zdroj: github.com/julesr0y/f1-circuits-svg (CC BY 4.0). Natočení, start ani směr jízdy v něm nejsou zaručené.
import{readFile,writeFile,mkdir}from'node:fs/promises';
import{existsSync}from'node:fs';
import path from'node:path';
const ROOT=path.resolve(import.meta.dirname,'..'),C=path.resolve(process.argv[2]||'.circuit-cache/svg'),SRC='https://raw.githubusercontent.com/julesr0y/f1-circuits-svg/main/';
// název okruhu v data/years.json: id v f1-circuits-svg
const IDS={Kyalami:'kyalami','Watkins Glen':'watkins-glen','Juan y Oscar Gálvez':'buenos-aires',Indianapolis:'indianapolis','Brands Hatch':'brands-hatch',Estoril:'estoril',Adelaide:'adelaide','Reims-Gueux':'reims','Nelson Piquet':'jacarepagua',Zolder:'zolder',Jarama:'jarama',Mosport:'mosport',Sirius:'sirius','Long Beach':'long-beach',Jerez:'jerez',Detroit:'detroit','Anderstorp Raceway':'anderstorp','Dijon-Prenois':'dijon',Aintree:'aintree',Valencia:'valencia',Bremgarten:'bremgarten','Rouen-Les-Essarts':'rouen',Montjuïc:'montjuic',Charade:'clermont-ferrand',Fuji:'fuji',Korea:'yeongam',Phoenix:'phoenix',Buddh:'buddh','Prince George':'east-london',Boavista:'porto','Mont-Tremblant':'mont-tremblant','Nivelles-Baulers':'nivelles','Caesars Palace':'caesars-palace',Aida:'aida',Pedralbes:'pedralbes',AVUS:'avus',Riverside:'riverside',Sebring:'sebring','Donington Park':'donington',Pescara:'pescara',Bugatti:'bugatti',Monsanto:'monsanto','Fair Park':'dallas',Zeltweg:'zeltweg','Ain-Diab':'ain-diab'};
const get=async(f,u)=>{const p=path.join(C,f);if(!existsSync(p)){const r=await fetch(SRC+u);if(!r.ok)throw Error(`${u}: HTTP ${r.status}`);await writeFile(p,await r.text())}return readFile(p,'utf8')};
// absolutní M/C/L/Z -> body
function points(d){
  const t=d.match(/[a-zA-Z]|-?\d*\.?\d+/g),P=[];let i=0,c='',x=0,y=0;const n=()=>+t[i++];
  while(i<t.length){
    if(/[a-zA-Z]/.test(t[i]))c=t[i++];
    if(c==='M'||c==='L'){x=n();y=n();P.push([x,y])}
    else if(c==='C'){const[a,b,e,f,g,h]=[n(),n(),n(),n(),n(),n()];for(let k=1;k<=12;k++){const s=k/12,q=1-s;P.push([q*q*q*x+3*q*q*s*a+3*q*s*s*e+s*s*s*g,q*q*q*y+3*q*q*s*b+3*q*s*s*f+s*s*s*h])}x=g;y=h}
    else if(c!=='Z')throw Error('neznámý příkaz '+c);
  }
  return P;
}
// Douglas–Peucker
function simplify(P,e){
  if(P.length<3)return P;const a=P[0],b=P.at(-1),L=Math.hypot(b[0]-a[0],b[1]-a[1]);let m=0,k=0;
  for(let i=1;i<P.length-1;i++){const p=P[i],d=L?Math.abs((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))/L:Math.hypot(p[0]-a[0],p[1]-a[1]);if(d>m){m=d;k=i}}
  return m<=e?[a,b]:[...simplify(P.slice(0,k+1),e).slice(0,-1),...simplify(P.slice(k),e)];
}
await mkdir(C,{recursive:true});
const names=new Set(JSON.parse(await readFile(ROOT+'/data/years.json','utf8')).flatMap(z=>z.r.map(r=>r[2])));
const META=Object.fromEntries(JSON.parse(await get('circuits.json','circuits.json')).map(c=>[c.id,c])),OUT={};let v=0;
for(const[k,id]of Object.entries(IDS)){
  if(!names.has(k))throw Error('v years.json není '+k);
  OUT[k]=[];
  for(const l of META[id].layouts){
    const d=(await get(l.layoutId+'.svg',`circuits/minimal/black/${l.layoutId}.svg`)).match(/ d="([^"]+)"/)[1];
    if(d.split('M').length>2)throw Error(l.layoutId+': více cest');
    OUT[k].push({y:l.seasons,p:simplify(points(d),.12).flat().map(a=>+a.toFixed(1))});v++;
  }
}
await writeFile(ROOT+'/data/circuit-shapes.json',JSON.stringify(OUT));
console.log(`${Object.keys(OUT).length} okruhů, ${v} variant`);
