{
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// ---- jazyky: klíčem je český text, překlady jsou v lang/*.json
const LANGS={cs:'Čeština',en:'English',de:'Deutsch',es:'Español',fr:'Français'};
let LANG='cs',TR={};
const _=(s,...v)=>String(TR[s]??s).replace(/\{(\d)\}/g,(m,i)=>v[i]);
const pl=(n,a,b,c)=>LANG==='cs'?`${n} ${n===1?a:n>1&&n<5?b:c}`:`${n} ${(TR['#'+a]||[a,c])[n===1||LANG==='fr'&&n===0?0:1]}`;
const nf=n=>LANG==='en'?String(n):String(n).replace('.',',');
const rnd=n=>Math.round(n*100)/100;
const pts=n=>nf(n)+' '+_('b.');
// technické údaje jsou v datech česky, skládají se z pevných výrazů
const spx=s=>LANG==='cs'?s:s.replace(/monokok z uhlíkových kompozitů|hliníkový monokok|monokok|trubkový rám|žebřinový rám|přeplňovaný turbem|přeplňovaný kompresorem|hybridní turbo/g,m=>_(m)).replace(/([\d/]+)stupňová( poloautomatická| sekvenční| manuální)?/g,(m,n,t)=>_('{0}stupňová',n)+(t?', '+_(t.trim()):'')).replace(/(\d),(\d) l\b/g,(m,a,b)=>a+(LANG==='en'?'.':',')+b+' l');
const EN='https://en.wikipedia.org/wiki/', wl=(l,t)=>`https://${l}.wikipedia.org/wiki/`+encodeURIComponent(t.replace(/ /g,'_')).replace('%23','#');

// Krátké poznámky k přejmenováním: klíč = konstruktér-první rok éry
const NOTE={
'toleman-1981':'Britský tým Teda Tolemana přišel do F1 z evropské Formule 2.',
'benetton-1986':'Oděvní firma Benetton koupila Toleman a dala týmu své jméno.',
'renault-2002':'Renault tým koupil v roce 2000, pod jeho jménem závodil od sezony 2002.',
'lotus-f1-2012':'Tým patřil investiční společnosti Genii Capital a závodil pod značkou Lotus. S původním Lotusem Colina Chapmana nemá společnou historii.',
'renault-2016':'Renault koupil tým zpět a vrátil se jako tovární stáj.',
'alpine-2021':'Renault tým přejmenoval podle své sportovní značky Alpine.',
'tyrrell-1970':'Tým Kena Tyrrella. Zpočátku nasazoval vozy March, od konce roku 1970 vlastní.',
'bar-1999':'British American Tobacco převzala Tyrrell a od roku 1999 závodila jako British American Racing.',
'honda-2006':'Honda převzala celý BAR a vrátila se jako tovární tým.',
'brawn-2009':'Honda z F1 odešla, tým převzal Ross Brawn. V jediné sezoně získal oba tituly.',
'mercedes-2010':'Mercedes koupil Brawn GP a po 55 letech se vrátil s továrním týmem.',
'stewart-1997':'Tým založili Jackie Stewart a jeho syn Paul s podporou Fordu.',
'jaguar-2000':'Ford koupil Stewart a přejmenoval ho podle své značky Jaguar.',
'red-bull-2005':'Red Bull koupil tým od Fordu na konci roku 2004.',
'minardi-1985':'Tým Giancarla Minardiho z italské Faenzy.',
'toro-rosso-2006':'Red Bull koupil Minardi a udělal z něj svůj druhý tým.',
'alphatauri-2020':'Nové jméno podle módní značky Red Bullu.',
'rb-2024':'Tým přešel na zkratku RB, závodil s partnery Visa a Cash App v názvu.',
'racing-bulls-2025':'Zkratku RB nahradil plný název Racing Bulls.',
'jordan-1991':'Tým Eddieho Jordana ze Silverstonu.',
'midland-2006':'Skupina Midland koupila Jordan v roce 2005 a po roce změnila jméno.',
'spyker-2007':'Tým koupila nizozemská automobilka Spyker.',
'force-india-2008':'Novým majitelem se stala skupina kolem Vijaye Mallyi.',
'racing-point-2019':'Force India skončila v roce 2018 v insolvenci, tým převzalo konsorcium Lawrence Strolla.',
'aston-martin-2021':'Stroll vstoupil do Astonu Martin a tým dostal jeho jméno.',
'sauber-1993':'Švýcarský tým Petera Saubera přišel z vytrvalostních závodů.',
'bmw-sauber-2006':'BMW koupilo v týmu většinový podíl.',
'sauber-2010':'BMW po sezoně 2009 odešlo a tým se vrátil Peteru Sauberovi. V roce 2010 ještě startoval pod názvem BMW Sauber.',
'alfa-romeo-2019':'Jméno Alfa Romeo dostal tým díky partnerství, provozoval ho dál Sauber.',
'kick-sauber-2024':'Po konci smlouvy s Alfou Romeo tým startoval se sponzorem Kick.',
'audi-2026':'Audi tým převzalo a od roku 2026 závodí jako tovární stáj s vlastním motorem.',
'arrows-1978':'Tým založili lidé, kteří odešli ze Shadow.',
'footwork-1991':'Jméno změnil japonský vlastník a sponzor Footwork.',
'arrows-1997':'Tým se vrátil k původnímu jménu, vedl ho Tom Walkinshaw.',
'ligier-1976':'Francouzský tým bývalého jezdce Guye Ligiera.',
'prost-1997':'Ligier koupil čtyřnásobný mistr světa Alain Prost.',
'march-1970':'Britský výrobce, který prodával vozy i soukromým týmům.',
'leyton-house-1990':'Tým převzal jméno japonského sponzora a vlastníka Leyton House.',
'march-1992':'Na poslední sezonu se vrátilo jméno March.',
'osella-1980':'Italský tým Enza Oselly z Turína.',
'fondmetal-1991':'Osellu převzal Gabriele Rumi, majitel výrobce kol Fondmetal.',
'coloni-1987':'Italský tým Enza Coloniho.',
'andrea-moda-1992':'Tým koupil obuvnický podnikatel Andrea Sassetti. Během sezony byl ze šampionátu vyloučen.',
'virgin-2010':'Nový tým, který vznikl z projektu Manor Grand Prix.',
'marussia-2012':'Jméno dostal podle ruské automobilky Marussia.',
'manor-2016':'Poslední sezona týmu, pod jménem Manor Racing.',
'lotus-racing-2010':'Malajsijský tým Tonyho Fernandese s licencí na jméno Lotus.',
'caterham-2012':'Po sporu o jméno Lotus se tým přejmenoval podle Fernandesovy automobilky Caterham.',
'politoys-1972':'První vlastní vůz Franka Williamse nesl jméno sponzora, výrobce hraček Politoys.',
'iso-marlboro-1973':'Nové jméno podle sponzorů Iso a Marlboro.',
'frank-williams-racing-cars-1975':'Tým závodil pod jménem svého zakladatele.',
'wolf-williams-1976':'Většinu koupil kanadský podnikatel Walter Wolf.',
'wolf-1977':'Wolf pokračoval bez Williamse, ten založil nový tým: dnešní Williams.',
'cadillac-2026':'Jedenáctý tým startovního pole, nováček sezony 2026.',
'haas-2016':'Americký tým Genea Haase.',
'ferrari-1950':'Jediný tým, který jede mistrovství světa od první sezony.',
'mclaren-1966':'Tým založil novozélandský jezdec Bruce McLaren.',
'williams-1978':'Frank Williams a Patrick Head založili tým v roce 1977. První sezonu jel s vozem March, vlastní vozy má od roku 1978.'};

let D,byT,byK,photos,packs={},T,S,car=0,shot=0,list=[];
const seasons=t=>byT[t];
const load=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return r.json()};
// dynamické načítání fotek vozů z Wikimedia Commons, portrétů jezdců z Wikipedie a log z Wikidat
const HOSTED=!!window.F1_HOSTED;
const wikiFile=(f,w)=>`https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f.replace(/ /g,'_'))}${w?'?width='+w:''}`;
const src=async(id,w=960)=>{const p=photos[id];return p?.f?wikiFile(p.f,w):''};
const loadImg=(im,id,w=960)=>{const p=photos[id];if(!p?.f)return;im.decoding='async';im.onerror=()=>{if(!im.dataset.fb){im.dataset.fb='1';im.src=wikiFile(p.f)}else im.alt=_('Fotku se nepodařilo načíst')};im.src=wikiFile(p.f,w)};
const fill=(root,w=960)=>root.querySelectorAll('img[data-p]').forEach(im=>{im.loading='lazy';loadImg(im,im.dataset.p,w)});

// persistentní cache URL pro dynamicky dohledané fotky jezdců a loga týmů
const WIKI_KEY='f1-wiki-img-v2';
let wikiCache={};try{wikiCache=JSON.parse(localStorage.getItem(WIKI_KEY)||'{}')||{}}catch{}
let saveT=0;const saveCache=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(WIKI_KEY,JSON.stringify(wikiCache))}catch{}},400)};

