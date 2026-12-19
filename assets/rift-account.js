// Adaptateur des formats locaux V11 à V18. La salle invitée ne change jamais de propriétaire.
if(window.Gaming){
 const identity='rift-arcade-identity-v11',scores='rift-arcade-club-scores-v1';
 const personal=['rift-arcade-suspend-v1:','rift-arcade-keys-v1:'];
 const shared=[identity,scores,'rift-arcade-special-results-v12','rift-arcade-club-player-v1'];
 const accept=k=>shared.includes(k)||personal.some(prefix=>k.startsWith(prefix));
 function active(data){
  const group=JSON.parse(data[identity]||'null');
  return group?.profiles.find(p=>p.id===group.active);
 }
 function guest(){
  try{return active({[identity]:localStorage.getItem(identity)})}catch{return null}
 }
 Gaming.register('flipper',{
  title:'Rift Arcade',accept,
  help:'Profils, commandes, scores personnels, créations et partie en pause sont privés. Pour changer de PC en cours de jeu, sauvegarde depuis Pause puis vérifie la synchronisation.',
  guest(){
   const p=guest();
   return p?'Copier « '+p.name+' », ses créations, ses touches, ses scores et sa partie en pause si la salle du compte est vide.':'';
  },
  importGuest(){
   const p=guest();
   if(!p)throw Error('Profil invité introuvable.');
   const data={[identity]:JSON.stringify({schema:1,active:p.id,profiles:[p]})};
   for(const prefix of personal){
    const value=localStorage.getItem(prefix+p.id);
    if(value)data[prefix+p.id]=value;
   }
   for(const key of [scores,'rift-arcade-special-results-v12']){
    const rows=JSON.parse(localStorage.getItem(key)||'[]').filter(row=>row.profileId===p.id);
    if(rows.length)data[key]=JSON.stringify(rows);
   }
   return data;
  },
  validate(data){
   if(!data||Array.isArray(data)||typeof data!=='object'||
      Object.entries(data).some(([k,v])=>!accept(k)||typeof v!=='string')||
      (Object.keys(data).length&&(!active(data)||JSON.parse(data[identity]).schema!==1)))
    throw Error('Format de salle incompatible.');
  },
  describe(data,compare){
   const p=active(data);
   if(!p)return 'Lance Rift Arcade pour créer ta salle.';
   let slot;
   try{slot=JSON.parse(data[personal[0]+p.id]||'null')}catch{}
   const last=compare&&p.workshop?.at(-1)?.name;
   return p.name+' · '+(p.xp||0)+' XP · '+(p.workshop?.length||0)+' création(s)'+(last?' · '+last:'')+
    (slot?' · En pause à '+Number(slot.state?.score||0).toLocaleString('fr-FR')+' pts':'');
  }
 });
}
