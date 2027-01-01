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
const repaint=()=>{drawNow();if(HOME())drawTree();else if(VIEW==='season')drawSea();else if(VIEW==='live')drawLive();else if(VIEW==='settings')drawSettings();else if(VIEW==='driver')driver(did,dy);else if(VIEW==='stats')drawStats();else if(VIEW==='circuits')drawCircuits();else{drawTeam();drawSeason()}};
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
const setView=v=>{VIEW=v;$('home').hidden=v!=='home';$('season').hidden=v!=='season';$('live').hidden=v!=='live';$('settings').hidden=v!=='settings';$('dp').hidden=v!=='driver';$('stats').hidden=v!=='stats';$('circuits').hidden=v!=='circuits';$('setbtn')?.setAttribute('aria-current',v==='settings');if(v!=='team')$('det').hidden=true;for(const i of['team','tl','main'])$(i).hidden=v!=='team';$('tip').hidden=true;if(v!=='season'&&play)stopPlay();if(v!=='live'&&lvTick){clearInterval(lvTick);lvTick=0}};
function runs(t){const out=[];for(const r of seasons(t.i)){const l=out[out.length-1];if(l&&l.c===r.c&&r.y===l.b+1){l.b=r.y;l.r.push(r)}else out.push({c:r.c,n:r.n,a:r.y,b:r.y,r:[r]})}return out}
const pc=y=>(y-Y0)/NY*100;
function line(t,px,mc){const R=runs(t),L=seasons(t.i);
  const segs=R.map(e=>{const n=e.r.length,st=k=>e.r.map((r,i)=>{const p=pal(r.c,r.y,t.co);return`${p[k]} ${i/n*100}% ${(i+1)/n*100}%`}).join(','),w=n*px,code=TAG[e.c]?.[0]||'';
    const tx=e.n.length*8.6+20<w?e.n:code&&w>46?code:'';
    return`<button class="seg" data-t="${esc(t.i)}" data-a="${e.a}" data-b="${e.b}" style="left:${pc(e.a)}%;width:${n/NY*100}%;background:linear-gradient(90deg,${st('s')}) 0 100%/100% 7px no-repeat,linear-gradient(90deg,${st('m')})" title="${esc(e.n)} ${range(e)}" aria-label="${esc(e.n)} ${range(e)}">${tx?`<span>${esc(tx)}</span>`:''}</button>`}).join('');
  const ti=L.filter(r=>r.m).map(r=>`<i class="ti" style="left:${pc(r.y+.5)}%"></i>`).join('');
  return`<div class="row${mc?' mrow':''}"${mc?` data-sec="${esc(mc.sec)}" data-key="${esc(mc.key)}"`:''}><div class="nmc"${mc?' draggable="true"':''}>${mineCtrl(mc)}<button class="nm" data-t="${esc(t.i)}">${tag(t.e[t.e.length-1].c,t.n)}<b>${esc(t.n)}</b><small>${pl(L.length,'sezona','sezony','sezon')}</small></button>${star('t:'+t.i,t.n,mc?.sec)}</div><div class="trk"><i class="ln" style="left:${pc(t.a)}%;width:${(t.b-t.a+1)/NY*100}%"></i>${segs}${ti}${t.e.length>1?`<p style="right:${100-pc(t.b+1)}%">${t.e.map(e=>esc(e.n)).join(' → ')}</p>`:''}</div></div>`}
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
function dLine(id,px,mc){const d=D.drivers[id],l=careers()[id],P=PCS[id]=pieces(l),a=l[0].y,b=l[l.length-1].y;
  const cnt={};for(const e of l)cnt[e.r.c]=(cnt[e.r.c]||0)+e.o.s+.01;const mc0=Object.entries(cnt).sort((x,y)=>y[1]-x[1])[0][0],me=l.find(e=>e.r.c===mc0),mp=pal(mc0,me.y,me.co);
  const segs=P.map((s,q)=>{const w=s.x1-s.x0,st=k=>s.it.map(i=>`${pal(i.e.r.c,i.e.y,i.e.co)[k]} ${(i.x0-s.x0)/w*100}% ${(i.x1-s.x0)/w*100}%`).join(','),code=TAG[s.c]?.[0]||'',tx=s.n.length*8.6+20<w*px?s.n:code&&w*px>42?code:'',ys=s.it[0].e.y,ye=s.it[s.it.length-1].e.y,lb=`${s.n} ${ys===ye?ys:ys+'–'+ye}`;
    return`<button class="seg" data-d="${esc(id)}" data-q="${q}" style="left:${s.x0/NY*100}%;width:${w/NY*100}%;background:linear-gradient(90deg,${st('s')}) 0 100%/100% 7px no-repeat,linear-gradient(90deg,${st('m')})" aria-label="${esc(d.n)}, ${esc(lb)}">${tx?`<span>${esc(tx)}</span>`:''}</button>`}).join('');
  const ti=[...new Set(l.filter(e=>e.o.m).map(e=>e.y))].map(y=>`<i class="ti" style="left:${pc(y+.5)}%"></i>`).join('');
  const nm=P.map(s=>s.n).filter((n,i,x)=>n!==x[i-1]),side=a<1985?`left:${pc(a)}%`:`right:${100-pc(b+1)}%`;
  const bp=mode==='drivers'&&dS==='pts'?bestSeaPts(id):null;
  const st=bp?(bp.t?`max. ${pts(bp.t)} (${bp.y})`:pts(0)):[d.t&&pl(d.t,'titul','tituly','titulů'),d.w?pl(d.w,'výhra','výhry','výher'):pl(d.s,'start','starty','startů')].filter(Boolean).join(', ');
  return`<div class="row${mc?' mrow':''}"${mc?` data-sec="${esc(mc.sec)}" data-key="${esc(mc.key)}"`:''}><div class="nmc"${mc?' draggable="true"':''}>${mineCtrl(mc)}<button class="nm" data-d="${esc(id)}">${`<span class="tag" style="--b:${mp.m};--s:${mp.s};color:${mp.o}" aria-hidden="true"><i>${esc(d.a||d.l.slice(0,3).toUpperCase())}</i></span>`}<b>${esc(d.n)}</b><small>${st}</small></button>${star('d:'+id,d.n,mc?.sec)}</div><div class="trk"><i class="ln" style="left:${pc(a)}%;width:${(b-a+1)/NY*100}%"></i>${segs}${ti}<p style="${side}">${nm.map(esc).join(' → ')}</p></div></div>`}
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
const LOCALE={cs:'cs_CZ',en:'en_US',de:'de_DE',es:'es_ES',fr:'fr_FR'};
function statics(){if(!STAT.length){const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();)if(n.data.trim()&&!/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)&&n.parentNode.id!=='lang')STAT.push([n,null,n.data]);
    for(const e of document.body.querySelectorAll('[aria-label],[placeholder]'))for(const k of['aria-label','placeholder'])if(e.hasAttribute(k))STAT.push([e,k,e.getAttribute(k)]);
    for(const e of document.head.querySelectorAll('meta[name=description],meta[property="og:title"],meta[property="og:description"],meta[name="twitter:title"],meta[name="twitter:description"]'))if(e.hasAttribute('content'))STAT.push([e,'content',e.getAttribute('content')]);
    STAT.push([document,'title',document.title])}
  for(const[n,k,s]of STAT){const t=s.replace(/\S[\s\S]*\S|\S/,m=>_(m.replace(/\s+/g,' ')));if(n===document)document.title=t;else if(k)n.setAttribute(k,t);else n.data=t}}
async function setLang(l,first){
  if(!LANGS[l])l='cs';let d={};if(l!=='cs')try{d=await load(`lang/${l}.json`)}catch{l='cs'}
  LANG=l;TR=d;document.documentElement.lang=l;$('lang').value=l;try{localStorage.setItem('f1-lang',l)}catch{}
  const ogLoc=document.head.querySelector('meta[property="og:locale"]');if(ogLoc)ogLoc.setAttribute('content',LOCALE[l]||'cs_CZ');
  const siteOrigin=location.protocol==='file:'?'https://f1tree.kubiv.cz':location.origin;
  const urlLang=siteOrigin+'/'+(l==='cs'?'':'?lang='+l);
  const can=document.head.querySelector('link[rel=canonical]');if(can)can.setAttribute('href',urlLang);
  const ogUrl=document.head.querySelector('meta[property="og:url"]');if(ogUrl)ogUrl.setAttribute('content',urlLang);
  if(!first&&location.search.includes('lang='))try{const u=new URL(location.href);if(l==='cs')u.searchParams.delete('lang');else u.searchParams.set('lang',l);history.replaceState(null,'',u.pathname+u.search+u.hash)}catch{}
  statics();if(first)return;
  const y=scrollY;drawNow();if(VIEW==='team'){const k=open;drawTeam();drawSeason();detail(k)}else if(VIEW==='season'){const i=sr,s=[...sel];drawSea();sr=i;sel=s;drawProg()}else if(VIEW==='live'){drawLive()}else if(VIEW==='settings'){drawSettings()}else if(VIEW==='driver'){driver(did,dy)}else if(VIEW==='stats'){drawStats()}else if(VIEW==='circuits'){drawCircuits()}else home(0,mode);
  $('now').querySelectorAll('button').forEach(b=>b.dataset.home&&b.setAttribute('aria-current',VIEW==='home'?b.dataset.home===mode:b.dataset.home===(VIEW==='stats'?'stats':VIEW==='circuits'?'circuits':VIEW==='season'?'season':VIEW==='live'?'live':VIEW==='driver'?'drivers':'')));
  if($('id').open)saved();scrollTo(0,y)}
const parseDrv=h=>{let m=/^#?jezdec-(.+)-(\d{4})$/.exec(h||'');if(m&&D.drivers[m[1]])return[m[1],+m[2]];m=/^#?jezdec-(.+)$/.exec(h||'');return m?[m[1],0]:null};
const parseCk=h=>{if(h==='#okruhy')return'';const m=/^#?okruh-(.+)$/.exec(h||'');return m?m[1]:null};
const route=()=>{if(location.hash==='#statistiky')return stats();if(location.hash==='#aktualni-sezona')return liveHub();if(location.hash==='#nastaveni')return settings();const ck=parseCk(location.hash);if(ck!==null)return circuits(ck||null);const z=sez();if(z){const rm=/^zavod-(\d+)$/.exec(z[2]||'');if(rm)pendR=+rm[1]-1;return season(+z[1],0,D.drivers[z[2]]?z[2]:null)}const p=parse(location.hash),m=parseDrv(location.hash);if(p)return go(...p);if(m)return driver(...m);home(0,location.hash==='#jezdci'?'drivers':location.hash==='#muj-vyber'?'mine':'teams')};


// ---- můj výběr: vlastní sekce týmů a jezdců na společné ose, uložené v prohlížeči
let SECS=[],activeSec='';
const uid=()=>'s'+Math.random().toString(36).slice(2,8);
(function loadFav(){
  try{
    const raw=JSON.parse(localStorage.getItem('f1-fav'));
    if(Array.isArray(raw)){const items=raw.filter(x=>typeof x==='string');SECS=items.length?[{id:uid(),name:'',items}]:[]}
    else if(raw&&Array.isArray(raw.groups)){SECS=raw.groups.filter(g=>g&&Array.isArray(g.items)).map(g=>({id:String(g.id||uid()),name:String(g.name||''),items:g.items.filter(x=>typeof x==='string')}))}
  }catch{SECS=[]}
  activeSec=SECS[0]?.id||'';
})();
const isFav=k=>SECS.some(g=>g.items.includes(k));
const inSec=(k,sid)=>!!SECS.find(g=>g.id===sid)?.items.includes(k);
const favLen=()=>new Set(SECS.flatMap(g=>g.items)).size;
const star=(k,n,sid)=>`<button class="st" data-fav="${esc(k)}"${sid?` data-sec="${esc(sid)}"`:''} aria-pressed="${isFav(k)}" aria-label="${_('Můj výběr')}: ${esc(n)}" title="${_(isFav(k)?'Odebrat z výběru':'Přidat do výběru')}">${isFav(k)?'★':'☆'}</button>`;
const mineCtrl=mc=>mc?`<span class="mord"><button class="mv" data-mv="up" aria-label="${_('Posunout nahoru')}" title="${_('Posunout nahoru')}"${mc.idx===0&&mc.sIdx===0?' disabled':''}>▲</button><button class="mv" data-mv="down" aria-label="${_('Posunout dolů')}" title="${_('Posunout dolů')}"${mc.idx===mc.len-1&&mc.sIdx===mc.sLen-1?' disabled':''}>▼</button></span>`:'';
const saveFav=()=>{try{localStorage.setItem('f1-fav',JSON.stringify({v:2,groups:SECS}))}catch{}};
const favCount=()=>{const n=favLen(),b=$('now').querySelector('[data-home=mine]');if(b)b.textContent=_('Můj výběr')+(n?` (${n})`:'')};
const syncStars=k=>document.querySelectorAll('[data-fav]').forEach(b=>{if(b.dataset.fav===k){const f=isFav(k);b.setAttribute('aria-pressed',f);b.textContent=b.id?(f?'★ ':'☆ ')+_(f?'Ve výběru':'Do výběru'):f?'★':'☆'}});
function getTargetSec(sid){let g=SECS.find(x=>x.id===(sid||activeSec))||SECS[0];if(!g){g={id:uid(),name:'',items:[]};SECS.push(g)}activeSec=g.id;return g}
function addToSec(k,sid){const g=getTargetSec(sid);if(!g.items.includes(k))g.items.push(k);saveFav();favCount();syncStars(k);if(HOME()&&mode==='mine')drawMine()}
function togFav(k,sid){
  if(sid){const g=SECS.find(x=>x.id===sid);if(g){g.items=g.items.filter(x=>x!==k);if(SECS.length===1&&!g.name&&!g.items.length){SECS=[];activeSec=''}}}
  else if(isFav(k)){SECS.forEach(g=>{g.items=g.items.filter(x=>x!==k)});if(SECS.length===1&&!SECS[0].name&&!SECS[0].items.length){SECS=[];activeSec=''}}
  else{const g=getTargetSec();if(!g.items.includes(k))g.items.push(k)}
  saveFav();favCount();syncStars(k);if(HOME()&&mode==='mine')drawMine()}
const pageStar=(id,k)=>{const b=$(id),f=isFav(k);b.dataset.fav=k;b.setAttribute('aria-pressed',f);b.textContent=(f?'★ ':'☆ ')+_(f?'Ve výběru':'Do výběru')};
function syncSecSel(){
  const sel=$('msec');if(!sel)return;
  if(!SECS.some(g=>g.id===activeSec))activeSec=SECS[0]?.id||'';
  sel.hidden=SECS.length<2;
  sel.innerHTML=SECS.map((g,i)=>`<option value="${esc(g.id)}">${esc(g.name||_('Sekce {0}',i+1))}</option>`).join('');
  if(activeSec)sel.value=activeSec;
}
function moveItem(sid,key,dir){
  const si=SECS.findIndex(g=>g.id===sid);if(si<0)return;
  const g=SECS[si],ii=g.items.indexOf(key);if(ii<0)return;
  const ni=ii+dir;
  if(ni>=0&&ni<g.items.length){[g.items[ii],g.items[ni]]=[g.items[ni],g.items[ii]]}
  else if(dir<0&&si>0){g.items.splice(ii,1);const prev=SECS[si-1];prev.items=prev.items.filter(x=>x!==key);prev.items.push(key);activeSec=prev.id}
  else if(dir>0&&si<SECS.length-1){g.items.splice(ii,1);const next=SECS[si+1];next.items=next.items.filter(x=>x!==key);next.items.unshift(key);activeSec=next.id}
  else return;
  saveFav();drawMine();
}
function moveSec(sid,dir){
  const si=SECS.findIndex(g=>g.id===sid),ni=si+dir;
  if(si<0||ni<0||ni>=SECS.length)return;
  [SECS[si],SECS[ni]]=[SECS[ni],SECS[si]];saveFav();drawMine();
}
function delSec(sid){
  const g=SECS.find(x=>x.id===sid);if(!g)return;
  const rem=[...g.items];SECS=SECS.filter(x=>x.id!==sid);
  if(activeSec===sid)activeSec=SECS[0]?.id||'';
  saveFav();favCount();rem.forEach(syncStars);drawMine();
}
function dropItem(srcSec,key,dstSec,beforeKey,after){
  const sg=SECS.find(g=>g.id===srcSec),dg=SECS.find(g=>g.id===dstSec);
  if(!sg||!dg)return;
  sg.items=sg.items.filter(x=>x!==key);
  if(srcSec!==dstSec)dg.items=dg.items.filter(x=>x!==key);
  if(beforeKey&&beforeKey!==key){
    const idx=dg.items.indexOf(beforeKey);
    if(idx>=0)dg.items.splice(after?idx+1:idx,0,key);else dg.items.push(key);
  }else if(beforeKey===null){dg.items.unshift(key)}else{dg.items.push(key)}
  activeSec=dstSec;saveFav();favCount();drawMine();
}
function drawMine(){
  const px=curPx(),C=careers(),ax=axis(px);PCS={};
  syncSecSel();
  const valid=k=>k[0]==='t'?!!byK[k.slice(2)]:!!C[k.slice(2)];
  const body=SECS.map((g,si)=>{
    const items=g.items.filter(valid);
    const hdr=`<div class="msh"><input class="ms-name" value="${esc(g.name)}" placeholder="${esc(_('Sekce {0}',si+1))}" aria-label="${esc(_('Název sekce'))}" data-sec="${esc(g.id)}">${SECS.length>1?`<button type="button" data-sact="up" data-sec="${esc(g.id)}" aria-label="${esc(_('Posunout sekci nahoru'))}" title="${esc(_('Posunout sekci nahoru'))}"${si===0?' disabled':''}>↑</button><button type="button" data-sact="down" data-sec="${esc(g.id)}" aria-label="${esc(_('Posunout sekci dolů'))}" title="${esc(_('Posunout sekci dolů'))}"${si===SECS.length-1?' disabled':''}>↓</button>`:''}<button type="button" class="ms-del" data-sact="del" data-sec="${esc(g.id)}" aria-label="${esc(_('Smazat sekci'))}" title="${esc(_('Smazat sekci'))}">×</button></div>`;
    const rows=items.length?`${ax}${items.map((k,ii)=>{const mc={sec:g.id,key:k,idx:ii,len:items.length,sIdx:si,sLen:SECS.length};return k[0]==='t'?line(byK[k.slice(2)],px,mc):dLine(k.slice(2),px,mc)}).join('')}`:`<div class="ms-empty" data-sec="${esc(g.id)}">${_('Přetáhněte sem tým nebo jezdce, nebo je přidejte nahoře.')}</div>`;
    return`<div class="msec" data-sec="${esc(g.id)}">${hdr}${rows}</div>`;
  }).join('');
  $('tree').innerHTML=SECS.length?`<div class="in">${body}</div>`:`<div class="em"><b class="f">${_('Zatím tu nic není')}</b><p>${_('Napište jméno do pole nahoře, nebo klepněte na hvězdičku u týmu či jezdce v rodokmenech.')}</p><button data-ex="1">${_('Vložit ukázku: Ferrari, Alpine, Schumacher, Hamilton')}</button></div>`;
  $('mclr').hidden=!SECS.length;$('more').hidden=true;sizeTree(px);logos($('tree'))}
// hledání snese překlepy: 0 = přesně, 1 = zdvojená písmena, 2 a víc = počet překlepů, 99 = nic
const sq=s=>fold(s).replace(/(.)\1+/g,'$1');
function near(q,w,mx){let p=Array.from({length:w.length+1},(_x,i)=>i);for(let i=1;i<=q.length;i++){const c=[i];for(let k=1;k<=w.length;k++)c[k]=Math.min(p[k]+1,c[k-1]+1,p[k-1]+(q[i-1]===w[k-1]?0:1));if(Math.min(...c)>mx)return 99;p=c}return Math.min(...p.slice(Math.max(0,q.length-mx)))}
function hit(q,t){if(fold(t).includes(fold(q)))return 0;const a=sq(q),b=sq(t);if(b.includes(a))return 1;const mx=a.length>6?2:a.length>3?1:0;return mx?Math.min(...b.split(/[^a-z0-9]+/).map(w=>w?near(a,w,mx):99))+1:99}
// nejlepší shody; překlepy se berou, jen když není nic přesnějšího
function find(L,q,txt){const R=L.map(x=>[hit(q,txt(x)),x]).filter(x=>x[0]<=3),b=Math.min(...R.map(x=>x[0]));return R.filter(x=>x[0]<=Math.max(b,1)).map(x=>x[1])}
let mi=-1,mres=[];
function suggest(){const q=$('mq').value.trim(),C=careers();mi=-1;$('ms').textContent='';
  mres=q.length<2?[]:find([...D.teams.map(t=>({k:'t:'+t.i,n:t.n,s:t.s,t:t.e.map(e=>e.n).join(' '),u:(t.e.length>1?t.e.map(e=>e.n).join(' → ')+', ':'')+t.a+'–'+t.b,g:tag(t.e[t.e.length-1].c,t.n)})),...Object.entries(D.drivers).filter(([i])=>C[i]).map(([i,d])=>({k:'d:'+i,n:d.n,s:d.s,t:d.n,u:C[i][0].y+'–'+C[i][C[i].length-1].y+', '+[...new Set(C[i].map(e=>e.r.n))].slice(0,4).join(', '),g:''}))],q,x=>x.t).sort((x,y)=>hit(q,x.t)-hit(q,y.t)||fold(y.n).startsWith(fold(q))-fold(x.n).startsWith(fold(q))||y.s-x.s).slice(0,8);
  $('ml').innerHTML=mres.map((x,i)=>`<button type="button" role="option" id="mo${i}" data-i="${i}" aria-selected="false">${x.g}<b>${esc(x.n)}</b><small>${esc(x.u)}</small>${(activeSec?inSec(x.k,activeSec):isFav(x.k))?'<span>★</span>':''}</button>`).join('');
  $('ml').hidden=!mres.length;$('mq').setAttribute('aria-expanded',!!mres.length);if(q.length>1&&!mres.length)$('ms').textContent=_('Žádný tým ani jezdec neodpovídá.')}
function takeMine(i){const x=mres[i];if(!x)return;addToSec(x.k,activeSec);$('mq').value='';suggest();$('mq').focus()}
function bindMine(){
  addEventListener('click',e=>{const b=e.target.closest?.('[data-fav]');if(b){e.stopPropagation();togFav(b.dataset.fav,b.dataset.sec)}},true);
  $('mq').addEventListener('input',suggest);
  $('mq').addEventListener('keydown',e=>{if(e.key==='Escape'){$('ml').hidden=true;return}if(e.key!=='ArrowDown'&&e.key!=='ArrowUp'||!mres.length)return;e.preventDefault();mi=(mi+(e.key==='ArrowDown'?1:-1)+mres.length)%mres.length;$('ml').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-selected',i===mi));$('mq').setAttribute('aria-activedescendant','mo'+mi)});
  $('ml').addEventListener('click',e=>{const b=e.target.closest('button');if(b)takeMine(+b.dataset.i)});
  $('mf').addEventListener('submit',e=>{e.preventDefault();suggest0()});
  const suggest0=()=>{const i=mi;if(!mres.length)suggest();takeMine(Math.max(0,i))};
  $('msec').addEventListener('change',()=>{activeSec=$('msec').value;if($('mq').value.trim().length>=2)suggest()});
  $('madd').onclick=()=>{const g={id:uid(),name:'',items:[]};SECS.push(g);activeSec=g.id;saveFav();drawMine();const inp=$('tree').querySelector(`.ms-name[data-sec="${g.id}"]`);if(inp){inp.focus();inp.scrollIntoView({block:'nearest',inline:'start'})}};
  $('mclr').onclick=()=>{const prev=[...new Set(SECS.flatMap(g=>g.items))];SECS=[];activeSec='';saveFav();favCount();prev.forEach(syncStars);drawMine()};
  const tr=$('tree');
  tr.addEventListener('click',e=>{
    if(e.target.closest('[data-ex]')){const alp=D.teams.find(t=>t.e.some(x=>x.c==='benetton')).i;SECS=[{id:uid(),name:_('Týmy'),items:['t:ferrari','t:'+alp]},{id:uid(),name:_('Jezdci'),items:['d:michael-schumacher','d:lewis-hamilton']}];activeSec=SECS[0].id;saveFav();favCount();drawMine();return}
    const mv=e.target.closest('[data-mv]');if(mv){e.stopPropagation();const r=mv.closest('.mrow');if(r)moveItem(r.dataset.sec,r.dataset.key,mv.dataset.mv==='up'?-1:1);return}
    const sa=e.target.closest('[data-sact]');if(sa){e.stopPropagation();const a=sa.dataset.sact,sid=sa.dataset.sec;if(a==='up')moveSec(sid,-1);else if(a==='down')moveSec(sid,1);else if(a==='del')delSec(sid);return}
  });
  tr.addEventListener('input',e=>{const inp=e.target.closest('.ms-name');if(!inp)return;const g=SECS.find(x=>x.id===inp.dataset.sec);if(!g)return;g.name=inp.value;saveFav();const opt=$('msec').querySelector(`option[value="${g.id}"]`);if(opt)opt.textContent=g.name||_('Sekce {0}',SECS.indexOf(g)+1)});
  tr.addEventListener('focusin',e=>{const inp=e.target.closest('.ms-name');if(inp){activeSec=inp.dataset.sec;if($('msec').value!==activeSec)$('msec').value=activeSec}});
  let drag=null;
  const clearDrop=()=>tr.querySelectorAll('.drop-before,.drop-after,.drop-into').forEach(el=>el.classList.remove('drop-before','drop-after','drop-into'));
  tr.addEventListener('dragstart',e=>{
    const nmc=e.target.closest('.mrow .nmc');if(!nmc){return}
    const r=nmc.closest('.mrow');drag={sec:r.dataset.sec,key:r.dataset.key,el:r};
    e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',drag.key)}catch{}
    requestAnimationFrame(()=>r.classList.add('dragging'));
  });
  tr.addEventListener('dragover',e=>{
    if(!drag)return;e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='move';
    clearDrop();
    const r=e.target.closest('.mrow');
    if(r&&r!==drag.el){const bx=r.getBoundingClientRect();r.classList.add(e.clientY<bx.top+bx.height/2?'drop-before':'drop-after');return}
    const sc=e.target.closest('.msec');if(sc)sc.classList.add('drop-into');
  });
  tr.addEventListener('dragleave',e=>{if(drag&&!tr.contains(e.relatedTarget))clearDrop()});
  tr.addEventListener('drop',e=>{
    if(!drag)return;e.preventDefault();e.stopPropagation();
    const r=e.target.closest('.mrow');
    if(r&&r!==drag.el){const bx=r.getBoundingClientRect();dropItem(drag.sec,drag.key,r.dataset.sec,r.dataset.key,e.clientY>=bx.top+bx.height/2)}
    else{const sc=e.target.closest('.msec');if(sc){const onHdr=!!e.target.closest('.msh');dropItem(drag.sec,drag.key,sc.dataset.sec,onHdr?null:undefined,false)}}
    clearDrop();drag=null;
  });
  tr.addEventListener('dragend',()=>{clearDrop();if(drag?.el)drag.el.classList.remove('dragging');drag=null});
}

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
  sy=y;shi=hi||null;const Z=years[y],hasR=pendR!=null&&pendR>=0&&pendR<Z.r.length;sr=hasR?pendR:Math.max(0,Z.r.filter(r=>r[5]!=null).length-1);pendR=null;sall=false;
  $('now').querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.home==='season'));
  pick();drawSea();if(hasR)requestAnimationFrame(()=>$('rb')?.scrollIntoView({block:'center'}));else scrollTo(0,0)}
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
  $('rb').innerHTML=`<h3>${sr+1}. ${esc(gp(r[0]))}</h3><p>${dstr(r[1])}, <a href="#okruh-${esc(ckSlug(r[2]))}">${esc(r[2])}</a>${r[5]?', '+pl(r[5],'kolo','kola','kol'):''}</p><p>${_('Pole position:')} ${nm(r[3])}<br>${_('Nejrychlejší kolo:')} ${nm(r[4])}</p>${R.length?`<ol>${R.map(x=>`<li style="--c:${pal(x.a.r.c,sy,x.a.t.co).h}"${x.o.i===shi?' class="hi"':''}><i>${+x.v?x.v+'.':esc(x.v)}</i><button class="tx" data-d="${esc(x.o.i)}">${esc(D.drivers[x.o.i].n)}</button><button class="tx" data-l="${esc(x.a.t.i)}">${esc(x.a.r.n)}</button></li>`).join('')}</ol>`:'<p>'+_('Výsledky zatím nejsou k dispozici.')+'</p>'}`}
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