const TEAM_WIKI={
  mclaren:'McLaren',ferrari:'Ferrari','red-bull':'Red_Bull',mercedes:'Mercedes-Benz',
  'aston-martin':'Aston_Martin',alpine:'Alpine_F1_Team',williams:'Williams_Racing','racing-bulls':'Racing_Bulls',
  audi:'Audi_in_Formula_One',haas:'Haas_F1_Team',cadillac:'Cadillac',
  toleman:'Toleman',benetton:'Benetton_Group',renault:'Renault','lotus-f1':'Lotus_F1',
  tyrrell:'Tyrrell_Racing',bar:'British_American_Racing',honda:'Honda',brawn:'Brawn_GP',
  stewart:'Stewart_Grand_Prix',jaguar:'Jaguar_Racing',minardi:'Minardi','toro-rosso':'Scuderia_Toro_Rosso',
  alphatauri:'Scuderia_AlphaTauri',rb:'Racing_Bulls',jordan:'Jordan_Grand_Prix',midland:'Midland_F1_Racing',
  spyker:'Spyker_Cars','force-india':'Force_India','racing-point':'Racing_Point_F1_Team',sauber:'Sauber_Motorsport',
  'bmw-sauber':'BMW','alfa-romeo':'Alfa_Romeo_in_Formula_One','kick-sauber':'Sauber_Motorsport',
  lotus:'Team_Lotus',brabham:'Brabham',brm:'British_Racing_Motors',cooper:'Cooper_Car_Company',
  march:'March_Engineering','leyton-house':'Leyton_House_Racing',ligier:'Équipe_Ligier',prost:'Prost_Grand_Prix',
  arrows:'Arrows_Grand_Prix_International',footwork:'Footwork_Arrows',toyota:'Toyota_in_Formula_One',
  matra:'Matra',maserati:'Maserati',vanwall:'Vanwall',surtees:'Surtees',shadow:'Shadow_Racing_Cars',
  hesketh:'Hesketh_Racing',wolf:'Walter_Wolf_Racing',caterham:'Caterham_Cars','lotus-racing':'Team_Lotus_(2010–2011)',
  virgin:'Virgin_Racing',marussia:'Marussia_F1',manor:'Manor_Racing',osella:'Osella',fondmetal:'Fondmetal',
  hrt:'HRT_Formula_1_Team','super-aguri':'Super_Aguri_F1',lola:'Lola_Cars',dallara:'Dallara',
  porsche:'Porsche',bmw:'BMW',lancia:'Lancia',bugatti:'Bugatti',penske:'Team_Penske'
};
const logoInflight={};
async function fetchLogoBatch(codes){
  const uniq=[...new Set(codes)].filter(c=>TEAM_WIKI[c]&&!(('l:'+c)in wikiCache));
  const wait=[...new Set(uniq.map(c=>logoInflight[c]).filter(Boolean))];
  const todo=uniq.filter(c=>!logoInflight[c]);
  if(todo.length){
    const run=(async()=>{
      for(let i=0;i<todo.length;i+=40){
        const chunk=todo.slice(i,i+40),titles=chunk.map(c=>TEAM_WIKI[c]);
        try{
          const r1=await fetch(`https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(titles.join('|'))}&redirects=1&prop=pageprops&ppprop=wikibase_item&format=json&origin=*`);
          if(!r1.ok)continue;
          const j1=await r1.json(),q=j1.query||{};
          const norm=Object.fromEntries((q.normalized||[]).map(x=>[x.from,x.to]));
          const redir=Object.fromEntries((q.redirects||[]).map(x=>[x.from,x.to]));
          const pages=Object.values(q.pages||{}),byTitle=Object.fromEntries(pages.map(p=>[p.title,p.pageprops?.wikibase_item||null]));
          const codeToQid={};
          for(const c of chunk){
            let t=TEAM_WIKI[c];t=norm[t]||t;t=redir[t]||t;
            codeToQid[c]=byTitle[t]||null;
          }
          const qids=[...new Set(Object.values(codeToQid).filter(Boolean))];
          const qidToLogo={};
          if(qids.length){
            const r2=await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${encodeURIComponent(qids.join('|'))}&props=claims&format=json&origin=*`);
            if(r2.ok){
              const j2=await r2.json();
              for(const[qid,ent]of Object.entries(j2.entities||{})){
                const fn=ent.claims?.P154?.[0]?.mainsnak?.datavalue?.value;
                if(fn)qidToLogo[qid]=wikiFile(fn,160);
              }
            }
          }
          for(const c of chunk)wikiCache['l:'+c]=qidToLogo[codeToQid[c]]||'';
          saveCache();
        }catch{}
      }
    })();
    for(const c of todo)logoInflight[c]=run;
    wait.push(run);
    try{await run}finally{for(const c of todo)delete logoInflight[c]}
  }
  if(wait.length)await Promise.all(wait);
}

const drvInflight={};
const wpThumb=async(lang,title)=>{
  try{
    const r=await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g,'_'))}`);
    if(!r.ok)return null;
    const j=await r.json();
    return j.type!=='disambiguation'&&j.thumbnail?.source?j.thumbnail.source:null;
  }catch{return null}
};
const getDriverImg=async id=>{
  const ownU=await getOwn(id);if(ownU)return ownU;
  const key='d:'+id;if(key in wikiCache)return wikiCache[key]||null;
  const d=D?.drivers?.[id];if(!d)return null;
  return drvInflight[id]??=(async()=>{
    let u=d.k?await wpThumb(d.k[0],d.k[1]):null;
    if(!u&&(!d.k||d.k[0]!=='en'))u=await wpThumb('en',d.n);
    wikiCache[key]=u||'';saveCache();
    delete drvInflight[id];
    return u||null;
  })();
};

// vlastní štítky týmů (nejsou to loga): zkratka, barva plochy, barva pruhu
const TAG={mclaren:['MCL','#ff8000','#111'],ferrari:['FER','#c8102e','#ffe14d'],'red-bull':['RBR','#14205c','#ffc72c'],mercedes:['MER','#111','#00d2be'],'aston-martin':['AMR','#00594f','#cedc00'],alpine:['ALP','#0b5fd0','#ff87bc'],williams:['WIL','#0a2a8c','#64c4ff'],'racing-bulls':['RCB','#fff','#2742d8'],audi:['AUD','#c9ccd0','#e2002a'],haas:['HAA','#fff','#d0021b'],cadillac:['CAD','#111','#d9d9d9'],
toleman:['TOL','#fff','#14409a'],benetton:['BEN','#00944d','#ffd400'],renault:['REN','#ffd800','#111'],'lotus-f1':['LOT','#111','#c9a24a'],tyrrell:['TYR','#0b3a9e','#fff'],bar:['BAR','#fff','#d0021b'],honda:['HON','#fff','#cc0000'],brawn:['BGP','#fff','#c6e000'],stewart:['STE','#fff','#14409a'],jaguar:['JAG','#00573f','#fff'],minardi:['MIN','#111','#ffd400'],'toro-rosso':['STR','#101c58','#d0021b'],alphatauri:['ATA','#1d2f45','#fff'],rb:['RBF','#2742d8','#fff'],
jordan:['JOR','#ffdd00','#111'],midland:['MID','#d0021b','#c9ccd0'],spyker:['SPY','#ff6a13','#c9ccd0'],'force-india':['FIN','#fff','#ff8a1f'],'racing-point':['RPT','#f79ac4','#1f3fb0'],sauber:['SAU','#0b2a6e','#6fd3e8'],'bmw-sauber':['BMS','#fff','#1b4fa8'],'alfa-romeo':['ALF','#9b0f22','#fff'],'kick-sauber':['KIC','#111','#3fe04a'],
lotus:['LOT','#0c4a2c','#ffd800'],brabham:['BRA','#fff','#14409a'],brm:['BRM','#173d2c','#ff7a1a'],cooper:['COO','#123f2a','#fff'],march:['MAR','#d0021b','#fff'],'leyton-house':['LEY','#35c8c0','#fff'],ligier:['LIG','#1766d0','#fff'],prost:['PRO','#122c8f','#fff'],arrows:['ARR','#ff7a1a','#111'],footwork:['FOO','#fff','#d0021b'],toyota:['TOY','#fff','#d0021b'],matra:['MAT','#1261c9','#fff'],maserati:['MAS','#a50f1f','#fff'],vanwall:['VAN','#0f4a33','#fff'],surtees:['SUR','#fff','#1b4fa8'],shadow:['SHA','#111','#fff'],hesketh:['HES','#fff','#d0021b'],wolf:['WOL','#111','#c9a24a'],caterham:['CAT','#0b5a34','#ffd800'],'lotus-racing':['LRC','#0b5a34','#ffd800'],virgin:['VIR','#111','#d0021b'],marussia:['MRS','#d0021b','#111'],manor:['MNR','#1b4fd0','#ff4a1c'],osella:['OSE','#1b4fd0','#fff'],fondmetal:['FON','#111','#ff4a1c']};
// zbarvení vozů podle doby: [od roku, hlavní barva, druhá barva]; přibližné odstíny
const PAL={ferrari:[[0,'#d5001c','#ffe14d']],
mclaren:[[0,'#d8dadd','#00843d'],[1967,'#c8102e','#ffffff'],[1968,'#ff8000','#111111'],[1974,'#e4002b','#ffffff'],[1997,'#aeb4ba','#e4002b'],[2006,'#c9ced3','#ff1e00'],[2015,'#17181b','#ff3b1f'],[2017,'#ff8000','#111111'],[2018,'#ff8000','#1e8fe0']],
williams:[[0,'#00843d','#ffffff'],[1985,'#ffd000','#12368f'],[1994,'#12368f','#ffffff'],[1998,'#d0021b','#ffffff'],[2000,'#12368f','#ffffff'],[2014,'#1c3f94','#e4002b'],[2019,'#4fc3f7','#ffffff'],[2020,'#0a4fd0','#64c4ff']],
'red-bull':[[0,'#14205c','#ffc72c']],stewart:[[0,'#1c4fb0','#d0021b']],jaguar:[[0,'#00573f','#ffffff']],
mercedes:[[0,'#b8bec4','#d0021b'],[2010,'#b8bec4','#00d2be'],[2014,'#00a19b','#c4c9ce'],[2020,'#111111','#00d2be'],[2022,'#b8bec4','#00d2be'],[2023,'#111111','#00d2be']],
tyrrell:[[0,'#0b3a9e','#ffffff'],[1983,'#00843d','#ffffff'],[1984,'#1c3f94','#ffffff']],bar:[[0,'#d0021b','#ffffff']],honda:[[0,'#cc0000','#ffffff'],[2007,'#1f7fc4','#3fa34d'],[2008,'#3fa34d','#ffffff']],brawn:[[0,'#d4ec00','#111111']],
jordan:[[0,'#00854a','#1f6fd0'],[1992,'#1d4fb8','#d0021b'],[1994,'#1a8f8a','#d0021b'],[1996,'#c9a24a','#d0021b'],[1997,'#ffdd00','#111111']],midland:[[0,'#d0021b','#c9ccd0']],spyker:[[0,'#ff6a13','#c9ccd0']],
'force-india':[[0,'#b5121b','#c9a24a'],[2009,'#ff7a1a','#00843d'],[2015,'#a9adb2','#ff7a1a'],[2017,'#f596c8','#c2187a']],'racing-point':[[0,'#f596c8','#1f3fb0']],'aston-martin':[[0,'#00665e','#cedc00']],
toleman:[[0,'#1c4fb0','#d0021b']],benetton:[[0,'#00944d','#ffd400'],[1991,'#ffd400','#00944d'],[1994,'#4db8e8','#00944d'],[1995,'#2f9fe0','#ffd400']],
renault:[[0,'#ffd800','#111111'],[2002,'#3aa5e0','#ffd800'],[2007,'#ffd800','#ff6a13'],[2010,'#ffd800','#111111'],[2011,'#111111','#c9a24a'],[2016,'#ffd800','#111111']],'lotus-f1':[[0,'#111111','#c9a24a']],alpine:[[0,'#0b5fd0','#ff3b4e'],[2022,'#0b5fd0','#ff87bc']],
minardi:[[0,'#ffd400','#111111'],[1993,'#1b4fa8','#c8102e'],[1998,'#8fa3b8','#1b4fa8'],[2000,'#d9f000','#1b2a6b'],[2001,'#111111','#e0263c']],'toro-rosso':[[0,'#141f5c','#e0263c'],[2017,'#1b45d0','#e0263c']],alphatauri:[[0,'#1d2f45','#ffffff']],rb:[[0,'#2742d8','#ffffff']],'racing-bulls':[[0,'#3a55e8','#ffffff']],
sauber:[[0,'#111111','#c9ccd0'],[1995,'#0b3f9e','#35c8c0'],[2010,'#8b9198','#d0021b'],[2011,'#c01830','#ffffff'],[2013,'#5b6066','#e0263c'],[2015,'#005bbb','#ffd400'],[2018,'#9b0f22','#ffffff']],'bmw-sauber':[[0,'#1b4fa8','#d0021b']],'alfa-romeo':[[0,'#b3122a','#ffffff'],[1984,'#00843d','#d0021b'],[2019,'#9b0f22','#ffffff']],'kick-sauber':[[0,'#111111','#3fe04a']],audi:[[0,'#b9bcbf','#ff2d00']],
haas:[[0,'#d0021b','#c9ccd0'],[2019,'#111111','#c9a24a'],[2020,'#d0021b','#ffffff']],cadillac:[[0,'#17181b','#c9ccd0']],
lotus:[[0,'#0f5a35','#ffd800'],[1968,'#c8102e','#c9a24a'],[1972,'#111111','#c9a24a'],[1979,'#0f5a35','#d0021b'],[1980,'#1c4fb0','#d0021b'],[1981,'#111111','#c9a24a'],[1987,'#ffd000','#12368f'],[1991,'#00843d','#ffd800']],
brabham:[[0,'#0f5a35','#c9a24a'],[1972,'#1c4fb0','#ffffff'],[1976,'#c8102e','#12368f'],[1980,'#12368f','#ffffff']],brm:[[0,'#1b4a35','#ff7a1a'],[1972,'#e4002b','#ffffff'],[1974,'#1b5a40','#ff7a1a']],march:[[0,'#d0021b','#ffffff'],[1987,'#35c8c0','#ffffff']],'leyton-house':[[0,'#35c8c0','#ffffff']],
arrows:[[0,'#c9a24a','#111111'],[1981,'#ff7a1a','#ffffff'],[1984,'#c99a5b','#ffffff'],[1987,'#d0021b','#12368f'],[1997,'#1c3f94','#ffffff'],[1998,'#111111','#c9ccd0'],[2000,'#ff7a1a','#111111']],footwork:[[0,'#d0021b','#ffffff']]};
const NAT={ITA:['#c8102e','#ffffff'],GBR:['#0f5a35','#ffffff'],FRA:['#1261c9','#ffffff'],DEU:['#aeb4ba','#d0021b'],USA:['#1c4fb0','#ffffff'],JPN:['#d0021b','#ffffff'],NLD:['#ff7a1a','#ffffff'],BRA:['#ffd400','#00843d'],BEL:['#ffd400','#111111'],CHE:['#d0021b','#ffffff'],AUS:['#0f5a35','#ffd400'],NZL:['#0f5a35','#ffffff'],ZAF:['#c9a24a','#0f5a35'],ESP:['#c8102e','#ffd400'],MYS:['#0b5a34','#ffd800'],IND:['#ff7a1a','#00843d'],RUS:['#d0021b','#111111']};
const rgb=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16));
const full=c=>c.length<5?'#'+c.slice(1).replace(/./g,'$&$&'):c;
const lum=c=>{const [r,g,b]=rgb(c).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const con=(x,y)=>{const a=lum(x),b=lum(y);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
const onC=c=>con(c,'#ffffff')>=4||con(c,'#ffffff')>con(c,'#0a0a0c')?'#ffffff':'#0a0a0c';
const pal=(c,y,co)=>{let p=PAL[c]?.filter(x=>x[0]<=y).pop()?.slice(1);
  if(!p&&TAG[c]){p=TAG[c].slice(1).map(full);if(lum(p[0])>.8)p.reverse()}
  p??=NAT[co]||['#e10600','#ffffff'];
  const [m,s]=p,bg='#0a0a0c';let h=con(m,bg)<1.6&&lum(s)<.8?s:m;
  for(let i=0;con(h,bg)<4.5&&i<20;i++)h='#'+rgb(h).map(v=>Math.round(v+(255-v)*.08).toString(16).padStart(2,'0')).join('');
  return{m,s,h,o:onC(m),oh:onC(h)}};
function theme(){const p=pal(S.c,S.y,T.co),r=document.documentElement.style;for(const[k,v]of Object.entries({'--band':p.m,'--two':p.s,'--on':p.o,'--red':p.h,'--on2':p.oh}))r.setProperty(k,v);return p}
const dark=c=>{const x=c.length<5?c.slice(1).replace(/./g,'$&$&'):c.slice(1),n=parseInt(x,16);return (n>>16)*.3+(n>>8&255)*.59+(n&255)*.11<140};
const tag=(c,n,p)=>{let [k,b,s]=TAG[c]||[n.normalize('NFD').replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),'#3a3a46','#e10600'];if(p)[b,s]=[p.m,p.s];return`<span class="tag" data-c="${esc(c)}" style="--b:${b};--s:${s};color:${dark(b)?'#fff':'#0a0a0c'}" aria-hidden="true"><i>${k}</i></span>`};
const applyLogo=(t,u)=>{if(!u||t.querySelector('img'))return;const i=new Image;i.decoding='async';i.alt='';i.onload=()=>{if(t.isConnected&&!t.querySelector('img')){t.classList.add('own');t.replaceChildren(i)}};i.src=u};
const logos=async root=>{
  const els=[...root.querySelectorAll('.tag[data-c]')];if(!els.length)return;
  const need=[];
  await Promise.all(els.map(async t=>{
    const c=t.dataset.c,ownU=await getOwn('logo:'+c);
    if(ownU)return applyLogo(t,ownU);
    if(('l:'+c)in wikiCache){if(wikiCache['l:'+c])applyLogo(t,wikiCache['l:'+c])}
    else if(TEAM_WIKI[c])need.push(t);
  }));
  if(!need.length)return;
  await fetchLogoBatch(need.map(t=>t.dataset.c));
  need.forEach(t=>{const u=wikiCache['l:'+t.dataset.c];if(u&&t.isConnected)applyLogo(t,u)});
};

// vlastní obrázky (jezdci i loga): IndexedDB v prohlížeči
const idb=new Promise((ok,no)=>{try{const r=indexedDB.open('f1-jezdci',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=no}catch(e){no(e)}});idb.catch(()=>{});
const own={},shared={}; // shared = obrázky, které správce webu nahrál do složky vlastni/
const getOwn=async id=>{if(own[id])return own[id];try{const db=await idb;const b=await new Promise((ok,no)=>{const q=db.transaction('f').objectStore('f').get(id);q.onsuccess=()=>ok(q.result);q.onerror=no});if(b)return own[id]=URL.createObjectURL(b)}catch{}return shared[id]||null};
const shrink=async f=>{try{const b=await createImageBitmap(f),k=Math.min(1,700/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(r,'image/webp',.86))||f}catch{return f}};
const write=async fn=>{const db=await idb;await new Promise((ok,no)=>{const t=db.transaction('f','readwrite');fn(t.objectStore('f'));t.oncomplete=ok;t.onerror=t.onabort=no})};
const setOwn=async(id,f)=>{const b=f.type==='image/svg+xml'?f:await shrink(f);own[id]=URL.createObjectURL(b);try{await write(s=>s.put(b,id));return true}catch{return false}};
const delOwn=async id=>{delete own[id];try{await write(s=>s.delete(id))}catch{}};
const keys=async()=>{try{const db=await idb;return await new Promise((ok,no)=>{const q=db.transaction('f').objectStore('f').getAllKeys();q.onsuccess=()=>ok(q.result);q.onerror=no})}catch{return Object.keys(own)}};

// přiřazení souboru podle názvu: celé jméno jezdce, pak tým, pak jedinečné příjmení
const word=s=>' '+fold(s).replace(/[^a-z0-9]+/g,' ').trim()+' ';
let IX;
function index(){const by={},ln={},tm={};
  for(const[i,d]of Object.entries(D.drivers)){by[word(d.n)]=[i];(ln[word(d.l)]??=[]).push(i)}
  for(const t of D.teams)for(const e of t.e)(tm[word(e.n)]??=new Set).add('logo:'+e.c);
  const up=o=>Object.entries(o).map(([k,v])=>[k,[...v]]).sort((a,b)=>b[0].length-a[0].length);
  IX=[up(by),up(tm),up(ln).filter(x=>x[1].length===1)]}
const match=name=>{IX||index();const w=word(name.replace(/\.\w+$/,''));for(const L of IX){const m=L.find(([k])=>w.includes(k));if(m)return m[1]}return null};
const label=id=>id.startsWith('logo:')?_('Tým')+' '+(D.teams.flatMap(t=>t.e).find(e=>e.c===id.slice(5))?.n||id.slice(5)):D.drivers[id]?.n||id;
const repaint=()=>{drawNow();if(HOME())drawTree();else if(VIEW==='season')drawSea();else if(VIEW==='driver')driver(did,dy);else if(VIEW==='stats')drawStats();else{drawTeam();drawSeason()}};
async function importFiles(fs){const ok=[],no=[];let kept=true;$('is').textContent=_('Ukládám obrázky…');
  for(const f of fs){const ids=f.type.startsWith('image/')&&match(f.name);if(!ids){no.push(f.name);continue}for(const id of ids)kept=await setOwn(id,f)&&kept;ok.push(label(ids[0]))}
  $('is').textContent=(ok.length?`${_('Přiřazeno:')} ${ok.join(', ')}. `:'')+(no.length?`${_('Nepoznal jsem:')} ${no.join(', ')}. ${_('Přejmenujte soubor podle jezdce nebo týmu.')} `:'')+(kept?'':_('Prohlížeč obrázky neuložil natrvalo, po zavření stránky zmizí.'));
  repaint();saved()}
async function saved(){const k=await keys();$('il').innerHTML=k.length?k.map(id=>`<li><span>${esc(label(id))}</span><button data-id="${esc(id)}" aria-label="${_('Odebrat')}: ${esc(label(id))}">${_('Odebrat')}</button></li>`).join(''):'<li><span>'+_('Zatím žádné vlastní obrázky.')+'</span></li>'}

// ---- úvodní rodokmen: jedna linka na tým, vodorovně roky
const Y0=1950;let Y1=2026,NY=Y1-Y0+1;let allOld=false;
// měřítko osy: počet pixelů na rok, od „celé na šířku“ po MAXPX
const MAXPX=80;let PX=null;try{PX=+localStorage.getItem('f1-zoom')||null}catch{}
const LW=()=>innerWidth<=600?132:206;
const fitPx=()=>Math.max(2.5,($('tree').clientWidth-LW())/NY);
const curPx=()=>{const f=fitPx();return Math.min(MAXPX,Math.max(f,PX||Math.max(f,(innerWidth<=600?700:760)/NY)))};
const axis=px=>{const s=px>=42?1:px>=20?2:px>=11?5:px>=5?10:20;let o='';for(let y=Y0;y<=Y1;y++)if(y%s===0)o+=`<button data-s="${y}" style="left:${pc(y)}%"${y%10?' class="mi"':''} title="${_('Sezona')} ${y}">${y}</button>`;return`<div class="row ax"><span></span><div class="trk">${o}</div></div>`};
const sizeTree=px=>{const i=$('tree').querySelector('.in');if(i){i.style.width=LW()+px*NY+'px';i.style.setProperty('--yr',px>=20?px+'px':'100%');i.classList.toggle('yrs',px>=20)}
  const f=fitPx(),v=f>=MAXPX?0:Math.log(px/f)/Math.log(MAXPX/f)*100;$('zr').value=v;$('zr').setAttribute('aria-valuetext',Math.round(px/f*100)+' %');$('zo').disabled=v<.5;$('zi').disabled=v>99.5;$('zp').textContent=Math.round(px/f*100)+' %'};
// změna měřítka se zachováním roku pod kurzorem (cx = vodorovná pozice v okně)
let zq=0;
function zoom(px,cx){const t=$('tree'),r=t.getBoundingClientRect(),x=Math.max(LW(),(cx??r.left+(r.width+LW())/2)-r.left),old=curPx(),yr=(t.scrollLeft+x-LW())/old;
  PX=Math.min(MAXPX,Math.max(fitPx(),px));const n=curPx();
  try{localStorage.setItem('f1-zoom',PX)}catch{}
  drawTree();t.scrollLeft=yr*n+LW()-x}
const zoomSoon=(px,cx)=>{cancelAnimationFrame(zq);zq=requestAnimationFrame(()=>zoom(px,cx))};
const HOME=()=>$('home').hidden===false;
let VIEW='';
const setView=v=>{VIEW=v;$('home').hidden=v!=='home';$('season').hidden=v!=='season';$('dp').hidden=v!=='driver';$('stats').hidden=v!=='stats';if(v!=='team')$('det').hidden=true;for(const i of['team','tl','main'])$(i).hidden=v!=='team';$('tip').hidden=true;if(v!=='season'&&play)stopPlay()};
function runs(t){const out=[];for(const r of seasons(t.i)){const l=out[out.length-1];if(l&&l.c===r.c&&r.y===l.b+1){l.b=r.y;l.r.push(r)}else out.push({c:r.c,n:r.n,a:r.y,b:r.y,r:[r]})}return out}
const pc=y=>(y-Y0)/NY*100;
function line(t,px){const R=runs(t),L=seasons(t.i);
  const segs=R.map(e=>{const n=e.r.length,st=k=>e.r.map((r,i)=>{const p=pal(r.c,r.y,t.co);return`${p[k]} ${i/n*100}% ${(i+1)/n*100}%`}).join(','),w=n*px,code=TAG[e.c]?.[0]||'';
    const tx=e.n.length*8.6+20<w?e.n:code&&w>46?code:'';
    return`<button class="seg" data-t="${esc(t.i)}" data-a="${e.a}" data-b="${e.b}" style="left:${pc(e.a)}%;width:${n/NY*100}%;background:linear-gradient(90deg,${st('s')}) 0 100%/100% 7px no-repeat,linear-gradient(90deg,${st('m')})" title="${esc(e.n)} ${range(e)}" aria-label="${esc(e.n)} ${range(e)}">${tx?`<span>${esc(tx)}</span>`:''}</button>`}).join('');
  const ti=L.filter(r=>r.m).map(r=>`<i class="ti" style="left:${pc(r.y+.5)}%"></i>`).join('');
  return`<div class="row"><div class="nmc"><button class="nm" data-t="${esc(t.i)}">${tag(t.e[t.e.length-1].c,t.n)}<b>${esc(t.n)}</b><small>${pl(L.length,'sezona','sezony','sezon')}</small></button>${star('t:'+t.i,t.n)}</div><div class="trk"><i class="ln" style="left:${pc(t.a)}%;width:${(t.b-t.a+1)/NY*100}%"></i>${segs}${ti}${t.e.length>1?`<p style="right:${100-pc(t.b+1)}%">${t.e.map(e=>esc(e.n)).join(' → ')}</p>`:''}</div></div>`}
function drawHome(){
  const px=curPx();
  const by=(x,y)=>x.a-y.a||y.b-x.b,len=t=>seasons(t.i).length;
  const now=D.teams.filter(t=>t.g==='now').sort(by),old=D.teams.filter(t=>t.g==='old').sort((x,y)=>len(y)-len(x)||x.a-y.a),few=old.filter(t=>len(t)>=5);
  const ax=axis(px);
  $('tree').innerHTML=`<div class="in">${ax}${now.map(t=>line(t,px)).join('')}<h2>${_('Historické týmy')}</h2>${ax}${(allOld?old:few).map(t=>line(t,px)).join('')}</div>`;
  $('more').textContent=allOld?_('Zobrazit jen týmy s 5 a více sezonami'):_('Zobrazit všech {0} historických týmů',old.length);
  sizeTree(px);logos($('tree'))}
// ---- rodokmen jezdců: linka na jezdce, úseky podle týmů
let mode='teams',dF='champ',dS='best',dQ='',dN=60,CAR=null,PCS={};
function careers(){ // jezdec -> sezony v pořadí, víc týmů v roce podle prvního závodu
  if(CAR)return CAR;CAR={};for(const t of D.teams)for(const r of seasons(t.i))for(const o of r.d)(CAR[o.i]??=[]).push({y:r.y,r,o,co:t.co,f:o.r.findIndex(v=>v!=='')});
  for(const l of Object.values(CAR))l.sort((a,b)=>a.y-b.y||a.f-b.f);return CAR}
function pieces(l){const out=[];for(let i=0;i<l.length;){let n=i;while(n<l.length&&l[n].y===l[i].y)n++;const k=n-i;for(let q=0;q<k;q++){const e=l[i+q],x0=e.y-Y0+q/k,x1=e.y-Y0+(q+1)/k,p=out[out.length-1],it={x0,x1,e};if(p&&p.c===e.r.c&&Math.abs(p.x1-x0)<1e-6){p.x1=x1;p.it.push(it)}else out.push({c:e.r.c,n:e.r.n,x0,x1,it:[it]})}i=n}return out}
function bestSeaPts(id){const l=careers()[id]||[],m={};for(const e of l){const x=m[e.y]??={y:e.y,t:0,ct:null};x.t+=e.o.t||0;if(e.o.ct!=null)x.ct=e.o.ct}let b={t:0,y:0};for(const x of Object.values(m)){const v=rnd(x.ct??x.t);if(v>b.t)b={t:v,y:x.y}}return b}
function dLine(id,px){const d=D.drivers[id],l=careers()[id],P=PCS[id]=pieces(l),a=l[0].y,b=l[l.length-1].y;
  const cnt={};for(const e of l)cnt[e.r.c]=(cnt[e.r.c]||0)+e.o.s+.01;const mc=Object.entries(cnt).sort((x,y)=>y[1]-x[1])[0][0],me=l.find(e=>e.r.c===mc),mp=pal(mc,me.y,me.co);
  const segs=P.map((s,q)=>{const w=s.x1-s.x0,st=k=>s.it.map(i=>`${pal(i.e.r.c,i.e.y,i.e.co)[k]} ${(i.x0-s.x0)/w*100}% ${(i.x1-s.x0)/w*100}%`).join(','),code=TAG[s.c]?.[0]||'',tx=s.n.length*8.6+20<w*px?s.n:code&&w*px>42?code:'',ys=s.it[0].e.y,ye=s.it[s.it.length-1].e.y,lb=`${s.n} ${ys===ye?ys:ys+'–'+ye}`;
    return`<button class="seg" data-d="${esc(id)}" data-q="${q}" style="left:${s.x0/NY*100}%;width:${w/NY*100}%;background:linear-gradient(90deg,${st('s')}) 0 100%/100% 7px no-repeat,linear-gradient(90deg,${st('m')})" aria-label="${esc(d.n)}, ${esc(lb)}">${tx?`<span>${esc(tx)}</span>`:''}</button>`}).join('');
  const ti=[...new Set(l.filter(e=>e.o.m).map(e=>e.y))].map(y=>`<i class="ti" style="left:${pc(y+.5)}%"></i>`).join('');
  const nm=P.map(s=>s.n).filter((n,i,x)=>n!==x[i-1]),side=a<1985?`left:${pc(a)}%`:`right:${100-pc(b+1)}%`;
  const bp=mode==='drivers'&&dS==='pts'?bestSeaPts(id):null;
  const st=bp?(bp.t?`max. ${pts(bp.t)} (${bp.y})`:pts(0)):[d.t&&pl(d.t,'titul','tituly','titulů'),d.w?pl(d.w,'výhra','výhry','výher'):pl(d.s,'start','starty','startů')].filter(Boolean).join(', ');
  return`<div class="row"><div class="nmc"><button class="nm" data-d="${esc(id)}">${`<span class="tag" style="--b:${mp.m};--s:${mp.s};color:${mp.o}" aria-hidden="true"><i>${esc(d.a||d.l.slice(0,3).toUpperCase())}</i></span>`}<b>${esc(d.n)}</b><small>${st}</small></button>${star('d:'+id,d.n)}</div><div class="trk"><i class="ln" style="left:${pc(a)}%;width:${(b-a+1)/NY*100}%"></i>${segs}${ti}<p style="${side}">${nm.map(esc).join(' → ')}</p></div></div>`}
const DF=[['champ','Mistři světa',(d)=>d.t>0],['act','Jezdci {0}',(d,l)=>l[l.length-1].y===Y1],['win','Vítězové závodů',d=>d.w>0],['all','Všichni',()=>true]];
function drawDrv(){const C=careers(),px=curPx(),q=fold(dQ.trim());
  const f=DF.find(x=>x[0]===dF)[2],S0={best:(x,y)=>y[1].t-x[1].t||y[1].w-x[1].w||y[1].s-x[1].s,pts:(x,y)=>bestSeaPts(y[0]).t-bestSeaPts(x[0]).t||y[1].w-x[1].w||y[1].s-x[1].s,first:(x,y)=>C[x[0]][0].y-C[y[0]][0].y||y[1].s-x[1].s,starts:(x,y)=>y[1].s-x[1].s,name:(x,y)=>x[1].l.localeCompare(y[1].l,'cs')};
  const E0=Object.entries(D.drivers).filter(([i])=>C[i]),L=(q?find(E0,q,([i,d])=>d.n+' '+[...new Set(C[i].map(e=>e.r.n))].join(' ')):E0.filter(([i,d])=>f(d,C[i]))).sort(q?(x,y)=>fold(y[1].n).includes(q)-fold(x[1].n).includes(q)||S0[dS](x,y):S0[dS]);
  PCS={};$('df').innerHTML=DF.map(([k,n])=>`<button data-f="${k}" aria-pressed="${!q&&k===dF}">${_(n,Y1)}</button>`).join('');
  $('dc').textContent=pl(L.length,'jezdec','jezdci','jezdců');
  const ax=axis(px);
  $('tree').innerHTML=L.length?`<div class="in">${ax}${L.slice(0,dN).map(([i])=>dLine(i,px)).join('')}</div>`:'<p>'+_('Nikdo neodpovídá. Zkuste příjmení nebo jméno týmu.')+'</p>';
  sizeTree(px);$('more').hidden=L.length<=dN;$('more').textContent=_('Zobrazit další ({0})',L.length-dN)}
const DTX={teams:['Týmové linie 1950–{0}','Každá linka je jeden tým, i když se přejmenoval. Nahoře jsou ty, které jezdí nejdéle. Kliknutím do linky otevřete sezonu týmu, kliknutím na rok na ose celou sezonu F1.','titul v Poháru konstruktérů'],mine:['Můj výběr','Vlastní týmy a jezdci na společné ose. Výběr se ukládá jen v tomto prohlížeči.','titul mistra světa nebo v Poháru konstruktérů'],drivers:['Rodokmen jezdců 1950–{0}','Každá linka je kariéra jednoho jezdce, úseky jsou týmy, za které závodil. Klikněte na jméno pro stránku jezdce, nebo do linky pro sezonu týmu. Rok na ose otevře celou sezonu.','titul mistra světa']};
function home(push,m='teams'){
  setView('home');mode=m;
  if(push)location.hash={drivers:'jezdci',mine:'muj-vyber',teams:'rodokmen'}[m];
  for(const k of['--band','--two','--on','--red','--on2'])document.documentElement.style.removeProperty(k);
  $('now').querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.home===m));
  [$('ht').textContent,$('hp').textContent,$('hk').textContent]=DTX[m].map(s=>_(s,Y1));
  $('dctl').hidden=m!=='drivers';$('find').hidden=m!=='teams';$('mf').hidden=m!=='mine';$('more').hidden=false;$('dq').value=dQ;dN=60;
  drawTree();if(innerWidth<900)$('tree').scrollLeft=m==='teams'||dF==='act'?1e4:0;
  scrollTo(0,0)}
const drawTree=()=>mode==='drivers'?drawDrv():mode==='mine'?drawMine():drawHome();
const sez=()=>/^#sezona-(\d{4})(?:-(.+))?$/.exec(location.hash);
const STAT=[];
function statics(){if(!STAT.length){const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();)if(n.data.trim()&&!/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)&&n.parentNode.id!=='lang')STAT.push([n,null,n.data]);
    for(const e of document.body.querySelectorAll('[aria-label],[placeholder]'))for(const k of['aria-label','placeholder'])if(e.hasAttribute(k))STAT.push([e,k,e.getAttribute(k)]);STAT.push([document,'title',document.title])}
  for(const[n,k,s]of STAT){const t=s.replace(/\S[\s\S]*\S|\S/,m=>_(m.replace(/\s+/g,' ')));if(n===document)document.title=t;else if(k)n.setAttribute(k,t);else n.data=t}}
