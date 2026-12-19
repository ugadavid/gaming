// Espace commun. La page du jeu reste responsable de sa physique et de son score.
(() => {
 'use strict';
 if(!window.Gaming||window!==window.top)return;
 const root=new URL('../',document.currentScript.src),$=id=>document.getElementById(id);
 const boards={neon:'Neon Rift',solar:'Solar Temple',abyss:'Abyssal Station',nexus:'Chrono Nexus',tower:'Infinity Spire',park:'Wonderland Park',portal:'Portal Labyrinth',gravity:'Gravity Zero'};
 const rules={classic:'Classique · 3 billes',survival:'Survie · 1 bille',chrono:'Chrono · 3 min'};
 const tabs={rank:'Classement',duels:'Duels',social:'Amis',inbox:'Alertes',medals:'Médailles'};
 const icons={
  rank:'M7 3H17V10Q17 15 12 15Q7 15 7 10ZM7 5H3Q3 12 7 12M17 5H21Q21 12 17 12M12 15V20M7 21H17',
  duels:'M4 3H7L19 16L16 19L4 6ZM14 20L20 14M18 18L22 22M14 8L18 3H21V6L17 11M5 14L11 20M3 22L9 16',
  social:'M10 3a4 4 0 1 0 .1 0M3 21V18Q3 14 10 14T17 18V21M17 4Q23 8 17 11M19 15Q22 16 22 21',
  inbox:'M4 17Q6 15 6 10A6 6 0 0 1 18 10Q18 15 20 17ZM10 20Q12 23 14 20M12 2V4',
  medals:'M5 9a7 7 0 1 0 14 0a7 7 0 1 0-14 0M7 14L5 22L12 19L19 22L17 14M9 9L11 11L15 7',
  review:'M3 5L12 2L21 5V11Q21 18 12 22Q3 18 3 11ZM8 11L11 14L16 8'
 };
 const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
 const user=Gaming.user,api=Gaming.request,points=n=>Number(n).toLocaleString('fr-FR')+' pts';
 const utc=s=>new Date(s.replace(' ','T')+'Z').toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 const title=r=>boards[r.board]+' · '+rules[r.rule];
 const request=(action,data)=>api(action,{},data);
 let dialog,body,msg,tab='rank',serial=0,board='neon',rule='classic',scope='world',period='month',hidden=false,offset=0,lastCount=0;
 const el=(tag,cls='',text)=>{
  const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;
 };
 const box=(cls,...nodes)=>{const n=el('div',cls);n.append(...nodes);return n};
 function button(label,fn,primary=false){
  const n=el('button',primary?'arPrimary':'',label);n.type='button';
  n.onclick=async()=>{
   const ticket=serial;n.disabled=true;
   try{await fn()}catch(err){if(ticket===serial)message(err.message)}finally{n.disabled=false}
  };return n;
 }
 function message(text=''){
  msg.textContent=text;if(text)dialog.scrollTop=0;
 }
 function select(label,values,value,fn){
  const n=el('select');n.setAttribute('aria-label',label);
  for(const [k,v] of Object.entries(values))n.add(new Option(v,k));
  n.value=value;n.onchange=()=>fn(n.value);
  const wrap=el('label','',label);wrap.append(n);return wrap;
 }
 function toggle(options,value,fn){
  const group=box('arToggle');
  for(const [k,name] of Object.entries(options)){
   const b=button(name,()=>fn(k));b.setAttribute('aria-pressed',String(value===k));group.append(b);
  }return group;
 }
 const heading=(name,...rest)=>box('arLine',el('h3','',name),...rest);
 const info=(a,b)=>box('arInfo',el('b','',a),el('small','',b));
 const help=t=>el('p','arHelp',t);
 const face=name=>el('span','arFace',name.slice(0,2).toUpperCase());
 function poster(k){
  const img=el('img','arPoster');img.src=new URL('flipper/previews/'+k+'.webp',root);img.alt='';return img;
 }
 function empty(k,h,p,...rest){
  const mark=el('span');mark.innerHTML=svg(k);
  return box('arEmpty',mark,el('h3','',h),el('p','',p),...rest);
 }
 function login(){dialog.close();Gaming.open()}
 async function badge(){
  if(!user)return;
  const stamp=++lastCount;
  try{
   const {count,founder}=await api('arenaCount');
   if(stamp!==lastCount)return;
   document.documentElement.toggleAttribute('data-arena-founder',founder===true);
   for(const n of document.querySelectorAll('#arenaOpen i,#arTabs .arDot'))n.textContent=count>99?'99+':count||'';
  }catch{} // Le jeu reste indépendant de la disponibilité de l’Arena.
 }
 function track(r){board=r.board;rule=r.rule;period='all';scope='world'}
 function nav(){
  $('arTabs').hidden=false;
  for(const b of $('arTabs').children)b.setAttribute('aria-pressed',String(tab===b.dataset.tab));
 }
 function show(){
  ++serial;if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;message();body.replaceChildren();$('arTabs').hidden=true;
 }
 async function view(which=tab,notice=''){
  tab=which;show();nav();const ticket=serial;
  if(!user&&tab!=='rank'){
   body.append(empty(tab,'Retrouve tes amis','Connecte-toi à Gaming pour participer aux duels et retrouver tes médailles.',button('Compte Gaming',login,true)));return;
  }
  const loading=help('Chargement…');body.append(loading);
  try{
   const content=await ({rank:ranking,social:friends,duels:matches,inbox:inbox,medals:medals,review:review})[tab]();
   if(serial!==ticket)return;
   body.replaceChildren(...content);message(notice);
  }catch(e){
   if(serial!==ticket)return;
   body.replaceChildren(empty('rank','Arena indisponible',e.status===404?'Le service Arena V21 doit être installé. Les jeux restent disponibles.':e.message,
    e.status===401?button('Me reconnecter',login,true):button('Réessayer',()=>view(),true)));
  }
 }
 function start(match){
  if(!user){login();return}
  const round={board,rule,account:user.id};
  if(match)Object.assign(round,{duel:match.id,rival:match.handle,target:match.points});
  const ev=new CustomEvent('arena:play',{cancelable:true,detail:round});
  if(!dispatchEvent(ev))return;
  sessionStorage.setItem('gaming.arena.start',JSON.stringify(round));
  location.assign(new URL('flipper/?arenaPlay',root));
 }
 function filters(play){
  const change=()=>{offset=0;view()};
  const row=box('arTools',select('Plateau',boards,board,k=>{board=k;change()}),select('Règle',rules,rule,k=>{rule=k;change()}));
  if(play)row.append(select('Période',{month:'Ce mois',week:'Cette semaine',all:'Depuis le début',previous:'Mois précédent'},period,k=>{period=k;change()}),
   button(user?'Jouer':'Se connecter',()=>start(),true));
  return row;
 }
 async function ranking(){
  const {items,month,previous}=await api('arenaRank',{board,rule,period,scope});
  const mine=items.find(r=>r.handle===user?.handle);
  const podium=box('arPodium');
  for(let i=1;i<=3;i++){
   const r=items.find(x=>x.place===i);
   podium.append(box('arStep'+(r?'':' arVacant'),el('span','arMedal',i),el('b','',r?.handle||'Place libre'),el('strong','',r?points(r.points):'—')));
  }
  const season=new Date((period==='month'?month:previous)+'-01T00:00:00Z').toLocaleDateString('fr-FR',{month:'long',year:'numeric',timeZone:'UTC'});
  const line=heading(period==='all'?'Records absolus':period==='week'?'Semaine en cours':'Saison · '+season);
  if(user)line.append(toggle({world:'Monde',friends:'Mes amis'},scope,k=>{scope=k;return view()}));
  const controls=box('arActions',button('Actualiser',()=>view()));
  if(mine)controls.prepend(button('Défier un ami',()=>challenge(mine),true));
  const out=[filters(true),line,podium];
  if(!items.length)out.push(help(period==='previous'?'Aucun score pour cette saison.':'Le podium est libre. Joue cette épreuve et publie le premier score !'));
  out.push(box('arRow'+(mine?' arMine':''),poster(board),info(mine?'Mon rang · N° '+mine.place+'   ·   '+points(mine.points):boards[board],mine?title({board,rule}):rules[rule]),controls));
  for(const r of items.filter(r=>r.place>3&&r.place<=50)){
   const row=box('arRow'+(r===mine?' arMine':''),el('span','arFace',r.place),info(r.handle,r===mine?'Ton score':'Rift Arcade'),el('strong','',points(r.points)));
   out.push(row);
  }
  out.push(help('Top 50 · Un record par compte et par épreuve. À égalité, la première publication passe devant. Semaine dès lundi et mois calendaires en UTC. Scores déclarés par les joueurs.'));
  return out;
 }
 const link=(handle,op,extra={})=>request('arenaLink',{handle,op,...extra});
 async function friends(){
  const {items}=await api('arenaSocial');
  const input=el('input');input.placeholder='Pseudo Gaming exact';input.maxLength=24;input.setAttribute('aria-label','Pseudo Gaming exact');
  const send=button('Inviter',async()=>{await link(input.value.trim(),'invite');await view('social','Invitation envoyée.')},true);
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();send.click()}};
  const out=[heading('Mes amis',button('Actualiser',()=>view())),box('arTools',input,send)];
  if(!items.length)out.push(empty('social','À toi de lancer la première invitation','Une fois amis, comparez vos records et lancez-vous des défis pendant sept jours.'));
  for(const r of items){
   const row=box('arRow',face(r.handle),info(r.handle,r.accepted?r.bio||'Ami Gaming':r.sent?'Invitation envoyée':'Souhaite devenir ton ami'));
   if(!r.accepted&&!r.sent)row.append(button('Accepter',async()=>{await link(r.handle,'accept');await view()},true));
   if(r.accepted)row.append(button('Défier',()=>challenge(null,r.handle),true));
   row.append(button(r.accepted?'Retirer':r.sent?'Annuler':'Refuser',async()=>{
    if(r.accepted&&!confirm('Retirer '+r.handle+' et fermer vos duels en cours ?'))return;
    await link(r.handle,'remove');await view();
   }));out.push(row);
  }
  return out;
 }
 async function challenge(score,rival){
  const ticket=serial;
  const list=(await api('arenaSocial')).items.filter(r=>r.accepted);
  if(ticket!==serial)return;
  if(!list.length){await view('social','Ajoute un ami pour lui proposer un duel.');return}
  if(rival&&!list.some(r=>r.handle===rival)){await view('social','Ajoute à nouveau cet ami avant la revanche.');return}
  const names=Object.fromEntries(list.map(r=>[r.handle,r.handle]));
  let name=rival||list[0].handle,b=board,m=rule;
  show();nav();
  const configure=box('arTools',select('Adversaire',names,name,k=>name=k));
  const summary=box('arRow');
  function detail(){summary.replaceChildren(poster(b),info(boards[b],rules[m]));if(score)summary.append(el('strong','',points(score.points)))}
  if(!score)configure.append(select('Plateau',boards,b,k=>{b=k;detail()}),select('Règle',rules,m,k=>{m=k;detail()}));
  detail();
  body.append(heading('Lancer un duel'),configure,summary,
   help('Ton ami aura sept jours pour publier sa réponse sur le même plateau, avec la même règle. Seuls vous deux verrez le duel. Les scores publiés apparaissent au classement mondial.'),
   box('arRow',button('Retour',()=>view()),button(score?'Envoyer le défi':'Jouer mon défi',async()=>{
    if(!score){board=b;rule=m;start({handle:name});return}
    await link(name,'challenge',{run:score.id});await view('duels','Défi envoyé à '+name+' !');
   },true)));
 }
 async function matches(){
  const {items}=await api('arenaDuels');
  const out=[heading('Mes duels',box('arActions',button('Actualiser',()=>view()),button('Nouveau duel',()=>challenge(null),true)))];
  if(!items.length)out.push(empty('duels','Qui battra ton record ?','Choisis un ami et une épreuve ou lance un défi depuis ton classement. Chaque joueur joue quand il veut.'));
  let history=false;
  for(const d of items){
   if(!history&&d.state!=='open'){out.push(heading('Historique'));history=true}
   const mine=d.hosting?d.points:d.reply,theirs=d.hosting?d.reply:d.points;
   const state=d.state==='closed'?'Annulé':d.state==='expired'?'Expiré':d.state==='open'?(d.hosting?'Défi envoyé':'À toi de jouer'):
    mine===theirs?'Égalité':mine>theirs?'Victoire':'Défaite';
   const description=d.state==='finished'?points(mine)+' contre '+points(theirs):d.state==='open'?points(d.points)+' · avant le '+utc(d.expires):utc(d.created);
   const row=box('arRow'+(!d.hosting&&d.state==='open'?' arMine':''),poster(d.board),info(d.handle+' · '+state,title(d)+' · '+description));
   if(d.state==='open'){
    if(!d.hosting)row.append(button('Relever le défi',()=>{track(d);start(d)},true));
    row.append(button(d.hosting?'Annuler':'Décliner',async()=>{await request('arenaClose',{id:d.id});await view()}));
   }else if(d.state==='finished')row.append(button('Revanche',()=>{track(d);return challenge(null,d.handle)}));
   out.push(row);
  }
  out.push(help('Un seul résultat envoyé par adversaire. Une partie sauvegardée peut être reprise avant la date limite. Les heures sont locales.'));
  return out;
 }
 async function inbox(){
  const {items}=await api('arenaInbox');
  const line=heading('Mes alertes',button('Actualiser',()=>view()));
  if(items.some(r=>!r.seen))line.append(button('Tout marquer comme lu',async()=>{await request('arenaRead',{through:items[0].seq});await badge();await view()}));
  const out=[line];
  if(!items.length)out.push(empty('inbox','Rien à signaler','Tu retrouveras ici les invitations, les duels et les records battus.'));
  const verbs={invite:'t’invite à devenir amis',friend:'a accepté ton invitation',duel:'te lance un défi',reply:'a répondu à ton défi',passed:'a battu ton record'};
  for(const r of items){
   const next=r.kind==='passed'?'rank':r.board?'duels':'social';
   out.push(box('arRow'+(r.seen?'':' arMine'),face(r.handle),info(r.handle+' '+verbs[r.kind],(r.board?title(r)+' · '+points(r.points)+' · ':'')+utc(r.created)),
    button(tabs[next],()=>{if(r.board)track(r);return view(next)})));
  }
  return out;
 }
 async function medals(){
  const {items}=await api('arenaMedals');
  const out=[heading('Mes médailles de saison'),help('À la fin de chaque mois UTC, les trois premiers de chaque épreuve remportent une médaille d’or, d’argent ou de bronze. Le podium mondial tient compte de la modération.')];
  if(!items.length)out.push(empty('medals','Une place à conquérir','Entre dans le top 3 mondial avant la fin du mois.',button('Voir les podiums',()=>view('rank'),true)));
  for(const r of items)out.push(box('arRow',el('span','arMedal arMetal'+r.place,r.place),info(['','Or','Argent','Bronze'][r.place]+' · '+r.season,title(r)),el('strong','',points(r.points))));
  return out;
 }
 async function review(){
  const {items}=await api('arenaReview',{board,rule,hidden:Number(hidden),offset});
  const out=[filters(false),heading('Modération',toggle({shown:'En ligne',hidden:'Masqués'},hidden?'hidden':'shown',k=>{hidden=k==='hidden';offset=0;return view()}))];
  for(const r of items)out.push(box('arRow',info(r.handle,utc(r.created)),el('strong','',points(r.points)),button(hidden?'Rétablir':'Masquer',async()=>{
   await request('arenaVisibility',{id:r.id,hidden:!hidden});await view();
  })));
  if(!items.length)out.push(help('Aucun score dans cette liste.'));
  if(offset)out.push(button('Précédent',()=>{offset-=50;return view()}));
  if(items.length===50)out.push(button('Suivant',()=>{offset+=50;return view()}));
  return out;
 }
 function result(detail){
  const {round:r,points:value,finish}=detail;
  if(!user||r.account!==user.id)return;
  track(r);show();
  function leave(next,notice){
   if(!finish()){result(detail);return}
   badge();view(next,notice);
  }
  const score=el('strong','arBig',points(value));
  const card=box('arEmpty',el('h3','',title(r)),score);
  if(r.duel){
   const verdict=value===r.target?'Égalité':value>r.target?'Tu passes devant !':'Défi manqué';
   card.append(el('b','',verdict+' · '+r.rival+' · '+points(r.target)));
  }else if(r.rival)card.append(el('b','','Défier '+r.rival+' pendant sept jours'));
  const close=button('Retour au flipper',()=>dialog.close());
  body.append(heading('Résultat de la partie'),card);
  if(detail.sent){
   card.append(el('p','','Score publié sous '+user.handle+'.'),box('arActions',close,button('Retour à l’Arena',()=>leave(r.rival?'duels':'rank'),true)));return;
  }
  card.append(el('p','','En publiant, tu rends ton pseudo '+user.handle+' et ton score visibles au classement mondial.'+(r.duel?' Ta réponse sera définitive.':r.rival?' Le défi sera envoyé à ton ami.':'')));
  const submit=button(r.duel?'Publier et répondre':r.rival?'Publier et défier':'Publier dans l’Arena',async()=>{
   const ticket=serial;
   if(detail.sent){leave(r.rival?'duels':'rank','Score déjà publié.');return}
   await request('arenaPost',{id:detail.id,board:r.board,rule:r.rule,points:value,duel:r.duel});
   detail.sent=true;
   let notice='Score publié · '+points(value);
   if(r.rival&&!r.duel){
    try{await link(r.rival,'challenge',{run:detail.id});notice+=' · Défi envoyé à '+r.rival+' !'}
    catch(e){notice+=' · Vérifie tes duels. '+e.message}
   }
   if(ticket===serial&&dialog.open)leave(r.rival?'duels':'rank',notice);
  },true);
  card.append(box('arActions',close,submit));
 }
 function init(){
  const open=$('arenaOpen');if(!open||!Gaming.gameId)return;
  if(user?.admin)tabs.review='Modération';
  open.innerHTML=svg('rank')+' Arena <i></i>';open.hidden=false;
  open.onclick=()=>{badge();view(user&&Number(open.querySelector('i').textContent.replace('+',''))?'inbox':'rank')};
  document.body.insertAdjacentHTML('beforeend',`
   <dialog id="arDialog" aria-labelledby="arTitle">
    <button id="arClose" aria-label="Fermer l’Arena">×</button>
    <div class="arCover">
     <div class="arKicker">Rift Arcade / 01</div>
     <h2 id="arTitle">Gaming <span>Arena</span></h2>
     <div id="arPlayer"></div>
    </div>
    <div id="arTabs" role="group" aria-label="Gaming Arena"></div>
    <div id="arMsg" role="status"></div>
    <div id="arBody"></div>
   </dialog>`);
  dialog=$('arDialog');body=$('arBody');msg=$('arMsg');
  $('arClose').onclick=()=>dialog.close();
  dialog.onclose=()=>{if(!dialog.open){++serial;body.replaceChildren()}};
  $('arPlayer').textContent=(user?.handle||'Spectateur')+'   ·   8 plateaux   /   3 règles';
  for(const [key,name] of Object.entries(tabs)){
   const btn=button('',()=>view(key));btn.dataset.tab=key;btn.innerHTML=svg(key);btn.append(name);
   if(key==='inbox')btn.append(el('span','arDot'));
   $('arTabs').append(btn);
  }
  addEventListener('arena:result',e=>result(e.detail));
  const url=new URL(location.href);
  if(url.searchParams.has('arenaPlay')&&$('cabinet')){
   history.replaceState(null,'',location.pathname);
   let r;
   try{r=JSON.parse(sessionStorage.getItem('gaming.arena.start'));sessionStorage.removeItem('gaming.arena.start')}catch{}
   if(user&&r?.account===user.id&&Object.hasOwn(boards,r.board)&&Object.hasOwn(rules,r.rule)){
    track(r);dispatchEvent(new CustomEvent('arena:play',{cancelable:true,detail:r}));
   }else view('rank');
  }else if(url.searchParams.has('arena')&&!document.querySelector('dialog[open],#arcade[hidden]')){
   url.searchParams.delete('arena');history.replaceState(null,'',url);view('rank');
  }
  if(user){
   badge();
   let last=Date.now();
   const refresh=()=>{
    if(!document.hidden&&!document.querySelector('#arcade[hidden]')&&Date.now()-last>=60000){last=Date.now();badge()}
   };
   setInterval(refresh,60000);
   document.addEventListener('visibilitychange',refresh);
  }
 }
 document.addEventListener('DOMContentLoaded',init);
})();