// ---- aktuální sezona: živý hub ve stylu F1 app (lokální F1DB + živé doplnění z Jolpica-F1)
let lvTab='overview',lvStand='d',lvRace=-1,lvRaceSub='race',lvTick=0;
const lvApi={ts:0,status:'local',schedule:null,rounds:{},quali:{}};
const LVT=[['overview','Přehled'],['standings','Pořadí'],['races','Závody'],['stats','Statistiky a forma']];
const LVSER=['#e10600','#338ced','#22c55e','#f59e0b','#c084fc'];

async function jFetch(path){
  const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),6000);
  try{
    const r=await fetch(`https://api.jolpi.ca/ergast/f1/${Y1}${path}`,{signal:ac.signal});
    if(!r.ok)return null;
    return await r.json();
  }catch{return null}finally{clearTimeout(tm)}
}
function matchJDriver(jd,A){
  if(!jd)return null;
  const cd=(jd.code||'').toUpperCase(),fn=fold(jd.familyName||'');
  for(const a of A)for(const o of a.r.d){
    const d=D.drivers[o.i];if(!d)continue;
    if(cd&&d.a&&d.a.toUpperCase()===cd)return o.i;
    if(fn&&fold(d.l)===fn)return o.i;
  }
  return null;
}
async function fetchLive(force){
  if(!force&&lvApi.ts&&Date.now()-lvApi.ts<300000)return;
  lvApi.status='loading';updateLivePill();
  const [sch,last]=await Promise.all([jFetch('.json?limit=40'),jFetch('/last/results.json')]);
  const races=sch?.MRData?.RaceTable?.Races;
  const lastR=last?.MRData?.RaceTable?.Races?.[0];
  if(races?.length){
    lvApi.schedule=Object.fromEntries(races.map(r=>[+r.round,r]));
    lvApi.status='live';lvApi.ts=Date.now();
  }else if(lastR){
    lvApi.status='live';lvApi.ts=Date.now();
  }else{
    lvApi.status='local';
  }
  if(lastR){lvApi.rounds[+lastR.round]=lastR}
  updateLivePill();
  if(VIEW==='live')drawLive();
}
async function fetchLiveRace(rndNum){
  if(lvApi.rounds[rndNum]&&lvApi.quali[rndNum])return;
  const [res,qua]=await Promise.all([
    lvApi.rounds[rndNum]?null:jFetch(`/${rndNum}/results.json`),
    lvApi.quali[rndNum]?null:jFetch(`/${rndNum}/qualifying.json`)
  ]);
  const r0=res?.MRData?.RaceTable?.Races?.[0],q0=qua?.MRData?.RaceTable?.Races?.[0];
  let ch=false;
  if(r0){lvApi.rounds[rndNum]=r0;ch=true}
  if(q0){lvApi.quali[rndNum]=q0;ch=true}
  if(ch&&VIEW==='live'&&lvTab==='races'&&lvRace===rndNum-1)drawLive();
}
function updateLivePill(){
  const el=$('lstat');if(!el)return;
  el.classList.toggle('ok',lvApi.status==='live');
  const sp=el.querySelector('span');
  if(lvApi.status==='loading')sp.textContent=_('Načítám živá data…');
  else if(lvApi.status==='live'){const t=new Date(lvApi.ts);sp.textContent=_('Živá data')+' · '+t.toLocaleTimeString(LANG,{hour:'2-digit',minute:'2-digit'})}
  else sp.textContent=_('Lokální data F1DB');
}
function liveCtx(){
  const Z=years[Y1],A=yrows(Y1),n=Z.r.length;
  const done=Z.r.filter(r=>r[5]!=null).length;
  const colOf=(c,co)=>pal(c,Y1,co).h;
  const drvTeam={};
  for(const a of A)for(const o of a.r.d){if(!drvTeam[o.i]||o.s>drvTeam[o.i].o.s)drvTeam[o.i]={a,o}}
  const dm={};
  Z.d.forEach((x,idx)=>{
    const id=x[0],dt=drvTeam[id],ptsVal=x[2][Math.max(0,done-1)]??0;
    let w=0,p=0,q=0,f=0,dnf=0,s=0,res=[];
    for(const a of A)for(const o of a.r.d)if(o.i===id){
      w+=o.w||0;p+=o.p||0;q+=o.q||0;f+=o.f||0;s+=o.s||0;
      o.r.forEach((v,ri)=>{if(v!==''&&v!=null)res[ri]=v;if(v==='DNF'||v==='NC'||v==='DSQ')dnf++});
    }
    const form=res.slice(0,done).filter(v=>v!==''&&v!=null).slice(-5);
    dm[id]={id,d:D.drivers[id],pos:+x[1]||idx+1,pts:rnd(ptsVal),cum:x[2],champ:!!x[3],team:dt?.a.r.n||'',teamId:dt?.a.t.i||'',code:dt?.a.r.c||'',col:dt?colOf(dt.a.r.c,dt.a.t.co):'#6b6b7a',w,p,q,f,dnf,s,res,form};
  });
  const drivers=Z.d.map(x=>dm[x[0]]).filter(Boolean);
  const teams=Z.t.map((x,idx)=>{
    const c=x[0].split('|')[0],a=A.find(z=>z.r.c===c),ptsVal=x[2][Math.max(0,done-1)]??0;
    const dnf=a?a.r.d.reduce((s,o)=>s+o.r.filter(v=>v==='DNF'||v==='NC'||v==='DSQ').length,0):0;
    return{key:x[0],c,name:Z.n[x[0]]||a?.r.n||c,lineId:a?.t.i||'',pos:+x[1]||idx+1,pts:rnd(ptsVal),cum:x[2],champ:!!x[3],col:a?colOf(a.r.c,a.t.co):'#6b6b7a',w:a?.r.w||0,p:a?.r.p||0,q:a?.r.q||0,f:a?.r.f||0,dnf,drvs:a?a.r.d.map(o=>D.drivers[o.i]?.l||o.i):[]};
  });
  const nowMs=Date.now();
  const races=Z.r.map((r,i)=>{
    const res=A.flatMap(a=>a.r.d.map(o=>({o,a,v:o.r[i]}))).filter(x=>x.v!==''&&x.v!=null).sort((a,b)=>(+a.v||999)-(+b.v||999));
    const win=res.find(x=>x.v===1);
    const sch=lvApi.schedule?.[i+1]||null;
    const iso=sch?.date?(sch.time?`${sch.date}T${sch.time}`:`${sch.date}T14:00:00Z`):`${r[1]}T14:00:00Z`;
    const ts=Date.parse(iso);
    return{idx:i,round:i+1,gpId:r[0],code:D.rounds[Y1]?.[i]||('R'+(i+1)),name:gp(r[0]),date:r[1],circuit:r[2],pole:r[3],fl:r[4],laps:r[5],completed:r[5]!=null||res.length>0,res,win,winCol:win?colOf(win.a.r.c,win.a.t.co):'#565664',sch,ts,upcoming:!(r[5]!=null||res.length>0)&&ts>nowMs};
  });
  const nextRace=races.find(r=>r.upcoming)||races.find(r=>!r.completed)||null;
  const lastRace=[...races].reverse().find(r=>r.completed)||null;
  return{Z,A,n,done,drivers,dm,teams,races,nextRace,lastRace};
}
const fBadge=v=>{
  const c=v===1?'w1':v<=3&&typeof v==='number'?'p1':v<=10&&typeof v==='number'?'b1':typeof v==='string'?'dnf':'';
  return`<i class="${c}">${esc(v)}</i>`;
};
async function liveHub(push){
  setView('live');if(push)location.hash='aktualni-sezona';
  $('now').querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.home==='live'));
  if(!years){$('lh').textContent=_('Načítám sezonu…');years=withAll(await load('data/years.json'))}
  if(VIEW!=='live')return;
  const Z=years[Y1],done=Z.r.filter(r=>r[5]!=null).length;
  if(lvRace<0||lvRace>=Z.r.length)lvRace=Math.max(0,done-1);
  drawLive();scrollTo(0,0);
  fetchLive(false);
  if(lvTab==='races')fetchLiveRace(lvRace+1);
  if(!ckMaps)Promise.all([loadCircuits(),loadCkMaps()]).then(()=>{if(VIEW==='live'&&lvTab==='overview')drawLive()});
}
function drawLive(){
  if(!years?.[Y1])return;
  const ctx=liveCtx(),leadT=ctx.teams[0],aLead=ctx.A.find(a=>a.r.c===leadT?.c)||ctx.A[0];
  const p=aLead?pal(aLead.r.c,Y1,aLead.t.co):{m:'#e10600',s:'#ffffff',o:'#ffffff',h:'#e10600',oh:'#ffffff'};
  const st=document.documentElement.style;
  for(const[k,v]of Object.entries({'--band':p.m,'--two':p.s,'--on':p.o,'--red':p.h,'--on2':p.oh}))st.setProperty(k,v);
  $('lh').textContent=_('Aktuální sezona')+' '+Y1;
  updateLivePill();
  // progress bar
  $('lprog').innerHTML=`<div class="lprog-t"><span>${_('Odjeto {0} z {1} závodů',ctx.done,ctx.n)}</span><span>${Math.round(ctx.done/Math.max(1,ctx.n)*100)} %</span></div><div class="lprog-bar">${ctx.races.map(r=>`<button type="button" data-lr="${r.idx}" class="${r.completed?'':'up'}" style="--c:${r.completed?r.winCol:''}" title="${r.round}. ${esc(r.name)}${r.win?' · '+esc(D.drivers[r.win.o.i].l):''}"></button>`).join('')}</div>`;
  // hero right card: upcoming countdown OR last race podium
  if(lvTick){clearInterval(lvTick);lvTick=0}
  if(ctx.nextRace){
    const r=ctx.nextRace;
    $('lhero').innerHTML=`<div class="lhero-card"><small>${_('Další závod')} · ${_('Kolo {0}',r.round)}</small><h2>${esc(r.name)}</h2><p>${dstr(r.date)} · ${esc(r.circuit)}</p><div class="lcd" id="lcd"></div></div>`;
    const tick=()=>{
      const diff=Math.max(0,r.ts-Date.now());
      const dd=Math.floor(diff/864e5),hh=Math.floor(diff%864e5/36e5),mm=Math.floor(diff%36e5/6e4),ss=Math.floor(diff%6e4/1e3);
      const html=[[dd,_('dní')],[hh,_('hod')],[mm,_('min')],[ss,_('s')]].map(([v,lb])=>`<div><b class="f">${String(v).padStart(2,'0')}</b><span>${lb}</span></div>`).join('');
      const el=$('lcd');if(el)el.innerHTML=html;
      const el2=$('ldash-cd');if(el2)el2.innerHTML=html;
    };
    tick();lvTick=setInterval(tick,1000);
  }else if(ctx.lastRace){
    const r=ctx.lastRace,pod=r.res.slice(0,3);
    $('lhero').innerHTML=`<div class="lhero-card"><small>${_('Poslední závod')} · ${_('Kolo {0}',r.round)}</small><h2>${esc(r.name)}</h2><p>${dstr(r.date)} · ${esc(r.circuit)}</p><div class="lpod-mini">${pod.map((x,i)=>`<button type="button" data-lr="${r.idx}" style="--c:${pal(x.a.r.c,Y1,x.a.t.co).h}"><em>${i+1}.</em><strong>${esc(D.drivers[x.o.i].l)}</strong><em>${esc(x.a.r.n)}</em></button>`).join('')}</div></div>`;
  }else{$('lhero').innerHTML=''}
  // KPI strip
  const d1=ctx.drivers[0],d2=ctx.drivers[1],t1=ctx.teams[0],t2=ctx.teams[1];
  const topW=[...ctx.drivers].sort((a,b)=>b.w-a.w||b.pts-a.pts)[0];
  const topQ=[...ctx.drivers].sort((a,b)=>b.q-a.q||b.pts-a.pts)[0];
  const topF=[...ctx.drivers].sort((a,b)=>b.f-a.f||b.pts-a.pts)[0];
  const uniqW=new Set(ctx.races.filter(r=>r.win).map(r=>r.win.o.i)).size;
  const uniqP=new Set(ctx.races.flatMap(r=>r.res.slice(0,3).map(x=>x.o.i))).size;
  const kpis=[
    d1&&{lb:_('Lídr jezdců'),val:d1.d.n,sub:`${pts(d1.pts)}${d2?` · +${nf(rnd(d1.pts-d2.pts))} ${_('na')} ${d2.d.l}`:''}`,c:d1.col},
    t1&&{lb:_('Lídr konstruktérů'),val:t1.name,sub:`${pts(t1.pts)}${t2?` · +${nf(rnd(t1.pts-t2.pts))} ${_('na')} ${t2.name}`:''}`,c:t1.col},
    topW?.w&&{lb:_('Nejvíce výher'),val:`${topW.w}× ${topW.d.l}`,sub:`${pl(uniqW,'různý vítěz','různí vítězové','různých vítězů')}`,c:topW.col},
    topQ?.q&&{lb:_('Nejvíce pole position'),val:`${topQ.q}× ${topQ.d.l}`,sub:topQ.team,c:topQ.col},
    topF?.f&&{lb:_('Nejrychlejší kola'),val:`${topF.f}× ${topF.d.l}`,sub:topF.team,c:topF.col},
    {lb:_('Rozložení pódia'),val:`${uniqP} ${_('jezdců')}`,sub:`${pl(ctx.done,'odjetý závod','odjeté závody','odjetých závodů')}`,c:'var(--red)'}
  ].filter(Boolean);
  $('lkpi').innerHTML=kpis.map(k=>`<div class="lk" style="--c:${k.c}"><small>${esc(k.lb)}</small><b class="f">${esc(k.val)}</b><span>${esc(k.sub)}</span></div>`).join('');
  // Tabs
  $('ltabs').innerHTML=LVT.map(([k,n])=>`<button type="button" role="tab" data-lt="${k}" aria-pressed="${k===lvTab}">${_(n)}</button>`).join('');
  // Tab body
  $('lbody').innerHTML={overview:lvOverview,standings:lvStandings,races:lvRaces,stats:lvStats}[lvTab](ctx);
  if(lvTab==='overview'&&ctx.nextRace){const el=$('lcd'),el2=$('ldash-cd');if(el&&el2)el2.innerHTML=el.innerHTML}
  logos($('lbody'));
  if(lvTab==='overview')drawLvChart(ctx);
  if(lvTab==='races'){
    const rc=$('lbody').querySelector('.lraces'),cur=rc?.querySelector('[aria-current=true]');
    if(rc&&cur)rc.scrollLeft=cur.offsetLeft-rc.offsetLeft-rc.clientWidth/2+cur.clientWidth/2;
  }
}
// ---- In-app widgety (vlastní F1 Dashboard)
const DASH_KEY='f1-dash-v1';
const DASH_DEF=[
  {id:'next-race',on:true,wide:false},
  {id:'my-picks',on:true,wide:false},
  {id:'drivers',on:true,wide:false},
  {id:'constructors',on:true,wide:false},
  {id:'last-race',on:true,wide:true},
  {id:'title-chart',on:true,wide:true},
  {id:'on-this-day',on:true,wide:false},
  {id:'h2h',on:false,wide:false}
];
const DASH_META={
  'next-race':'Příští závod & okruh',
  'my-picks':'Moji favorité (Můj výběr)',
  'drivers':'Pořadí jezdců (Top 10)',
  'constructors':'Pohár konstruktérů',
  'last-race':'Poslední závod (Pódium)',
  'title-chart':'Souboj o titul (Top 5 graf)',
  'on-this-day':'Dnes v historii F1',
  'h2h':'Souboj týmových kolegů'
};
let ldashEdit=false;
function loadDash(){
  try{
    const raw=JSON.parse(localStorage.getItem(DASH_KEY));
    if(Array.isArray(raw)&&raw.length){
      const byId=Object.fromEntries(raw.filter(x=>x&&DASH_META[x.id]).map(x=>[x.id,{id:x.id,on:!!x.on,wide:!!x.wide}]));
      const out=raw.filter(x=>x&&DASH_META[x.id]).map(x=>byId[x.id]);
      for(const d of DASH_DEF)if(!byId[d.id])out.push({...d});
      return out;
    }
  }catch{}
  return DASH_DEF.map(d=>({...d}));
}
let DASH=loadDash();
const saveDash=()=>{try{localStorage.setItem(DASH_KEY,JSON.stringify(DASH))}catch{}};
function renderDashEditor(inline){
  return`<div class="ldash-ed">
    <div class="ldash-ed-h">
      <h3>${_('Upravit widgety na F1 Dashboardu')}</h3>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button type="button" data-dact="reset">${_('Obnovit výchozí')}</button>
        ${inline?`<button type="button" data-dact="close">${_('Hotovo')}</button>`:''}
      </div>
    </div>
    <ul class="ldash-list">${DASH.map((w,i)=>`<li class="${w.on?'on':''}">
      <label><input type="checkbox" data-dw-tog="${w.id}"${w.on?' checked':''}><span>${_(DASH_META[w.id])}</span></label>
      <div class="ld-ctl">
        <button type="button" data-dw-w="${w.id}" title="${_(w.wide?'Poloviční šířka':'Celá šířka')}">${w.wide?'1/1':'½'}</button>
        <button type="button" data-dw-mv="${w.id}" data-dir="-1" aria-label="${_('Posunout nahoru')}"${i===0?' disabled':''}>▲</button>
        <button type="button" data-dw-mv="${w.id}" data-dir="1" aria-label="${_('Posunout dolů')}"${i===DASH.length-1?' disabled':''}>▼</button>
      </div>
    </li>`).join('')}</ul>
  </div>`;
}
function handleDashEditClick(e,redraw){
  const act=e.target.closest('[data-dact]');
  if(act){
    if(act.dataset.dact==='reset'){DASH=DASH_DEF.map(d=>({...d}));saveDash();redraw();return true}
    if(act.dataset.dact==='close'){ldashEdit=false;redraw();return true}
  }
  const wBtn=e.target.closest('[data-dw-w]');
  if(wBtn){const it=DASH.find(x=>x.id===wBtn.dataset.dwW);if(it){it.wide=!it.wide;saveDash();redraw()}return true}
  const mv=e.target.closest('[data-dw-mv]');
  if(mv&&!mv.disabled){
    const idx=DASH.findIndex(x=>x.id===mv.dataset.dwMv),ni=idx+Number(mv.dataset.dir);
    if(idx>=0&&ni>=0&&ni<DASH.length){[DASH[idx],DASH[ni]]=[DASH[ni],DASH[idx]];saveDash();redraw()}
    return true;
  }
  return false;
}
function handleDashEditChange(e,redraw){
  const cb=e.target.closest('[data-dw-tog]');
  if(!cb)return false;
  const it=DASH.find(x=>x.id===cb.dataset.dwTog);
  if(it){it.on=cb.checked;saveDash();redraw()}
  return true;
}
function findCircuitForRace(r){
  if(!ckAll||!r)return null;
  const q=fold(r.circuit||''),g=fold(r.name||'');
  return ckAll.find(c=>fold(c.n)===q||fold(c.k)===q||q.includes(fold(c.k))||fold(c.n).includes(q))||ckAll.find(c=>c.now&&g&&fold(c.co)&&g.includes(fold(c.co)))||null;
}
function onThisDayRaces(limit=4){
  if(!years)return[];
  const now=new Date(),mm=now.getMonth()+1,dd=now.getDate(),dayOfYr=m=>m[0]*31+m[1];
  const cur=dayOfYr([mm,dd]);
  const out=[];
  for(const [yStr,Z] of Object.entries(years)){
    const y=+yStr;if(!Z?.r)continue;
    Z.r.forEach((r,idx)=>{
      if(!r[1]||r[5]==null)return;
      const [yy,m,d]=r[1].split('-').map(Number);if(!m||!d)return;
      const diff=Math.abs(dayOfYr([m,d])-cur);
      const wrap=Math.min(diff,372-diff);
      if(wrap<=3){
        const A=yrows(y),win=A.flatMap(a=>a.r.d.map(o=>({o,a,v:o.r[idx]}))).find(x=>x.v===1);
        out.push({y,idx,date:r[1],name:gp(r[0]),circuit:r[2],wrap,winId:win?.o.i,winName:win?D.drivers[win.o.i]?.n:'',team:win?.a.r.n||'',col:win?pal(win.a.r.c,y,win.a.t.co).h:'#e10600'});
      }
    });
  }
  out.sort((a,b)=>a.wrap-b.wrap||b.y-a.y);
  return out.slice(0,limit);
}
function lvOverview(ctx){
  const d1=ctx.drivers[0]?.pts||0,t1=ctx.teams[0]?.pts||0;
  const drvList=ctx.drivers.slice(0,10).map(x=>`<li style="--c:${x.col}"><span class="p">${x.pos}.</span><div><a href="#jezdec-${esc(x.id)}-${Y1}">${esc(x.d.n)}</a><small>${esc(x.team)}</small></div><span class="lform">${x.form.map(fBadge).join('')}</span><span class="pts">${nf(x.pts)}</span></li>`).join('');
  const tmList=ctx.teams.map(x=>`<li style="--c:${x.col}"><span class="p">${x.pos}.</span><div><a href="#${esc(x.lineId)}-${Y1}">${esc(x.name)}</a><small>${esc(x.drvs.join(' · '))}</small></div><span class="gap">${x.pos===1?'–':'−'+nf(rnd(t1-x.pts))}</span><span class="pts">${nf(x.pts)}</span></li>`).join('');
  const lr=ctx.lastRace,nr=ctx.nextRace;
  const cards={
    'next-race':w=>{
      if(!nr)return`<div class="lcard${w.wide?' wide':''}"><div class="lcard-h"><h2>${_('Příští závod')}</h2><button type="button" data-go-set="calendar">${_('Kalendář .ics')} →</button></div><p class="ldash-empty">${_('Všechny závody sezony {0} jsou odjeté.',Y1)}</p></div>`;
      const ck=findCircuitForRace(nr),svg=ck?ckThumb(ck):'';
      const localDt=isFinite(nr.ts)?new Date(nr.ts).toLocaleString(LANG,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):dstr(nr.date);
      return`<div class="lcard${w.wide?' wide':''}" style="border-top-color:var(--red)"><div class="lcard-h"><h2>${_('Příští závod')} · R${nr.round}</h2><button type="button" data-go-set="calendar">${_('Kalendář .ics')} →</button></div>
        <div class="${svg?'ldash-nr':''}">
          <div>
            <b class="f" style="font-size:21px;display:block">${esc(nr.name)}</b>
            <p style="margin:3px 0 0;font-size:14px;color:var(--mut)">${esc(localDt)} · ${esc(nr.circuit)}</p>
            <div class="lcd" id="ldash-cd"></div>
            <div class="ldash-nr-act">
              <button type="button" data-ics-round="${nr.round}">📅 ${_('Přidat do kalendáře (.ics)')}</button>
              ${ck?`<button type="button" data-go-ck="${esc(ck.id)}">${_('Detail okruhu')} →</button>`:''}
            </div>
          </div>
          ${svg?`<div class="ldash-nr-map">${svg}</div>`:''}
        </div>
      </div>`;
    },
    'my-picks':w=>{
      const favKeys=[...new Set(SECS.flatMap(g=>g.items))];
      const rows=[];
      for(const k of favKeys){
        if(k.startsWith('d:')){
          const id=k.slice(2),x=ctx.dm[id];
          if(x)rows.push(`<li style="--c:${x.col}"><span class="p">${x.pos}.</span><div><a href="#jezdec-${esc(x.id)}-${Y1}">${esc(x.d.n)}</a><small>${esc(x.team)}</small></div><span class="lform">${x.form.map(fBadge).join('')}</span><span class="pts">${nf(x.pts)}</span></li>`);
        }else if(k.startsWith('t:')){
          const lid=k.slice(2),t=ctx.teams.find(x=>x.lineId===lid);
          if(t)rows.push(`<li style="--c:${t.col}"><span class="p">${t.pos}.</span><div><a href="#${esc(t.lineId)}-${Y1}">${esc(t.name)}</a><small>${esc(t.drvs.join(' · '))}</small></div><span class="gap">${t.pos===1?'–':'−'+nf(rnd(t1-t.pts))}</span><span class="pts">${nf(t.pts)}</span></li>`);
        }
      }
      return`<div class="lcard${w.wide?' wide':''}" style="border-top-color:#ffd34d"><div class="lcard-h"><h2>★ ${_('Moji favorité')}</h2><button type="button" data-go-mine="1">${_('Můj výběr')} →</button></div>${rows.length?`<ol class="lmini">${rows.join('')}</ol>`:`<p class="ldash-empty">${_('Přidejte si hvězdičkou oblíbené týmy nebo jezdce v sekci Můj výběr a sledujte zde jejich aktuální výsledky.')}</p>`}</div>`;
    },
    'drivers':w=>`<div class="lcard${w.wide?' wide':''}"><div class="lcard-h"><h2>${_('Pořadí jezdců')}</h2><button type="button" data-lt="standings" data-ls="d">${_('Celé pořadí')} →</button></div><ol class="lmini">${drvList}</ol></div>`,
    'constructors':w=>`<div class="lcard${w.wide?' wide':''}"><div class="lcard-h"><h2>${_('Pohár konstruktérů')}</h2><button type="button" data-lt="standings" data-ls="t">${_('Detail konstruktérů')} →</button></div><ol class="lmini">${tmList}</ol></div>`,
    'last-race':w=>lr?`<div class="lcard${w.wide?' wide':''}" style="border-top-color:${lr.winCol}"><div class="lcard-h"><h2>${_('Poslední závod')}: ${esc(lr.name)} (${dstr(lr.date)})</h2><button type="button" data-lr="${lr.idx}">${_('Kompletní výsledky')} →</button></div><div class="lpod">${lr.res.slice(0,3).map((x,i)=>`<article style="--c:${pal(x.a.r.c,Y1,x.a.t.co).h}"><span class="rk f">${i+1}.</span><h3><a href="#jezdec-${esc(x.o.i)}-${Y1}">${esc(D.drivers[x.o.i].n)}</a></h3><p><a href="#${esc(x.a.t.i)}-${Y1}">${esc(x.a.r.n)}</a></p></article>`).join('')}</div><div class="lchips">${lr.pole?`<span>${_('Pole position:')} <b>${esc(D.drivers[lr.pole]?.n||lr.pole)}</b></span>`:''}${lr.fl?`<span>${_('Nejrychlejší kolo:')} <b>${esc(D.drivers[lr.fl]?.n||lr.fl)}</b></span>`:''}${lr.laps?`<span>${pl(lr.laps,'kolo','kola','kol')}</span>`:''}<span>${esc(lr.circuit)}</span></div></div>`:'',
    'title-chart':w=>`<div class="lcard${w.wide?' wide':''}"><div class="lcard-h"><h2>${_('Souboj o titul')} (${_('Top 5')})</h2><button type="button" data-go-sea="1">${_('Otevřít celý průběh sezony')} →</button></div><div class="lchart" id="lvch"></div></div>`,
    'on-this-day':w=>{
      const items=onThisDayRaces(4);
      return`<div class="lcard${w.wide?' wide':''}"><div class="lcard-h"><h2>${_('Dnes v historii F1')}</h2><button type="button" data-go-stats="1">${_('Statistiky')} →</button></div>${items.length?`<ul class="ldash-otd">${items.map(it=>`<li style="--c:${it.col}"><span class="yr f">${it.y}</span><div><b><a href="#sezona-${it.y}-zavod-${it.idx+1}">${esc(it.name)}</a></b><small>${dstr(it.date)} · ${it.winName?`${esc(it.winName)} (${esc(it.team)})`:esc(it.circuit)}</small></div></li>`).join('')}</ul>`:`<p class="ldash-empty">${_('V těchto dnech se v historii F1 žádná Velká cena nejela.')}</p>`}</div>`;
    },
    'h2h':w=>{
      const pairs=ctx.A.filter(a=>a.r.d.length>=2).sort((a,b)=>(+a.r.o||99)-(+b.r.o||99)).slice(0,5).map(a=>{
        const [dA,dB]=[...a.r.d].sort((x,y)=>y.s-x.s||y.t-x.t);
        let wA=0,wB=0;
        for(let i=0;i<ctx.done;i++){const vA=dA.r[i],vB=dB.r[i],nA=typeof vA==='number'?vA:999,nB=typeof vB==='number'?vB:999;if(vA!==''&&vB!==''&&nA!==nB){if(nA<nB)wA++;else wB++}}
        return`<li style="--c:${pal(a.r.c,Y1,a.t.co).h}"><span class="p">${esc(D.drivers[dA.i].a||D.drivers[dA.i].l.slice(0,3))}</span><div><b>${esc(a.r.n)}</b><small>${esc(D.drivers[dA.i].l)} vs ${esc(D.drivers[dB.i].l)}</small></div><span class="pts">${wA} : ${wB}</span></li>`;
      }).join('');
      return`<div class="lcard${w.wide?' wide':''}"><div class="lcard-h"><h2>${_('Souboj týmových kolegů')}</h2><button type="button" data-lt="stats">${_('Všechny týmy')} →</button></div><ol class="lmini">${pairs}</ol></div>`;
    }
  };
  const active=DASH.filter(w=>w.on);
  const grid=active.length?`<div class="ldash-grid">${active.map(w=>cards[w.id]?.(w)||'').join('')}</div>`:`<div class="lcard"><p class="ldash-empty">${_('Všechny widgety jsou skryté. Zapněte si je přes tlačítko Upravit widgety.')}</p></div>`;
  return`<div class="ldash-bar"><small>${_('Vlastní F1 Dashboard · {0} aktivních widgetů',active.length)}</small><button type="button" id="ldash-edit-btn" aria-expanded="${ldashEdit}">⚙ ${_('Upravit widgety')}</button></div>${ldashEdit?renderDashEditor(true):''}${grid}`;
}
function drawLvChart(ctx){
  const el=$('lvch');if(!el||!ctx.done)return;
  const W=Math.max(320,el.clientWidth-16),H=260,l=42,r=108,t=14,b=28,m=ctx.done;
  const top=ctx.drivers.slice(0,5),mx=Math.max(1,...top.map(d=>d.cum[m-1]||0));
  const X=i=>l+(m===1?.5:i/(m-1))*(W-l-r),Y=v=>t+(1-v/mx)*(H-t-b);
  const step=[10,20,25,50,100,150,200].find(s=>mx/s<=5)||200;
  let g='';for(let v=0;v<=mx;v+=step)g+=`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#2b2b36"/><text x="${l-7}" y="${Y(v)+4}" text-anchor="end">${v}</text>`;
  const ev=Math.ceil(m/Math.max(1,Math.floor((W-l-r)/42)));for(let i=0;i<m;i+=ev)g+=`<text x="${X(i)}" y="${H-8}" text-anchor="middle">${esc(ctx.races[i].code)}</text>`;
  const path=d=>d.cum.slice(0,m).map((v,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  const ends=top.map((d,q)=>({d,q,col:LVSER[q],y:Y(d.cum[m-1]||0)})).sort((a,b)=>a.y-b.y);
  for(let i=1;i<ends.length;i++)if(ends[i].y-ends[i-1].y<18)ends[i].y=ends[i-1].y+18;
  el.innerHTML=`<svg width="${W}" height="${H}" role="img" aria-label="${_('Souboj o titul')} ${Y1}">${g}${top.map((d,q)=>`<path d="${path(d)}" fill="none" stroke="${LVSER[q]}" stroke-width="2.5" stroke-linejoin="round"/>`).join('')}${ends.map(e=>`<circle cx="${W-r+10}" cy="${e.y}" r="4" fill="${e.col}"/><text x="${W-r+18}" y="${e.y+4}" class="el">${esc(e.d.d.l.slice(0,11))} ${nf(e.d.pts)}</text>`).join('')}</svg>`;
}
function lvStandings(ctx){
  const tog=`<div class="lsub"><button type="button" data-ls="d" aria-pressed="${lvStand==='d'}">${_('Jezdci')}</button><button type="button" data-ls="t" aria-pressed="${lvStand==='t'}">${_('Konstruktéři')}</button></div>`;
  if(lvStand==='d'){
    const p1=ctx.drivers[0]?.pts||0;
    return`${tog}<div class="sc"><table class="ltbl"><thead><tr><th>#</th><th>${_('Jezdec')}</th><th class="num">${_('Body')}</th><th class="num">${_('Na 1.')}</th><th class="num">${_('Vpřed')}</th><th class="num">${_('Výhry')}</th><th class="num">${_('Pódia')}</th><th class="num">${_('Pole')}</th><th class="num">${_('NK')}</th><th class="num">DNF</th><th>${_('Posledních 5')}</th></tr></thead><tbody>${ctx.drivers.map((x,i)=>`<tr><td class="pos" style="--c:${x.col}">${x.pos}.</td><td class="nm2"><a href="#jezdec-${esc(x.id)}-${Y1}">${esc(x.d.n)}</a><small>${esc(x.team)}</small></td><td class="num pts2">${nf(x.pts)}</td><td class="num">${i?'−'+nf(rnd(p1-x.pts)):'–'}</td><td class="num">${i?'−'+nf(rnd(ctx.drivers[i-1].pts-x.pts)):'–'}</td><td class="num">${x.w||'–'}</td><td class="num">${x.p||'–'}</td><td class="num">${x.q||'–'}</td><td class="num">${x.f||'–'}</td><td class="num">${x.dnf||'–'}</td><td><span class="lform">${x.form.map(fBadge).join('')}</span></td></tr>`).join('')}</tbody></table></div>`;
  }
  const p1=ctx.teams[0]?.pts||0;
  return`${tog}<div class="sc"><table class="ltbl"><thead><tr><th>#</th><th>${_('Tým')}</th><th class="num">${_('Body')}</th><th class="num">${_('Na 1.')}</th><th class="num">${_('Vpřed')}</th><th class="num">${_('Výhry')}</th><th class="num">${_('Pódia')}</th><th class="num">${_('Pole')}</th><th class="num">${_('NK')}</th><th class="num">DNF</th></tr></thead><tbody>${ctx.teams.map((x,i)=>`<tr><td class="pos" style="--c:${x.col}">${x.pos}.</td><td class="nm2"><a href="#${esc(x.lineId)}-${Y1}">${esc(x.name)}</a><small>${esc(x.drvs.join(' · '))}</small></td><td class="num pts2">${nf(x.pts)}</td><td class="num">${i?'−'+nf(rnd(p1-x.pts)):'–'}</td><td class="num">${i?'−'+nf(rnd(ctx.teams[i-1].pts-x.pts)):'–'}</td><td class="num">${x.w||'–'}</td><td class="num">${x.p||'–'}</td><td class="num">${x.q||'–'}</td><td class="num">${x.f||'–'}</td><td class="num">${x.dnf||'–'}</td></tr>`).join('')}</tbody></table></div>`;
}
function lvRaces(ctx){
  const r=ctx.races[lvRace]||ctx.races[0];
  const strip=`<div class="lraces sc" role="group" aria-label="${_('Závody sezony')}">${ctx.races.map(x=>`<button type="button" data-lr="${x.idx}" aria-current="${x.idx===r.idx}" style="--c:${x.completed?x.winCol:'#444'}"><small>R${x.round} · ${esc(x.code)}</small><b>${esc(x.name)}</b><span>${x.win?esc(D.drivers[x.win.o.i].l):_('Nadcházející')}</span></button>`).join('')}</div>`;
  const jR=lvApi.rounds[r.round],jQ=lvApi.quali[r.round];
  const jById={};
  if(jR?.Results)for(const jr of jR.Results){const id=matchJDriver(jr.Driver,ctx.A);if(id)jById[id]=jr}
  const flLive=jR?.Results?.find(x=>x.FastestLap?.rank==='1');
  const chips=`<div class="lchips"><span>${dstr(r.date)}</span><span>${esc(r.circuit)}</span>${r.laps?`<span>${pl(r.laps,'kolo','kola','kol')}</span>`:''}${r.pole?`<span>${_('Pole position:')} <b>${esc(D.drivers[r.pole]?.n||r.pole)}</b></span>`:''}${r.fl?`<span>${_('Nejrychlejší kolo:')} <b>${esc(D.drivers[r.fl]?.n||r.fl)}</b>${flLive?.FastestLap?.Time?.time?` (${esc(flLive.FastestLap.Time.time)})`:''}</span>`:''}</div>`;
  const pod=r.completed?`<div class="lpod">${r.res.slice(0,3).map((x,i)=>{const jr=jById[x.o.i],tm=jr?.Time?.time||jr?.status||'';return`<article style="--c:${pal(x.a.r.c,Y1,x.a.t.co).h}"><span class="rk f">${i+1}.</span><h3><a href="#jezdec-${esc(x.o.i)}-${Y1}">${esc(D.drivers[x.o.i].n)}</a></h3><p><a href="#${esc(x.a.t.i)}-${Y1}">${esc(x.a.r.n)}</a></p>${tm?`<div class="tm">${esc(tm)}</div>`:''}</article>`}).join('')}</div>`:'';
  const subTog=jQ?.QualifyingResults?.length?`<div class="lsub"><button type="button" data-lrs="race" aria-pressed="${lvRaceSub==='race'}">${_('Závod')}</button><button type="button" data-lrs="quali" aria-pressed="${lvRaceSub==='quali'}">${_('Kvalifikace')}</button></div>`:'';
  let tbl='';
  if(lvRaceSub==='quali'&&jQ?.QualifyingResults?.length){
    tbl=`<div class="sc"><table class="ltbl"><thead><tr><th>#</th><th>${_('Jezdec')}</th><th>${_('Tým')}</th><th class="num">Q1</th><th class="num">Q2</th><th class="num">Q3</th></tr></thead><tbody>${jQ.QualifyingResults.map(q=>{const id=matchJDriver(q.Driver,ctx.A),dm=id?ctx.dm[id]:null;return`<tr><td class="pos" style="--c:${dm?.col||'#6b6b7a'}">${esc(q.position)}.</td><td class="nm2">${id?`<a href="#jezdec-${esc(id)}-${Y1}">${esc(D.drivers[id].n)}</a>`:esc(q.Driver.givenName+' '+q.Driver.familyName)}</td><td>${esc(q.Constructor?.name||dm?.team||'')}</td><td class="num">${esc(q.Q1||'–')}</td><td class="num">${esc(q.Q2||'–')}</td><td class="num">${esc(q.Q3||'–')}</td></tr>`}).join('')}</tbody></table></div>`;
  }else if(r.completed){
    const hasLive=Object.keys(jById).length>0;
    const rPts=(id,i)=>{const c=ctx.dm[id]?.cum;if(!c)return 0;return rnd((c[i]||0)-(i?c[i-1]||0:0))};
    tbl=`<div class="sc"><table class="ltbl"><thead><tr><th>#</th><th>${_('Jezdec')}</th><th>${_('Tým')}</th>${hasLive?`<th class="num">${_('Start')}</th><th class="num">Δ</th><th class="num">${_('Čas / Ztráta')}</th>`:''}<th class="num">${_('Body')}</th></tr></thead><tbody>${r.res.map(x=>{
      const jr=jById[x.o.i],gr=+jr?.grid||0,posN=+x.v||0,dl=gr&&posN?gr-posN:null;
      const dCell=dl==null?'–':dl>0?`<span class="up">▲${dl}</span>`:dl<0?`<span class="dn">▼${-dl}</span>`:'<span class="eq">0</span>';
      const tm=jr?.Time?.time||jr?.status||'–';
      const rp=jr?+jr.points:rPts(x.o.i,r.idx);
      return`<tr><td class="pos" style="--c:${pal(x.a.r.c,Y1,x.a.t.co).h}">${+x.v?x.v+'.':esc(x.v)}</td><td class="nm2"><a href="#jezdec-${esc(x.o.i)}-${Y1}">${esc(D.drivers[x.o.i].n)}</a></td><td><a href="#${esc(x.a.t.i)}-${Y1}">${esc(x.a.r.n)}</a></td>${hasLive?`<td class="num">${gr||'PL'}</td><td class="num">${dCell}</td><td class="num">${esc(tm)}</td>`:''}<td class="num pts2">${rp?nf(rp):'–'}</td></tr>`}).join('')}</tbody></table></div>`;
  }else{
    tbl=`<div class="lcard"><p>${_('Výsledky zatím nejsou k dispozici.')}</p></div>`;
  }
  return`${strip}<div class="lcard-h"><h2>${_('Kolo {0}',r.round)} · ${esc(r.name)}</h2><div><button type="button" data-lr="${Math.max(0,r.idx-1)}"${r.idx===0?' disabled':''}>←</button> <button type="button" data-lr="${Math.min(ctx.n-1,r.idx+1)}"${r.idx===ctx.n-1?' disabled':''}>→</button></div></div>${chips}${pod}${subTog}${tbl}`;
}
function lvStats(ctx){
  // 1. Teammate H2H
  const h2h=ctx.A.filter(a=>a.r.d.length>=2).sort((a,b)=>(+a.r.o||99)-(+b.r.o||99)).map(a=>{
    const pair=[...a.r.d].sort((x,y)=>y.s-x.s||y.t-x.t).slice(0,2);
    const [dA,dB]=pair;let wA=0,wB=0;
    for(let i=0;i<ctx.done;i++){
      const vA=dA.r[i],vB=dB.r[i],nA=typeof vA==='number'?vA:999,nB=typeof vB==='number'?vB:999;
      if(vA!==''&&vB!==''&&nA!==nB){if(nA<nB)wA++;else wB++}
    }
    const tot=Math.max(1,wA+wB),col=pal(a.r.c,Y1,a.t.co).h;
    return`<article style="--c:${col}"><div class="lh2h-t"><a href="#${esc(a.t.i)}-${Y1}">${esc(a.r.n)}</a><span>${pts(a.r.t||0)}</span></div><div class="lh2h-row"><div><a href="#jezdec-${esc(dA.i)}-${Y1}"><b>${esc(D.drivers[dA.i].l)}</b></a><br><small>${pts(dA.t)}</small></div><span class="lh2h-sc f">${wA} : ${wB}</span><div><a href="#jezdec-${esc(dB.i)}-${Y1}"><b>${esc(D.drivers[dB.i].l)}</b></a><br><small>${pts(dB.t)}</small></div></div><div class="lh2h-bar"><i style="flex:${wA||.05}"></i><em style="flex:${wB||.05}"></em></div></article>`;
  }).join('');
  // 2. Season Results Matrix
  const cl=v=>v===''||v==null?'x':v===1?'w1':v<=3&&typeof v==='number'?'p1':v<=10&&typeof v==='number'?'b1':typeof v==='number'?'':'x';
  const mat=`<div class="sc"><table class="lmat"><thead><tr><th>${_('Jezdec')}</th>${ctx.races.map(r=>`<th scope="col" title="${esc(r.name)}">${esc(r.code)}</th>`).join('')}<th scope="col" class="pts">${_('Body')}</th></tr></thead><tbody>${ctx.drivers.map(d=>`<tr><th scope="row"><a href="#jezdec-${esc(d.id)}-${Y1}">${esc(d.d.l)}</a></th>${ctx.races.map(r=>{const v=d.res[r.idx];return`<td class="${cl(v)}">${v==null?'':esc(v)}</td>`}).join('')}<td class="pts">${nf(d.pts)}</td></tr>`).join('')}</tbody></table></div>`;
  // 3. Leaderboards
  const topBy=(title,fn)=>{
    const list=[...ctx.drivers].map(d=>({d,v:fn(d)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v||b.d.pts-a.d.pts).slice(0,5);
    return list.length?`<article><h3>${esc(title)}</h3><ol>${list.map(x=>`<li style="--c:${x.d.col}"><a href="#jezdec-${esc(x.d.id)}-${Y1}">${esc(x.d.d.n)}</a><b>${x.v}</b></li>`).join('')}</ol></article>`:'';
  };
  const leads=[
    topBy(_('Výhry'),d=>d.w),
    topBy(_('Pódia'),d=>d.p),
    topBy(_('Pole position'),d=>d.q),
    topBy(_('Nejrychlejší kola'),d=>d.f),
    topBy(_('Bodované závody'),d=>d.res.filter(v=>typeof v==='number'&&v<=10).length),
    topBy(_('Odstoupení (DNF)'),d=>d.dnf)
  ].join('');
  return`<h2 style="font-size:24px;margin:0 0 12px">${_('Souboj týmových kolegů')}</h2><div class="lh2h">${h2h}</div><h2 style="font-size:24px;margin:20px 0 12px">${_('Výsledková matice sezony')}</h2>${mat}<h2 style="font-size:24px;margin:24px 0 12px">${_('Žebříčky sezony')}</h2><div class="llead">${leads}</div>`;
}
function bindLive(){
  $('lref').onclick=()=>fetchLive(true);
  $('ltabs').addEventListener('click',e=>{const b=e.target.closest('[data-lt]');if(!b)return;lvTab=b.dataset.lt;drawLive();if(lvTab==='races')fetchLiveRace(lvRace+1)});
  $('lband').addEventListener('click',e=>{const b=e.target.closest('[data-lr]');if(!b)return;lvTab='races';lvRace=+b.dataset.lr;lvRaceSub='race';drawLive();fetchLiveRace(lvRace+1)});
  $('lbody').addEventListener('click',e=>{
    if(e.target.closest('#ldash-edit-btn')){ldashEdit=!ldashEdit;drawLive();return}
    if(handleDashEditClick(e,drawLive))return;
    const icsR=e.target.closest('[data-ics-round]');if(icsR){downloadIcs({sessions:['race','quali','sprint'],alarm:icsCfg.alarm,onlyRound:+icsR.dataset.icsRound});return}
    const gck=e.target.closest('[data-go-ck]');if(gck){circuits(gck.dataset.goCk,1);return}
    const gset=e.target.closest('[data-go-set]');if(gset){setTab=gset.dataset.goSet;settings(1);return}
    if(e.target.closest('[data-go-mine]')){home(1,'mine');return}
    if(e.target.closest('[data-go-stats]')){stats(1);return}
    const lt=e.target.closest('[data-lt]');if(lt){lvTab=lt.dataset.lt;if(lt.dataset.ls)lvStand=lt.dataset.ls;drawLive();return}
    const ls=e.target.closest('[data-ls]');if(ls){lvStand=ls.dataset.ls;drawLive();return}
    const lr=e.target.closest('[data-lr]');if(lr&&!lr.disabled){lvTab='races';lvRace=+lr.dataset.lr;lvRaceSub='race';drawLive();fetchLiveRace(lvRace+1);return}
    const lrs=e.target.closest('[data-lrs]');if(lrs){lvRaceSub=lrs.dataset.lrs;drawLive();return}
    if(e.target.closest('[data-go-sea]')){season(Y1,1);return}
  });
  $('lbody').addEventListener('change',e=>{handleDashEditChange(e,drawLive)});
}

// ---- Kalendář .ics (klientský generátor + živý feed /api/calendar.ics)
const ICS_KEY='f1-ics-v1';
let icsCfg=(()=>{try{const v=JSON.parse(localStorage.getItem(ICS_KEY));if(v)return{race:v.race!==false,quali:v.quali!==false,sprint:v.sprint!==false,practice:!!v.practice,alarm:v.alarm??30}}catch{}return{race:true,quali:true,sprint:true,practice:false,alarm:30}})();
const saveIcsCfg=()=>{try{localStorage.setItem(ICS_KEY,JSON.stringify(icsCfg))}catch{}};
const icsDt=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
const icsEsc=s=>String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
function icsSelectedSessions(){return['race','quali','sprint','practice'].filter(k=>icsCfg[k])}
function icsFeedUrl(webcal){
  const origin=location.protocol==='file:'?'https://f1tree.vercel.app':location.origin;
  const sess=icsSelectedSessions().join(',')||'race';
  const u=`${origin}/api/calendar.ics?year=${Y1}&sessions=${sess}&alarm=${icsCfg.alarm}`;
  return webcal?u.replace(/^https?:/,'webcal:'):u;
}
function buildIcsText(opts={}){
  const sess=new Set(opts.sessions||icsSelectedSessions());
  if(!sess.size)sess.add('race');
  const alarm=opts.alarm!=null?+opts.alarm:+icsCfg.alarm;
  const onlyRound=opts.onlyRound||null;
  const Z=years?.[Y1];
  const events=[];
  const addEv=(uid,startIso,durMin,summary,loc,desc)=>{
    const ms=Date.parse(startIso);if(!isFinite(ms))return;
    const lines=[
      'BEGIN:VEVENT',
      `UID:${uid}@f1tree.vercel.app`,
      `DTSTAMP:${icsDt(Date.now())}`,
      `DTSTART:${icsDt(ms)}`,
      `DTEND:${icsDt(ms+durMin*60000)}`,
      `SUMMARY:${icsEsc(summary)}`,
      loc?`LOCATION:${icsEsc(loc)}`:'',
      desc?`DESCRIPTION:${icsEsc(desc)}`:'',
      ...(alarm>0?['BEGIN:VALARM',`TRIGGER:-PT${alarm}M`,'ACTION:DISPLAY',`DESCRIPTION:${icsEsc(summary)}`,'END:VALARM']:[]),
      'END:VEVENT'
    ].filter(Boolean);
    events.push(lines.join('\r\n'));
  };
  const schList=lvApi.schedule?Object.values(lvApi.schedule).sort((a,b)=>+a.round-+b.round):[];
  if(schList.length){
    for(const r of schList){
      const rnd=+r.round;if(onlyRound&&rnd!==onlyRound)continue;
      const loc=[r.Circuit?.circuitName,r.Circuit?.Location?.locality,r.Circuit?.Location?.country].filter(Boolean).join(', ');
      const nm=r.raceName||`Round ${rnd}`;
      if(sess.has('practice')){
        [['FirstPractice','FP1',60],['SecondPractice','FP2',60],['ThirdPractice','FP3',60]].forEach(([k,lb,d])=>{
          if(r[k]?.date)addEv(`f1-${Y1}-r${rnd}-${lb.toLowerCase()}`,`${r[k].date}T${r[k].time||'12:00:00Z'}`,d,`F1: ${nm} – ${lb}`,loc,`Formula 1 ${Y1} – Round ${rnd}`);
        });
      }
      if(sess.has('sprint')){
        if(r.SprintQualifying?.date)addEv(`f1-${Y1}-r${rnd}-sq`,`${r.SprintQualifying.date}T${r.SprintQualifying.time||'14:00:00Z'}`,45,`F1: ${nm} – Sprint Qualifying`,loc,`Formula 1 ${Y1} – Round ${rnd}`);
        if(r.Sprint?.date)addEv(`f1-${Y1}-r${rnd}-sprint`,`${r.Sprint.date}T${r.Sprint.time||'14:00:00Z'}`,60,`F1: ${nm} – Sprint`,loc,`Formula 1 ${Y1} – Round ${rnd}`);
      }
      if(sess.has('quali')&&r.Qualifying?.date)addEv(`f1-${Y1}-r${rnd}-quali`,`${r.Qualifying.date}T${r.Qualifying.time||'14:00:00Z'}`,60,`F1: ${nm} – ${_('Kvalifikace')}`,loc,`Formula 1 ${Y1} – Round ${rnd}`);
      const siteOrigin=location.protocol==='file:'?'https://f1tree.kubiv.cz':location.origin;
      if(sess.has('race')&&r.date)addEv(`f1-${Y1}-r${rnd}-race`,`${r.date}T${r.time||'14:00:00Z'}`,120,`F1: ${nm}`,loc,`Formula 1 ${Y1} – Round ${rnd} · ${siteOrigin}/#aktualni-sezona`);
    }
  }else if(Z?.r){
    Z.r.forEach((r,i)=>{
      const rnd=i+1;if(onlyRound&&rnd!==onlyRound)return;
      if(sess.has('race')&&r[1])addEv(`f1-${Y1}-r${rnd}-race`,`${r[1]}T14:00:00Z`,120,`F1: ${gp(r[0])}`,r[2],`Formula 1 ${Y1} – Round ${rnd}`);
    });
  }
  return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//F1 Rodokmen//F1 Calendar//CS','CALSCALE:GREGORIAN','METHOD:PUBLISH',`X-WR-CALNAME:Formula 1 (${Y1})`,...events,'END:VCALENDAR',''].join('\r\n');
}
async function downloadIcs(opts={}){
  if(!years)years=withAll(await load('data/years.json'));
  if(!lvApi.schedule)await fetchLive(false);
  const txt=buildIcsText(opts);
  const blob=new Blob([txt],{type:'text/calendar;charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=opts.onlyRound?`f1-${Y1}-round-${opts.onlyRound}.ics`:`f1-${Y1}-calendar.ics`;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}

// ---- Web Push notifikace (klientská správa + napojení na /api/push/*)
const PUSH_KEY='f1-push-v1';
let pushPrefs=(()=>{try{const v=JSON.parse(localStorage.getItem(PUSH_KEY));if(v)return{race:v.race!==false,quali:v.quali!==false,sprint:v.sprint!==false,results:v.results!==false,lead:v.lead||30}}catch{}return{race:true,quali:true,sprint:true,results:true,lead:30}})();
const savePushPrefs=()=>{try{localStorage.setItem(PUSH_KEY,JSON.stringify(pushPrefs))}catch{}};
let pushState={checked:false,supported:false,vapidKey:'',serverReady:false,subscribed:false,endpoint:'',perm:'default',msg:'',busy:false};
function urlB64ToUint8(b64){
  const pad='='.repeat((4-b64.length%4)%4),raw=atob((b64+pad).replace(/-/g,'+').replace(/_/g,'/'));
  return Uint8Array.from([...raw].map(c=>c.charCodeAt(0)));
}
async function refreshPushState(){
  pushState.supported='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window&&location.protocol!=='file:';
  pushState.perm='Notification'in window?Notification.permission:'unsupported';
  if(pushState.supported){
    try{
      const r=await fetch('/api/push/vapid');
      if(r.ok){const j=await r.json();pushState.vapidKey=j.publicKey||'';pushState.serverReady=!!j.configured}
    }catch{}
    try{
      const reg=await navigator.serviceWorker.ready;
      const sub=await reg.pushManager.getSubscription();
      pushState.subscribed=!!sub;pushState.endpoint=sub?.endpoint||'';
    }catch{}
  }
  pushState.checked=true;
  if(VIEW==='settings'&&setTab==='notifications')drawSettings();
}
async function subscribePush(){
  if(!pushState.supported||pushState.busy)return;
  pushState.busy=true;pushState.msg='';drawSettings();
  try{
    const perm=await Notification.requestPermission();
    pushState.perm=perm;
    if(perm!=='granted'){pushState.msg=_('Notifikace byly v prohlížeči zamítnuty.');return}
    if(!pushState.vapidKey){pushState.msg=_('Server zatím nemá nastavené VAPID klíče. Místní testovací notifikace ale fungují.');return}
    const reg=await navigator.serviceWorker.ready;
    let sub=await reg.pushManager.getSubscription();
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlB64ToUint8(pushState.vapidKey)});
    const res=await fetch('/api/push/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({subscription:sub.toJSON(),prefs:{...pushPrefs,lang:LANG,favs:[...new Set(SECS.flatMap(g=>g.items))]}})});
    const j=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(j.error||'HTTP '+res.status);
    pushState.subscribed=true;pushState.endpoint=sub.endpoint;
    pushState.msg=_('Web Push notifikace jsou aktivní.');
  }catch(err){
    pushState.msg=_('Nepodařilo se aktivovat push notifikace: {0}',err.message||err);
  }finally{pushState.busy=false;drawSettings()}
}
async function unsubscribePush(){
  if(pushState.busy)return;
  pushState.busy=true;pushState.msg='';drawSettings();
  try{
    const reg=await navigator.serviceWorker.ready;
    const sub=await reg.pushManager.getSubscription();
    if(sub){
      await fetch('/api/push/unsubscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:sub.endpoint})}).catch(()=>{});
      await sub.unsubscribe();
    }
    pushState.subscribed=false;pushState.endpoint='';
    pushState.msg=_('Web Push notifikace byly vypnuty.');
  }catch(err){
    pushState.msg=String(err.message||err);
  }finally{pushState.busy=false;drawSettings()}
}
async function syncPushPrefs(){
  savePushPrefs();
  if(!pushState.subscribed||!pushState.endpoint)return;
  try{
    const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();
    if(sub)await fetch('/api/push/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({subscription:sub.toJSON(),prefs:{...pushPrefs,lang:LANG,favs:[...new Set(SECS.flatMap(g=>g.items))]}})});
  }catch{}
}
async function sendTestPush(){
  pushState.busy=true;pushState.msg='';drawSettings();
  try{
    if(pushState.subscribed&&pushState.endpoint){
      const r=await fetch('/api/push/test',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:pushState.endpoint,lang:LANG})});
      if(r.ok){pushState.msg=_('Testovací push notifikace byla odeslána ze serveru.');return}
    }
    if('Notification'in window){
      const perm=Notification.permission==='granted'?'granted':await Notification.requestPermission();
      pushState.perm=perm;
      if(perm==='granted'&&'serviceWorker'in navigator){
        const reg=await navigator.serviceWorker.ready;
        await reg.showNotification(_('Rodokmen týmů F1'),{body:_('Notifikace fungují! Takhle dorazí připomínka příští Velké ceny.'),icon:'/icons/icon-192.png',badge:'/icons/icon-192.png',data:{url:'/#aktualni-sezona'}});
        pushState.msg=_('Lokální testovací notifikace byla zobrazena.');
        return;
      }
    }
    pushState.msg=_('Povolte prosím notifikace v prohlížeči.');
  }catch(err){
    pushState.msg=String(err.message||err);
  }finally{pushState.busy=false;drawSettings()}
}

// ---- Záložka Nastavení (#nastaveni)
const SET_TABS=[['dashboard','F1 Dashboard'],['notifications','Push notifikace'],['calendar','Kalendář .ics'],['widgets','Webové widgety'],['data','Data a aplikace']];
let setTab='dashboard';
let embCfg={type:'next-race',theme:'dark',lang:'',limit:5,team:'',height:290};
async function settings(push){
  setView('settings');if(push)location.hash='nastaveni';
  for(const k of['--band','--two','--on','--red','--on2'])document.documentElement.style.removeProperty(k);
  $('now').querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',false));
  if(!embCfg.team)embCfg.team=D.teams.find(t=>t.g==='now')?.i||'ferrari';
  drawSettings();scrollTo(0,0);
  if(!pushState.checked)refreshPushState();
  if(!years)load('data/years.json').then(y=>{years=withAll(y);if(VIEW==='settings')drawSettings()}).catch(()=>{});
}
function embUrl(){
  const origin=location.protocol==='file:'?'https://f1tree.vercel.app':location.origin;
  const p=new URLSearchParams({type:embCfg.type,theme:embCfg.theme,lang:embCfg.lang||LANG});
  if(embCfg.type==='standings-drivers'||embCfg.type==='standings-teams')p.set('limit',String(embCfg.limit));
  if(embCfg.type==='team'&&embCfg.team)p.set('team',embCfg.team);
  return`${origin}/widget.html?${p.toString()}`;
}
function embSnippet(){
  const u=embUrl(),h=embCfg.height||290;
  return`<iframe src="${u}" width="100%" height="${h}" style="border:0;max-width:520px;border-radius:8px;overflow:hidden" loading="lazy" title="F1 Rodokmen widget"></iframe>`;
}
function drawSettings(){
  $('set-tabs').innerHTML=SET_TABS.map(([k,n])=>`<button type="button" role="tab" data-st="${k}" aria-pressed="${k===setTab}">${_(n)}</button>`).join('');
  const b=$('set-body');
  if(setTab==='dashboard'){
    b.innerHTML=`<div class="set-grid">
      <div class="set-card wide">
        <h2>${_('In-app widgety (vlastní F1 Dashboard)')}</h2>
        <p>${_('Vyberte, které karty se zobrazují v přehledu Aktuální sezony, změňte jejich pořadí nebo šířku.')}</p>
        ${renderDashEditor(false)}
        <div class="set-actions"><button type="button" class="set-btn pri" data-set-act="open-live">${_('Otevřít F1 Dashboard')} →</button></div>
      </div>
    </div>`;
    return;
  }
  if(setTab==='notifications'){
    const isIos=/iPad|iPhone|iPod/.test(navigator.userAgent)&&!navigator.standalone;
    const badgeCls=pushState.subscribed?'ok':pushState.perm==='denied'?'err':pushState.serverReady?'':'warn';
    const badgeTxt=pushState.subscribed?_('Aktivní'):pushState.perm==='denied'?_('Zablokováno v prohlížeči'):!pushState.supported?_('Nepodporováno'):pushState.serverReady?_('Neaktivní'):_('Vyžaduje VAPID na serveru');
    b.innerHTML=`<div class="set-grid">
      <div class="set-card wide">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px">
          <h2 style="margin:0">${_('Web Push notifikace')}</h2>
          <span class="set-badge ${badgeCls}"><i></i>${esc(badgeTxt)}</span>
        </div>
        <p>${_('Dostávejte upozornění před startem kvalifikace, sprintu a Velké ceny nebo po zveřejnění výsledků – i když je aplikace zavřená.')}</p>
        <div class="set-checks">
          <label><input type="checkbox" data-pp="race"${pushPrefs.race?' checked':''}> ${_('Závod (GP)')}</label>
          <label><input type="checkbox" data-pp="quali"${pushPrefs.quali?' checked':''}> ${_('Kvalifikace')}</label>
          <label><input type="checkbox" data-pp="sprint"${pushPrefs.sprint?' checked':''}> ${_('Sprint')}</label>
          <label><input type="checkbox" data-pp="results"${pushPrefs.results?' checked':''}> ${_('Nové výsledky')}</label>
        </div>
        <div class="set-row">
          <label for="pp-lead">${_('Upozornit před startem')}</label>
          <select id="pp-lead" data-pp-lead="1">
            ${[15,30,60,120].map(m=>`<option value="${m}"${+pushPrefs.lead===m?' selected':''}>${_('{0} minut předem',m)}</option>`).join('')}
          </select>
        </div>
        <div class="set-actions">
          ${pushState.subscribed
            ?`<button type="button" class="set-btn" data-set-act="push-off"${pushState.busy?' disabled':''}>${_('Vypnout push notifikace')}</button>`
            :`<button type="button" class="set-btn pri" data-set-act="push-on"${pushState.busy||!pushState.supported||pushState.perm==='denied'?' disabled':''}>${_('Zapnout Web Push notifikace')}</button>`}
          <button type="button" class="set-btn" data-set-act="push-test"${pushState.busy?' disabled':''}>${_('Poslat testovací notifikaci')}</button>
        </div>
        ${pushState.msg?`<p class="set-note ok">${esc(pushState.msg)}</p>`:''}
        ${isIos?`<p class="set-note warn">${_('Na iPhonu a iPadu vyžaduje Apple pro Web Push nejprve přidání aplikace na plochu (Sdílet → Přidat na plochu) a otevření z ikony na ploše.')}</p>`:''}
        ${!pushState.serverReady&&pushState.checked?`<p class="set-note">${_('Pro plné push notifikace na pozadí nastavte na Vercelu proměnné prostředí VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, UPSTASH_REDIS_REST_URL a UPSTASH_REDIS_REST_TOKEN.')}</p>`:''}
      </div>
    </div>`;
    return;
  }
  if(setTab==='calendar'){
    const feedHttp=icsFeedUrl(false),feedWebcal=icsFeedUrl(true);
    b.innerHTML=`<div class="set-grid">
      <div class="set-card wide">
        <h2>${_('Kalendář Formule 1 (.ics)')}</h2>
        <p>${_('Přidejte si všechny závody sezony {0} přímo do Apple Calendar, Google Calendar nebo Outlooku včetně automatického upozornění před startem.',Y1)}</p>
        <div class="set-checks">
          <label><input type="checkbox" data-ics="race"${icsCfg.race?' checked':''}> ${_('Závod (GP)')}</label>
          <label><input type="checkbox" data-ics="quali"${icsCfg.quali?' checked':''}> ${_('Kvalifikace')}</label>
          <label><input type="checkbox" data-ics="sprint"${icsCfg.sprint?' checked':''}> ${_('Sprint & Sprint Quali')}</label>
          <label><input type="checkbox" data-ics="practice"${icsCfg.practice?' checked':''}> ${_('Tréninky (FP1–FP3)')}</label>
        </div>
        <div class="set-row">
          <label for="ics-alarm">${_('Připomínka v kalendáři (VALARM)')}</label>
          <select id="ics-alarm">
            ${[[0,_('Bez připomínky')],[15,_('15 minut předem')],[30,_('30 minut předem')],[60,_('1 hodinu předem')]].map(([v,lb])=>`<option value="${v}"${+icsCfg.alarm===v?' selected':''}>${esc(lb)}</option>`).join('')}
          </select>
        </div>
        <div class="set-actions">
          <button type="button" class="set-btn pri" data-set-act="ics-dl">📅 ${_('Stáhnout soubor .ics ({0})',Y1)}</button>
          <a class="set-btn" href="${esc(feedWebcal)}">↻ ${_('Odebírat živý kalendář (webcal)')}</a>
          <button type="button" class="set-btn" data-set-act="ics-copy">${_('Kopírovat URL kalendáře')}</button>
        </div>
        <textarea class="set-code" readonly aria-label="URL kalendáře">${esc(feedHttp)}</textarea>
        <p class="set-note" id="ics-msg" hidden></p>
      </div>
    </div>`;
    return;
  }
  if(setTab==='widgets'){
    const nowTeams=D.teams.filter(t=>t.g==='now');
    const prevSrc=location.protocol==='file:'?`widget.html?${new URL(embUrl()).searchParams}`:embUrl();
    b.innerHTML=`<div class="set-grid">
      <div class="set-card">
        <h2>${_('Konfigurátor webového widgetu')}</h2>
        <p>${_('Vložte si živý F1 widget na vlastní web, do Notionu, Home Assistantu nebo OBS.')}</p>
        <div class="set-row"><label for="ew-type">${_('Typ widgetu')}</label>
          <select id="ew-type">
            ${[['next-race',_('Příští závod & okruh')],['standings-drivers',_('Pořadí jezdců')],['standings-teams',_('Pohár konstruktérů')],['on-this-day',_('Dnes v historii F1')],['team',_('Karta týmu')]].map(([v,lb])=>`<option value="${v}"${embCfg.type===v?' selected':''}>${esc(lb)}</option>`).join('')}
          </select>
        </div>
        ${embCfg.type==='team'?`<div class="set-row"><label for="ew-team">${_('Tým')}</label><select id="ew-team">${nowTeams.map(t=>`<option value="${esc(t.i)}"${embCfg.team===t.i?' selected':''}>${esc(t.n)}</option>`).join('')}</select></div>`:''}
        ${embCfg.type==='standings-drivers'||embCfg.type==='standings-teams'?`<div class="set-row"><label for="ew-lim">${_('Počet řádků')}</label><select id="ew-lim">${[3,5,10].map(n=>`<option value="${n}"${+embCfg.limit===n?' selected':''}>Top ${n}</option>`).join('')}</select></div>`:''}
        <div class="set-row"><label for="ew-theme">${_('Vzhled')}</label>
          <select id="ew-theme">
            ${[['dark',_('Tmavý (F1)')],['light',_('Světlý')],['transparent',_('Průhledný')]].map(([v,lb])=>`<option value="${v}"${embCfg.theme===v?' selected':''}>${esc(lb)}</option>`).join('')}
          </select>
        </div>
        <div class="set-row"><label for="ew-lang">${_('Jazyk')}</label>
          <select id="ew-lang">
            <option value="">${_('Podle aplikace')} (${LANG.toUpperCase()})</option>
            ${Object.entries(LANGS).map(([k,n])=>`<option value="${k}"${embCfg.lang===k?' selected':''}>${esc(n)}</option>`).join('')}
          </select>
        </div>
        <div class="set-row"><label for="ew-h">${_('Výška (px)')}</label>
          <select id="ew-h">${[220,290,360,440].map(h=>`<option value="${h}"${+embCfg.height===h?' selected':''}>${h} px</option>`).join('')}</select>
        </div>
        <textarea class="set-code" id="ew-code" readonly aria-label="HTML embed kód">${esc(embSnippet())}</textarea>
        <div class="set-actions">
          <button type="button" class="set-btn pri" data-set-act="ew-copy">${_('Kopírovat embed kód')}</button>
          <a class="set-btn" href="${esc(prevSrc)}" target="_blank" rel="noopener">${_('Otevřít samostatně')} ↗</a>
        </div>
        <p class="set-note" id="ew-msg" hidden></p>
      </div>
      <div class="set-card">
        <h2>${_('Živý náhled')}</h2>
        <p>${_('Náhled odpovídá přesně tomu, co uvidí návštěvníci na vašem webu.')}</p>
        <div class="set-prev${embCfg.theme==='light'?' light':''}">
          <iframe src="${esc(prevSrc)}" height="${embCfg.height}" title="${_('Náhled widgetu')}"></iframe>
        </div>
      </div>
    </div>`;
    return;
  }
  if(setTab==='data'){
    b.innerHTML=`<div class="set-grid">
      <div class="set-card">
        <h2>${_('Aplikace a obrázky')}</h2>
        <p>${_('Správa nainstalované aplikace (PWA) a vlastních nahraných fotek či log uložených v prohlížeči.')}</p>
        <div class="set-actions">
          <button type="button" class="set-btn" data-set-act="open-img">${_('Vlastní fotky a loga')}</button>
          ${pwaPrompt?`<button type="button" class="set-btn pri" data-set-act="pwa-go">${_('Nainstalovat aplikaci')}</button>`:''}
        </div>
      </div>
      <div class="set-card">
        <h2>${_('Záloha nastavení a Můj výběr')}</h2>
        <p>${_('Exportujte nebo obnovte své sekce v Můj výběr, rozložení F1 Dashboardu a preference kalendáře.')}</p>
        <div class="set-actions">
          <button type="button" class="set-btn" data-set-act="exp-json">${_('Exportovat zálohu (.json)')}</button>
          <label class="set-btn" style="cursor:pointer">${_('Importovat zálohu')}<input type="file" id="set-imp" accept="application/json" hidden></label>
        </div>
        <p class="set-note" id="data-msg" hidden></p>
      </div>
    </div>`;
  }
}
function bindSettings(){
  $('set-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b)return;setTab=b.dataset.st;drawSettings()});
  $('set-body').addEventListener('click',async e=>{
    if(handleDashEditClick(e,drawSettings))return;
    const act=e.target.closest('[data-set-act]');if(!act)return;
    const k=act.dataset.setAct;
    if(k==='open-live')return liveHub(1);
    if(k==='push-on')return subscribePush();
    if(k==='push-off')return unsubscribePush();
    if(k==='push-test')return sendTestPush();
    if(k==='ics-dl')return downloadIcs();
    if(k==='ics-copy'){try{await navigator.clipboard.writeText(icsFeedUrl(false));const m=$('ics-msg');if(m){m.hidden=false;m.className='set-note ok';m.textContent=_('URL kalendáře zkopírována do schránky.')}}catch{}return}
    if(k==='ew-copy'){try{await navigator.clipboard.writeText(embSnippet());const m=$('ew-msg');if(m){m.hidden=false;m.className='set-note ok';m.textContent=_('HTML kód widgetu zkopírován do schránky.')}}catch{}return}
    if(k==='open-img'){$('is').textContent='';saved();$('id').showModal();return}
    if(k==='pwa-go'&&pwaPrompt){pwaPrompt.prompt();try{await pwaPrompt.userChoice}catch{};pwaPrompt=null;drawSettings();return}
    if(k==='exp-json'){
      const payload={v:1,exportedAt:new Date().toISOString(),fav:{v:2,groups:SECS},dash:DASH,ics:icsCfg,push:pushPrefs};
      const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
      const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='f1tree-backup.json';document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    }
  });
  $('set-body').addEventListener('change',async e=>{
    if(handleDashEditChange(e,drawSettings))return;
    const pp=e.target.closest('[data-pp]');if(pp){pushPrefs[pp.dataset.pp]=pp.checked;syncPushPrefs();return}
    if(e.target.id==='pp-lead'){pushPrefs.lead=+e.target.value;syncPushPrefs();return}
    const ic=e.target.closest('[data-ics]');if(ic){icsCfg[ic.dataset.ics]=ic.checked;saveIcsCfg();drawSettings();return}
    if(e.target.id==='ics-alarm'){icsCfg.alarm=+e.target.value;saveIcsCfg();drawSettings();return}
    if(e.target.id==='ew-type'){embCfg.type=e.target.value;drawSettings();return}
    if(e.target.id==='ew-team'){embCfg.team=e.target.value;drawSettings();return}
    if(e.target.id==='ew-lim'){embCfg.limit=+e.target.value;drawSettings();return}
    if(e.target.id==='ew-theme'){embCfg.theme=e.target.value;drawSettings();return}
    if(e.target.id==='ew-lang'){embCfg.lang=e.target.value;drawSettings();return}
    if(e.target.id==='ew-h'){embCfg.height=+e.target.value;drawSettings();return}
    if(e.target.id==='set-imp'){
      const f=e.target.files?.[0];e.target.value='';if(!f)return;
      const m=$('data-msg');
      try{
        const j=JSON.parse(await f.text());
        if(j.fav?.groups&&Array.isArray(j.fav.groups)){SECS=j.fav.groups;saveFav();favCount()}
        if(Array.isArray(j.dash)){DASH=j.dash;saveDash()}
        if(j.ics){icsCfg={...icsCfg,...j.ics};saveIcsCfg()}
        if(j.push){pushPrefs={...pushPrefs,...j.push};savePushPrefs()}
        if(m){m.hidden=false;m.className='set-note ok';m.textContent=_('Záloha byla úspěšně obnovena.')}
      }catch{if(m){m.hidden=false;m.className='set-note warn';m.textContent=_('Soubor zálohy se nepodařilo načíst.')}}
    }
  });
}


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
  const dst=_('Celá sezona')+' '+dy,dsh=`#sezona-${dy}-${did}`;
  $('dyr').textContent=dy;$('dyr').href=dsh;$('dyr').title=dst;$('dyr').setAttribute('aria-label',dst);$('dpy').disabled=!i;$('dny').disabled=i===ys.length-1;
  const c=e0.o.c;$('dti').innerHTML=E.map(e=>`<a href="#${esc(e.r.l)}-${dy}" title="${_('Tým')}: ${esc(e.r.n)} ${dy}">${esc(e.r.n)}</a>`).join(' / ');$('dpo').textContent=E.some(e=>e.o.m)?_('Mistr světa'):+c?_('{0}. v šampionátu',c)+', '+pts(e0.o.ct):c?_('Vyloučen ze šampionátu'):_('Bez umístění v šampionátu');
  $('dsz').href=dsh;$('dsz').textContent=dst;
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
const seaBtn=(y,r)=>`<button class="yb" data-s="${y}"${r!=null?` data-r="${r}"`:''}>${y}</button>`,drvA=(i,y)=>`<a href="#jezdec-${esc(i)}${y?'-'+y:''}">${esc(D.drivers[i].n)}</a>`;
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
    if(x.s){pendR=x.r!=null?+x.r:null;location.hash='sezona-'+x.s+(pendR!=null?'-zavod-'+(pendR+1):'')}else if(x.m){stM=x.m;stAll=false;drawStats()}else if(x.t){stK=x.t;stAll=false;drawStats()}else if(x.by){stBy=x.by;drawStats()}else if(x.all){stAll=!stAll;drawStats()}})}
let pendR=null;

// ---- prohlížeč závodních okruhů
let ckData=null,ckAll=null,ckId=null,ckF='now',ckS='gp',ckQ='',ckTurnsOn=true,ckTurnSp='all',ckDarkMap=false;
try{const v=localStorage.getItem('f1-circuit-turns');if(v==='0')ckTurnsOn=false}catch{}
const ckSlug=s=>fold(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const CK_TYPE={perm:'Stálý okruh',street:'Městský okruh',semi:'Poloměstský okruh'};
const CK_DIR={cw:'Po směru hodinových ručiček',ccw:'Proti směru hodinových ručiček',fig8:'Osmička (oba směry)'};
const CK_SP={slow:'Pomalá',med:'Střední',fast:'Rychlá',flat:'Naplno'};
async function loadCircuits(){
  if(ckAll)return ckAll;
  const[raw,ys]=await Promise.all([load('data/circuits.json'),years?Promise.resolve(null):load('data/years.json')]);
  if(ys)years=withAll(ys);
  ckData=raw;
  const byName=Object.fromEntries(raw.map(c=>[c.k,c]));
  const hist={};
  for(const Z of Object.values(years)){
    const A=yrows(Z.y);
    Z.r.forEach((r,i)=>{
      const k=r[2];if(!k)return;
      const w=A.flatMap(a=>a.r.d.filter(o=>o.r[i]===1).map(o=>({i:o.i,n:a.r.n,c:a.r.c,l:a.t.i,co:a.t.co})))[0]||null;
      (hist[k]??=[]).push({y:Z.y,gp:r[0],dt:r[1],pole:r[3],fl:r[4],laps:r[5],w,ri:i});
    });
  }
  const out=[];const seen=new Set();
  const build=(c,k)=>{
    const races=(hist[k]||[]).sort((a,b)=>b.y-a.y||b.ri-a.ri);
    const first=races.length?races[races.length-1].y:null,last=races.length?races[0].y:null;
    const wDrv={},wTeam={};
    for(const rc of races)if(rc.w){wDrv[rc.w.i]=(wDrv[rc.w.i]||0)+1;wTeam[rc.w.n]=(wTeam[rc.w.n]||0)+1}
    return{
      id:c?.id||ckSlug(k),k,n:c?.n||k,co:c?.co||(races[0]?gp(races[0].gp):''),cc:c?.cc||'',ci:c?.ci||'',
      t:c?.t||'',d:c?.d||'',len:c?.len||0,tc:c?.tc||0,rec:c?.rec||null,drs:c?.drs||0,
      now:c?.now??(last>=Y1-1?1:0),img:c?.img||'',wiki:c?.wiki||'',note:c?.note||'',turns:c?.turns||null,
      races,gpCount:races.length,first,last,
      topDrv:Object.entries(wDrv).sort((a,b)=>b[1]-a[1]).slice(0,5),
      topTeam:Object.entries(wTeam).sort((a,b)=>b[1]-a[1]).slice(0,5)
    };
  };
  for(const c of raw){seen.add(c.k);out.push(build(c,c.k))}
  for(const k of Object.keys(hist))if(!seen.has(k))out.push(build(null,k));
  ckAll=out;return ckAll;
}
const ckFiltered=()=>{
  if(!ckAll)return[];
  const q=fold(ckQ.trim());
  let L=ckAll.filter(c=>{
    if(q){return fold(`${c.n} ${c.k} ${c.co} ${c.ci}`).includes(q)}
    if(ckF==='now')return c.now;
    if(ckF==='turns')return!!c.turns;
    if(ckF==='old')return!c.now;
    return true;
  });
  const S={
    gp:(a,b)=>b.gpCount-a.gpCount||b.now-a.now||a.n.localeCompare(b.n,'cs'),
    len:(a,b)=>(b.len||0)-(a.len||0)||b.gpCount-a.gpCount,
    tc:(a,b)=>(b.tc||0)-(a.tc||0)||b.gpCount-a.gpCount,
    name:(a,b)=>a.n.localeCompare(b.n,'cs')
  };
  return L.sort(S[ckS]||S.gp);
};
async function circuits(id,push){
  setView('circuits');ckId=id||null;ckTurnSp='all';
  if(push)location.hash=ckId?'okruh-'+ckId:'okruhy';
  $('now').querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.home==='circuits'));
  if(!ckAll){
    $('circuits').innerHTML=`<div class="w ck-top"><h1>${_('Závodní okruhy F1')}</h1><p>${_('Načítám okruhy…')}</p></div>`;
    await Promise.all([loadCircuits(),loadCkMaps()]);
  }
  if(VIEW==='circuits'){drawCircuits();scrollTo(0,0)}
}
function ckCardImg(im,c,w){
  if(c.img){
    im.decoding='async';im.loading='lazy';
    im.onerror=()=>{if(!im.dataset.fb&&c.wiki){im.dataset.fb='1';wpThumb('en',c.wiki).then(u=>{if(u&&im.isConnected)im.src=u})}else im.alt=_('Obrázek okruhu se nepodařilo načíst')};
    im.src=wikiFile(c.img,w);
  }
}
function drawCircuits(){
  if(!ckAll)return;
  if(ckId){
    const c=ckAll.find(x=>x.id===ckId||ckSlug(x.k)===ckId);
    if(c)return drawCircuitDetail(c);
    ckId=null;
  }
  for(const k of['--band','--two','--on','--red','--on2'])document.documentElement.style.removeProperty(k);
  const L=ckFiltered();
  const nNow=ckAll.filter(c=>c.now).length,nTurns=ckAll.filter(c=>c.turns).length,nOld=ckAll.filter(c=>!c.now).length;
  const flts=[['now',_('Aktuální ({0})',nNow)],['turns',_('S popisem zatáček ({0})',nTurns)],['old',_('Historické ({0})',nOld)],['all',_('Všechny ({0})',ckAll.length)]];
  $('circuits').innerHTML=`<div class="w ck-top">
    <h1>${_('Závodní okruhy F1')}</h1>
    <p>${_('Přehled okruhů mistrovství světa Formule 1 (1950–{0}). U vybraných tratí najdete mapu okruhu, technické údaje, historii závodů a přepínatelný popis všech zatáček.',Y1)}</p>
    <div class="ck-ctl">
      <input id="ckq" type="search" value="${esc(ckQ)}" placeholder="${_('Hledat okruh, město nebo zemi')}" aria-label="${_('Hledat okruh, město nebo zemi')}" autocomplete="off">
      <label>${_('Řadit')} <select id="cks">
        <option value="gp"${ckS==='gp'?' selected':''}>${_('podle počtu GP')}</option>
        <option value="len"${ckS==='len'?' selected':''}>${_('podle délky')}</option>
        <option value="tc"${ckS==='tc'?' selected':''}>${_('podle počtu zatáček')}</option>
        <option value="name"${ckS==='name'?' selected':''}>${_('podle názvu')}</option>
      </select></label>
      <div class="ck-flt" role="group" aria-label="${_('Filtr okruhů')}">${flts.map(([k,lbl])=>`<button data-ckf="${k}" aria-pressed="${!ckQ.trim()&&k===ckF}">${esc(lbl)}</button>`).join('')}</div>
      <span class="ck-cnt" role="status">${pl(L.length,'okruh','okruhy','okruhů')}</span>
    </div>
    ${L.length?`<div class="ck-grid">${L.map(c=>{
      const col=NAT[c.cc]?.[0]||'#e10600',th=ckThumb(c);
      return`<button class="ck-card" data-ck="${esc(c.id)}" style="--c:${col}">
        <div class="ck-thumb${th||c.img?'':' dark'}">
          ${th?th:c.img?`<img data-ckimg="${esc(c.id)}" alt="${esc(c.n)}">`:`<span class="ck-no">${esc(c.k)}</span>`}
          ${c.turns?`<span class="ck-badge t">${_('Popis zatáček')}</span>`:''}
          ${c.tc?`<span class="ck-badge">${pl(c.tc,'zatáčka','zatáčky','zatáček')}</span>`:''}
        </div>
        <div class="ck-card-b">
          <b>${esc(c.n)}</b>
          <small>${esc([c.ci,c.co].filter(Boolean).join(', '))}${c.t?' · '+_(CK_TYPE[c.t]):''}</small>
          <div class="ck-card-m">
            ${c.len?`<span><strong>${nf(c.len.toFixed(3))}</strong> km</span>`:''}
            <span><strong>${c.gpCount}</strong> GP</span>
            ${c.first?`<span>${c.first===c.last?c.first:c.first+'–'+c.last}</span>`:''}
          </div>
        </div>
      </button>`;
    }).join('')}</div>`:`<p>${_('Žádný okruh neodpovídá. Zkuste jiný název nebo filtr.')}</p>`}
  </div>`;
  $('circuits').querySelectorAll('img[data-ckimg]').forEach(im=>{const c=ckAll.find(x=>x.id===im.dataset.ckimg);if(c)ckCardImg(im,c,520)});
}
// ---- vlastní náčrtky okruhů: layout, tribuny, DRS, Straight Mode
let ckShapes={},ckVar=0,ckMaps=null,ckZones=null,ckView='lay',ckNums=true,ckGrip='n',ckHl=-1,ckRO=null;
try{if(localStorage.getItem('f1-circuit-nums')==='0')ckNums=false}catch{}
const loadCkMaps=async()=>{if(!ckMaps)try{[ckMaps,ckZones,ckShapes]=await Promise.all([load('data/circuit-maps.json'),load('data/circuit-zones.json'),load('data/circuit-shapes.json')])}catch{ckMaps={};ckZones={};ckShapes={}}};
// bezejmenné tribuny u stejné zatáčky tvoří jednu položku
const ckStands=m=>{const out=[],by={};for(const s of m.s){if(s.n){out.push(s);continue}if(by[s.t])by[s.t].g.push(...s.g);else out.push(by[s.t]={n:'',t:s.t,g:[...s.g]})}return out};
const ckZoneList=c=>{const z=ckZones?.[c.id];return ckView==='drs'?z?.drs:ckView==='sm'?z?.sm?.[ckGrip]:null};
const ckLen=m=>{let L=0;const p=m.p,n=p.length;for(let i=0;i<n;i+=2)L+=Math.hypot(p[(i+2)%n]-p[i],p[(i+3)%n]-p[i+1]);return L};
// poloha zatáček v metrech od startu
const ckTurnPos=m=>{const n=m.p.length/2,st=ckLen(m)/n;return m.t.map(t=>{let b=0,bd=1e9;for(let i=0;i<n;i++){const d=Math.hypot(m.p[i*2]-t[0],m.p[i*2+1]-t[1]);if(d<bd){bd=d;b=i}}return b*st})};
function ckSvg(c,W,H){
  const m=ckMaps[c.id],rot=(m.h>m.w)!==(H>W)&&Math.max(m.w/m.h,m.h/m.w)>1.15;   // na výšku/na šířku podle plochy
  const X=rot?m.h:m.w,Y=rot?m.w:m.h,u=Math.max(X/W,Y/H),R=(x,y)=>rot?[y,m.w-x]:[x,y],f=v=>Math.round(v*10)/10;
  const P=[];for(let i=0;i<m.p.length;i+=2)P.push(R(m.p[i],m.p[i+1]));
  const n=P.length,pts=a=>a.map(p=>f(p[0])+','+f(p[1])).join(' '),flat=g=>{const o=[];for(let i=0;i<g.length;i+=2)o.push(R(g[i],g[i+1]));return o};
  const dir=(i,k=2)=>{const a=P[(i-k+n)%n],b=P[(i+k)%n],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/d,(b[1]-a[1])/d]};
  const near=q=>{let b=0,bd=1e9;for(let i=0;i<n;i++){const d=Math.hypot(P[i][0]-q[0],P[i][1]-q[1]);if(d<bd){bd=d;b=i}}return[b,bd]};
  const put=[],k0=W<500?.8:1,r=11*u*k0;
  // popisek posouvej od tratě, dokud nepřekáží trati ani jinému popisku
  const place=(q,nx,ny,ds)=>{let best=null,bs=1e9;for(const[k,d]of ds.entries())for(const[j,sg]of[[0,1],[1,-1]]){
    const p=[q[0]+nx*d*sg*u,q[1]+ny*d*sg*u];let sc=k*1.2+j*1.6;
    for(const o of put){const g=Math.hypot(o[0]-p[0],o[1]-p[1])/r;if(g<2.1)sc+=(2.1-g)*9}
    const t=near(p)[1]/u;if(t<15)sc+=(15-t)*.7;
    if(p[0]<r||p[1]<r||p[0]>X-r||p[1]>Y-r)sc+=30;
    if(sc<bs){bs=sc;best=p}}put.push(best);return best};
  let base='',top='',lab='';
  if(ckView==='st'){
    ckStands(m).forEach((s,i)=>{
      const gs=s.g.map(flat),ar=g=>Math.abs(g.reduce((a,p,k)=>{const q=g[(k+1)%g.length];return a+p[0]*q[1]-q[0]*p[1]},0));
      const big=gs.reduce((a,g)=>ar(g)>ar(a)?g:a),mid=[0,1].map(j=>big.reduce((a,p)=>a+p[j],0)/big.length),[k]=near(mid);
      let nx=mid[0]-P[k][0],ny=mid[1]-P[k][1];const d=Math.hypot(nx,ny)||1,p=place(mid,nx/d,ny/d,[14,20,28,38,50]);
      base+=`<g class="ck-st${ckHl===i?' hl':''}" data-st="${i}">${gs.map(g=>`<polygon points="${pts(g)}"/>`).join('')}<title>${i+1}. ${esc(s.n||_('Tribuna bez názvu'))}</title></g>`;
      lab+=`<g class="ck-sl${ckHl===i?' hl':''}" data-st="${i}"><line x1="${f(mid[0])}" y1="${f(mid[1])}" x2="${f(p[0])}" y2="${f(p[1])}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r*.92)}"/><text x="${f(p[0])}" y="${f(p[1])}" font-size="${f(12*u*k0)}">${i+1}</text></g>`;
    });
  }
  const zs=ckZoneList(c);
  if(zs?.length){
    const st=ckLen(m)/n,at=v=>{v/=st;const i=Math.floor(v),t=v-i,a=P[i%n],b=P[(i+1)%n];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
    zs.forEach(([a,b],i)=>{
      const L=[at(a)];for(let k=Math.floor(a/st)+1;k*st<b;k++)L.push(P[k%n]);L.push(at(b));
      const tick=v=>{const q=at(v),[dx,dy]=dir(Math.round(v/st)%n),w=9*u;return`<line class="tk" x1="${f(q[0]-dy*w)}" y1="${f(q[1]+dx*w)}" x2="${f(q[0]+dy*w)}" y2="${f(q[1]-dx*w)}"/>`};
      const k=Math.round((a+b)/2/st)%n,[dx,dy]=dir(k),p=place(P[k],dy,-dx,[22,30,40]);
      top+=`<polyline class="zn" points="${pts(L)}"/>${tick(a)}`;
      lab+=`<g class="ck-zl"><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r*1.1)}"/><text x="${f(p[0])}" y="${f(p[1])}" font-size="${f(12.5*u*k0)}">${i+1}</text></g>`;
    });
  }
  if(ckNums)m.t.forEach((t,i)=>{const q=R(t[0],t[1]),[k]=near(q),[dx,dy]=dir(k,3),p=place(q,dy*t[2],-dx*t[2],[19,26,35,46]);
    lab+=`<g class="ck-tl"><line x1="${f(q[0])}" y1="${f(q[1])}" x2="${f(p[0])}" y2="${f(p[1])}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r*.86)}"/><text x="${f(p[0])}" y="${f(p[1])}" font-size="${f(11.5*u*k0)}">${i+1}</text></g>`});
  // start a směr jízdy
  const[dx,dy]=dir(0),s0=P[0],w=10*u,o=[s0[0]+dy*18*u,s0[1]-dx*18*u],e=[o[0]+dx*26*u,o[1]+dy*26*u],h=6*u;
  const start=`<line class="sf" x1="${f(s0[0]-dy*w)}" y1="${f(s0[1]+dx*w)}" x2="${f(s0[0]+dy*w)}" y2="${f(s0[1]-dx*w)}"/><g class="ar"><line x1="${f(o[0])}" y1="${f(o[1])}" x2="${f(e[0])}" y2="${f(e[1])}"/><polygon points="${pts([[e[0]+dx*h*1.6,e[1]+dy*h*1.6],[e[0]-dy*h,e[1]+dx*h],[e[0]+dy*h,e[1]-dx*h]])}"/></g>`;
  const cx=20*u,cy=24*u;
  const north=`<g class="ck-n" transform="translate(${f(cx)} ${f(cy)})"><g transform="rotate(${rot?-90:0})"><polygon points="${pts([[0,-13*u],[5*u,5*u],[0,1.5*u],[-5*u,5*u]])}"/></g><text x="${f(rot?16*u:0)}" y="${f(rot?0:14*u)}" font-size="${f(11*u)}">${_('S')}</text></g>`;
  return`<svg class="ck-svg v-${ckView} g-${ckGrip}" viewBox="0 0 ${X} ${Y}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(c.n)}: ${esc(ckViewName(ckView))}">${m.pit.map(g=>`<polyline class="pit" points="${pts(flat(g))}"/>`).join('')}${base}<polygon class="cas" points="${pts(P)}"/><polygon class="tr" points="${pts(P)}"/>${top}${start}${lab}${north}</svg>`;
}
// zaniklé tratě: jen tvar, natočení a směr jízdy zdroj nezaručuje
function ckShapeSvg(p,label,W,H){
  const P=[];for(let i=0;i<p.length;i+=2)P.push([p[i],p[i+1]]);
  const box=A=>{const x=A.map(a=>a[0]),y=A.map(a=>a[1]);return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]};
  let A=P,b=box(P);const w=b[2]-b[0],h=b[3]-b[1];
  if((h>w)!==(H>W)&&Math.max(w/h,h/w)>1.15){A=P.map(a=>[a[1],-a[0]]);b=box(A)}
  const m=Math.max((b[2]-b[0])/W,(b[3]-b[1])/H)*30,q=A.map(a=>a.map(v=>+v.toFixed(1)).join(',')).join(' ');
  return`<svg class="ck-svg v-lay" viewBox="${[b[0]-m,b[1]-m,b[2]-b[0]+2*m,b[3]-b[1]+2*m].map(v=>v.toFixed(1)).join(' ')}" role="img" aria-label="${esc(label)}"><polygon class="cas" points="${q}"/><polygon class="tr" points="${q}"/></svg>`;
}
const ckYears=y=>y.replace(/-/g,'–').replace(/,/g,', ');
// jen náčrtky, které pro okruh dávají smysl a máme je doložené
const ckViews=c=>{const m=ckMaps?.[c.id],z=ckZones?.[c.id];return[...(m||ckShapes[c.k]?['lay']:[]),...(m?.s.length?['st']:[]),...(z?.drs?.length?['drs']:[]),...(z?.sm?['sm']:[]),...(c.img?['map']:[])]};
const ckDraw=(c,w,h)=>ckMaps?.[c.id]?ckSvg(c,w,h):ckShapeSvg(ckShapes[c.k][ckVar].p,`${c.n}: ${ckYears(ckShapes[c.k][ckVar].y)}`,w,h);
// náhled na kartě: čistý tvar poslední podoby tratě
const ckThumb=c=>{const p=ckMaps?.[c.id]?.p||ckShapes[c.k]?.at(-1).p;return p?ckShapeSvg(p,c.n,320,200):''};
const ckViewName=v=>({lay:_('Layout'),st:_('Tribuny'),drs:_('Zóny DRS'),sm:_('Straight Mode'),map:_('Mapa z Wikimedia')})[v];
const ckTn=t=>t<0?'':t?_('u zatáčky {0}',t):_('u startu a cíle');
function ckLegend(c){
  const m=ckMaps[c.id],V=ckShapes[c.k];
  if(!m)return V.length<2?`<p class="ck-hint">${_('Trať v sezonách {0}',ckYears(V[0].y))}</p>`:`<div class="ck-tflt ck-vars" role="group" aria-label="${_('Podoba tratě podle sezon')}">${V.map((v,i)=>`<button type="button" data-ckvar="${i}" aria-pressed="${i===ckVar}">${ckYears(v.y)}</button>`).join('')}</div>`;
  if(ckView==='st'){
    const L=ckStands(m);
    return`<ol class="ck-lst">${L.map((s,i)=>`<li><button type="button" data-stand="${i}" aria-pressed="${ckHl===i}"><i>${i+1}</i><span><b>${s.n?esc(s.n):s.g.length>1?_('Tribuny bez názvu ({0})',s.g.length):_('Tribuna bez názvu')}</b><small>${ckTn(s.t)}</small></span></button></li>`).join('')}</ol>
      <p class="ck-hint">${_('Klepnutím tribunu na náčrtku zvýrazníte. Dočasné tribuny mohou chybět a názvy se od vstupenek mohou lišit, před nákupem je ověřte u pořadatele.')}</p>`;
  }
  if(ckView==='drs'||ckView==='sm'){
    const L=ckZoneList(c),sm=ckView==='sm',tp=ckTurnPos(m),T=ckLen(m);
    const intro=sm?_('Straight Mode otevírá v sezoně 2026 přední i zadní křídlo všem vozům, bez ohledu na odstup. Nahradil DRS.'):_('DRS se používalo do konce sezony 2025. V závodě ho směl otevřít jezdec do sekundy za soupeřem.');
    if(!L.length)return`<p class="ck-hint">${intro}</p><p class="ck-empty">${sm&&ckGrip==='l'?_('Při snížené přilnavosti tu žádná zóna není.'):_('Na tomto okruhu se Straight Mode nepoužívá.')}</p>`;
    const prev=v=>{v%=T;let b=0,bd=1e9;tp.forEach((p,i)=>{const d=((v-p)%T+T)%T;if(d<bd){bd=d;b=i+1}});return b},nxt=v=>{v%=T;let b=0,bd=1e9;tp.forEach((p,i)=>{const d=((p-v)%T+T)%T;if(d<bd){bd=d;b=i+1}});return b};
    return`<p class="ck-hint">${intro}</p><ol class="ck-lst z">${L.map(([a,b],i)=>`<li><div><i>${i+1}</i><span><b>${_('Za zatáčkou {0} až před zatáčku {1}',prev(a),nxt(b))}</b><small>${_('asi {0} m',nf(Math.round((b-a)/10)*10))}</small></span></div></li>`).join('')}</ol>`;
  }
  return'';
}
function ckCredit(c){
  const a=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  if(!ckMaps[c.id])return`${_('Vlastní náčrtek')} · ${a('https://github.com/julesr0y/f1-circuits-svg','f1-circuits-svg')} (CC BY 4.0)`;
  return{lay:`${_('Vlastní náčrtek')} · ${a('https://github.com/bacinger/f1-circuits','f1-circuits')}`,
    st:`${_('Vlastní náčrtek')} · © ${a('https://www.openstreetmap.org/copyright','OpenStreetMap')}`,
    drs:`${_('Vlastní náčrtek')} · ${ckZones?.[ckId]?.fp?_('podle telemetrie z tréninku 2025'):_('podle telemetrie z kvalifikace 2025')}, ${a('https://openf1.org','OpenF1')} · ±20 m`,
    sm:`${_('Vlastní náčrtek')} · ${_('podle map FIA pro sezonu 2026')}, ${a('https://www.fia.com/documents/championships/fia-formula-one-world-championship-14','FIA')}`}[ckView];
}
function drawCkMap(c){
  const box=$('ck-mapbox');if(!box)return;
  const vs=ckViews(c);if(!vs.includes(ckView)&&vs.length)ckView=vs[0];
  const has=!!ckMaps?.[c.id],own=vs.length>0&&ckView!=='map';ckRO?.disconnect();
  const btn=(k,on,t)=>`<button type="button" data-ckv="${k}" aria-pressed="${on}">${t}</button>`;
  box.innerHTML=`${vs.length>1?`<div class="ck-views" role="group" aria-label="${_('Výběr náčrtku')}">${vs.map(k=>btn(k,k===ckView,ckViewName(k))).join('')}</div>`:''}
    <div class="ck-map-stage${own?' own':''}${ckDarkMap?' dark':''}" id="ck-stage" role="button" tabindex="0" aria-label="${_('Zvětšit mapu okruhu')}">
      ${own?'':c.img?`<img id="ck-map-img" alt="${esc(c.n)}">`:`<span class="ck-no" style="color:#555">${esc(c.n)}</span>`}
    </div>
    <div class="ck-map-bar">
      <span>${own?ckCredit(c):c.img?`<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c.img)}" target="_blank" rel="noopener">Wikimedia Commons</a> · ${_('Kliknutím zvětšíte')}`:_('Mapa okruhu není v databázi k dispozici.')}</span>
      <span class="ck-tools">
        ${own&&ckView==='sm'?`<button type="button" data-ckg="n" aria-pressed="${ckGrip==='n'}">${_('Běžná přilnavost')}</button><button type="button" data-ckg="l" aria-pressed="${ckGrip==='l'}">${_('Snížená přilnavost')}</button>`:''}
        ${own&&has&&ckMaps[c.id].t.length?`<button type="button" id="ck-nums" aria-pressed="${ckNums}">${_('Čísla zatáček')}</button>`:''}
        ${own||c.img?`<button type="button" id="ck-bg">${ckDarkMap?_('Světlé pozadí mapy'):_('Tmavé pozadí mapy')}</button>`:''}
      </span>
    </div>
    ${own?`<div class="ck-leg">${ckLegend(c)}</div>`:''}`;
  if(own){
    const st=$('ck-stage');let lw=0;
    const paint=()=>{const w=st.clientWidth,h=st.clientHeight;if(w&&w!==lw){lw=w;st.innerHTML=ckDraw(c,w,h)}};
    paint();if('ResizeObserver'in window){ckRO=new ResizeObserver(paint);ckRO.observe(st)}
  }else{const im=$('ck-map-img');if(im)ckCardImg(im,c,1200)}
}
function drawCircuitDetail(c){
  const listNow=ckFiltered();
  const idx=listNow.findIndex(x=>x.id===c.id);
  const prev=idx>0?listNow[idx-1]:null,next=idx>=0&&idx<listNow.length-1?listNow[idx+1]:null;
  const p=pal('',Y1,c.cc),st=document.documentElement.style;
  for(const[k,v]of Object.entries({'--band':p.m,'--two':p.s,'--on':p.o,'--red':p.h,'--on2':p.oh}))st.setProperty(k,v);
  try{history.replaceState(null,'','#okruh-'+c.id)}catch{}
  const mapUrl=c.img?wikiFile(c.img,1200):'';
  const specs=[
    [c.len?nf(c.len.toFixed(3))+' km':'','Délka okruhu'],
    [c.tc?String(c.tc):'','Počet zatáček'],
    [c.d?_(CK_DIR[c.d]):'','Směr jízdy'],
    [c.t?_(CK_TYPE[c.t]):'','Typ okruhu'],
    [c.drs?String(c.drs):'','DRS zóny'],
    [c.rec?`${c.rec[0]} (${c.rec[1]}, ${c.rec[2]})`:'','Traťový rekord'],
    [c.first?String(c.first):'','První GP F1'],
    [c.last?String(c.last):'','Poslední GP F1']
  ].filter(x=>x[0]);
  const turns=c.turns||[];
  const visTurns=ckTurnSp==='all'?turns:turns.filter(t=>t[3]===ckTurnSp);
  const spCounts={slow:0,med:0,fast:0,flat:0};for(const t of turns)spCounts[t[3]]=(spCounts[t[3]]||0)+1;
  const turnsHtml=turns.length?`<section class="ck-turns-sec" aria-label="${_('Popis všech zatáček okruhu')}">
    <div class="ck-turns-hd">
      <div>
        <h2>${_('Popis všech zatáček okruhu')} (${turns.length})</h2>
        <small>${ckTurnsOn?_('Zobrazen podrobný průvodce každou zatáčkou okruhu.'):_('Popis zatáček je skrytý. Přepínačem ho kdykoli zapnete.')}</small>
      </div>
      <button type="button" class="ck-sw" id="ck-sw" role="switch" aria-checked="${ckTurnsOn}">
        <span class="ck-sw-tr" aria-hidden="true"></span>
        <span>${_('Popis zatáček')}: <strong>${ckTurnsOn?_('Zapnuto'):_('Vypnuto')}</strong></span>
      </button>
    </div>
    ${ckTurnsOn?`<div class="ck-tflt" role="group" aria-label="${_('Filtr rychlosti zatáček')}">
      <button data-cksp="all" aria-pressed="${ckTurnSp==='all'}">${_('Všechny')} (${turns.length})</button>
      ${['slow','med','fast','flat'].filter(k=>spCounts[k]).map(k=>`<button data-cksp="${k}" aria-pressed="${ckTurnSp===k}">${_(CK_SP[k])} (${spCounts[k]})</button>`).join('')}
    </div>
    <ol class="ck-tlist">${visTurns.map(([num,nm,dir,sp,desc])=>`<li class="ck-turn s-${sp}">
      <div class="ck-tnum">T${esc(num)}</div>
      <div>
        <div class="ck-tinfo-h">
          <b>${nm?esc(nm):_('Zatáčka {0}',num)}</b>
          <span class="ck-pill">${dir==='L'?'↶ '+_('Levá'):'↷ '+_('Pravá')}</span>
          <span class="ck-pill sp">${_(CK_SP[sp])}</span>
        </div>
        <p>${esc(desc)}</p>
      </div>
    </li>`).join('')}</ol>`:''}
  </section>`:'';
  const histRows=c.races.map(r=>`<tr>
    <th scope="row">${seaBtn(r.y,r.ri)}</th>
    <td>${esc(gp(r.gp))}</td>
    <td>${dstr(r.dt)}</td>
    <td>${r.w?drvA(r.w.i,r.y):'–'}</td>
    <td>${r.w?`<a href="#${esc(r.w.l)}-${r.y}">${esc(r.w.n)}</a>`:'–'}</td>
    <td>${r.pole?drvA(r.pole,r.y):'–'}</td>
    <td>${r.laps??'–'}</td>
  </tr>`).join('');
  $('circuits').innerHTML=`<div class="ck-band"><div class="w">
    <div class="ck-nav">
      <button type="button" class="ck-back" data-ckback="1">← ${_('Všechny okruhy')}</button>
      <span class="sp"></span>
      <button type="button" class="ar" data-ck="${prev?esc(prev.id):''}" aria-label="${_('Předchozí okruh')}"${prev?'':' disabled'}>←</button>
      <button type="button" class="ar" data-ck="${next?esc(next.id):''}" aria-label="${_('Další okruh')}"${next?'':' disabled'}>→</button>
    </div>
    <div class="ck-hero">
      <div>
        <h1>${esc(c.n)}</h1>
        <p class="ck-sub">${esc([c.ci,c.co].filter(Boolean).join(', '))}${c.t?' · '+_(CK_TYPE[c.t]):''}${c.wiki?` · <a href="${esc(wl('en',c.wiki))}" target="_blank" rel="noopener">${_('Wikipedie')}</a>`:''}</p>
      </div>
      <div class="ck-kpis">
        ${c.len?`<div><b class="f">${nf(c.len.toFixed(3))}</b><span>km</span></div>`:''}
        ${c.tc?`<div><b class="f">${c.tc}</b><span>${_('zatáček')}</span></div>`:''}
        <div><b class="f">${c.gpCount}</b><span>${_('závodů F1')}</span></div>
        ${c.first?`<div><b class="f">${c.first===c.last?c.first:c.first+'–'+c.last}</b><span>${_('období')}</span></div>`:''}
      </div>
    </div>
  </div></div>
  <div class="w ck-body">
    <div class="ck-main">
      <div class="ck-map-card" id="ck-mapbox"></div>
      <aside class="ck-side">
        <h2>${_('Parametry okruhu')}</h2>
        ${c.note?`<p class="ck-note">${esc(c.note)}</p>`:''}
        ${specs.length?`<dl class="ck-dl">${specs.map(([v,k])=>`<div><dt>${_(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`:''}
        ${c.topDrv.length?`<div class="ck-win-mini"><h3>${_('Nejúspěšnější jezdci')}</h3><ol>${c.topDrv.slice(0,3).map(([id,cnt])=>`<li>${drvA(id)}<b>${cnt}×</b></li>`).join('')}</ol></div>`:''}
        ${c.topTeam.length?`<div class="ck-win-mini"><h3>${_('Nejúspěšnější týmy')}</h3><ol>${c.topTeam.slice(0,3).map(([nm,cnt])=>`<li><span>${esc(nm)}</span><b>${cnt}×</b></li>`).join('')}</ol></div>`:''}
      </aside>
    </div>
    ${turnsHtml}
    ${c.races.length?`<section class="ck-hist">
      <h2>${_('Závody Formule 1 na okruhu')} (${c.races.length})</h2>
      <div class="sc"><table class="ct"><thead><tr><th>${_('Sezona')}</th><th>${_('Velká cena')}</th><th>${_('Datum')}</th><th>${_('Vítěz')}</th><th>${_('Tým')}</th><th>${_('Pole position')}</th><th>${_('Kol')}</th></tr></thead><tbody>${histRows}</tbody></table></div>
    </section>`:''}
  </div>`;
  ckHl=-1;ckVar=Math.max(0,(ckShapes[c.k]?.length||1)-1);drawCkMap(c);
}
function openCkLightbox(c){
  const im=$('ck-map-img');
  if(!im){
    if(!ckViews(c).length||ckView==='map')return;
    $('lp').hidden=$('ln').hidden=true;
    const w=Math.round(innerWidth*.94),h=Math.round(innerHeight*.8);
    $('lt').innerHTML=`${esc(c.n)} · ${ckViewName(ckView)} · ${ckCredit(c)}`;
    $('li').innerHTML=`<div class="ck-map-stage own big${ckDarkMap?' dark':''}" style="width:${w}px;height:${h}px">${ckDraw(c,w,h)}</div>`;
    $('lb').showModal();return;
  }
  if(!im.src)return;
  $('lp').hidden=$('ln').hidden=true;
  $('lt').innerHTML=`${esc(c.n)}${c.img?` · <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c.img)}" target="_blank" rel="noopener">Wikimedia Commons</a>`:''}`;
  $('li').innerHTML=`<img src="${esc(im.src)}" alt="${esc(c.n)}" style="background:${ckDarkMap?'#12131a':'#f4f5f8'};padding:20px;${ckDarkMap?'filter:invert(1) hue-rotate(180deg) contrast(1.08)':''}">`;
  $('lb').showModal();
}
function bindCircuits(){
  const el=$('circuits');
  el.addEventListener('click',e=>{
    const back=e.target.closest('[data-ckback]');if(back){circuits(null,1);return}
    const card=e.target.closest('[data-ck]');if(card&&card.dataset.ck&&!card.disabled){circuits(card.dataset.ck,1);return}
    const flt=e.target.closest('[data-ckf]');if(flt){ckF=flt.dataset.ckf;ckQ='';drawCircuits();return}
    const sp=e.target.closest('[data-cksp]');if(sp){ckTurnSp=sp.dataset.cksp;drawCircuits();return}
    const sw=e.target.closest('#ck-sw');if(sw){ckTurnsOn=!ckTurnsOn;try{localStorage.setItem('f1-circuit-turns',ckTurnsOn?'1':'0')}catch{}drawCircuits();return}
    const cur=ckId&&ckAll?.find(x=>x.id===ckId||ckSlug(x.k)===ckId);
    const redraw=sel=>{drawCkMap(cur);el.querySelector(sel)?.focus({preventScroll:true})};
    const bg=e.target.closest('#ck-bg');if(bg){ckDarkMap=!ckDarkMap;redraw('#ck-bg');return}
    const vw=e.target.closest('[data-ckv]');if(vw){ckView=vw.dataset.ckv;ckHl=-1;redraw(`[data-ckv="${ckView}"]`);return}
    const vr=e.target.closest('[data-ckvar]');if(vr){ckVar=+vr.dataset.ckvar;redraw(`[data-ckvar="${ckVar}"]`);return}
    const gr=e.target.closest('[data-ckg]');if(gr){ckGrip=gr.dataset.ckg;redraw(`[data-ckg="${ckGrip}"]`);return}
    if(e.target.closest('#ck-nums')){ckNums=!ckNums;try{localStorage.setItem('f1-circuit-nums',ckNums?'1':'0')}catch{}redraw('#ck-nums');return}
    const sd=e.target.closest('[data-stand]')||e.target.closest('[data-st]');if(sd){const i=+(sd.dataset.stand??sd.dataset.st);ckHl=ckHl===i?-1:i;
      el.querySelectorAll('[data-st]').forEach(g=>g.classList.toggle('hl',+g.dataset.st===ckHl));el.querySelectorAll('[data-stand]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.stand===ckHl));return}
    const st=e.target.closest('#ck-stage');if(st&&ckId){const c=ckAll?.find(x=>x.id===ckId);if(c)openCkLightbox(c);return}
    const sb=e.target.closest('[data-s]');if(sb){pendR=sb.dataset.r!=null?+sb.dataset.r:null;location.hash='sezona-'+sb.dataset.s+(pendR!=null?'-zavod-'+(pendR+1):'');return}
  });
  el.addEventListener('input',e=>{if(e.target.id==='ckq'){ckQ=e.target.value;drawCircuits();const q=$('ckq');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}}});
  el.addEventListener('change',e=>{if(e.target.id==='cks'){ckS=e.target.value;drawCircuits()}});
  el.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.id==='ck-stage'&&ckId){e.preventDefault();const c=ckAll?.find(x=>x.id===ckId);if(c)openCkLightbox(c)}});
}