async function setLang(l,first){
  if(!LANGS[l])l='cs';let d={};if(l!=='cs')try{d=await load(`lang/${l}.json`)}catch{l='cs'}
  LANG=l;TR=d;document.documentElement.lang=l;$('lang').value=l;try{localStorage.setItem('f1-lang',l)}catch{}
  statics();if(first)return;
  const y=scrollY;drawNow();if(VIEW==='team'){const k=open;drawTeam();drawSeason();detail(k)}else if(VIEW==='season'){const i=sr,s=[...sel];drawSea();sr=i;sel=s;drawProg()}else if(VIEW==='driver'){driver(did,dy)}else if(VIEW==='stats'){drawStats()}else home(0,mode);
  $('now').querySelectorAll('button').forEach(b=>b.dataset.home&&b.setAttribute('aria-current',VIEW==='home'?b.dataset.home===mode:b.dataset.home===(VIEW==='stats'?'stats':VIEW==='season'?'season':VIEW==='driver'?'drivers':'')));
  if($('id').open)saved();scrollTo(0,y)}
const parseDrv=h=>{let m=/^#?jezdec-(.+)-(\d{4})$/.exec(h||'');if(m&&D.drivers[m[1]])return[m[1],+m[2]];m=/^#?jezdec-(.+)$/.exec(h||'');return m?[m[1],0]:null};
const route=()=>{if(location.hash==='#statistiky')return stats();const z=sez();if(z)return season(+z[1],0,D.drivers[z[2]]?z[2]:null);const p=parse(location.hash),m=parseDrv(location.hash);if(p)return go(...p);if(m)return driver(...m);home(0,location.hash==='#jezdci'?'drivers':location.hash==='#muj-vyber'?'mine':'teams')};


// ---- můj výběr: vlastní týmy a jezdci na společné ose, uložené v prohlížeči
let FAV=[];try{FAV=JSON.parse(localStorage.getItem('f1-fav'))||[]}catch{}
const isFav=k=>FAV.includes(k);
const star=(k,n)=>`<button class="st" data-fav="${esc(k)}" aria-pressed="${isFav(k)}" aria-label="${_('Můj výběr')}: ${esc(n)}" title="${_(isFav(k)?'Odebrat z výběru':'Přidat do výběru')}">${isFav(k)?'★':'☆'}</button>`;
const saveFav=()=>{try{localStorage.setItem('f1-fav',JSON.stringify(FAV))}catch{}};
const favCount=()=>{const b=$('now').querySelector('[data-home=mine]');if(b)b.textContent=_('Můj výběr')+(FAV.length?` (${FAV.length})`:'')};
function togFav(k){FAV=isFav(k)?FAV.filter(x=>x!==k):[...FAV,k];saveFav();favCount();document.querySelectorAll('[data-fav]').forEach(b=>{if(b.dataset.fav===k){const f=isFav(k);b.setAttribute('aria-pressed',f);b.textContent=b.id?(f?'★ ':'☆ ')+_(f?'Ve výběru':'Do výběru'):f?'★':'☆'}});if(HOME()&&mode==='mine')drawMine()}
const pageStar=(id,k)=>{const b=$(id),f=isFav(k);b.dataset.fav=k;b.setAttribute('aria-pressed',f);b.textContent=(f?'★ ':'☆ ')+_(f?'Ve výběru':'Do výběru')};
function drawMine(){
  const px=curPx(),C=careers(),L=FAV.filter(k=>k[0]==='t'?byK[k.slice(2)]:C[k.slice(2)]),t=L.filter(k=>k[0]==='t'),d=L.filter(k=>k[0]==='d'),ax=axis(px);PCS={};
  $('tree').innerHTML=L.length?`<div class="in">${t.length?`${ax}${t.map(k=>line(byK[k.slice(2)],px)).join('')}`:''}${d.length?`${t.length?`<h2>${_('Jezdci')}</h2>`:''}${ax}${d.map(k=>dLine(k.slice(2),px)).join('')}`:''}</div>`:`<div class="em"><b class="f">${_('Zatím tu nic není')}</b><p>${_('Napište jméno do pole nahoře, nebo klepněte na hvězdičku u týmu či jezdce v rodokmenech.')}</p><button data-ex="1">${_('Vložit ukázku: Ferrari, Alpine, Schumacher, Hamilton')}</button></div>`;
  $('mclr').hidden=!L.length;$('more').hidden=true;sizeTree(px);logos($('tree'))}
// hledání snese překlepy: 0 = přesně, 1 = zdvojená písmena, 2 a víc = počet překlepů, 99 = nic
const sq=s=>fold(s).replace(/(.)\1+/g,'$1');
function near(q,w,mx){let p=Array.from({length:w.length+1},(_x,i)=>i);for(let i=1;i<=q.length;i++){const c=[i];for(let k=1;k<=w.length;k++)c[k]=Math.min(p[k]+1,c[k-1]+1,p[k-1]+(q[i-1]===w[k-1]?0:1));if(Math.min(...c)>mx)return 99;p=c}return Math.min(...p.slice(Math.max(0,q.length-mx)))}
function hit(q,t){if(fold(t).includes(fold(q)))return 0;const a=sq(q),b=sq(t);if(b.includes(a))return 1;const mx=a.length>6?2:a.length>3?1:0;return mx?Math.min(...b.split(/[^a-z0-9]+/).map(w=>w?near(a,w,mx):99))+1:99}
// nejlepší shody; překlepy se berou, jen když není nic přesnějšího
function find(L,q,txt){const R=L.map(x=>[hit(q,txt(x)),x]).filter(x=>x[0]<=3),b=Math.min(...R.map(x=>x[0]));return R.filter(x=>x[0]<=Math.max(b,1)).map(x=>x[1])}
let mi=-1,mres=[];
function suggest(){const q=$('mq').value.trim(),C=careers();mi=-1;$('ms').textContent='';
  mres=q.length<2?[]:find([...D.teams.map(t=>({k:'t:'+t.i,n:t.n,s:t.s,t:t.e.map(e=>e.n).join(' '),u:(t.e.length>1?t.e.map(e=>e.n).join(' → ')+', ':'')+t.a+'–'+t.b,g:tag(t.e[t.e.length-1].c,t.n)})),...Object.entries(D.drivers).filter(([i])=>C[i]).map(([i,d])=>({k:'d:'+i,n:d.n,s:d.s,t:d.n,u:C[i][0].y+'–'+C[i][C[i].length-1].y+', '+[...new Set(C[i].map(e=>e.r.n))].slice(0,4).join(', '),g:''}))],q,x=>x.t).sort((x,y)=>hit(q,x.t)-hit(q,y.t)||fold(y.n).startsWith(fold(q))-fold(x.n).startsWith(fold(q))||y.s-x.s).slice(0,8);
  $('ml').innerHTML=mres.map((x,i)=>`<button type="button" role="option" id="mo${i}" data-i="${i}" aria-selected="false">${x.g}<b>${esc(x.n)}</b><small>${esc(x.u)}</small>${isFav(x.k)?'<span>★</span>':''}</button>`).join('');
  $('ml').hidden=!mres.length;$('mq').setAttribute('aria-expanded',!!mres.length);if(q.length>1&&!mres.length)$('ms').textContent=_('Žádný tým ani jezdec neodpovídá.')}
function takeMine(i){const x=mres[i];if(!x)return;if(!isFav(x.k))togFav(x.k);$('mq').value='';suggest();$('mq').focus()}
function bindMine(){
  addEventListener('click',e=>{const b=e.target.closest?.('[data-fav]');if(b){e.stopPropagation();togFav(b.dataset.fav)}},true);
  $('mq').addEventListener('input',suggest);
  $('mq').addEventListener('keydown',e=>{if(e.key==='Escape'){$('ml').hidden=true;return}if(e.key!=='ArrowDown'&&e.key!=='ArrowUp'||!mres.length)return;e.preventDefault();mi=(mi+(e.key==='ArrowDown'?1:-1)+mres.length)%mres.length;$('ml').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-selected',i===mi));$('mq').setAttribute('aria-activedescendant','mo'+mi)});
  $('ml').addEventListener('click',e=>{const b=e.target.closest('button');if(b)takeMine(+b.dataset.i)});
  $('mf').addEventListener('submit',e=>{e.preventDefault();suggest0()});
  const suggest0=()=>{const i=mi;if(!mres.length)suggest();takeMine(Math.max(0,i))};
  $('mclr').onclick=()=>{FAV=[];saveFav();favCount();drawMine()};
  $('tree').addEventListener('click',e=>{if(e.target.closest('[data-ex]')){FAV=['t:ferrari','t:'+D.teams.find(t=>t.e.some(x=>x.c==='benetton')).i,'d:michael-schumacher','d:lewis-hamilton'];saveFav();favCount();drawMine()}})}

// ---- prohlížeč sezon
const GPN={'70th-anniversary':'70. výročí F1','abu-dhabi':'Abú Zabí',argentina:'Argentina',australia:'Austrálie',austria:'Rakousko',azerbaijan:'Ázerbájdžán',bahrain:'Bahrajn','barcelona-catalunya':'Barcelona-Katalánsko',belgium:'Belgie',brazil:'Brazílie','caesars-palace':'Caesars Palace',canada:'Kanada',china:'Čína',dallas:'Dallas',detroit:'Detroit',eifel:'Eifel','emilia-romagna':'Emilia-Romagna',europe:'Evropa',france:'Francie',germany:'Německo','great-britain':'Velká Británie',hungary:'Maďarsko',india:'Indie',indianapolis:'Indianapolis 500',italy:'Itálie',japan:'Japonsko',korea:'Korea','las-vegas':'Las Vegas',luxembourg:'Lucembursko',malaysia:'Malajsie',mexico:'Mexiko',miami:'Miami',monaco:'Monako',morocco:'Maroko',netherlands:'Nizozemsko',pacific:'Pacifik',pescara:'Pescara',portugal:'Portugalsko',qatar:'Katar',russia:'Rusko',sakhir:'Sachír','san-marino':'San Marino','sao-paulo':'São Paulo','saudi-arabia':'Saúdská Arábie',singapore:'Singapur','south-africa':'Jižní Afrika',spain:'Španělsko',styria:'Štýrsko',sweden:'Švédsko',switzerland:'Švýcarsko',turkey:'Turecko',tuscany:'Toskánsko','united-states-west':'USA západ','united-states':'USA'};
const ISO={argentina:'AR',australia:'AU',austria:'AT',azerbaijan:'AZ',bahrain:'BH',belgium:'BE',brazil:'BR',canada:'CA',china:'CN',france:'FR',germany:'DE','great-britain':'GB',hungary:'HU',india:'IN',italy:'IT',japan:'JP',korea:'KR',luxembourg:'LU',malaysia:'MY',mexico:'MX',monaco:'MC',morocco:'MA',netherlands:'NL',portugal:'PT',qatar:'QA',russia:'RU','san-marino':'SM','saudi-arabia':'SA',singapore:'SG','south-africa':'ZA',spain:'ES',sweden:'SE',switzerland:'CH',turkey:'TR','united-states':'US'};
const gp=id=>{if(LANG==='cs')return GPN[id]||id;if(ISO[id])try{return new Intl.DisplayNames([LANG],{type:'region'}).of(ISO[id])}catch{}return TR['@'+id]||id.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ')};
const SER=['#338ced','#e76624','#00a888'];
let years=null,sy=0,sr=0,sk='d',sel=[],shi=null,sall=false,play=0;
const thumb=id=>src(id,400);
// F1DB řadí jen bodující (dříve) týmy a jezdce; ostatní startující doplníme na konec bez umístění
const withAll=L=>Object.fromEntries(L.map(Z=>{const A=yrows(Z.y),n=(Z.d[0]||Z.t[0])?.[2].length||0,z=()=>Array(n).fill(0),hd=new Set(Z.d.map(x=>x[0])),ht=new Set(Z.t.map(x=>x[0].split('|')[0]));
  if(n)for(const{r}of A){if(Z.t.length&&!ht.has(r.c)){ht.add(r.c);Z.t.push([r.c+'|','–',z()]);Z.n[r.c+'|']=r.n}for(const o of r.d)if(!hd.has(o.i)){hd.add(o.i);Z.d.push([o.i,'–',z()])}}
  return[Z.y,Z]}));
const yrows=y=>D.teams.flatMap(t=>byT[t.i].filter(r=>r.y===y).map(r=>({r,t})));
const dstr=s=>{const[y,m,d]=s.split('-');return LANG==='cs'?`${+d}. ${+m}. ${y}`:new Date(y,m-1,d).toLocaleDateString(LANG,{day:'numeric',month:'long',year:'numeric'})};
const stopPlay=()=>{clearInterval(play);play=0;$('sp').textContent=_('Přehrát sezonu')};
async function season(y,push,hi){
  setView('season');stopPlay();if(push)location.hash='sezona-'+y;
  if(!years){$('sh').textContent=_('Načítám sezonu…');years=withAll(await load('data/years.json'))}
  if(!years[y])y=Math.max(...Object.keys(years));
  sy=y;shi=hi||null;const Z=years[y];sr=pendR??Math.max(0,Z.r.filter(r=>r[5]!=null).length-1);pendR=null;sall=false;
  $('now').querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.home==='season'));
  pick();drawSea();scrollTo(0,0)}
const pick=()=>{const L=years[sy][sk];sel=L.slice(0,3).map(x=>x[0]);if(shi&&sk==='d'&&L.some(x=>x[0]===shi)&&!sel.includes(shi))sel[2]=shi};
const sname=k=>sk==='d'?D.drivers[k]?.l||k:years[sy].n[k]||k;
function drawSea(){
  const Z=years[sy],A=yrows(sy),n=Z.r.length,C=Z.d.find(x=>x[3]),K=Z.t.find(x=>x[3]);
  const cr=C&&A.map(a=>({...a,o:a.r.d.find(o=>o.i===C[0])})).filter(a=>a.o).sort((a,b)=>b.o.t-a.o.t)[0],kr=K&&A.find(a=>a.r.c===K[0].split('|')[0]);
  const lead=kr||cr||A[0],p=pal(lead.r.c,sy,lead.t.co),st=document.documentElement.style;
  for(const[k,v]of Object.entries({'--band':p.m,'--two':p.s,'--on':p.o,'--red':p.h,'--on2':p.oh}))st.setProperty(k,v);
  $('sh').textContent=_('Sezona')+' '+sy;$('sprev').disabled=!years[sy-1];$('snext').disabled=!years[sy+1];
  const winners=new Set(A.flatMap(a=>a.r.d.filter(o=>o.w).map(o=>o.i)));
  $('sinfo').textContent=`${pl(n,'závod','závody','závodů')}, ${pl(A.length,'tým','týmy','týmů')}, ${pl(new Set(A.flatMap(a=>a.r.d.map(o=>o.i))).size,'jezdec','jezdci','jezdců')}, ${pl(winners.size,'různý vítěz','různí vítězové','různých vítězů')}`;
  $('sys').innerHTML=Object.keys(years).map(y=>{const k=years[y].t.find(x=>x[3])?.[0].split('|')[0],c=years[y].d.find(x=>x[3])?.[0],r=yrows(+y).find(a=>k?a.r.c===k:a.r.d.some(o=>o.i===c&&o.m));return`<button data-y="${y}" aria-current="${+y===sy}" style="--c:${r?pal(r.r.c,+y,r.t.co).h:'#565664'}" title="${c?esc(D.drivers[c].n):''}">${y}</button>`}).join('');
  const cy=$('sys').querySelector('[aria-current=true]');$('sys').scrollLeft=cy.offsetLeft-$('sys').offsetLeft-$('sys').clientWidth/2+30;
  const ph=x=>x?.r.k.find(k=>k.ph.length);
  $('champs').innerHTML=(C?`<button data-d="${esc(C[0])}">${ph(cr)?`<img data-b="${ph(cr).ph[0]}" alt="${esc(ph(cr).n)}">`:''}<div><small>${_('Mistr světa')}</small><b class="f">${esc(D.drivers[C[0]].n)}</b><span>${esc(cr?.r.n||'')}, ${pl(A.reduce((s,a)=>s+(a.r.d.find(o=>o.i===C[0])?.w||0),0),'výhra','výhry','výher')}, ${pts(C[2][C[2].length-1])}</span></div></button>`:'')+(K?`<button data-l="${esc(kr.t.i)}">${ph(kr)&&(kr.r!==cr?.r||ph(kr).ph[1]!=null)?`<img data-b="${kr.r===cr?.r?ph(kr).ph[1]:ph(kr).ph[0]}" alt="${esc(ph(kr).n)}">`:''}<div><small>${_('Pohár konstruktérů')}</small><b class="f">${esc(Z.n[K[0]])}</b><span>${esc(kr.r.k.map(k=>k.n).slice(0,2).join(', '))}, ${pts(K[2][K[2].length-1])}</span></div></button>`:'<p>'+_('Pohár konstruktérů se vyhlašuje až od roku 1958.')+'</p>');
  $('champs').querySelectorAll('img').forEach(im=>loadImg(im,+im.dataset.b,720));
  $('skt').hidden=!Z.t.length;if(!Z.t.length&&sk==='t'){sk='d';pick()}
  $('rs').max=n-1;
  $('races').innerHTML=Z.r.map((r,i)=>{const w=A.flatMap(a=>a.r.d.filter(o=>o.r[i]===1).map(o=>({o,a})));return`<button data-i="${i}" style="--c:${w[0]?pal(w[0].a.r.c,sy,w[0].a.t.co).h:'#565664'}"><small>${esc(D.rounds[sy][i])}</small><b>${w.length?w.map(x=>esc(D.drivers[x.o.i].l)).join(' / '):'–'}</b></button>`}).join('');
  $('grid').innerHTML=[...A].sort((a,b)=>(+a.r.o||99)-(+b.r.o||99)||b.r.d.reduce((s,o)=>s+o.t,0)-a.r.d.reduce((s,o)=>s+o.t,0)||b.r.s-a.r.s).map(({r,t})=>{const p=pal(r.c,sy,t.co),k=r.k.find(k=>k.ph.length);return`<article style="--c:${p.h}"><button class="gt" data-l="${esc(t.i)}">${k?`<img data-t="${k.ph[0]}" alt="${esc(k.n)}" loading="lazy">`:`<span class="nf f">${esc(r.k[0]?.n||r.n)}</span>`}<b>${tag(r.c,r.n,p)}${esc(r.n)}</b><small>${+r.o?_('{0}. místo',r.o)+', ':''}${esc(r.k.map(k=>k.n).slice(0,3).join(', '))}</small></button><div>${r.d.slice(0,8).map(o=>`<button data-d="${esc(o.i)}"${o.i===shi?' class="hi"':''} title="${esc(D.drivers[o.i].n)} · ${pts(o.t)}">${esc(D.drivers[o.i].l)}</button>`).join('')}${r.d.length>8?`<span>${_('a další {0}',r.d.length-8)}</span>`:''}</div></article>`}).join('');
  $('grid').querySelectorAll('img').forEach(im=>loadImg(im,+im.dataset.t,400));
  logos($('grid'));drawProg()}
function drawProg(){
  const Z=years[sy],L=Z[sk],m=L[0]?.[2].length||0,fin=sr>=m-1;
  $('skd').setAttribute('aria-pressed',sk==='d');$('skt').setAttribute('aria-pressed',sk==='t');
  $('rs').value=sr;$('rs').setAttribute('aria-valuetext',gp(Z.r[sr][0]));
  $('races').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-current',i===sr));
  const rb=$('races').children[sr],rc=$('races');if(rb)rc.scrollLeft=rb.offsetLeft-rc.offsetLeft-rc.clientWidth/2+rb.clientWidth/2;
  // pořadí po vybraném závodě; po posledním platí oficiální konečné pořadí
  const at=x=>x[2][Math.min(sr,m-1)]??0,T0=fin?L:[...L].sort((a,b)=>at(b)-at(a)),mx=Math.max(1,...L.map(at)),V=sall?T0:T0.filter((x,i)=>i<10||sel.includes(x[0]));
  $('stt').textContent=m?(fin?_('Konečné pořadí'):_('Pořadí po závodě {0} z {1}',sr+1,m)):_('Sezona ještě nezačala');
  $('stl').innerHTML=V.map(x=>{const q=sel.indexOf(x[0]),i=T0.indexOf(x);const nm=sname(x[0]),tr=sk==='t'&&yrows(sy).find(z=>z.r.c===x[0].split('|')[0]),hr=sk==='d'?'jezdec-'+x[0]+'-'+sy:tr?tr.t.i+'-'+sy:'';return`<li data-k="${esc(x[0])}" class="${q>=0?'on':''}" style="--c:${q>=0?SER[q]:'#6b6b7a'}"><button aria-pressed="${q>=0}" aria-label="${_('Zvýraznit v grafu')}: ${esc(nm)}" title="${_('Zvýraznit v grafu')}"><s></s>${fin?(+x[1]?x[1]+'.':x[1]==='–'?'–':_('vyl.')):i+1+'.'}</button><a href="#${esc(hr)}">${esc(nm)}</a><em><u style="width:${at(x)/mx*100}%"></u></em><span>${nf(at(x))}</span></li>`}).join('');
  $('stm').hidden=T0.length<=V.length&&!sall;$('stm').textContent=sall?_('Jen prvních 10'):_('Všech {0}',T0.length);
  chart();raceBox()}
function chart(){
  const el=$('pc'),Z=years[sy],L=Z[sk],m=L[0]?.[2].length||0;if(!m||!el.clientWidth){el.innerHTML='';return}
  const W=el.clientWidth,H=W<520?260:340,l=38,r=96,t=12,b=28,mx=Math.max(1,...L.map(x=>Math.max(...x[2]))),X=i=>l+(m===1?.5:i/(m-1))*(W-l-r),Y=v=>t+(1-v/mx)*(H-t-b);
  const step=[1,2,5,10,20,25,50,100,150,200].find(s=>mx/s<=5)||200,path=x=>x[2].map((v,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  let g='';for(let v=0;v<=mx;v+=step)g+=`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#2b2b36"/><text x="${l-7}" y="${Y(v)+4}" text-anchor="end">${v}</text>`;
  const ev=Math.ceil(m/Math.max(1,Math.floor((W-l-r)/40)));for(let i=0;i<m;i+=ev)g+=`<text x="${X(i)}" y="${H-8}" text-anchor="middle">${esc(D.rounds[sy][i])}</text>`;
  const S=sel.map((k,q)=>({x:L.find(x=>x[0]===k),q})).filter(s=>s.x);
  const ends=S.map(s=>({...s,y:Y(s.x[2][m-1])})).sort((a,b)=>a.y-b.y);for(let i=1;i<ends.length;i++)if(ends[i].y-ends[i-1].y<17)ends[i].y=ends[i-1].y+17;
  const over=ends.length?ends[ends.length-1].y-(H-b):0;if(over>0)ends.forEach(e=>e.y-=over);
  el.innerHTML=`<svg width="${W}" height="${H}" role="img" aria-label="${_('Průběh šampionátu')} ${sy}">${g}<g fill="none" stroke="#565664" stroke-width="1.2" opacity=".75">${L.slice(0,20).filter(x=>!sel.includes(x[0])).map(x=>`<path d="${path(x)}"/>`).join('')}</g><line id="cur" x1="${X(Math.min(sr,m-1))}" x2="${X(Math.min(sr,m-1))}" y1="${t}" y2="${H-b}" stroke="#fff" stroke-dasharray="3 4" opacity=".7"/>${S.map(s=>`<path d="${path(s.x)}" fill="none" stroke="${SER[s.q]}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${X(Math.min(sr,m-1))}" cy="${Y(s.x[2][Math.min(sr,m-1)])}" r="5" fill="${SER[s.q]}" stroke="#101016" stroke-width="2"/>`).join('')}${ends.map(e=>`<circle cx="${W-r+10}" cy="${e.y}" r="4" fill="${SER[e.q]}"/><text x="${W-r+18}" y="${e.y+4}" class="el">${esc(sname(e.x[0]).slice(0,11))}</text>`).join('')}</svg>`;
  el.onpointermove=e=>{const bx=el.getBoundingClientRect(),i=Math.max(0,Math.min(m-1,Math.round((e.clientX-bx.left-l)/(W-l-r)*(m-1))||0)),tp=$('tip');tp.hidden=false;tp.innerHTML=`${esc(gp(Z.r[i][0]))}<br>${S.map(s=>`<i style="background:${SER[s.q]}"></i>${esc(sname(s.x[0]))} ${pts(s.x[2][i])}`).join('<br>')}`;tp.style.left=Math.min(innerWidth-tp.offsetWidth-8,e.clientX+14)+'px';tp.style.top=e.clientY+16+'px';el.dataset.i=i};
  el.onpointerleave=()=>{$('tip').hidden=true};el.onclick=()=>{if(el.dataset.i!=null){stopPlay();sr=+el.dataset.i;drawProg()}}}
function raceBox(){
  const Z=years[sy],r=Z.r[sr],A=yrows(sy),R=A.flatMap(a=>a.r.d.map(o=>({o,a,v:o.r[sr]}))).filter(x=>x.v!==''&&x.v!=null).sort((a,b)=>(+a.v||999)-(+b.v||999)),nm=i=>i?`<button class="tx" data-d="${esc(i)}">${esc(D.drivers[i]?.n||i)}</button>`:'–';
  $('rb').innerHTML=`<h3>${sr+1}. ${esc(gp(r[0]))}</h3><p>${dstr(r[1])}, ${esc(r[2])}${r[5]?', '+pl(r[5],'kolo','kola','kol'):''}</p><p>${_('Pole position:')} ${nm(r[3])}<br>${_('Nejrychlejší kolo:')} ${nm(r[4])}</p>${R.length?`<ol>${R.map(x=>`<li style="--c:${pal(x.a.r.c,sy,x.a.t.co).h}"${x.o.i===shi?' class="hi"':''}><i>${+x.v?x.v+'.':esc(x.v)}</i><button class="tx" data-d="${esc(x.o.i)}">${esc(D.drivers[x.o.i].n)}</button><button class="tx" data-l="${esc(x.a.t.i)}">${esc(x.a.r.n)}</button></li>`).join('')}</ol>`:'<p>'+_('Výsledky zatím nejsou k dispozici.')+'</p>'}`}
function bindSea(){
  const nav=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.d)location.hash='jezdec-'+b.dataset.d+'-'+sy;else if(b.dataset.l)go(b.dataset.l,sy)};
  for(const i of['champs','grid','rb'])$(i).addEventListener('click',nav);
  $('sys').addEventListener('click',e=>{const b=e.target.closest('button');if(b)season(+b.dataset.y,1,shi)});
  $('sprev').onclick=()=>season(sy-1,1,shi);$('snext').onclick=()=>season(sy+1,1,shi);
  for(const[i,k]of[['skd','d'],['skt','t']])$(i).onclick=()=>{sk=k;sall=false;pick();drawProg()};
  $('stm').onclick=()=>{sall=!sall;drawProg()};
  $('stl').addEventListener('click',e=>{if(e.target.closest('a'))return;const b=e.target.closest('li');if(!b)return;const k=b.dataset.k,q=sel.indexOf(k);if(q>=0)sel[q]=null;else{const f=sel.findIndex(x=>!x);if(f>=0)sel[f]=k;else if(sel.length<3)sel.push(k);else sel[2]=k}drawProg()});
  $('rs').addEventListener('input',()=>{stopPlay();sr=+$('rs').value;drawProg()});
  $('races').addEventListener('click',e=>{const b=e.target.closest('button');if(b){stopPlay();sr=+b.dataset.i;drawProg()}});
  $('sp').onclick=()=>{if(play)return stopPlay();const m=years[sy].r.filter(r=>r[5]!=null).length;if(sr>=m-1)sr=-1;$('sp').textContent=_('Zastavit');const f=()=>{if(sr>=m-1)return stopPlay();sr++;drawProg()};f();play=setInterval(f,750)};
  let w=0;new ResizeObserver(()=>{const c=$('pc').clientWidth;if(c&&c!==w&&years&&sy){w=c;chart()}}).observe($('pc'))}


// ---- stránka jezdce: stejná stavba jako stránka týmu
let did=null,dy=0,dkOpen=null;
const dl=()=>careers()[did];
function driver(id,y){
  const d=D.drivers[id],l=careers()[id];if(!l)return home(0,'drivers');
  setView('driver');did=id;dkOpen=null;$('ddet').hidden=true;
  $('now').querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.home==='drivers'));
  const best=l.find(e=>e.o.m)||[...l].sort((a,b)=>b.o.w-a.o.w||b.o.t-a.o.t||a.y-b.y)[0];dy=(y&&l.some(e=>e.y===y))?y:best.y;
  $('dnm').textContent=d.n;pageStar('dst','d:'+id);
  const ti=D.teams;$('dsub').innerHTML=`${esc(d.c)}${d.b?', * '+d.b.slice(0,4):''}${d.x?', † '+d.x.slice(0,4):''}${d.k?` · <a href="${esc(wl(d.k[0],d.k[1]))}" target="_blank" rel="noopener">${_('Wikipedie')}</a>`:''}`;
  $('dph').dataset.d=id;$('dph').className='ph';$('dph').innerHTML=`<span class="f">${esc(d.a||'')}</span><small>${_('Přidat fotku')}</small><input type="file" accept="image/*" aria-label="${_('Přidat fotku')}: ${esc(d.n)}">`;
  getDriverImg(id).then(u=>{if(u&&did===id)put($('dph'),u)});
  $('dchain').innerHTML=pieces(l).map(s=>{const e=s.it[0].e,z=s.it[s.it.length-1].e.y;return`<button data-y="${e.y}" data-z="${z}" data-c="${esc(s.c)}"><span>${tag(s.c,s.n,pal(s.c,z,e.co))}${esc(s.n)} ${e.y===z?z:e.y+'–'+z}</span></button>`}).join('');
  const N=k=>l.reduce((n,e)=>n+(e.o[k]||0),0);
  $('dtot').innerHTML=[['s',d.s,'startů'],['w',d.w,'výher'],['p',d.p,'pódií'],['q',d.q,'pole position'],['m',d.t,'titulů']].map(([k,a,b])=>`<button data-k="${k}" aria-expanded="false" aria-controls="ddet"${a?'':' disabled'}><b class="f">${a}</b><span>${_(b)}</span></button>`).join('');
  const ys=[...new Set(l.map(e=>e.y))],mx=Math.max(20,...l.map(e=>+e.o.c||0));
  $('daxis').innerHTML=pieces(l).map((s,q,all)=>{const its=s.it.filter(i=>!all.slice(0,q).some(p=>p.it.some(j=>j.e.y===i.e.y)));if(!its.length)return'';
    return`<div class="era" style="width:${Math.max(its.length*44,its.length<3?Math.min(s.n.length*9+10,96):0)}px"><p title="${esc(s.n)}" style="border-color:${pal(s.c,its[its.length-1].e.y,its[0].e.co).h}"><span>${esc(s.n)}</span></p><div>${its.map(({e})=>{const c=+e.o.c||0;return`<button class="y${e.o.m?' m':''}" data-y="${e.y}" aria-label="${e.y}, ${esc(e.r.n)}${c?', '+_('{0}. místo',c):''}"><i>${c?c+'.':''}</i><u style="background:${pal(e.r.c,e.y,e.co).h};height:${c?Math.max(5,48-c/mx*44):2}px"></u><em>${e.y}</em></button>`}).join('')}</div></div>`}).join('');
  logos($('dp'));drawDriver();scrollTo(0,0)}
