const {test}=require('node:test');
const assert=require('node:assert/strict');

global.window={};
require('../assets/passport-games.js');
const {collect,register}=window.PassportGames;
const identity='rift-arcade-identity-v11',special='rift-arcade-special-results-v12';
const storage=data=>({getItem:key=>data[key]??null});
function active(profile,results=[]){
 const profiles=[{id:'other',name:'Autre',stats:{finished:500},records:{'solar-temple-best':99000000}},{id:'a',...profile}];
 return {gameId:'flipper',storage:storage({
  [identity]:JSON.stringify({active:'a',profiles}),
  [special]:JSON.stringify(results)
 })};
}
test('Une première visite propose les dix plateaux sans inventer de partie',async()=>{
 const book=await collect({gameId:'flipper',storage:storage({})});
 assert.equal(book.rows[0].boards.length,10);
 assert.deepEqual([book.played,book.seconds,book.earned,book.stamps.length],[0,0,0,12]);
 assert.deepEqual(book.missing,[]);
});
test('Le profil actif garde ses records, son atelier et son journal, sans cumul des historiques',async()=>{
 const gaming=active({
  name:'Nova',stats:{finished:10,seconds:3600,byTable:{solar:7,'perso:x':3},history:[{date:100,table:'solar',score:4200}]},
  records:{'solar-temple-best':45000000,'perso:x':71000},
  progress:{bosses:{original:9,steam:1}},workshop:[{id:'x',name:'Solstice'}],
  campaign:{done:{'1:2':{date:300,score:62}}}
 },[{kind:'chrono',profileId:'a',date:200,score:90},{kind:'boss',profileId:'other',date:400,score:1000}]);
 const book=await collect(gaming),game=book.rows[0];
 assert.equal(game.profile,'Nova');
 assert.deepEqual([book.played,book.finished,book.seconds,book.earned],[1,10,3600,7]);
 assert.deepEqual(book.journal.map(r=>r.score),[62,90,4200]);
 assert.equal(book.journal[0].label,'Mission 6 · Solar Temple');
 assert.equal(game.boards[1].best,45000000);
 const last=game.boards.at(-1);
 assert.deepEqual([last.name,last.best,last.runs,last.url],['Solstice',71000,3,'flipper/?machine=x']);
 assert.deepEqual(await collect(gaming),book);
});
test('Les douze tampons peuvent tous être obtenus à partir des données V19',async()=>{
 const keys=(n,f)=>Object.fromEntries(Array.from({length:n},(_,i)=>[f(i),true]));
 const book=await collect(active({
  stats:{finished:100,seconds:7200},records:{'solar-temple-best':10000000},
  progress:{played:Object.fromEntries('neon solar abyss nexus tower park portal gravity'.split(' ').map(k=>[k,true])),bosses:{original:10},ach:keys(12,String)},
  campaign:{done:keys(24,i=>Math.floor(i/3)+':'+i%3)}
 }));
 assert.equal(book.earned,12);
});
test('Une sauvegarde illisible est signalée sans effacer les données',async()=>{
 const book=await collect({gameId:'flipper',storage:storage({[identity]:'{'})});
 assert.deepEqual(book.missing,['Rift Arcade']);
 assert.equal(book.rows.length,0);
});
test('Deux jeux, isolation entre invitation et compte, indisponibilité du second jeu',async()=>{
 register('demo','Démo',get=>{
  const finished=Number(get('runs'));
  return {finished,played:finished>0,seconds:42};
 });
 assert.throws(()=>register('demo','Doublon',()=>({})));
 global.localStorage=storage({runs:'7'});
 const gaming=active({stats:{finished:3,seconds:360}});
 const guest=await collect(gaming);
 assert.deepEqual([guest.played,guest.finished,guest.seconds],[2,10,402]);
 const calls=[];
 const online=await collect({...gaming,user:{},request:async(...args)=>{
  calls.push(args);
  return {payload:JSON.stringify({runs:'1'})};
 }});
 assert.deepEqual(calls,[['load',{game:'demo'}]]);
 assert.deepEqual([online.played,online.finished],[2,4]);
 assert.equal(online.stamps.find(({stamp})=>stamp[1]==='Globe-trotter').stamp[3],2);
 const partial=await collect({...gaming,user:{},request:async()=>{throw Error('Indisponible')}});
 assert.deepEqual(partial.missing,['Démo']);
 assert.equal(partial.finished,3);
});
test('Blackwake garde son record sans remplacer un plateau de la série I',async()=>{
 const book=await collect(active({
  records:{'blackwake-best':234567},stats:{byTable:{blackwake:2}},
  progress:{played:{neon:true,solar:true,abyss:true,nexus:true,park:true,tower:true,portal:true}}
 }));
 const last=book.rows[0].boards[8];
 assert.deepEqual([last.name,last.url,last.best,last.runs],['Blackwake','flipper/?plateau=blackwake',234567,2]);
 assert.equal(book.rows[0].stamps.find(s=>s[1]==='Grand tour')[3],7);
});
test('Aetheris conserve un record distinct dans le Passport',async()=>{
 const book=await collect(active({
  records:{'blackwake-best':234567,'aetheris-best':987654},stats:{byTable:{aetheris:3}}
 }));
 const last=book.rows[0].boards[9];
 assert.deepEqual([last.name,last.url,last.best,last.runs],['Aetheris','flipper/?plateau=aetheris',987654,3]);
 assert.equal(book.rows[0].boards[8].best,234567);
});