const go=(t,y,keep)=>{
  if(VIEW!=='team'){setView('team');keep=0;location.hash=t+'-'+(y||byK[t].b);scrollTo(0,0)}
  T=byK[t];const L=seasons(t);S=L.find(s=>s.y===y)||L[L.length-1];car=0;shot=0;
  try{history.replaceState(null,'','#'+t+'-'+S.y)}catch{}
  if(!keep)drawTeam();
  drawSeason();
};
const era=()=>T.e.find(e=>S.y>=e.a&&S.y<=e.b);
const range=e=>e.a===e.b?e.a:e.a+'–'+e.b;

function drawNow(){const n=favLen();$('now').innerHTML=`<button data-home="teams">${_('Rodokmen týmů')}</button><button data-home="drivers">${_('Rodokmen jezdců')}</button><button data-home="live"><i class="ldot" aria-hidden="true"></i>${_('Aktuální sezona')}</button><button data-home="season">${_('Sezony')}</button><button data-home="circuits">${_('Okruhy')}</button><button data-home="stats">${_('Statistiky')}</button><button data-home="mine">${_('Můj výběr')}${n?` (${n})`:''}</button>`+D.teams.filter(t=>t.g==='now').map(t=>`<button data-t="${esc(t.i)}">${tag(t.i,t.n)}${esc(t.n)}</button>`).join('');logos($('now'))}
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
  const st=_('Celá sezona')+' '+S.y,sh='#sezona-'+S.y;
  $('yr').textContent=S.y;$('yr').href=sh;$('yr').title=st;$('yr').setAttribute('aria-label',st);$('py').disabled=!i;$('ny').disabled=i===L.length-1;$('ys').textContent=st;$('ys').href=sh;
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