function drawDriver(){
  const l=dl(),E=l.filter(e=>e.y===dy),e0=[...E].sort((a,b)=>b.o.s-a.o.s)[0],p=pal(e0.r.c,dy,e0.co),st=document.documentElement.style,ys=[...new Set(l.map(e=>e.y))],i=ys.indexOf(dy);
  try{history.replaceState(null,'','#jezdec-'+did+'-'+dy)}catch{}
  for(const[k,v]of Object.entries({'--band':p.m,'--two':p.s,'--on':p.o,'--red':p.h,'--on2':p.oh}))st.setProperty(k,v);
  $('daxis').querySelectorAll('.y').forEach(b=>{const c=+b.dataset.y===dy;b.setAttribute('aria-current',c);if(c){const a=$('daxis');a.scrollLeft=b.offsetLeft-a.offsetLeft-a.clientWidth/2}});
  $('dchain').querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',dy>=+b.dataset.y&&dy<=+b.dataset.z));
  $('dyr').textContent=dy;$('dpy').disabled=!i;$('dny').disabled=i===ys.length-1;
  const c=e0.o.c;$('dti').innerHTML=E.map(e=>`<a href="#${esc(e.r.l)}-${dy}" title="${_('Tým')}: ${esc(e.r.n)} ${dy}">${esc(e.r.n)}</a>`).join(' / ');$('dpo').textContent=E.some(e=>e.o.m)?_('Mistr světa'):+c?_('{0}. v šampionátu',c)+', '+pts(e0.o.ct):c?_('Vyloučen ze šampionátu'):_('Bez umístění v šampionátu');
  $('dsz').href=`#sezona-${dy}-${did}`;$('dsz').textContent=_('Celá sezona')+' '+dy;
  $('dse').innerHTML=E.map(e=>{const o=e.o,k=e.r.k.find(k=>k.ph.length)||e.r.k[0],id=k?.ph[0],R=D.rounds[e.y],cl=v=>v===''?'x':v===1?'w1':v<=3?'p1':v<=10&&typeof v==='number'?'b1':typeof v==='number'?'':'x',mates=e.r.d.filter(x=>x.i!==did);
    return`<div class="ds"><div><button class="dc" data-l="${esc(e.r.l)}" aria-label="${_('Tým')} ${esc(e.r.n)} ${e.y}">${id!=null?`<img data-p="${id}" alt="${esc(k.n)}">`:`<span class="no"><span class="f">${esc(k?.n||e.r.n)}</span></span>`}</button><p class="cp">${id!=null?credit(id):_('Volně šiřitelná fotka vozu není k dispozici.')}</p></div>
    <aside><h2>${tag(e.r.c,e.r.n,pal(e.r.c,e.y,e.co))} <a href="#${esc(e.r.l)}-${e.y}">${esc(e.r.n)}</a></h2><div class="nums">${[[o.s,'závody'],[o.w,'výhry',o.w],[o.p,'pódia'],[o.q,'pole position'],[nf(o.t),'body'],[o.n||'–','startovní číslo']].map(([a,b,r])=>`<div${r?' class="r"':''}><b class="f">${esc(a)}</b><span>${_(b)}</span></div>`).join('')}</div>
    <p><small>${_('Vůz')}</small>${esc(e.r.k.map(k=>k.n).join(', '))}</p>${mates.length?`<p><small>${_('Další jezdci týmu')}</small>${mates.slice(0,8).map(x=>`<button class="tx" data-d="${esc(x.i)}">${esc(D.drivers[x.i].n)}</button>`).join(', ')}</p>`:''}<button class="tx" data-l="${esc(e.r.l)}">${_('Vůz a tým {0} podrobně',e.y)}</button></aside>
    <div class="sc rs"><table><thead><tr>${R.map(r=>`<th scope="col">${esc(r)}</th>`).join('')}<th scope="col" class="pts">${_('Body')}</th></tr></thead><tbody><tr>${o.r.map(v=>`<td class="${cl(v)}">${esc(v)}</td>`).join('')}<td class="pts">${nf(o.t)}</td></tr></tbody></table></div></div>`}).join('');
  fill($('dse'));logos($('dse'))}
