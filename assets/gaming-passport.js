(() => {
 'use strict';
 if(!window.Gaming||!window.PassportGames||!window.PassportArt||window!==window.top)return;
 const root=new URL('../',document.currentScript.src);
 const art=PassportArt,fmt=n=>Number(n||0).toLocaleString('fr-FR');
 const time=s=>s<60?fmt(s)+' s':s<3600?Math.floor(s/60)+' min':Math.floor(s/3600)+' h '+String(Math.floor(s/60)%60).padStart(2,'0');
 const ranks=['Recrue','Pilote','Explorateur','Virtuose','Légende'];
 const glyphs={
  pass:'M4 3H20V21H4Z M8 17H16 M8 10a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M8 10H16 M12 6Q9 10 12 14Q15 10 12 6',
  close:'M6 6L18 18M6 18L18 6',download:'M12 3V15M7 10L12 15L17 10 M4 15V20H20V15',
  pad:'M8 6H16Q20 6 21 12L22 18Q20 21 16 16H8Q4 21 2 18L3 12Q4 6 8 6ZM6 11H10M8 9V13M15 12H15.2M18 10H18.2',
  clock:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 7V12L16 14',
  ticket:'M3 5H21V10a2 2 0 0 0 0 4V19H3V14a2 2 0 0 0 0-4ZM15 6V7M15 11V13M15 17V18',
  cup:'M7 3H17V10Q17 15 12 15Q7 15 7 10ZM7 5H3Q3 12 7 12M17 5H21Q21 12 17 12M12 15V20M7 21H17',
  orbit:'M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z',
  planet:'M5 11a7 7 0 1 0 14 2a7 7 0 1 0-14-2M6 11Q-2 17 4 17Q21 13 22 7Q22 6 17 7',
  star:'M12 2L15 9L22 9L17 14L18 21L12 17L6 21L7 14L2 9L9 9Z',
  bolt:'M13 2L4 14H11L10 22L20 9H13Z',
  crown:'M3 6L8 10L12 3L16 10L21 6L19 17H5ZM6 21H18',
  flag:'M5 22V3M5 4Q9 1 13 4T21 4V14Q17 17 13 14T5 14',
  gem:'M2 9L7 3H17L22 9L12 21ZM2 9H22M8 9L12 3L16 9L12 21Z',
  medal:'M6 9a6 6 0 1 0 12 0a6 6 0 1 0-12 0M8 14L6 22L12 19L18 22L16 14M10 9L12 11L15 7',
  settings:'M3 6H7M11 6H21M3 18H13M17 18H21M7 3H11V9H7ZM13 15H17V21H13Z'
 };
 function icon(key){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(glyphs[key]||glyphs.star)+'"/></svg>'}
 function node(tag,cls,value){
  const n=document.createElement(tag);if(cls)n.className=cls;
  if(value!==undefined)n.textContent=value;
  return n;
 }
 function action(label,fn){
  const b=node('button','',label);b.type='button';b.onclick=fn;return b;
 }
 function mark(k){const n=node('span','gpGlyph');n.innerHTML=icon(k);return n}
 const by=id=>document.getElementById('gp'+id);
 let dialog,book,player,prefKey,pilot,style,revision=0,section='Games',limit=10;
 function customize(key,value){
  if(key==='pilot')pilot=value;else style=value;
  try{localStorage.setItem(prefKey,JSON.stringify({style,pilot}));by('Note').textContent='Style enregistré sur ce navigateur.'}
  catch{by('Note').textContent='Ce style ne sera conservé que pendant cette visite.'}
  draw();
 }
 function draw(){
  if(!player)return;
  art.draw(by('Card'),{...player,style,pilot});
  by('Card').setAttribute('aria-label',player.name+', '+art.pilots[pilot]+', '+art.palettes[style][0]+', '+player.rank+', niveau '+player.level);
  by('Pilots').childNodes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===pilot)));
  by('Colors').childNodes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===style)));
 }
 function play(row){
  // Pas d'URL externe et aucune navigation par paramètre fourni par une sauvegarde.
  const address=new URL(row.url,root);
  if(address.origin!==root.origin||!address.pathname.startsWith(root.pathname))return;
  const event=new CustomEvent('gaming:play',{cancelable:true,detail:address});
  if(!dispatchEvent(event))return;
  if(dispatchEvent(new Event('gaming:before-reload',{cancelable:true})))location.assign(address.href);
 }
 function gamePanel(game){
  const el=node('section','gpGame'),head=node('div','gpGameHead');
  const label=node('div');label.append(node('h3','',game.title),node('span','',game.profile?'Profil actif · '+game.profile:'Aucune partie enregistrée'));
  head.append(label,node('small','',fmt(game.finished)+' partie'+(game.finished===1?'':'s')+'   ·   '+time(game.seconds)));
  el.append(head);
  const stats=node('div','gpStats');
  for(const [name,n] of game.summary||[]){
   const cell=node('div');cell.append(node('b','',n),node('span','',name));stats.append(cell);
  }
  el.append(stats);
  if(game.boards?.length){
   const menu=node('div','gpGameHead'),list=node('div','gpBoards'),filter=node('select');
   filter.setAttribute('aria-label','Trier les plateaux');
   ['Meilleurs scores','Plus joués','Ordre du jeu'].forEach((label,i)=>filter.add(new Option(label,i)));
   menu.append(node('h4','','Records par plateau'),filter);el.append(menu,list);
   filter.onchange=()=>{
    const boards=game.boards.slice(),key=['best','runs'][filter.value];
    if(key)boards.sort((a,b)=>b[key]-a[key]);
    list.replaceChildren();
    for(const row of boards){
     const tile=action('',()=>play(row));
     tile.className='gpBoard';tile.title='Jouer sur '+row.name;
     const thumb=node('span','gpThumb');
     if(row.cover){
      const img=node('img');img.src=new URL(row.cover,root).href;img.alt='';thumb.append(img);
     }else thumb.innerHTML=icon('bolt');
     const name=node('span');
     name.append(node('b','',row.name),node('small','',row.best?fmt(row.best)+' pts':'Aucun record'));
     const runs=node('span','gpRuns',fmt(row.runs)+' partie'+(row.runs===1?'':'s'));
     const arrow=node('span','gpGo');arrow.setAttribute('aria-hidden','true');
     tile.setAttribute('aria-label','Jouer sur '+row.name+' · '+name.lastChild.textContent+' · '+runs.textContent);
     tile.append(thumb,name,runs,arrow);list.append(tile);
    }
   };
   filter.onchange();
  }
  if(game.detail)el.append(node('p','gpNote',game.detail));
  return el;
 }
 function stamps(){
  const grid=node('div','gpStamps');
  for(const {stamp:[symbol,name,goal,value,target],source} of book.stamps){
   const earned=value>=target;
   const cell=node('article','gpStamp'+(earned?' earned':''));
   const desc=node('div');
   desc.append(node('small','',source+' · '+(earned?'Obtenu':fmt(value)+' / '+fmt(target)+(symbol==='clock'?' min':''))),node('b','',name),node('span','',goal));
   if(!earned){const bar=node('progress');bar.max=target;bar.value=value;bar.setAttribute('aria-label',name);desc.append(bar)}
   cell.append(mark(symbol),desc);grid.append(cell);
  }
  const founder=node('article','gpStamp earned arFounder');
  const label=node('div');
  label.append(node('small','','Gaming · Fondateur · Hors série'),node('b','','Bâtisseur d’univers'),node('span','','Passer plus de temps à créer des jeux qu’à y jouer.'));
  founder.append(mark('crown'),label);grid.prepend(founder);
  return grid;
 }
 function journal(){
  const group=node('div','gpLog');
  if(!book.journal.length)group.append(node('p','gpNote','Tes dernières parties apparaîtront ici. Pour commencer, choisis un plateau dans Mes jeux.'));
  for(const item of book.journal.slice(0,limit)){
   const row=node('div','gpEntry'),info=node('div');
   const d=new Date(item.date);
   const date=d.toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'})+' · '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
   info.append(node('b','',item.label),node('small','',item.game+' · '+item.kind+(item.duration?' · '+time(item.duration):'')));
   row.append(node('time','',date),info,node('strong','',fmt(item.score)+' pts'));group.append(row);
  }
  if(book.journal.length>limit)group.append(action('Afficher la suite',()=>{limit+=10;render()}));
  if(book.journal.length)group.append(node('p','gpNote','Historique disponible pour les profils actifs. Rift Arcade conserve les 30 dernières parties d’arcade, les premières victoires en mission et les résultats des modes spéciaux.'));
  return group;
 }
 function render(){
  for(const b of by('Tabs').children)b.setAttribute('aria-pressed',String(b.id==='gp'+section));
  const body=by('Content');body.replaceChildren();
  if(section==='Games'){
   for(const game of book.rows)body.append(gamePanel(game));
  }else if(section==='Stamps')body.append(stamps());
  else body.append(journal());
 }
 function status(){
  if(!dialog?.open)return;
  const state=Gaming.state;
  by('Status').textContent=({guest:'Profil invité · sur cet appareil',local:'Copie locale · en attente',busy:'Synchronisation…',online:'Salle synchronisée',attention:'Vérifier la synchronisation',expired:'Session expirée · se reconnecter',empty:'Compte Gaming'})[state];
  by('Account').textContent=Gaming.user?'Gérer mon compte':'Compte Gaming';
 }
 async function open(){
  const ticket=++revision;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;by('Custom').hidden=true;by('Style').setAttribute('aria-expanded','false');
  by('Main').hidden=true;by('Message').textContent='Ouverture du passeport…';
  by('Note').textContent='Style enregistré sur ce navigateur.';
  const data=await PassportGames.collect(Gaming);
  if(ticket!==revision||!dialog.open)return;
  book=data;
  const user=Gaming.user,active=book.rows.find(g=>g.id===Gaming.gameId);
  prefKey='gaming.passport.look.1:'+(user?'account:'+user.id:'guest:'+Gaming.gameId+':'+(active?.profileId||''));
  let pref={};
  try{pref=JSON.parse(localStorage.getItem(prefKey))||{}}catch{}
  pilot=Number.isInteger(pref.pilot)&&art.pilots[pref.pilot]?pref.pilot:0;
  style=Number.isInteger(pref.style)&&art.palettes[pref.style]?pref.style:0;
  const level=1+Math.floor(book.earned/3),rank=ranks[Math.min(level-1,ranks.length-1)];
  player={name:user?.handle||active?.profile||'Invité',rank,level,earned:book.earned,played:book.played};
  by('Name').textContent=player.name;by('Bio').textContent=user?.bio||'';
  by('GameCount').textContent=fmt(book.played);
  by('Runs').textContent=fmt(book.finished);by('Time').textContent=time(book.seconds);
  by('Rank').textContent='Niv. '+level+' · '+rank;
  by('Progress').value=book.earned%3;by('Progress').max=3;
  const remaining=book.stamps.length-book.earned,needed=3-book.earned%3;
  by('Next').textContent=remaining>=needed?needed+' tampon'+(needed===1?'':'s')+' avant le niveau '+(level+1):'Dernier niveau atteint';
  if(remaining<needed)by('Progress').value=3;
  if(book.missing.length)by('Next').textContent='Bilan partiel';
  by('BadgeCount').textContent=book.earned+' / '+book.stamps.length;
  by('Message').textContent=book.missing.length?'Données indisponibles pour '+book.missing.join(', ')+'. Bilan partiel.':'';
  by('Main').hidden=false;
  section='Games';limit=10;render();status();draw();
  Promise.allSettled([document.fonts.load('italic 900 68px PassDisplay'),document.fonts.load('700 38px PassBody')]).then(()=>{
   if(ticket===revision&&dialog.open)draw();
  });
 }
 function init(){
  const start=by('Open');
  if(!start||!Gaming.gameId)return;
  start.innerHTML=icon('pass')+' Passeport';start.hidden=false;start.onclick=open;
  document.body.insertAdjacentHTML('beforeend',template);dialog=by('Dialog');
  dialog.onclose=()=>{revision++;player=book=null;by('Content').replaceChildren()};
  by('Close').onclick=()=>dialog.close();
  by('Account').onclick=()=>{dialog.close();Gaming.open()};
  by('Style').onclick=()=>{
   by('Custom').hidden=!by('Custom').hidden;
   by('Style').setAttribute('aria-expanded',String(!by('Custom').hidden));
  };
  by('Save').onclick=async()=>{
   const ticket=revision;await document.fonts.ready;
   if(ticket!==revision||!dialog.open)return;
   draw();
   by('Card').toBlob(blob=>{
    if(!blob||ticket!==revision)return;
    const a=node('a');a.href=URL.createObjectURL(blob);a.download='gaming-passport.png';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
   });
  };
  art.pilots.forEach((name,i)=>by('Pilots').append(action(name,()=>customize('pilot',i))));
  art.palettes.forEach(([name,a,b],i)=>{
   const btn=action(name,()=>customize('style',i));const swatch=node('span');swatch.style.background='linear-gradient(130deg,'+a+','+b+')';btn.prepend(swatch);by('Colors').append(btn);
  });
  for(const s of ['Games','Stamps','Journal'])by(s).onclick=()=>{section=s;render()};
  addEventListener('gaming:state',status);
  const url=new URL(location.href);
  if(url.searchParams.has('passeport')&&!document.querySelector('#arcade[hidden]')){
   url.searchParams.delete('passeport');
   history.replaceState(history.state,'',url);
   open();
  }
 }
 const template=`
 <dialog id="gpDialog" aria-labelledby="gpTitle">
  <div class="gpHeader"><h2 id="gpTitle">Gaming <em>Passport</em></h2>
   <button id="gpClose" type="button" aria-label="Fermer le passeport">${icon('close')}</button>
  </div>
  <div id="gpMessage" role="status"></div>
  <div id="gpMain" hidden>
   <div class="gpHero">
    <div class="gpArt">
     <canvas id="gpCard" width="1280" height="760" role="img"></canvas>
     <div class="gpActions">
      <button id="gpStyle" aria-controls="gpCustom" aria-expanded="false">${icon('settings')} Personnaliser</button>
      <button id="gpSave" title="Télécharger la carte avec ton pseudo et tes statistiques">${icon('download')} Carte PNG</button>
     </div>
     <div id="gpCustom" hidden>
      <div id="gpPilots" role="group" aria-label="Pilote"></div>
      <div id="gpColors" role="group" aria-label="Ambiance"></div>
      <p class="gpNote" id="gpNote"></p>
     </div>
    </div>
    <div class="gpOverview">
     <div class="gpAccount"><small id="gpStatus"></small><button id="gpAccount"></button></div>
     <h3 id="gpName"></h3><p id="gpBio"></p>
     <div class="gpLevel"><b id="gpRank"></b><span id="gpNext"></span></div>
     <progress max="3" value="0" id="gpProgress" aria-label="Progression du passeport"></progress>
     <div class="gpTotals">
      <div><b id="gpGameCount"></b><span>Jeux joués</span></div>
      <div><b id="gpRuns"></b><span>Parties terminées</span></div>
      <div><b id="gpTime"></b><span>Temps de jeu</span></div>
     </div>
     <p class="gpNote">Tes statistiques restent privées. Tous les trois tampons, tu gagnes un niveau.</p>
    </div>
   </div>
   <div id="gpTabs" role="group" aria-label="Rubriques du passeport">
    <button id="gpGames">${icon('pad')} Mes jeux</button>
    <button id="gpStamps">${icon('medal')} Tampons <span id="gpBadgeCount"></span></button>
    <button id="gpJournal">${icon('clock')} Journal</button>
   </div>
   <div id="gpContent"></div>
  </div>
 </dialog>`;
 document.addEventListener('DOMContentLoaded',init);
})();