// ---- chytré vyhledávání napříč celým webem (týmy, jezdci, vozy, okruhy, sezony, závody, sekce)
let gsIdx=null,gsCk=null,gsCkP=null,gsYrP=null,gsRes=[],gsCur=-1,gsOpen=false;
const GS_REC_KEY='f1-gs-rec';
const gsLoadRec=()=>{try{const a=JSON.parse(localStorage.getItem(GS_REC_KEY)||'[]');return Array.isArray(a)?a.slice(0,5):[]}catch{return[]}};
const gsSaveRec=it=>{
  if(!it?.act)return;
  const rec=gsLoadRec().filter(x=>x.id!==it.id);
  rec.unshift({id:it.id,t:it.t,u:it.u,m:it.m||'',act:it.act});
  try{localStorage.setItem(GS_REC_KEY,JSON.stringify(rec.slice(0,5)))}catch{}
};
const gsEnsureCk=()=>{
  if(ckAll)return gsCk=ckAll;
  if(gsCk)return gsCk;
  if(!gsCkP)gsCkP=load('data/circuits.json').then(a=>{gsCk=a;if(gsOpen)gsUpdate()}).catch(()=>{});
  return null;
};
const gsEnsureYr=()=>{
  if(years)return years;
  if(!gsYrP)gsYrP=load('data/years.json').then(a=>{years=withAll(a);if(gsOpen)gsUpdate()}).catch(()=>{});
  return null;
};
function gsBuild(){
  if(gsIdx)return gsIdx;
  const C=careers(),cars=[];
  for(const t of D.teams){
    for(const r of byT[t.i]||[]){
      r.k.forEach((k,ki)=>{
        const sp=D.specs[k.i]||{};
        const eng=(k.e||[]).join(', '),ds=(sp.ds||[]).join(', ');
        cars.push({n:k.n,fn:fold(k.n),t:t.i,tn:r.n,c:r.c,co:t.co,y:r.y,w:r.w||0,m:!!r.m,ki,eng,feng:fold(eng),ds,fds:fold(ds)});
      });
    }
  }
  const drv=Object.entries(D.drivers).filter(([i])=>C[i]).map(([i,d])=>{
    const l=C[i],cnt={};for(const e of l)cnt[e.r.c]=(cnt[e.r.c]||0)+e.o.s+.01;
    const mc=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0],me=l.find(e=>e.r.c===mc);
    const tms=[...new Set(l.map(e=>e.r.n))];
    return{i,d,l,mc,mp:pal(mc,me.y,me.co),fn:fold(d.n),fl:fold(d.l),fa:fold(d.a||''),ftms:fold(tms.join(' ')),tms,a:l[0].y,b:l[l.length-1].y};
  });
  const teams=D.teams.map(t=>({t,fn:fold(t.n),fe:t.e.map(e=>({e,fn:fold(e.n)})),fall:fold(t.n+' '+t.e.map(e=>e.n).join(' '))}));
  gsIdx={cars,drv,teams};return gsIdx;
}
function gsHl(text,toks){
  const s=String(text??'');if(!toks.length)return esc(s);
  const f=fold(s);let ranges=[];
  for(const tk of toks){
    if(tk.length<2)continue;
    let p=0;while((p=f.indexOf(tk,p))>=0){ranges.push([p,p+tk.length]);p+=tk.length}
  }
  if(!ranges.length)return esc(s);
  ranges.sort((a,b)=>a[0]-b[0]||b[1]-a[1]);
  const m=[];for(const r of ranges){const l=m[m.length-1];if(l&&r[0]<=l[1])l[1]=Math.max(l[1],r[1]);else m.push([...r])}
  let out='',i=0;
  for(const[a,b]of m){out+=esc(s.slice(i,a))+'<mark>'+esc(s.slice(a,b))+'</mark>';i=b}
  return out+esc(s.slice(i));
}
const gsBadge=(txt,bg,co)=>`<span class="gs-b" style="--c:${bg||'#22222c'};--co:${co||'#fff'}"><i>${esc(txt)}</i></span>`;
const gsSections=()=>[
  {id:'sec:live',t:_('Aktuální sezona')+' '+Y1,u:_('Živý přehled, pořadí, kvalifikace a odpočet'),kw:'aktualni sezona live hub kalendar odpocet tabulka poradi current season standings',ico:gsBadge('LIVE','#e10600','#fff'),m:_('Sekce'),act:{k:'live'}},
  {id:'sec:teams',t:_('Rodokmen týmů'),u:_('Týmové linie 1950–{0}',Y1),kw:'rodokmen tymu tymy linie historie teams timeline family tree',ico:gsBadge('F1','#22222c','#fff'),m:_('Sekce'),act:{k:'home',m:'teams'}},
  {id:'sec:drivers',t:_('Rodokmen jezdců'),u:_('Kariéry všech jezdců 1950–{0}',Y1),kw:'rodokmen jezdcu jezdci kariery drivers careers',ico:gsBadge('DRV','#22222c','#fff'),m:_('Sekce'),act:{k:'home',m:'drivers'}},
  {id:'sec:season',t:_('Sezony'),u:_('Průběh šampionátu a výsledky po závodech'),kw:'sezony sampionat zavody prubeh seasons championship races',ico:gsBadge(String(Y1),'#22222c','#fff'),m:_('Sekce'),act:{k:'season',y:Y1}},
  {id:'sec:circuits',t:_('Závodní okruhy F1'),u:_('Mapy tratí, tribuny, DRS, Straight Mode a zatáčky'),kw:'okruhy trate mapy zatacky drs tribuny circuits tracks maps',ico:gsBadge('GP','#22222c','#fff'),m:_('Sekce'),act:{k:'circuits'}},
  {id:'sec:stats',t:_('Statistiky'),u:_('Mistři, vítězové, žebříčky a rekordy F1'),kw:'statistiky zebricek mistri vitezove statistics leaderboards',ico:gsBadge('STAT','#22222c','#fff'),m:_('Sekce'),act:{k:'stats',tab:'champ'}},
  {id:'sec:rec',t:_('Statistiky')+' · '+_('Rekordy'),u:_('Nejmladší vítězové, nejdelší série, nejvíc výher'),kw:'rekordy serie nejmladsi nejstarsi records streaks youngest',ico:gsBadge('REC','#e10600','#fff'),m:_('Statistiky'),act:{k:'stats',tab:'rec'}},
  {id:'sec:mine',t:_('Můj výběr'),u:_('Vlastní sekce oblíbených týmů a jezdců'),kw:'muj vyber oblibene hvezdicky my picks favorites',ico:gsBadge('★','#22222c','#ffd34d'),m:_('Sekce'),act:{k:'home',m:'mine'}},
  {id:'sec:set',t:_('Nastavení'),u:_('Vlastní fotky, loga, záloha a export dat'),kw:'nastaveni zaloha export import fotky loga settings backup',ico:gsBadge('⚙','#22222c','#fff'),m:_('Sekce'),act:{k:'settings'}}
];
function gsQuery(raw){
  const q0=raw.trim(),qf=fold(q0);if(!qf)return[];
  const idx=gsBuild(),ckList=ckAll||gsEnsureCk()||[];
  const toks=qf.split(/\s+/).filter(Boolean);
  const yTok=toks.find(x=>/^(19[5-9]\d|20[0-2]\d)$/.test(x));
  const yr=yTok&&+yTok>=Y0&&+yTok<=Y1?+yTok:null;
  const rest=toks.filter(x=>x!==yTok),rq=rest.join(' ');
  const groups=[];
  const pushG=(title,items)=>{if(items.length)groups.push({title,items})};

  // 1. Přímé / kombinované shody (rok + tým, rok + jezdec, rok + GP/okruh, jezdec + tým, čistý rok)
  const direct=[];
  if(yr&&!rest.length){
    if(yr===Y1)direct.push({id:'dir:live',t:_('Aktuální sezona')+' '+Y1,u:_('Živý přehled, pořadí, kvalifikace a odpočet'),ico:gsBadge('LIVE','#e10600','#fff'),m:_('Živě'),act:{k:'live'}});
    const Z=years?.[yr],ch=Z?.d?.find(x=>x[3]),kc=Z?.t?.find(x=>x[3]);
    const sub=Z?[ch?_('Mistr světa')+': '+D.drivers[ch[0]]?.n:'',kc?Z.n[kc[0]]:'',pl(Z.r.length,'závod','závody','závodů')].filter(Boolean).join(' · '):_('Průběh šampionátu a výsledky všech závodů');
    direct.push({id:'sea:'+yr,t:_('Sezona')+' '+yr,u:sub,ico:gsBadge(String(yr),'#e10600','#fff'),m:_('Sezona'),act:{k:'season',y:yr}});
  }else if(yr&&rq){
    // Tým + rok (např. "Ferrari 2004", "Brawn 2009")
    for(const{t,fall}of idx.teams){
      const sc=hit(rq,fall);if(sc>2)continue;
      const r=(byT[t.i]||[]).find(x=>x.y===yr);if(!r)continue;
      const p=pal(r.c,yr,t.co);
      const sub=[r.k.map(k=>k.n).slice(0,2).join(', '),+r.o?_('{0}. místo',r.o):'',r.w?pl(r.w,'výhra','výhry','výher'):''].filter(Boolean).join(' · ');
      direct.push({sc,w:r.w*10+(r.m?100:0),id:`ts:${t.i}:${yr}`,t:`${r.n} ${yr}`,u:sub||t.n,ico:tag(r.c,r.n,p),m:_('Sezona týmu'),act:{k:'team',t:t.i,y:yr}});
    }
    // Jezdec + rok (např. "Schumacher 2004", "Senna 1988")
    for(const x of idx.drv){
      const sc=x.fa===rq?0:hit(rq,x.fn);if(sc>2)continue;
      const es=x.l.filter(e=>e.y===yr);if(!es.length)continue;
      const e=es.sort((a,b)=>b.o.s-a.o.s)[0],p=pal(e.r.c,yr,e.co);
      const sub=[es.map(z=>z.r.n).join(' / '),e.o.m?_('Mistr světa'):+e.o.c?_('{0}. v šampionátu',e.o.c):'',e.o.w?pl(e.o.w,'výhra','výhry','výher'):''].filter(Boolean).join(' · ');
      direct.push({sc,w:(e.o.m?100:0)+e.o.w*10+x.d.s,id:`ds:${x.i}:${yr}`,t:`${x.d.n} · ${yr}`,u:sub,ico:gsBadge(x.d.a||x.d.l.slice(0,3).toUpperCase(),p.m,p.o),m:_('Sezona jezdce'),act:{k:'driver',i:x.i,y:yr}});
    }
    // Velká cena / okruh + rok (např. "Monza 2024", "Monako 1988")
    const Z=gsEnsureYr()?.[yr];
    if(Z){
      Z.r.forEach((rc,ri)=>{
        const gnm=gp(rc[0]),ckm=ckList.find(c=>c.k===rc[2]);
        const hay=fold([gnm,rc[0],rc[2]||'',ckm?.n||'',ckm?.ci||'',ckm?.co||''].join(' '));
        const sc=hit(rq,hay);
        if(sc<=2){
          const A=yrows(yr),w=A.flatMap(a=>a.r.d.filter(o=>o.r[ri]===1).map(o=>D.drivers[o.i]?.n)).filter(Boolean)[0];
          direct.push({sc,w:50-ri,id:`gp:${yr}:${ri}`,t:`${gnm} ${yr}`,u:[rc[2],dstr(rc[1]),w?_('Vítěz')+': '+w:''].filter(Boolean).join(' · '),ico:gsBadge(D.rounds[yr]?.[ri]||'GP','#e10600','#fff'),m:_('Závod'),act:{k:'race',y:yr,r:ri}});
        }
      });
    }
    direct.sort((a,b)=>(a.sc??0)-(b.sc??0)||(b.w||0)-(a.w||0));
  }else if(rest.length>=2){
    // Jezdec + tým (např. "Schumacher Ferrari", "Senna McLaren")
    for(const x of idx.drv){
      const all=x.fn+' '+x.ftms;
      if(!rest.every(tk=>all.includes(tk)))continue;
      if(!rest.some(tk=>x.fn.includes(tk))||!rest.some(tk=>x.ftms.includes(tk)))continue;
      const tToks=rest.filter(tk=>!x.fn.includes(tk));
      const matched=x.l.filter(e=>tToks.every(tk=>fold(e.r.n).includes(tk)));
      if(!matched.length)continue;
      const best=matched.find(e=>e.o.m)||[...matched].sort((a,b)=>b.o.w-a.o.w||b.o.t-a.o.t||b.y-a.y)[0];
      const p=pal(best.r.c,best.y,best.co),ys=matched[0].y===matched[matched.length-1].y?matched[0].y:`${matched[0].y}–${matched[matched.length-1].y}`;
      const wins=matched.reduce((s,e)=>s+e.o.w,0);
      direct.push({w:x.d.t*100+wins*10+matched.length,id:`dt:${x.i}:${best.r.c}`,t:`${x.d.n} · ${best.r.n}`,u:[ys,wins?pl(wins,'výhra','výhry','výher'):pl(matched.reduce((s,e)=>s+e.o.s,0),'start','starty','startů')].join(' · '),ico:tag(best.r.c,best.r.n,p),m:_('Kariéra v týmu'),act:{k:'driver',i:x.i,y:best.y}});
    }
    direct.sort((a,b)=>(b.w||0)-(a.w||0));
  }
  pushG(_('Přímá shoda'),direct.slice(0,5));

  const qSearch=rq||qf;
  const matchAll=(hay,q)=>{
    if(hay.includes(q))return 0;
    const tks=q.split(/\s+/).filter(Boolean);
    if(tks.length>1&&tks.every(tk=>hay.includes(tk)))return 0.5;
    return hit(q,hay);
  };

  // 2. Týmy (včetně historických názvů a přejmenování)
  if(qSearch.length>=2){
    const tRes=[];
    for(const{t,fe,fall}of idx.teams){
      const sc=matchAll(fall,qSearch);if(sc>2)continue;
      const eraHit=fe.find(x=>x.fn.includes(qSearch))||fe.find(x=>hit(qSearch,x.fn)<=2)||fe[fe.length-1];
      const e=eraHit.e,L=byT[t.i]||[];
      const eRows=L.filter(r=>r.y>=e.a&&r.y<=e.b);
      const jumpY=(yr&&L.some(r=>r.y===yr))?yr:(eRows.find(r=>r.m)?.y||e.b);
      const p=pal(e.c,jumpY,t.co);
      const title=e.n!==t.n?`${e.n} (${t.n})`:t.n;
      const sub=[t.e.length>1?t.e.map(x=>x.n).join(' → '):range(t),t.kt?pl(t.kt,'titul','tituly','titulů'):'',t.w?pl(t.w,'výhra','výhry','výher'):''].filter(Boolean).join(' · ');
      const exact=fe.some(x=>x.fn===qSearch)||fold(t.n)===qSearch?0:fe.some(x=>x.fn.startsWith(qSearch))?1:2;
      tRes.push({sc,exact,w:(t.g==='now'?1000:0)+t.kt*50+t.w*2+t.s/10,id:`t:${t.i}:${e.c}`,t:title,u:sub,ico:tag(e.c,e.n,p),m:t.g==='now'?_('Aktuální tým'):_('Tým'),act:{k:'team',t:t.i,y:jumpY}});
    }
    tRes.sort((a,b)=>a.sc-b.sc||a.exact-b.exact||b.w-a.w);
    pushG(_('Týmy'),tRes.slice(0,5));
  }

  // 3. Jezdci (jméno, příjmení, 3písmenná zkratka)
  if(qSearch.length>=2){
    const dRes=[];
    for(const x of idx.drv){
      let sc=x.fa===qSearch?0:matchAll(x.fn,qSearch);
      if(sc>2)continue;
      const exact=x.fa===qSearch||x.fl===qSearch||x.fn===qSearch?0:x.fl.startsWith(qSearch)||x.fn.startsWith(qSearch)?1:2;
      const sub=[x.a===x.b?String(x.a):`${x.a}–${x.b}`,x.d.t?pl(x.d.t,'titul','tituly','titulů'):'',x.d.w?pl(x.d.w,'výhra','výhry','výher'):pl(x.d.s,'start','starty','startů'),x.tms.slice(-3).join(', ')].filter(Boolean).join(' · ');
      dRes.push({sc,exact,w:x.d.t*500+x.d.w*10+x.d.s+(x.b===Y1?400:0),id:`d:${x.i}`,t:x.d.n,u:sub,ico:gsBadge(x.d.a||x.d.l.slice(0,3).toUpperCase(),x.mp.m,x.mp.o),m:x.b===Y1?_('Jezdec {0}',Y1):_('Jezdec'),act:{k:'driver',i:x.i,y:yr&&x.l.some(e=>e.y===yr)?yr:0}});
    }
    dRes.sort((a,b)=>a.sc-b.sc||a.exact-b.exact||b.w-a.w);
    pushG(_('Jezdci'),dRes.slice(0,5));
  }

  // 4. Vozy, konstruktéři a motory
  if(qSearch.length>=2){
    const cRes=[];
    for(const c of idx.cars){
      if(yr&&c.y!==yr)continue;
      let sc=99,reason='';
      if(c.fn.includes(qSearch)){sc=c.fn===qSearch?0:c.fn.startsWith(qSearch)?.2:.5}
      else if(c.fds&&c.fds.includes(qSearch)){sc=1.2;reason=c.ds}
      else if(qSearch.length>=3&&c.feng&&c.feng.includes(qSearch)){sc=1.6;reason=c.eng}
      else continue;
      const p=pal(c.c,c.y,c.co);
      const sub=[`${c.tn} ${c.y}`,reason||c.eng,c.m?_('Mistrovský vůz'):c.w?pl(c.w,'výhra','výhry','výher'):''].filter(Boolean).join(' · ');
      cRes.push({sc,w:(c.m?200:0)+c.w*10+c.y/100,id:`car:${c.t}:${c.y}:${c.ki}`,t:c.n,u:sub,ico:tag(c.c,c.tn,p),m:String(c.y),act:{k:'car',t:c.t,y:c.y,ki:c.ki}});
    }
    cRes.sort((a,b)=>a.sc-b.sc||b.w-a.w);
    pushG(_('Vozy a technika'),cRes.slice(0,4));
  }

  // 5. Okruhy a známé zatáčky
  if(qSearch.length>=2&&ckList.length){
    const kRes=[];
    for(const c of ckList){
      const hay=fold(`${c.n} ${c.k} ${c.ci||''} ${c.co||''}`);
      let sc=matchAll(hay,qSearch),turnHit=null;
      if(sc>2&&c.turns){
        turnHit=c.turns.find(tr=>tr[1]&&fold(tr[1]).includes(qSearch));
        if(turnHit)sc=0.8;
      }
      if(sc>2)continue;
      const col=NAT[c.cc]?.[0]||'#e10600';
      const sub=turnHit?`T${turnHit[0]} ${turnHit[1]} · ${[c.ci,c.co].filter(Boolean).join(', ')}`:[[c.ci,c.co].filter(Boolean).join(', '),c.len?nf(c.len.toFixed(3))+' km':'',c.tc?pl(c.tc,'zatáčka','zatáčky','zatáček'):''].filter(Boolean).join(' · ');
      kRes.push({sc,w:(c.now?500:0)+(c.gpCount||0)*5,id:`ck:${c.id}`,t:c.n,u:sub,ico:gsBadge(c.cc||'GP',col,onC(col)),m:turnHit?_('Zatáčka'):_('Okruh'),act:{k:'circuit',id:c.id}});
    }
    kRes.sort((a,b)=>a.sc-b.sc||b.w-a.w);
    pushG(_('Okruhy'),kRes.slice(0,4));
  }

  // 6. Sezony (např. při zadání 3–4 číslic "199", "202")
  if(!yr&&/^(19[5-9]|20[0-2])\d?$/.test(qf)){
    const sRes=[];
    for(let y=Y1;y>=Y0;y--)if(String(y).startsWith(qf))sRes.push({id:'sea:'+y,t:_('Sezona')+' '+y,u:y===Y1?_('Aktuální sezona Formule 1'):_('Průběh šampionátu a výsledky závodů'),ico:gsBadge(String(y),y===Y1?'#e10600':'#22222c','#fff'),m:_('Sezona'),act:{k:'season',y}});
    pushG(_('Sezony'),sRes.slice(0,5));
  }

  // 7. Sekce webu
  if(qSearch.length>=2){
    const secRes=gsSections().filter(s=>matchAll(fold(s.t+' '+s.u+' '+s.kw),qSearch)<=1.5);
    pushG(_('Sekce webu'),secRes.slice(0,3));
  }
  return groups;
}
async function gsRun(act){
  if(!act)return;
  gsClose();
  if(act.k==='team'){go(act.t,act.y);scrollTo(0,0)}
  else if(act.k==='car'){go(act.t,act.y);if(S?.k?.[act.ki]){car=act.ki;drawCar()}scrollTo(0,0)}
  else if(act.k==='driver'){const h='jezdec-'+act.i+(act.y?'-'+act.y:'');if(location.hash==='#'+h)driver(act.i,act.y);else location.hash=h}
  else if(act.k==='season'){season(act.y,1)}
  else if(act.k==='race'){pendR=act.r;const h='sezona-'+act.y+'-zavod-'+(act.r+1);if(location.hash==='#'+h)season(act.y,0);else location.hash=h}
  else if(act.k==='circuit'){circuits(act.id,1)}
  else if(act.k==='circuits'){circuits(null,1)}
  else if(act.k==='live'){liveHub(1)}
  else if(act.k==='stats'){if(act.tab)stT=act.tab;stats(1);if(VIEW==='stats'&&years)drawStats()}
  else if(act.k==='home'){home(1,act.m||'teams')}
  else if(act.k==='settings'){settings(1)}
}
function gsClose(){
  gsOpen=false;gsCur=-1;
  $('gl').hidden=true;
  $('gq').setAttribute('aria-expanded','false');
  $('gq').removeAttribute('aria-activedescendant');
}
function gsMark(){
  const opts=$('gl').querySelectorAll('.gs-it');
  opts.forEach((b,i)=>{
    const on=i===gsCur;
    b.setAttribute('aria-selected',on);
    if(on){$('gq').setAttribute('aria-activedescendant',b.id);b.scrollIntoView({block:'nearest'})}
  });
  if(gsCur<0)$('gq').removeAttribute('aria-activedescendant');
}
function gsUpdate(){
  const q=$('gq').value,qf=fold(q.trim()),toks=qf.split(/\s+/).filter(Boolean);
  $('gsw').classList.toggle('has',!!q.length);
  $('gx').hidden=!q.length;
  gsRes=[];gsCur=-1;
  let html='';
  if(!qf){
    const rec=gsLoadRec();
    if(rec.length){
      html+=`<div class="gs-hd">${_('Nedávné')}</div>`;
      rec.forEach(x=>{
        const idx=gsRes.length;gsRes.push(x);
        html+=`<button type="button" class="gs-it" role="option" id="gso${idx}" data-gi="${idx}" aria-selected="false"><span class="gs-ico">${gsBadge('↺','#22222c','#b4b4c0')}</span><span class="gs-tx"><b>${esc(x.t)}</b><small>${esc(x.u)}</small></span>${x.m?`<span class="gs-meta">${esc(x.m)}</span>`:''}</button>`;
      });
    }
    const ex=['Ferrari 2004','Schumacher','MP4/4','Eau Rouge','2009','Monza'];
    html+=`<div class="gs-hd">${_('Zkuste vyhledat')}</div><div class="gs-chips">${ex.map(e=>`<button type="button" class="gs-chip" data-gq="${esc(e)}">${esc(e)}</button>`).join('')}</div>`;
    html+=`<div class="gs-hd">${_('Rychlé přechody')}</div>`;
    gsSections().slice(0,5).forEach(x=>{
      const idx=gsRes.length;gsRes.push(x);
      html+=`<button type="button" class="gs-it" role="option" id="gso${idx}" data-gi="${idx}" aria-selected="false"><span class="gs-ico">${x.ico}</span><span class="gs-tx"><b>${esc(x.t)}</b><small>${esc(x.u)}</small></span><span class="gs-meta">${esc(x.m)}</span></button>`;
    });
  }else{
    const groups=gsQuery(q);
    if(!groups.length){
      html=`<div class="gs-empty">${_('Nic neodpovídá. Zkuste tým, jezdce, vůz, okruh nebo rok (např. Ferrari 2004).')}</div>`;
    }else{
      for(const g of groups){
        html+=`<div class="gs-hd">${esc(g.title)}</div>`;
        for(const x of g.items){
          const idx=gsRes.length;gsRes.push(x);
          html+=`<button type="button" class="gs-it" role="option" id="gso${idx}" data-gi="${idx}" aria-selected="false"><span class="gs-ico">${x.ico}</span><span class="gs-tx"><b>${gsHl(x.t,toks)}</b><small>${gsHl(x.u,toks)}</small></span>${x.m?`<span class="gs-meta">${esc(x.m)}</span>`:''}</button>`;
        }
      }
      gsCur=0;
    }
  }
  html+=`<div class="gs-ft"><span>${_('↑↓ výběr · Enter otevřít · Esc zavřít')}</span><span>${_('Týmy · Jezdci · Vozy · Okruhy · Sezony')}</span></div>`;
  $('gl').innerHTML=html;
  $('gl').hidden=false;
  $('gq').setAttribute('aria-expanded','true');
  gsOpen=true;
  gsMark();
  logos($('gl'));
}
function bindSearch(){
  const gq=$('gq'),gl=$('gl'),gx=$('gx'),gsw=$('gsw');
  if(!gq||!gl)return;
  gq.addEventListener('focus',()=>{gsEnsureCk();gsUpdate()});
  gq.addEventListener('input',()=>{gsEnsureCk();gsUpdate()});
  gq.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();gsClose();gq.blur();return}
    if(e.key==='ArrowDown'&&gsRes.length){e.preventDefault();gsCur=(gsCur+1)%gsRes.length;gsMark();return}
    if(e.key==='ArrowUp'&&gsRes.length){e.preventDefault();gsCur=(gsCur-1+gsRes.length)%gsRes.length;gsMark();return}
    if(e.key==='Enter'){
      e.preventDefault();
      const it=gsRes[gsCur>=0?gsCur:0];
      if(it){gsSaveRec(it);gsRun(it.act)}
    }
  });
  gl.addEventListener('mousedown',e=>e.preventDefault());
  gl.addEventListener('click',e=>{
    const chip=e.target.closest('.gs-chip');
    if(chip){gq.value=chip.dataset.gq;gq.focus();gsUpdate();return}
    const b=e.target.closest('.gs-it');
    if(b){const it=gsRes[+b.dataset.gi];if(it){gsSaveRec(it);gsRun(it.act)}}
  });
  gx.addEventListener('click',()=>{gq.value='';gq.focus();gsUpdate()});
  document.addEventListener('pointerdown',e=>{if(gsOpen&&!gsw.contains(e.target))gsClose()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&gsOpen){e.preventDefault();gsClose();if(document.activeElement===gq)gq.blur()}});
}