function dDet(k){
  dkOpen=k;$('dtot').querySelectorAll('button').forEach(b=>b.setAttribute('aria-expanded',b.dataset.k===k));$('ddet').hidden=!k;if(!k)return;
  const l=dl(),T={s:'Starty podle týmů',w:'Vítězné závody',p:'Umístění na pódiu',q:'Pole position podle sezon',m:'Mistrovské sezony'}[k];
  const race=(e,f)=>e.o.r.map((v,i)=>f(v)?esc(D.rounds[e.y][i])+(k==='p'?` <em>${v}.</em>`:''):'').filter(Boolean).join(', ');
  let b='';
  if(k==='s'){const m={};for(const e of l){const x=m[e.r.n]??={n:0,w:0,p:0,y:[]};x.n+=e.o.s;x.w+=e.o.w;x.p+=e.o.p;x.y.push(e.y)}b=`<ul class="ppl">${Object.entries(m).sort((a,b)=>b[1].n-a[1].n).map(([n,x])=>`<li><b class="f">${x.n}</b><div><strong>${esc(n)}</strong><span class="sm">${pl(x.w,'výhra','výhry','výher')}, ${pl(x.p,'pódium','pódia','pódií')}</span><p>${x.y.map(y=>yb(y)).join('')}</p></div></li>`).join('')}</ul>`}
  else if(k==='m')b=`<ul class="tl">${l.filter(e=>e.o.m).map(e=>`<li><button data-y="${e.y}"><b class="f">${e.y}</b><strong>${esc(e.r.n)}</strong><span>${pl(e.o.w,'výhra','výhry','výher')}, ${pts(e.o.ct)}</span></button></li>`).join('')}</ul>`;
  else if(k==='q')b=`<ul class="ppl">${l.filter(e=>e.o.q).map(e=>`<li><b class="f">${e.o.q}</b><div><strong>${esc(e.r.n)}</strong><p>${yb(e.y)}</p></div></li>`).join('')}</ul>`;
  else b=`<ul class="ws">${l.filter(e=>e.o[k]).map(e=>`<li>${yb(e.y)}<strong>${e.o[k]}×</strong><span><em>${esc(e.r.n)}</em> ${race(e,v=>k==='w'?v===1:v<=3&&typeof v==='number')}</span></li>`).join('')}</ul>`;
  $('ddet').innerHTML=`<div class="w"><div class="dh"><h2>${_(T)}</h2><button class="cl" data-x="1" aria-label="${_('Zavřít')}">×</button></div>${b}</div>`}
