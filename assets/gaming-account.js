// Socle partagé. Un seul adaptateur actif par page, un espace cloud par jeu.
(() => {
 'use strict';
 if (!/^https?:$/.test(location.protocol)) return;
 const configURL=new URL('../gaming.json',document.currentScript.src);
 const sessionKey='gaming.session.1';
 const framed=window!==window.top;
 const preview=framed&&new URLSearchParams(location.search).has('vignettes');
 const secure=window.isSecureContext&&!framed;
 let feedback='',session,game,adapter,key,cache,stamp,endpoint,dialog,warning='',busy=false;
 let timer,writing,blocked=false,frozen=false,failed=false,conflict=null,expired=false;
 const el=id=>document.getElementById('ga'+id);
 const cacheKey=id=>'gaming.cache.1:'+id+':'+game;
 const read=k=>JSON.parse(localStorage.getItem(k)||'null');
 const mayReload=()=>dispatchEvent(new Event('gaming:before-reload',{cancelable:true}));
 const display=()=>session?.user.handle;
 try{if(secure||preview)session=JSON.parse(sessionStorage.getItem(sessionKey))}catch{}
 async function request(action,args={},body=null,token=session?.token){
  if(!secure)throw Error('Ouvre Gaming directement en HTTPS pour te connecter.');
  const opts={credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'};
  try{
   if(!endpoint){
    const res=await fetch(configURL,{...opts,signal:AbortSignal.timeout(6000)});
    const cfg=await res.json(),url=new URL(cfg.api);
    if(!res.ok||!cfg.enabled||!(url.protocol==='https:'||(location.hostname==='127.0.0.1'&&url.hostname==='127.0.0.1')))throw Error();
    endpoint=url.href;
   }
   const url=new URL(endpoint);
   url.search=new URLSearchParams({...args,action});
   const headers={};
   if(token)headers['X-Gaming-Session']=token;
   if(body){headers['Content-Type']='application/json';Object.assign(opts,{method:'POST',body:JSON.stringify(body)})}
   const r=await fetch(url,{...opts,headers,signal:AbortSignal.timeout(18000)});
   const data=await r.json();
   if(!r.ok){
    if(r.status===401&&session&&token===session.token){expired=true;paint()}
    throw Object.assign(Error(data.error||'Gaming indisponible.'),{status:r.status});
   }
   return data;
  }catch(e){if(e.status)throw e;throw Error('Gaming est injoignable. Vérifie ta connexion puis réessaie.')}
 }
 function empty(){return {revision:0,dirty:false,data:{}}}
 function remember(next){
  if(frozen||preview||blocked)throw Error('Vue inactive.');
  if(read(key)?.stamp!==stamp){
   blocked=true;warning='Données modifiées dans un autre onglet. Recharge cette page.';paint();
   throw Error(warning);
  }
  next.stamp=crypto.randomUUID();
  try{localStorage.setItem(key,JSON.stringify(next))}
  catch{failed=true;warning='Stockage plein. Dernière modification non enregistrée.';paint();throw Error(warning)}
  stamp=next.stamp;cache=next;
 }
 function change(k,value){
  if(frozen||preview)return;
  if(!adapter.accept(k))return; // Aucune donnée héritée ni clé de retrait.
  if((cache.data[k]??null)===value)return;
  const data={...cache.data};
  if(value===null)delete data[k];else data[k]=value;
  remember({...cache,data,dirty:true,changed:Date.now()});
  paint();
  if(!timer&&!blocked&&!expired&&!conflict)timer=setTimeout(()=>sync().catch(showError),15000);
 }
 function register(id,handlers){
  if(game||!/^[a-z0-9_-]{1,40}$/.test(id))throw Error('Jeu invalide.');
  game=id;adapter=handlers;
  if(!session)return;
  key=cacheKey(session.user.id);
  try{cache=read(key)||empty();stamp=cache.stamp;adapter.validate(cache.data)}
  catch{blocked=true;cache=empty();warning='Copie locale illisible. Reconnecte-toi.'}
 }
 const storage={
  getItem(k){
   if(!session)return localStorage.getItem(k);
   return adapter.accept(k)?cache.data[k]??null:null;
  },
  setItem(k,v){if(!session){if(!frozen)localStorage.setItem(k,v)}else change(k,String(v))},
  removeItem(k){if(!session){if(!frozen)localStorage.removeItem(k)}else change(k,null)}
 };
 async function remote(token){
  const r=await request('load',{game},null,token);
  const data=r.payload?JSON.parse(r.payload):{};
  adapter.validate(data);
  return {data,revision:r.revision,updated:r.updated,dirty:false};
 }
 async function push(revision){
  const data=cache.data;
  const r=await request('save',{},{game,revision,payload:JSON.stringify(data)});
  remember({...cache,revision:r.revision,dirty:data!==cache.data});
  conflict=null;warning='';
 }
 async function sync(check=false){
  clearTimeout(timer);timer=null;
  if(!session||blocked||expired||conflict||frozen)return;
  if(writing){await writing;if(cache.dirty)return sync();return}
  writing=(async()=>{
   try{
    if(cache.dirty)await push(cache.revision);
    else if(check){
     const latest=await remote(session.token);
     if(latest.revision!==cache.revision)conflict=latest;
     else warning='';
    }
   }catch(e){
    if(e.status===409)conflict=await remote(session.token);
    else {showError(e);throw e}
   }
  })();
  paint();
  try{await writing}finally{writing=null;paint()}
 }
 function showError(e){warning=e.message;paint()}
 function paint(){
  if(!dialog)return;
  dispatchEvent(new Event('gaming:state'));
  const heading=el('Open'),user=session?.user;
  heading.textContent=user?'◈ '+user.handle+(blocked||failed||expired||conflict||warning?' · !':writing?' · ↑':cache.dirty?' · À synchroniser':cache.revision?' · ✓':''):'◈ Compte Gaming';
  heading.title=warning||'Compte et sauvegardes Gaming';
  el('Signed').hidden=!user||expired;
  el('Auth').hidden=!!user&&!expired;
  el('Exit').hidden=!user;
  el('Title').textContent=expired?'Reconnexion':user?user.handle:'Compte Gaming';
  el('Status').textContent=warning||(failed?'Stockage plein. Vérifie la dernière modification.':'')||feedback||(expired?'Session expirée. Tes changements restent sur cet appareil.':'');
  if(user){
   el('Help').textContent=adapter.help;
   el('Info').textContent=adapter.describe(cache.data,!!conflict);
   el('Revision').textContent=blocked?'Copie locale bloquée':conflict?'Versions différentes':writing?'Synchronisation…':cache.dirty?'Modifications sur cet appareil':cache.revision?'✓ Version '+cache.revision+' envoyée':'Aucune partie enregistrée';
   el('Compare').hidden=!conflict;
   el('Sync').disabled=busy||blocked||!!conflict||!!writing;
   if(conflict){
    const stamp=t=>t?' · '+new Date(t).toLocaleString('fr-FR'):'';
    const sqlDate=d=>d?d.replace(' ','T')+'Z':null;
    el('Revision').textContent='Sur cet appareil · base v'+cache.revision+stamp(cache.changed||sqlDate(cache.updated));
    el('Cloud').textContent='En ligne · v'+conflict.revision+stamp(sqlDate(conflict.updated))+' · '+adapter.describe(conflict.data,true);
   }
  }
 }
 function reload(){
  frozen=true;clearTimeout(timer);location.reload();
 }
 async function perform(task){
  if(busy)return;
  feedback='';if(!blocked&&!failed)warning='';busy=true;el('Body').inert=true;paint();
  try{await task()}catch(e){showError(e)}
  finally{busy=false;el('Body').inert=false;paint()}
 }
 async function connect(){
  if(!mayReload())return;
  const handle=el('Handle').value.trim(),password=el('Password').value;
  if(expired&&handle.toLowerCase()!==display().toLowerCase())throw Error('Reconnecte ce compte ou déconnecte-le avant de changer de pseudo.');
  sessionStorage.setItem('gaming.probe','1');sessionStorage.removeItem('gaming.probe');
  const login=await request(el('Create').checked?'register':'login',{},{handle,password},null);
  el('Password').value='';
  const dest=cacheKey(login.user.id);
  try{
   const before=read(dest);
   let next=await remote(login.token);
   if(read(dest)?.stamp!==before?.stamp)throw Error('Une autre fenêtre a modifié cette salle. Réessaie.');
   if(before?.dirty){
    adapter.validate(before.data);
    next=before; // le contrôle de révision aura lieu avant toute écriture
   }else if(!next.revision&&el('Import').checked){
    const data=adapter.importGuest();
    adapter.validate(data);
    next={data,dirty:true,revision:0,changed:Date.now()};
   }
   next.stamp=crypto.randomUUID();
   localStorage.setItem(dest,JSON.stringify(next));
   sessionStorage.setItem(sessionKey,JSON.stringify(login));
  }catch(e){
   await request('logout',{}, {},login.token).catch(()=>{});
   throw Error('Compte reconnu. Connexion interrompue, tes données locales sont conservées. '+e.message);
  }
  reload();
 }
 async function leave(deleted=false){
  if(!deleted){
   if(!mayReload())return;
   if(writing)await writing.catch(()=>{});
   if((cache.dirty||failed)&&!confirm('Quitter avec des modifications non synchronisées ? La copie enregistrée restera dans ce navigateur pour ta prochaine connexion.'))return;
   try{await request('logout',{},{});}
   catch{if(!confirm('Serveur inaccessible. Fermer cette session localement ? Le jeton expirera sous 24 h.'))return}
  }
  sessionStorage.removeItem(sessionKey);
  if(deleted||(!cache.dirty&&read(key)?.stamp===stamp))localStorage.removeItem(key);
  reload();
 }
 function open(){
  if(!secure){
   el('Auth').hidden=true;el('Direct').hidden=false;
  }else if(!session||expired){
   el('Handle').value=display()||'';
   el('Create').checked=false;el('Login').checked=true;
   el('Create').disabled=!!expired;
   el('Password').autocomplete='current-password';
   el('Password').value='';
   const guest=adapter.guest();
   el('ImportBox').hidden=!guest||expired;
   el('Import').checked=false;
   el('Guest').textContent=guest||'';
   el('Submit').textContent='Se connecter';
  }else{
   el('Bio').value=session.user.bio;
   el('Id').textContent=session.user.id;
   el('DeletePassword').value='';
  }
  if(!expired&&!warning)feedback='';
  paint();if(!secure)el('Auth').hidden=true;
  dialog.showModal();
 }
 function init(){
  if(preview||!game||!el('Open'))return;
  document.body.insertAdjacentHTML('beforeend',markup);
  dialog=el('Dialog');el('Game').textContent=adapter.title.toUpperCase();el('Open').hidden=false;
  el('Open').onclick=open;el('Close').onclick=()=>dialog.close();
  dialog.onclose=()=>{el('Password').value='';el('DeletePassword').value=''};
  el('Auth').onsubmit=e=>{e.preventDefault();perform(connect)};
  el('Auth').onchange=()=>{
   el('Submit').textContent=el('Create').checked?'Créer mon compte':'Se connecter';
   el('Password').autocomplete=el('Create').checked?'new-password':'current-password';
  };
  el('Logout').onclick=()=>perform(()=>leave());
  el('Sync').onclick=()=>perform(()=>sync(true));
  el('Keep').onclick=()=>perform(async()=>{
   if(!confirm('Remplacer la version en ligne par celle de cet appareil ?'))return;
   try{await push(conflict.revision)}
   catch(e){if(e.status===409)conflict=await remote(session.token);throw e}
  });
  el('Take').onclick=()=>perform(async()=>{
   if(!mayReload()||!confirm('Remplacer la copie de cet appareil par la sauvegarde en ligne et recharger ?'))return;
   const latest=await remote(session.token);
   if(latest.revision!==conflict.revision){conflict=latest;throw Error('La sauvegarde a encore changé. Vérifie ton choix.')}
   remember(latest);reload();
  });
  el('Profile').onsubmit=e=>{
   e.preventDefault();perform(async()=>{
    const r=await request('profile',{},{bio:el('Bio').value.trim()});
    session.user=r.user;sessionStorage.setItem(sessionKey,JSON.stringify(session));
    feedback='Présentation enregistrée.';
   });
  };
  el('Delete').onsubmit=e=>{
   e.preventDefault();perform(async()=>{
    if(!mayReload()||!confirm('Supprimer définitivement le compte Gaming pour tous les jeux, les sauvegardes, les votes et les plateaux liés avec leurs classements ?'))return;
    await request('deleteAccount',{},{password:el('DeletePassword').value});await leave(true);
   });
  };
  paint();
  addEventListener('pageshow',e=>{if(e.persisted)reload()});
  if(session){
   sync(true).catch(showError);
   addEventListener('storage',e=>{if(e.key===key&&read(key)?.stamp!==stamp){blocked=true;showError(Error('Salle ouverte ailleurs. Recharge avant de continuer.'))}});
  }
 }
 const markup=`
 <dialog id="gaDialog" aria-labelledby="gaTitle">
  <button id="gaClose" aria-label="Fermer">✕</button>
  <div class="gaKicker">GAMING &nbsp; / &nbsp; ESPACE JOUEUR</div>
  <h2 id="gaTitle">Compte Gaming</h2>
  <div id="gaBody">
   <a id="gaDirect" hidden href="https://ugadavid.github.io/gaming/" target="_blank" rel="noopener">Ouvrir Gaming en HTTPS pour se connecter ↗</a>
   <form id="gaAuth">
    <p>Un seul pseudo pour tous les jeux. Retrouve ta progression sur un autre ordinateur.</p>
    <div class="gaTabs">
     <label><input id="gaLogin" type="radio" name="auth" checked>Connexion</label>
     <label><input id="gaCreate" type="radio" name="auth">Inscription</label>
    </div>
    <label>Pseudo public<input id="gaHandle" autocomplete="username" required pattern="[a-zA-Z0-9_\\-]{3,24}" maxlength="24" placeholder="3 à 24 lettres sans accent, chiffres, _ ou -"></label>
    <label>Mot de passe<input id="gaPassword" type="password" minlength="12" maxlength="72" required autocomplete="current-password" placeholder="12 caractères minimum"></label>
    <label id="gaImportBox" class="gaImport"><input type="checkbox" id="gaImport"><span id="gaGuest"></span></label>
    <p>Ta salle connectée, images comprises, se synchronise sur Gaming. Ton espace invité reste sur cet appareil. Sans e-mail, aucun mot de passe oublié ne peut être récupéré.</p>
    <button class="gaPrimary" id="gaSubmit">Se connecter</button>
   </form>
   <section id="gaSigned" hidden>
    <div class="gaBox"><div class="gaKicker">MA SALLE · <span id="gaGame"></span></div>
     <strong id="gaInfo"></strong><p id="gaRevision"></p>
     <div id="gaCompare" hidden><p id="gaCloud"></p>
      <button id="gaTake" class="gaPrimary">Charger la version en ligne</button>
      <button id="gaKeep">Envoyer la version de cet appareil</button>
     </div>
     <button id="gaSync">↻ Synchroniser maintenant</button>
    </div>
    <p id="gaHelp"></p>
    <form id="gaProfile"><label>Présentation publique du créateur<input id="gaBio" maxlength="160" placeholder="Ton univers en quelques mots…"></label><button>Enregistrer la présentation</button></form>
    <details><summary>Identifiant et suppression</summary>
     <code id="gaId"></code>
     <p>La suppression concerne tous les jeux et retire tes publications liées. Les copies déjà téléchargées, les anciens plateaux invités et les scores déclarés sur les autres plateaux restent indépendants.</p>
     <form id="gaDelete"><input type="password" id="gaDeletePassword" autocomplete="current-password" aria-label="Confirmer le mot de passe" placeholder="Confirmer le mot de passe" required><button>Supprimer mon compte</button></form>
    </details>
   </section>
   <div id="gaExit" hidden><button id="gaLogout">Se déconnecter</button></div>
  </div>
  <div id="gaStatus" role="status"></div>
 </dialog>`;
 window.Gaming=Object.freeze({register,storage,request,open,sync,get user(){return session?.user},
  get gameId(){return game},
  get state(){
   if(!session)return 'guest';
   if(expired)return 'expired';
   if(blocked||failed||warning||conflict)return 'attention';
   if(writing)return 'busy';
   if(cache?.dirty)return 'local';
   return cache?.revision?'online':'empty';
  }});
 document.addEventListener('DOMContentLoaded',init);
})();