function bind(){
  const on=(id,f)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b)f(b)});
  on('now',b=>b.dataset.home==='stats'?stats(1):b.dataset.home==='circuits'?circuits(null,1):b.dataset.home==='live'?liveHub(1):b.dataset.home==='season'?season(VIEW==='team'?S.y:VIEW==='driver'?dy:sy||Y1,1):b.dataset.home?home(1,b.dataset.home):go(b.dataset.t));on('brand',()=>home(1));on('setbtn',()=>settings(1));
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
  on('st',b=>{shot=+b.dataset.j;mark();$('lp').hidden=$('ln').hidden=list.length<2;$('lb').showModal();big()});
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
  addEventListener('keydown',e=>{if((e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)&&!$('pd').open&&!$('id').open&&!$('lb').open)||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')){e.preventDefault();const gq=$('gq');if(gq){gq.focus();gq.select()}return}if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'||e.altKey||e.ctrlKey||e.metaKey||$('pd').open||$('id').open||HOME()||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName))return;if(VIEW==='stats'||VIEW==='settings')return;if(VIEW==='circuits'){if(ckId){const L=ckFiltered(),i=L.findIndex(x=>x.id===ckId),nxt=L[i+(e.key==='ArrowLeft'?-1:1)];if(nxt){e.preventDefault();circuits(nxt.id,1)}}return}if(VIEW==='live'){if(lvTab==='races'&&years?.[Y1]){const n=lvRace+(e.key==='ArrowLeft'?-1:1);if(n>=0&&n<years[Y1].r.length){e.preventDefault();lvRace=n;lvRaceSub='race';drawLive();fetchLiveRace(n+1)}}return}if(VIEW==='driver'){e.preventDefault();return dstep(e.key==='ArrowLeft'?-1:1)}if(VIEW==='season'){const n=sy+(e.key==='ArrowLeft'?-1:1);if(years?.[n]){e.preventDefault();season(n,1,shi)}return}const n=e.key==='ArrowLeft'?-1:1;e.preventDefault();if($('lb').open||document.activeElement?.closest?.('#gal,#th'))slide(shot+n);else step(n)});
  addEventListener('hashchange',()=>{if(location.hash==='#statistiky'){if(VIEW!=='stats')stats();return}if(location.hash==='#aktualni-sezona'){if(VIEW!=='live')liveHub();return}if(location.hash==='#nastaveni'){if(VIEW!=='settings')settings();return}const ck=parseCk(location.hash);if(ck!==null){if(VIEW!=='circuits'||(ck||null)!==ckId)circuits(ck||null);return}if(VIEW==='stats'||VIEW==='live'||VIEW==='circuits'||VIEW==='settings')return route();const z=sez();if(z){if(VIEW!=='season'||+z[1]!==sy||(z[2]||null)!==shi&&z[2])route();return}if(VIEW==='season')return route();const p=parse(location.hash);if(p){if(VIEW!=='team'||p[0]!==T.i||p[1]!==S.y)go(...p);return}const dp=parseDrv(location.hash);if(dp){if(VIEW!=='driver'||dp[0]!==did||(dp[1]&&dp[1]!==dy))driver(...dp);return}const m=location.hash==='#jezdci'?'drivers':location.hash==='#muj-vyber'?'mine':'teams';if(!HOME()||m!==mode)route()});
}