const dstep=n=>{const ys=[...new Set(dl().map(e=>e.y))],y=ys[ys.indexOf(dy)+n];if(y){dy=y;drawDriver()}};
function bindDrv(){
  for(const i of['daxis','dchain'])$(i).addEventListener('click',e=>{const b=e.target.closest('button');if(b){dy=+b.dataset.y;drawDriver()}});
  $('dtot').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)dDet(dkOpen===b.dataset.k?null:b.dataset.k)});
  $('ddet').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x)dDet(null);else if(b.dataset.y){dy=+b.dataset.y;drawDriver();$('dsec').scrollIntoView()}});
  $('dse').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.d)location.hash='jezdec-'+b.dataset.d+'-'+dy;else if(b.dataset.l)go(b.dataset.l,dy)});
  $('dpy').onclick=()=>dstep(-1);$('dny').onclick=()=>dstep(1);
  $('dph').addEventListener('change',e=>{const f=e.target.files?.[0];e.target.value='';if(f?.type.startsWith('image/'))setOwn(did,f).then(()=>put($('dph'),own[did]))})}


// ---- klasické statistiky
let stT='champ',stM='w',stK='w',stBy='line',stAll=false;
const STT=[['champ','Mistři po sezonách'],['wins','Vítězové závodů'],['drv','Žebříček jezdců'],['team','Žebříček týmů'],['rec','Rekordy']];
const MET=[['m','Tituly'],['w','Výhry'],['p','Pódia'],['q','Pole position'],['f','Nejrychlejší kola'],['s','Starty']];
const MET_D=[...MET,['t','Body'],['ts','Body za sezonu']];
const MET_T=[...MET,['t','Body']];
const age=(b,d)=>{const x=new Date(b),y=new Date(d);let a=y.getFullYear()-x.getFullYear();const l=new Date(x);l.setFullYear(x.getFullYear()+a);if(l>y){a--;l.setFullYear(x.getFullYear()+a)}return[a,Math.round((y-l)/864e5),y-x]};
const code=i=>D.drivers[i].a||D.drivers[i].l.slice(0,3).toUpperCase();
const seaBtn=y=>`<button class="yb" data-s="${y}">${y}</button>`,drvA=(i,y)=>`<a href="#jezdec-${esc(i)}${y?'-'+y:''}">${esc(D.drivers[i].n)}</a>`;
async function stats(push){
  setView('stats');if(push)location.hash='statistiky';
  for(const k of['--band','--two','--on','--red','--on2'])document.documentElement.style.removeProperty(k);
  $('now').querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.home==='stats'));
  if(!years)years=withAll(await load('data/years.json'));
  if(VIEW==='stats'){drawStats();scrollTo(0,0)}}
const champs=()=>Object.values(years).map(Z=>{const A=yrows(Z.y),d=Z.d.find(x=>x[3]),k=Z.t.find(x=>x[3]),a=d&&A.filter(a=>a.r.d.some(o=>o.i===d[0])).sort((a,b)=>b.r.d.find(o=>o.i===d[0]).t-a.r.d.find(o=>o.i===d[0]).t)[0],t=k&&A.find(a=>a.r.c===k[0].split('|')[0]);
  return{y:Z.y,d,k,a,t,n:k&&Z.n[k[0]],w:d&&A.reduce((s,x)=>s+(x.r.d.find(o=>o.i===d[0])?.w||0),0),r:Z.r.length}});
function drawStats(){
  $('stt0').innerHTML=STT.map(([k,n])=>`<button data-k="${k}" aria-pressed="${k===stT}">${_(n)}</button>`).join('');
  $('stb').innerHTML={champ:sChamp,wins:sWins,drv:sDrv,team:sTeam,rec:sRec}[stT]();logos($('stb'));
  const m=$('stb').querySelector('.mx');if(m)m.scrollLeft=0}
function run(L,key){const o=[];for(const x of L){const k=key(x);if(!k)continue;const p=o[o.length-1];if(p&&p.k===k&&p.b===x.y-1)p.b=x.y;else o.push({k,a:x.y,b:x.y,x})}return o}
function sChamp(){const C=champs(),n=C.length,bar=(R,name,co)=>`<div class="lin">${R.map(r=>`<button data-s="${r.a}" style="flex:${r.b-r.a+1};background:${co(r).m};color:${co(r).o}" title="${esc(name(r))} ${r.a===r.b?r.a:r.a+'–'+r.b}"><span>${esc(r.b-r.a>1?name(r):r.b-r.a?name(r).slice(0,5):name(r).slice(0,3).toUpperCase())}</span></button>`).join('')}</div>`;
  const dr=run(C,x=>x.d?.[0]),te=run(C.filter(x=>x.k),x=>x.k[0].split('|')[0]);
  return`<p class="sc-h">${_('Linie mistrů: každý dílek je jedna sezona nebo nepřerušená řada titulů.')}</p><div class="sc"><div class="lw"><small>${_('Jezdci')}</small>${bar(dr,r=>D.drivers[r.k].l,r=>pal(r.x.a.r.c,r.a,r.x.a.t.co))}<small>${_('Týmy')}</small><div class="lin"><i style="flex:${C.filter(x=>!x.k).length}"></i>${bar(te,r=>r.x.n,r=>pal(r.k,r.a,r.x.t.t.co)).slice(17,-6)}</div><div class="lin yrs">${C.filter(x=>x.y%10===0).map(x=>`<b style="left:${(x.y-C[0].y)/n*100}%">${x.y}</b>`).join('')}</div></div></div>
  <div class="sc"><table class="ct"><thead><tr><th>${_('Sezona')}</th><th>${_('Mistr světa')}</th><th>${_('Tým')}</th><th>${_('Výhry')}</th><th>${_('body')}</th><th>${_('Pohár konstruktérů')}</th></tr></thead><tbody>${[...C].reverse().map(x=>`<tr><th scope="row">${seaBtn(x.y)}</th><td>${x.d?drvA(x.d[0],x.y):'–'}</td><td>${x.a?`${tag(x.a.r.c,x.a.r.n,pal(x.a.r.c,x.y,x.a.t.co))} <a href="#${esc(x.a.t.i)}-${x.y}">${esc(x.a.r.n)}</a>`:'–'}</td><td>${x.w??'–'} / ${x.r}</td><td>${x.d?nf(x.d[2][x.d[2].length-1]):'–'}</td><td>${x.t?`${tag(x.t.r.c,x.n,pal(x.t.r.c,x.y,x.t.t.co))} <a href="#${esc(x.t.t.i)}-${x.y}">${esc(x.n)}</a>`:'–'}</td></tr>`).join('')}</tbody></table></div>`}
const winners=y=>{const A=yrows(y);return years[y].r.map((r,i)=>A.flatMap(a=>a.r.d.filter(o=>o.r[i]===1).map(o=>({i:o.i,a})))[0]||null)};
function sWins(){const Y=Object.keys(years).map(Number).reverse(),mx=Math.max(...Y.map(y=>years[y].r.length));
  return`<p class="sc-h">${_('Každý řádek je sezona, každé políčko jeden závod: zkratka vítěze v barvách jeho vozu.')}</p><div class="sc mx"><table class="wt"><thead><tr><th></th>${Array.from({length:mx},(_x,i)=>`<th>${i+1}</th>`).join('')}</tr></thead><tbody>${Y.map(y=>`<tr><th scope="row">${seaBtn(y)}</th>${winners(y).map((w,i)=>{if(!w)return'<td></td>';const p=pal(w.a.r.c,y,w.a.t.co);return`<td><button data-s="${y}" data-r="${i}" style="background:${p.m};color:${p.o};border-color:${p.s}" title="${esc(gp(years[y].r[i][0]))} ${y}: ${esc(D.drivers[w.i].n)}, ${esc(w.a.r.n)}">${esc(code(w.i))}</button></td>`}).join('')}</tr>`).join('')}</tbody></table></div>`}
const chips=(c,k,M=MET)=>`<div class="ctl">${M.map(([m,n])=>`<button data-${k}="${m}" aria-pressed="${m===c}">${_(n)}</button>`).join('')}</div>`;
function board(L,c){const f=L.filter(x=>x.v>0).sort((a,b)=>b.v-a.v||a.s-b.s),V=f.slice(0,stAll?300:20),mx=V[0]?.v||1,isP=c==='t'||c==='ts';
  return`<ol class="bd">${V.map(x=>`<li><i>${f.findIndex(z=>z.v===x.v)+1}.</i>${x.g}<div><a href="#${esc(x.h)}">${esc(x.n)}</a><small>${esc(x.u)}</small></div><em><u style="width:${x.v/mx*100}%;background:${x.c}"></u></em><b class="f">${isP?nf(x.v):x.v}</b><span>${!isP&&c!=='s'&&c!=='m'&&!(c==='p'&&stT==='team')?Math.round(x.v/x.s*100)+' %':''}</span></li>`).join('')}</ol>${f.length>20?`<button class="tx" data-all="1">${stAll?_('Jen prvních {0}',20):_('Všech {0}',f.length)}</button>`:''}`}
