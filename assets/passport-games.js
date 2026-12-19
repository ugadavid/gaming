// Un résumé par jeu et par profil actif. Les scores de jeux différents ne s'additionnent pas.
(() => {
 'use strict';
 const games=new Map();
 const count=x=>Number.isSafeInteger(x)&&x>0?x:0;
 const numbers=new Intl.NumberFormat('fr-FR');
 const modes={survival:'Survie',chrono:'Contre-la-montre',boss:'Boss Rush',chaos:'Chaos',rogue:'Roguelite',duel:'Duel local',tournament:'Tournoi'};
 function register(id,title,read){
  if(!/^[a-z0-9_-]{1,40}$/.test(id)||games.has(id))throw Error('Identifiant de jeu invalide ou dupliqué.');
  games.set(id,{id,title,read});
 }
 const tables=[
  ['neon','Neon Rift','neon-rift-best'],['solar','Solar Temple','solar-temple-best'],
  ['abyss','Abyssal Station','abyssal-station-best'],['nexus','Chrono Nexus','chrono-nexus-best'],
  ['tower','Infinity Spire','infinity-spire-best'],['park','Wonderland Park','wonderland-park-best'],
  ['portal','Portal Labyrinth','portal-labyrinth-best'],['gravity','Gravity Zero','gravity-zero-best'],
  ['blackwake','Blackwake','blackwake-best'],
  ['aetheris','Aetheris','aetheris-best']
 ];
 function rift(get){
  const identity=JSON.parse(get('rift-arcade-identity-v11')||'null');
  const p=identity?.profiles?.find(v=>v.id===identity.active);
  if(identity&&!p)throw Error('Profil introuvable');
  const stats=p?.stats||{},progress=p?.progress||{},records=p?.records||{},campaign=p?.campaign||{};
  const library=Array.isArray(p?.workshop)?p.workshop:[];
  const format=(id,name,url,cover)=>({
   name,url,cover,best:count(records[id]),runs:count(stats.byTable?.[id])
  });
  const boards=tables.map(([id,name,key])=>({
   ...format(id,name,'flipper/?plateau='+id,'flipper/previews/'+id+'.webp'),
   best:count(records[key]),visited:!!progress.played?.[id]||!!stats.byTable?.[id]||count(records[key])>0
  }));
  const explored=boards.filter(b=>b.visited).length;
  for(const plan of library){
   boards.push(format('perso:'+plan.id,plan.name,'flipper/?machine='+encodeURIComponent(plan.id)));
  }
  const names=new Map(tables.map(([id,name])=>[id,name]));
  const journal=(stats.history||[]).map(r=>({date:r.date,label:r.tableName||names.get(r.table)||'Plateau personnel',score:r.score,kind:'Arcade',duration:r.duration}));
  let missions=0;
  for(let i=0;i<24;i++){
   const m=campaign.done?.[Math.floor(i/3)+':'+i%3];
   if(m){missions++;journal.push({date:m.date,label:'Mission '+(i+1)+' · '+tables[Math.floor(i/3)][1],score:m.score,kind:'Campagne'})}
  }
  // Une liste de résultats facultative illisible ne doit pas masquer les records du profil.
  let special=[];
  try{special=JSON.parse(get('rift-arcade-special-results-v12')||'[]')}catch{}
  for(const r of Array.isArray(special)?special:[])if(p&&r?.profileId===p.id&&Object.hasOwn(modes,r.kind)){
   journal.push({date:r.date,label:modes[r.kind],score:r.score,kind:'Mode spécial'});
  }
  const bossWins=Object.values(progress.bosses||{}).reduce((n,x)=>n+count(x),0);
  const hits=Object.values(progress.ach||{}).filter(Boolean).length;
  const best=Math.max(...boards.map(row=>row.best));
  const finished=count(stats.finished),seconds=count(stats.seconds);
  return {
   profile:p?.name,profileId:p?.id,played:!!(explored||finished||campaign.attempts||journal.length||best||p?.xp),
   finished,seconds,boards,journal,
   summary:[['XP',numbers.format(count(p?.xp))],['Missions',missions+' / 24'],['Succès',hits+' / 22'],
            ['Boss vaincus',numbers.format(bossWins)],['Plateaux en salle',library.length]],
   detail:'Les parties et durées comptent les manches d’arcade terminées sur les plateaux officiels et personnels. Campagne et modes spéciaux ont leur propre suivi.',
   stamps:[
    ['orbit','Premier départ','Découvrir un plateau officiel',explored,1],
    ['planet','Grand tour','Explorer les huit plateaux de la série I',boards.slice(0,8).filter(b=>b.visited).length,8],
    ['star','Millionnaire','Atteindre un million sur un plateau',best,1000000],
    ['bolt','Haute tension','Atteindre 10 millions sur un plateau',best,10000000],
    ['crown','Chasse royale','Vaincre dix boss',bossWins,10],
    ['flag','En mission','Réussir trois missions',missions,3],
    ['gem','Les huit fragments','Terminer toute la campagne',missions,24],
    ['medal','Collectionneur','Débloquer douze succès',hits,12]
   ]
  };
 }
 register('flipper','Rift Arcade',rift);
 function combine(rows){
  const sum=k=>rows.reduce((n,r)=>n+count(r[k]),0);
  const played=rows.filter(g=>g.played).length,finished=sum('finished'),seconds=sum('seconds');
  const stamps=[
   ['ticket','Premier crédit','Terminer une partie',finished,1],
   ['pad','Habitué','Terminer dix parties',finished,10],
   ['clock','Heure de pointe','Cumuler une heure de jeu',Math.floor(seconds/60),60],
   ['cup','Centurion','Terminer cent parties',finished,100]
  ].map(stamp=>({source:'Gaming',stamp}));
  if(games.size>1)stamps.push({source:'Gaming',stamp:['planet','Globe-trotter','Jouer à deux jeux',played,2]});
  const journal=[];
  for(const g of rows){
   for(const stamp of g.stamps||[])stamps.push({source:g.title,stamp});
   for(const entry of g.journal||[])if(count(entry.date)&&entry.date<8640000000000000)journal.push({...entry,game:g.title});
  }
  journal.sort((a,b)=>b.date-a.date);
  const earned=stamps.filter(({stamp:s})=>s[3]>=s[4]).length;
  return {rows,played,finished,seconds,stamps,journal,earned};
 }
 async function collect(gaming){
  const missing=[];
  const rows=await Promise.all([...games.values()].map(async ({id,title,read})=>{
   try{
    // Les données du jeu actif incluent les modifications locales en attente.
    let get=k=>gaming.storage.getItem(k);
    if(gaming.gameId!==id){
     if(gaming.user){
      const remote=await gaming.request('load',{game:id});
      const data=JSON.parse(remote.payload||'{}');
      get=k=>Object.hasOwn(data,k)?data[k]:null;
     }else get=k=>localStorage.getItem(k);
    }
    return {...read(get),id,title};
   }catch{missing.push(title);return null}
  }));
  return {...combine(rows.filter(Boolean)),missing};
 }
 window.PassportGames=Object.freeze({register,collect});
})();