(async()=>{
  try{
    const [base,rows,ph]=await Promise.all([load('data/base.json'),load('data/seasons.json'),load('data/photos.json')]);
    D={...base[0],teams:base[1],drivers:Object.fromEntries(base[2])};
    D.specs=Object.fromEntries(base[3]);
    photos=Object.fromEntries(ph.map(p=>[p.i,p]));
    Y1=Math.max(...rows.map(r=>r.y));NY=Y1-Y0+1;document.documentElement.style.setProperty('--dec',1000/NY+'%');
    byK=Object.fromEntries(D.teams.map(t=>[t.i,t]));byT={};for(const r of rows)(byT[r.l]??=[]).push(r);
    let qLang;try{qLang=new URLSearchParams(location.search).get('lang')}catch{}
    let lg;try{lg=localStorage.getItem('f1-lang')}catch{}
    $('lang').innerHTML=Object.entries(LANGS).map(([k,n])=>`<option value="${k}">${n}</option>`).join('');$('lang').onchange=()=>setLang($('lang').value);
    await setLang((qLang&&LANGS[qLang]?qLang:null)||lg||(navigator.languages||[]).map(l=>l.slice(0,2)).find(l=>LANGS[l])||'cs',1);
    drawNow();
    if(HOSTED)try{for(const f of await load('data/vlastni.json'))for(const id of match(f)||[])shared[id]='vlastni/'+encodeURIComponent(f)}catch{}
    bind();bindSea();bindLive();bindSettings();bindDrv();bindMine();bindStats();bindCircuits();bindSearch();
    route();
  }catch(e){console.error(e);$('tree').textContent=_('Data se nepodařilo načíst. Zkuste stránku obnovit.')}
})();

// ---- PWA: Service Worker & install prompt
if('serviceWorker'in navigator&&location.protocol!=='file:'){
  addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js').catch(()=>{})});
}
let pwaPrompt=null;
addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();pwaPrompt=e;
  const w=$('pwa-wrap');if(w)w.hidden=false;
});
addEventListener('appinstalled',()=>{
  pwaPrompt=null;const w=$('pwa-wrap');if(w)w.hidden=true;
});
$('pwa-inst')?.addEventListener('click',async()=>{
  if(!pwaPrompt)return;
  pwaPrompt.prompt();
  try{await pwaPrompt.userChoice}catch{}
  pwaPrompt=null;
  const w=$('pwa-wrap');if(w)w.hidden=true;
});
}