function sDrv(){const C=careers();const fl=i=>C[i].reduce((n,e)=>n+e.o.f,0);
  if(stM==='ts'){
    const L=Object.entries(C).flatMap(([i,l])=>{const m={};for(const e of l){const x=m[e.y]??={y:e.y,t:0,ct:null,s:0,e,ns:[]};x.t+=e.o.t||0;if(e.o.ct!=null)x.ct=e.o.ct;x.s+=e.o.s;if(e.o.s>x.e.o.s)x.e=e;if(!x.ns.includes(e.r.n))x.ns.push(e.r.n)}return Object.values(m).map(x=>{const p=pal(x.e.r.c,x.y,x.e.co);return{n:D.drivers[i].n,h:'jezdec-'+i+'-'+x.y,s:x.s||1,v:rnd(x.ct??x.t),c:p.h,g:tag(x.e.r.c,code(i),p).replace(/<i>.*?<\/i>/,`<i>${esc(code(i))}</i>`).replace(/ data-c="[^"]*"/,''),u:x.y+', '+x.ns.join(' / ')}})});
    return chips(stM,'m',MET_D)+board(L,stM)}
  const tp=i=>{const m={};for(const e of C[i]){const x=m[e.y]??={t:0,ct:null};x.t+=e.o.t||0;if(e.o.ct!=null)x.ct=e.o.ct}return rnd(Object.values(m).reduce((n,x)=>n+(x.ct??x.t),0))};
  const L=Object.entries(D.drivers).filter(([i])=>C[i]).map(([i,d])=>{const m={};for(const e of C[i])m[e.r.c]=(m[e.r.c]||0)+e.o.s+.01;const mc=Object.entries(m).sort((a,b)=>b[1]-a[1])[0][0],e=C[i].find(e=>e.r.c===mc),p=pal(mc,e.y,e.co),ys=C[i];
    return{n:d.n,h:'jezdec-'+i,s:d.s||1,v:{m:d.t,w:d.w,p:d.p,q:d.q,s:d.s,f:0,t:0}[stM]||(stM==='f'?fl(i):stM==='t'?tp(i):0),c:p.h,g:tag(mc,code(i),p).replace(/<i>.*?<\/i>/,`<i>${esc(code(i))}</i>`).replace(/ data-c="[^"]*"/,''),u:ys[0].y+'–'+ys[ys.length-1].y+', '+[...new Set(ys.map(e=>e.r.n))].slice(0,4).join(', ')}});
  return chips(stM,'m',MET_D)+board(L,stM)}
function sTeam(){let L;const col=(r,c)=>({m:r.m?1:0,s:r.s,w:r.w,p:r.p,q:r.q,f:r.f,t:r.t||0})[c];
  if(stBy==='line')L=D.teams.filter(t=>t.g!=='indy').map(t=>{const R=byT[t.i],z=R[R.length-1],p=pal(z.c,z.y,t.co);return{n:t.n,h:t.i+'-'+t.b,s:t.s||1,v:rnd(R.reduce((n,r)=>n+(col(r,stK)||0),0)),c:p.h,g:tag(z.c,t.n,p),u:t.e.length>1?t.e.map(e=>e.n).join(' → '):t.a+'–'+t.b}});
  else{const M={};for(const t of D.teams)if(t.g!=='indy')for(const r of byT[t.i]){const k=r.n,x=M[k]??={n:k,h:'',s:0,v:0,a:r.y,b:r.y,c:'',g:''};x.s+=r.s;x.v=rnd(x.v+(col(r,stK)||0));x.a=Math.min(x.a,r.y);if(r.y>=x.b){x.b=r.y;const p=pal(r.c,r.y,t.co);x.c=p.h;x.g=tag(r.c,r.n,p);x.h=t.i+'-'+r.y}}L=Object.values(M).map(x=>({...x,s:x.s||1,u:x.a+'–'+x.b}))}
  return`<div class="ctl"><button data-by="line" aria-pressed="${stBy==='line'}">${_('Celé linie týmů')}</button><button data-by="name" aria-pressed="${stBy!=='line'}">${_('Podle jména')}</button></div>${chips(stK,'t',MET_T)+board(L,stK)}`}
function sRec(){const C=careers(),yl=Object.keys(years).map(Number),W=yl.flatMap(y=>winners(y).map((w,i)=>w&&({...w,y,d:years[y].r[i][1],g:years[y].r[i][0]}))).filter(Boolean);
  const top=(L,n=5)=>L.slice(0,n),li=(t,L,s)=>`<section class="rc"><h3>${_(t)}</h3><ol>${L.map(x=>`<li><b class="f">${x[0]}</b><div>${x[1]}<small>${x[2]}</small></div></li>`).join('')}</ol>${s?`<p>${s}</p>`:''}</section>`;
  const SR=Object.entries(C).flatMap(([i,l])=>{const m={};for(const e of l){const x=m[e.y]??={y:e.y,w:0,p:0,q:0,t:0,ct:null};x.w+=e.o.w;x.p+=e.o.p;x.q+=e.o.q;x.t+=e.o.t||0;if(e.o.ct!=null)x.ct=e.o.ct}return Object.values(m).map(x=>({i,...x,t:rnd(x.ct??x.t)}))}),sea=(k,fmt=v=>v)=>top([...SR].sort((a,b)=>b[k]-a[k]||a.y-b.y)).map(x=>[fmt(x[k]),drvA(x.i,x.y),seaBtn(x.y)]);
  let st=[],cur=null;for(const w of W){if(cur&&cur.i===w.i){cur.n++;cur.e=w}else{cur={i:w.i,n:1,s:w,e:w};st.push(cur)}}
  const ag=(L,r)=>top([...L].sort((a,b)=>r*(a.ag[2]-b.ag[2]))).map(x=>[x.ag[0],drvA(x.i,x.y),_('{0} let a {1} dní',x.ag[0],x.ag[1])+', '+esc(x.g?gp(x.g)+' ':'')+x.y]);
  const fw={};for(const w of W)if(!fw[w.i]&&D.drivers[w.i].b)fw[w.i]={...w,ag:age(D.drivers[w.i].b,w.d)};const lw=[...new Map(W.filter(w=>D.drivers[w.i].b).map(w=>[w.i,{...w,ag:age(D.drivers[w.i].b,w.d)}])).values()];
  const ch=champs().filter(c=>c.d&&D.drivers[c.d[0]].b).map(c=>{const Z=years[c.y],r=Z.r[Z.r.length-1];return{i:c.d[0],y:c.y,ag:age(D.drivers[c.d[0]].b,r[1])}}),fc=[...new Map([...ch].reverse().map(c=>[c.i,c])).values()];
  const pc=Object.entries(D.drivers).filter(([i,d])=>d.s>=20&&d.w).sort((a,b)=>b[1].w/b[1].s-a[1].w/a[1].s),no=Object.entries(D.drivers).filter(([,d])=>!d.w).sort((a,b)=>b[1].s-a[1].s),TR2=D.teams.filter(t=>t.g!=='indy').flatMap(t=>byT[t.i].map(r=>({t,r}))).sort((a,b)=>b.r.w-a.r.w||a.r.s-b.r.s);
  return`<div class="rcs">${li('Nejvíc výher v sezoně',sea('w'))}${li('Nejvíc pole position v sezoně',sea('q'))}${li('Nejvíc pódií v sezoně',sea('p'))}${li('Nejvíc bodů v sezoně',sea('t',nf))}${li('Nejdelší vítězná série',top(st.sort((a,b)=>b.n-a.n)).map(x=>[x.n,drvA(x.i,x.e.y),`${esc(gp(x.s.g))} ${x.s.y} – ${esc(gp(x.e.g))} ${x.e.y}`]),_('Počítají se po sobě jdoucí závody mistrovství světa.'))}${li('Nejvíc výher týmu v sezoně',top(TR2).map(x=>[x.r.w,`<a href="#${esc(x.t.i)}-${x.r.y}">${esc(x.r.n)} ${x.r.y}</a>`,_('ze {0} závodů',x.r.s)]))}${li('Nejmladší vítězové závodu',ag(Object.values(fw),1))}${li('Nejstarší vítězové závodu',ag(lw,-1))}${li('Nejmladší mistři světa',ag(fc,1),_('Věk v den posledního závodu sezony.'))}${li('Nejvyšší podíl výher',top(pc).map(([i,d])=>[Math.round(d.w/d.s*100)+' %',drvA(i),`${pl(d.w,'výhra','výhry','výher')}, ${pl(d.s,'start','starty','startů')}`]),_('Jezdci s nejméně 20 starty.'))}${li('Nejvíc startů bez výhry',top(no).map(([i,d])=>[d.s,drvA(i),pl(d.p,'pódium','pódia','pódií')]))}</div>`}
function bindStats(){
  $('stt0').addEventListener('click',e=>{const b=e.target.closest('button');if(b){stT=b.dataset.k;stAll=false;drawStats()}});
  $('stb').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset;
    if(x.s){pendR=x.r!=null?+x.r:null;location.hash='sezona-'+x.s}else if(x.m){stM=x.m;stAll=false;drawStats()}else if(x.t){stK=x.t;stAll=false;drawStats()}else if(x.by){stBy=x.by;drawStats()}else if(x.all){stAll=!stAll;drawStats()}})}
let pendR=null;

const go=(t,y,keep)=>{
  if(VIEW!=='team'){setView('team');keep=0;location.hash=t+'-'+(y||byK[t].b);scrollTo(0,0)}
  T=byK[t];const L=seasons(t);S=L.find(s=>s.y===y)||L[L.length-1];car=0;shot=0;
  try{history.replaceState(null,'','#'+t+'-'+S.y)}catch{}
  if(!keep)drawTeam();
  drawSeason();
};
const era=()=>T.e.find(e=>S.y>=e.a&&S.y<=e.b);
const range=e=>e.a===e.b?e.a:e.a+'–'+e.b;

function drawNow(){$('now').innerHTML=`<button data-home="teams">${_('Rodokmen týmů')}</button><button data-home="drivers">${_('Rodokmen jezdců')}</button><button data-home="season">${_('Sezony')}</button><button data-home="stats">${_('Statistiky')}</button><button data-home="mine">${_('Můj výběr')}${FAV.length?` (${FAV.length})`:''}</button>`+D.teams.filter(t=>t.g==='now').map(t=>`<button data-t="${esc(t.i)}">${tag(t.i,t.n)}${esc(t.n)}</button>`).join('');logos($('now'))}
function drawTeam(){
  $('tb0').innerHTML=tag(T.e[T.e.length-1].c,T.n)+'<small>'+_('Vlastní logo')+'</small>';
  $('chain').innerHTML=T.e.map((e,i)=>`<button data-y="${e.a}"><span>${tag(e.c,e.n,pal(e.c,e.b,T.co))}${esc(e.n)} ${range(e)}</span></button>`).join('');logos($('team'));
  $('tot').innerHTML=[['s',T.s,'závodů'],['w',T.w,'výher'],['k',T.kt,'titulů týmu'],['j',T.dt.length,'titulů jezdců']].map(([k,a,b])=>`<button data-k="${k}" aria-expanded="false" aria-controls="det"${a?'':' disabled'}><b class="f">${a}</b><span>${_(b)}</span></button>`).join('');detail(null);
  $('now').querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.t===T.i));
  const L=seasons(T.i);
  $('axis').innerHTML=T.e.map(e=>{const s=L.filter(r=>r.y>=e.a&&r.y<=e.b);const nm=s.length*44<e.n.length*9?'':'';return`<div class="era" style="width:${Math.max(s.length*44,Math.min(e.n.length*9+10,120))}px"><p title="${esc(e.n)}" style="border-color:${pal(e.c,e.b,T.co).h}"><span>${esc(e.n)}</span></p><div>${s.map(r=>{const o=+r.o||0;return`<button class="y${r.m?' m':''}" data-y="${r.y}" aria-label="${r.y}${o?', '+_('{0}. místo',o):''}"><i>${o?o+'.':''}</i><u style="background:${pal(r.c,r.y,T.co).h};height:${o?Math.max(4,46-o*4):2}px"></u><em>${r.y}</em></button>`}).join('')}</div></div>`}).join('');
}

// podrobnosti pod čísly týmu: závody, výhry, tituly
let open=null;
const yb=(y,t)=>`<button class="yb" data-y="${y}">${t||y}</button>`;
function detail(k){
  open=k;$('tot').querySelectorAll('button').forEach(b=>b.setAttribute('aria-expanded',b.dataset.k===k));
  $('det').hidden=!k;if(!k)return;
  const L=seasons(T.i),sum=(f)=>{const m={};for(const r of L)for(const o of r.d)if(f(o)){const x=m[o.i]??={n:0,y:[]};x.n+=f(o);x.y.push(r.y)}return Object.entries(m).sort((a,b)=>b[1].n-a[1].n)};
  const name=i=>esc(D.drivers[i].n),ppl=(l,one,few,many)=>`<ul class="ppl">${l.map(([i,x])=>`<li><b class="f">${x.n}</b><div><a href="#jezdec-${esc(i)}${x.y.includes(S.y)?'-'+S.y:x.y.length===1?'-'+x.y[0]:''}">${name(i)}</a><p>${x.y.map(y=>yb(y)).join('')}</p></div></li>`).join('')}</ul>`;
  const more=(l,n,html)=>html(l.slice(0,n))+(l.length>n?`<details><summary>${_('Dalších {0}',l.length-n)}</summary>${html(l.slice(n))}</details>`:'');
  const abbr=r=>D.rounds[r.y].map((g,i)=>[g,r.d.filter(o=>o.r[i]===1)]).filter(x=>x[1].length);
  let t='',b='';
  if(k==='k'){t='Tituly v Poháru konstruktérů';b=`<ul class="tl">${L.filter(r=>r.m).map(r=>`<li><button data-y="${r.y}"><b class="f">${r.y}</b><strong>${esc(r.k.map(c=>c.n).slice(0,2).join(', '))}</strong><span>${pl(r.w,'výhra','výhry','výher')}, ${pts(r.t)}<br>${r.d.filter(o=>o.w).map(o=>esc(D.drivers[o.i].l)).join(', ')||_('bez výhry')}</span></button></li>`).join('')}</ul>`}
  if(k==='j'){t='Mistři světa';const m=sum(o=>o.m?1:0);b=ppl(m)+`<h3>${_('Rok po roce')}</h3><ul class="tl">${L.flatMap(r=>r.d.filter(o=>o.m).map(o=>`<li><button data-y="${r.y}"><b class="f">${r.y}</b><strong>${name(o.i)}</strong><span>${esc(r.k.map(c=>c.n).slice(0,2).join(', '))}<br>${pl(o.w,'výhra','výhry','výher')}, ${pts(o.ct)}</span></button></li>`)).join('')}</ul>`}
  if(k==='w'){t='Kdo pro tým vyhrával';const w=L.filter(r=>r.w);b=more(sum(o=>o.w),8,ppl)+`<h3>${_('Vítězné závody podle sezon')}</h3>`+more([...w].reverse(),8,l=>`<ul class="ws">${l.map(r=>`<li>${yb(r.y)}<strong>${r.w}×</strong><span>${abbr(r).map(([g,d])=>`${esc(g)} <em>${d.map(o=>esc(D.drivers[o.i].l)).join(' / ')}</em>`).join(', ')}</span></li>`).join('')}</ul>`)}
  if(k==='s'){t='Závody podle jména týmu';b=`<ul class="tl">${T.e.map(e=>{const R=L.filter(r=>r.y>=e.a&&r.y<=e.b),s=f=>R.reduce((n,r)=>n+(r[f]||0),0);return`<li><button data-y="${e.a}"><b class="f">${s('s')}</b><strong>${esc(e.n)} ${range(e)}</strong><span>${pl(s('w'),'výhra','výhry','výher')}, ${pl(s('p'),'pódium','pódia','pódií')}, ${s('q')}× ${_('pole position')}</span></button></li>`}).join('')}</ul><h3>${_('Nejvíc startů za tým')}</h3>`+more(sum(o=>o.s),6,ppl)}
  $('det').innerHTML=`<div class="w"><div class="dh"><h2>${_(t)}</h2><button class="cl" data-x="1" aria-label="${_('Zavřít')}">×</button></div>${b}</div>`;
}
function drawSeason(){
  const L=seasons(T.i),i=L.indexOf(S),e=era();
  $('axis').querySelectorAll('.y').forEach(b=>{const c=+b.dataset.y===S.y;b.setAttribute('aria-current',c);if(c){const a=$('axis');a.scrollTo({left:b.offsetLeft-a.offsetLeft-a.clientWidth/2,behavior:'auto'})}});
  $('chain').querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-current',T.e[k]===e));
  $('yr').textContent=S.y;$('py').disabled=!i;$('ny').disabled=i===L.length-1;$('ys').textContent=_('Celá sezona')+' '+S.y;$('ys').href='#sezona-'+S.y;
  $('en').textContent=S.en.length>1?`${_('Vozy nasazovali:')} ${S.en.join(', ')}`:S.en[0];
  const n=NOTE[S.c+'-'+e.a];$('note').hidden=!n;$('note').innerHTML=n?`<b>${esc(e.n)} ${range(e)}.</b> ${esc(_(n))}`:'';
  const pos=S.o==null?(S.y<1958?'–':'–'):+S.o?S.o+'.':_('vyl.');
  $('num').innerHTML=[[pos,'Pohár konstr.',S.m],[S.t==null?'–':nf(S.t),'body'],[S.s,'závody'],[S.w,'výhry',S.w],[S.p,'pódia'],[S.q,'pole position']].map(([a,b,r])=>`<div${r?' class="r"':''}><dt>${_(b)}</dt><dd class="f">${a}</dd></div>`).join('');
  $('cars').hidden=S.k.length<2;
  $('cars').innerHTML=S.k.map((k,j)=>`<button data-j="${j}">${esc(k.n)}</button>`).join('');
  // začít vozem, který má fotku
  car=Math.max(0,S.k.findIndex(k=>k.ph.length));
  drawCar();drawDrivers();drawResults();
  $('tn').textContent=T.n;pageStar('tst','t:'+T.i);$('et').innerHTML=tag(S.c,S.n,theme());logos($('et'));
}

function drawCar(){
  const k=S.k[car],sp=D.specs[k.i]||{};shot=0;
  $('cars').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===car));
  $('cn').textContent=k.n;$('sn').textContent=k.n;
  $('spec').innerHTML=[['Motor',k.e.join('; ')],['Konstruktéři vozu',(sp.ds||[]).join(', ')],['Šasi',sp.cs],['Převodovka',sp.gb],['Výkon',sp.pw],['Hmotnost',sp.wt],['Rozvor',sp.wb],['Pneumatiky',k.t.join(', ')]].filter(r=>r[1]).map(([a,b])=>`<div><dt>${_(a)}</dt><dd>${esc(spx(b))}</dd></div>`).join('');
  $('wk').hidden=!sp.wk;if(sp.wk)$('wk').href=wl('en',sp.wk);
  list=k.ph;
  $('st').innerHTML=list.length?list.map((p,j)=>`<button data-j="${j}" aria-label="${_('Fotka')} ${j+1}"><img data-p="${p}" alt="${esc(k.n)}, ${_('Fotka')} ${j+1}"></button>`).join(''):`<div class="no"><span class="f">${esc(k.n)}</span><p>${_(_('Volně šiřitelná fotka vozu není k dispozici.'))} <a href="https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(k.n)}" target="_blank" rel="noopener">${_('Hledat na Wikimedia Commons')}</a></p></div>`;
  $('th').innerHTML=list.length>1?list.map((p,j)=>`<button data-j="${j}" aria-label="${_('Fotka')} ${j+1}"><img data-p="${p}" alt=""></button>`).join(''):'';
  $('st').scrollLeft=0;$('gp').hidden=$('gn').hidden=list.length<2;
  fill($('st'),960);fill($('th'),320);mark();
}
const credit=id=>{const p=photos[id];return`<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.f.replace(/ /g,'_'))}" target="_blank" rel="noopener">${esc(p.f.replace(/\.\w+$/,''))}</a> · ${esc(p.a||_('autor neuveden'))} · ${esc(p.l)}`};
function mark(){$('cap').innerHTML=list.length?credit(list[shot]):'';$('th').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-current',j===shot))}
const slide=j=>{if(!list.length)return;shot=(j+list.length)%list.length;$('st').scrollTo({left:shot*$('st').clientWidth,behavior:'auto'});mark();if($('lb').open)big()};
async function big(){const id=list[shot];$('lt').innerHTML=credit(id);const u=await src(id,1600);if(list[shot]===id)$('li').innerHTML=`<img src="${u}" alt="${esc(S.k[car].n)}">`}

function drawDrivers(){
  $('dh').textContent=`${_('Jezdci')} ${S.n} ${S.y}`;
  $('dl').innerHTML=S.d.map(o=>{const d=D.drivers[o.i];
    const st=[pl(o.s,'start','starty','startů'),o.w&&pl(o.w,'výhra','výhry','výher'),o.p&&pl(o.p,'pódium','pódia','pódií'),o.q&&o.q+'× '+_('pole position'),o.b&&!o.w&&_('nejlépe {0}. místo',o.b),pts(o.t)].filter(Boolean).join(', ');
    const ca=[pl(d.s,'start','starty','startů'),d.w&&pl(d.w,'výhra','výhry','výher'),d.t&&pl(d.t,'titul','tituly','titulů')].filter(Boolean).join(', ');
    return`<article class="d${o.m?' m':''}"><label class="ph" data-d="${esc(o.i)}"><span class="f">${esc(o.n||d.a||'')}</span><small>${_('Přidat fotku')}</small><input type="file" accept="image/*" aria-label="${_('Přidat fotku')}: ${esc(d.n)}"></label><div><h3><small>${esc(d.f)} · ${esc(d.c)}</small><a href="#jezdec-${esc(o.i)}-${S.y}">${esc(d.l)}</a></h3>${o.m?`<p><span class="k">${_('Mistr světa')}</span></p>`:o.c?`<p>${+o.c?_('{0}. v šampionátu',o.c):_('Vyloučen ze šampionátu')}</p>`:''}<p>${st}</p><p class="c">${_('Kariéra:')} ${ca}<br>${d.b?'* '+d.b.slice(0,4):''}${d.x?' † '+d.x.slice(0,4):''}${o.e?'<br>'+_('Tým')+': '+esc(o.e.join(', ')):''}</p>${d.k?`<p><a href="${esc(wl(d.k[0],d.k[1]))}" target="_blank" rel="noopener">${_('Profil a fotky na Wikipedii')}</a></p>`:''}<p><a href="#jezdec-${esc(o.i)}-${S.y}">${_('Stránka jezdce')}</a></p></div></article>`}).join('');
  $('dl').querySelectorAll('.ph').forEach(async l=>{const u=await getDriverImg(l.dataset.d);if(u&&l.isConnected)put(l,u)});
}
const put=(l,u)=>{l.querySelector('img')?.remove();const i=new Image;i.decoding='async';i.loading='lazy';i.alt='';i.onerror=()=>{i.remove();l.classList.remove('has');l.querySelector('small').textContent=_('Přidat fotku')};i.src=u;l.classList.add('has');l.querySelector('small').textContent=_('Změnit');l.prepend(i)};

function drawResults(){
  const R=D.rounds[S.y],c=v=>v===''?'x':v===1?'w1':v<=3?'p1':v<=10&&typeof v==='number'?'b1':typeof v==='number'?'':'x';
  const sum=rnd(S.d.reduce((a,o)=>a+(o.t||0),0));
  $('tb').innerHTML=`<thead><tr><th></th>${R.map(r=>`<th scope="col">${esc(r)}</th>`).join('')}<th scope="col" class="pts">${_('Body')}</th></tr></thead><tbody>${S.d.map(o=>`<tr><th scope="row"><a href="#jezdec-${esc(o.i)}-${S.y}">${esc(D.drivers[o.i].l)}</a></th>${o.r.map(v=>`<td class="${c(v)}">${esc(v)}</td>`).join('')}<td class="pts">${nf(o.t)}</td></tr>`).join('')}</tbody>${S.d.length>1?`<tfoot><tr><th scope="row">${_('Celkem')}</th><td class="x" colspan="${R.length}"></td><td class="pts">${nf(sum)}</td></tr></tfoot>`:''}`;
}

const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function drawPick(){
  const q=fold($('q').value.trim());
  const G=[['now','Současné týmy'],['old','Historické týmy'],['indy','Jen závod Indianapolis 500 (1950–1960)']];
  const F=q?find(D.teams,q,t=>t.n+' '+t.e.map(e=>e.n).join(' ')):D.teams;const h=G.map(([g,n])=>{const l=F.filter(t=>t.g===g);
    return l.length?`<h2>${_(n)}</h2><div>${l.map(t=>`<button data-t="${esc(t.i)}">${tag(t.e[t.e.length-1].c,t.n)}<b>${esc(t.n)}</b><span>${t.a===t.b?t.a:t.a+'–'+t.b}${t.w?', '+pl(t.w,'výhra','výhry','výher'):''}</span>${t.e.length>1?`<span>${t.e.map(e=>esc(e.n)).join(' → ')}</span>`:''}</button>`).join('')}</div>`:''}).join('');
  $('pl').innerHTML=h||'<p>'+_('Žádný tým neodpovídá. Zkuste jiné jméno.')+'</p>';logos($('pl'));
}

const step=n=>{const L=seasons(T.i),s=L[L.indexOf(S)+n];if(s)go(T.i,s.y,1)};
const parse=h=>{const m=/^#?(.+)-(\d{4})$/.exec(h||'');return m&&byK[m[1]]?[m[1],+m[2]]:null};

function bind(){
  const on=(id,f)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b)f(b)});
  on('now',b=>b.dataset.home==='stats'?stats(1):b.dataset.home==='season'?season(VIEW==='team'?S.y:VIEW==='driver'?dy:sy||Y1,1):b.dataset.home?home(1,b.dataset.home):go(b.dataset.t));on('brand',()=>home(1));
  on('more',()=>{if(mode==='drivers')dN+=100;else allOld=!allOld;drawTree()});
  on('df',b=>{dF=b.dataset.f;dQ=$('dq').value='';dN=60;drawDrv()});
  $('dq').addEventListener('input',()=>{dQ=$('dq').value;dN=60;drawDrv()});$('ds').addEventListener('change',()=>{dS=$('ds').value;drawDrv()});
  const dat=e=>{const s=e.target.closest?.('.seg[data-d]');if(!s)return null;const r=s.getBoundingClientRect(),p=PCS[s.dataset.d][s.dataset.q],x=p.x0+(e.clientX-r.left)/r.width*(p.x1-p.x0);return(p.it.find(i=>x<i.x1)||p.it[p.it.length-1]).e};on('find',()=>$('pick').click());
  const at=e=>{const s=e.target.closest?.('.seg');if(!s||s.dataset.d)return null;const r=s.getBoundingClientRect(),a=+s.dataset.a,b=+s.dataset.b;return[s,Math.min(b,Math.max(a,a+Math.floor((e.clientX-r.left)/r.width*(b-a+1))))]};
  $('tree').addEventListener('click',e=>{const sb=e.target.closest('[data-s]');if(sb){location.hash='sezona-'+sb.dataset.s+(sb.dataset.w?'-'+sb.dataset.w:'');return}if(e.target.closest('[data-d]')){const s=e.target.closest('.seg');if(s){const v=e.detail?dat(e):PCS[s.dataset.d][s.dataset.q].it[0].e;return go(v.r.l,v.y)}const n=e.target.closest('.nm');if(n)location.hash='jezdec-'+n.dataset.d;return}
    const x=at(e);if(x)return go(x[0].dataset.t,e.detail?x[1]:+x[0].dataset.a);const b=e.target.closest('.nm');if(b)go(b.dataset.t)});
  $('tree').addEventListener('pointermove',e=>{const x=e.pointerType==='mouse'&&at(e),t=$('tip');t.hidden=!x;const v=!x&&e.pointerType==='mouse'&&dat(e);if(v)t.hidden=false;if(x||v){if(v)t.textContent=`${v.r.n} ${v.y}${+v.o.c?' · '+_('{0}. v šampionátu',v.o.c):''} · ${pts(v.o.t)}`;else{const r=byT[x[0].dataset.t].find(r=>r.y===x[1]);t.textContent=`${r.n} ${r.y}${+r.o?' · '+_('{0}. místo',r.o):''}${r.t!=null?' · '+pts(r.t):''}`}t.style.left=Math.min(innerWidth-t.offsetWidth-8,e.clientX+14)+'px';t.style.top=e.clientY+18+'px'}});
  $('tree').addEventListener('pointerleave',()=>{$('tip').hidden=true});
  $('zr').addEventListener('input',()=>{const f=fitPx();zoomSoon(f*(MAXPX/f)**($('zr').value/100))});
  on('zi',()=>zoom(curPx()*1.4));on('zo',()=>zoom(curPx()/1.4));on('zf',()=>zoom(0));
  const tr=$('tree');
  tr.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom(curPx()*Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.006),e.clientX)},{passive:false});
  let pin=null;const gap=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
  tr.addEventListener('touchstart',e=>{if(e.touches.length===2){pin={g:gap(e),px:curPx()};e.preventDefault()}},{passive:false});
  tr.addEventListener('touchmove',e=>{if(pin&&e.touches.length===2){e.preventDefault();zoomSoon(pin.px*gap(e)/pin.g,(e.touches[0].clientX+e.touches[1].clientX)/2)}},{passive:false});
  tr.addEventListener('touchend',e=>{if(e.touches.length<2)pin=null});
  let dr=null,moved=false;
  tr.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'&&e.button===0&&e.target.closest('.trk'))dr={x:e.clientX,s:tr.scrollLeft}});
  addEventListener('pointermove',e=>{if(!dr)return;const d=e.clientX-dr.x;if(!moved&&Math.abs(d)>5){moved=true;tr.classList.add('drag')}if(moved){tr.scrollLeft=dr.s-d;$('tip').hidden=true}});
  addEventListener('pointerup',()=>{dr=null;tr.classList.remove('drag')});
  tr.addEventListener('click',e=>{if(moved){e.stopImmediatePropagation();e.preventDefault();moved=false}},true);
  let rw=innerWidth;addEventListener('resize',()=>{if(HOME()&&innerWidth!==rw){rw=innerWidth;drawTree()}});on('axis',b=>go(T.i,+b.dataset.y,1));on('chain',b=>go(T.i,+b.dataset.y,1));
  on('tot',b=>detail(open===b.dataset.k?null:b.dataset.k));on('det',b=>{if(b.dataset.x){const k=open;detail(null);$('tot').querySelector(`[data-k=${k}]`).focus()}else if(b.dataset.y){go(T.i,+b.dataset.y,1);$('sea').scrollIntoView({block:'start'})}});
  on('cars',b=>{car=+b.dataset.j;drawCar()});on('th',b=>slide(+b.dataset.j));
  on('st',b=>{shot=+b.dataset.j;mark();$('lb').showModal();big()});
  on('py',()=>step(-1));on('ny',()=>step(1));on('gp',()=>slide(shot-1));on('gn',()=>slide(shot+1));
  on('lp',()=>slide(shot-1));on('ln',()=>slide(shot+1));on('lc',()=>$('lb').close());
  on('pick',()=>{$('q').value='';drawPick();$('pd').showModal();$('q').focus()});on('pc',()=>$('pd').close());
  on('pl',b=>{$('pd').close();go(b.dataset.t);scrollTo(0,0)});
  $('q').addEventListener('input',drawPick);
  $('pd').addEventListener('click',e=>{if(e.target===$('pd'))$('pd').close()});
  on('im',()=>{$('is').textContent='';saved();$('id').showModal()});on('ic',()=>$('id').close());
  $('if').addEventListener('change',e=>{const f=[...e.target.files];e.target.value='';if(f.length)importFiles(f)});
  $('il').addEventListener('click',async e=>{const b=e.target.closest('button');if(b){await delOwn(b.dataset.id);repaint();saved()}});
  $('lf').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(f?.type.startsWith('image/')){await setOwn('logo:'+T.e[T.e.length-1].c,f);repaint()}});
  addEventListener('dragover',e=>e.preventDefault());
  addEventListener('drop',e=>{e.preventDefault();const f=[...e.dataTransfer.files],l=e.target.closest?.('.d')?.querySelector('.ph');if(l&&f.length===1&&f[0].type.startsWith('image/')){setOwn(l.dataset.d,f[0]).then(()=>put(l,own[l.dataset.d]));return}if(f.length){if(!$('id').open)$('id').showModal();importFiles(f)}});
  let tm;$('st').addEventListener('scroll',()=>{clearTimeout(tm);tm=setTimeout(()=>{const j=Math.round($('st').scrollLeft/$('st').clientWidth);if(j!==shot&&j<list.length){shot=j;mark()}},90)});
  $('dl').addEventListener('change',e=>{const f=e.target.files?.[0],l=e.target.closest('.ph');if(f&&f.type.startsWith('image/'))setOwn(l.dataset.d,f).then(()=>put(l,own[l.dataset.d]));e.target.value=''});
  addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'||e.altKey||e.ctrlKey||e.metaKey||$('pd').open||$('id').open||HOME())return;if(VIEW==='stats')return;if(VIEW==='driver'){e.preventDefault();return dstep(e.key==='ArrowLeft'?-1:1)}if(VIEW==='season'){if(/^(INPUT|SELECT)$/.test(document.activeElement?.tagName))return;const n=sy+(e.key==='ArrowLeft'?-1:1);if(years?.[n]){e.preventDefault();season(n,1,shi)}return}const n=e.key==='ArrowLeft'?-1:1;e.preventDefault();if($('lb').open||document.activeElement?.closest?.('#gal,#th'))slide(shot+n);else step(n)});
  addEventListener('hashchange',()=>{if(location.hash==='#statistiky'){if(VIEW!=='stats')stats();return}if(VIEW==='stats')return route();const z=sez();if(z){if(VIEW!=='season'||+z[1]!==sy||(z[2]||null)!==shi&&z[2])route();return}if(VIEW==='season')return route();const p=parse(location.hash);if(p){if(VIEW!=='team'||p[0]!==T.i||p[1]!==S.y)go(...p);return}const dp=parseDrv(location.hash);if(dp){if(VIEW!=='driver'||dp[0]!==did||(dp[1]&&dp[1]!==dy))driver(...dp);return}const m=location.hash==='#jezdci'?'drivers':location.hash==='#muj-vyber'?'mine':'teams';if(!HOME()||m!==mode)route()});
}

(async()=>{
  try{
    const [base,rows,ph]=await Promise.all([load('data/base.json'),load('data/seasons.json'),load('data/photos.json')]);
    D={...base[0],teams:base[1],drivers:Object.fromEntries(base[2])};
    D.specs=Object.fromEntries(base[3]);
    photos=Object.fromEntries(ph.map(p=>[p.i,p]));
    Y1=Math.max(...rows.map(r=>r.y));NY=Y1-Y0+1;document.documentElement.style.setProperty('--dec',1000/NY+'%');
    byK=Object.fromEntries(D.teams.map(t=>[t.i,t]));byT={};for(const r of rows)(byT[r.l]??=[]).push(r);
    let lg;try{lg=localStorage.getItem('f1-lang')}catch{}
    $('lang').innerHTML=Object.entries(LANGS).map(([k,n])=>`<option value="${k}">${n}</option>`).join('');$('lang').onchange=()=>setLang($('lang').value);
    await setLang(lg||(navigator.languages||[]).map(l=>l.slice(0,2)).find(l=>LANGS[l])||'cs',1);
    drawNow();
    if(HOSTED)try{for(const f of await load('data/vlastni.json'))for(const id of match(f)||[])shared[id]='vlastni/'+encodeURIComponent(f)}catch{}
    bind();bindSea();bindDrv();bindMine();bindStats();
    route();
  }catch(e){console.error(e);$('tree').textContent=_('Data se nepodařilo načíst. Zkuste stránku obnovit.')}
})();
}
