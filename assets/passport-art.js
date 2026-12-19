// Illustration originale tracée sur la carte exportable. Aucun identifiant technique.
(() => {
 'use strict';
 const palettes=[
  ['Crépuscule','#5dfbef','#ff548c','#8151fc','#130c35','#ffd486'],
  ['Banquise','#b8f5ff','#37dfff','#2964e9','#091c38','#94ffcf'],
  ['Solstice','#ffdb83','#ff692d','#c2347e','#2b0d27','#fff59d'],
  ['Aurore','#cfff96','#22efa7','#1286a2','#061f33','#fdffc8']
 ];
 const pilots=['Renard','Chat','Robot'];
 function draw(canvas,{name,rank,level,earned,played,style,pilot}){
  const [,mint,pink,purple,night,gold]=palettes[style];
  const c=canvas.getContext('2d');
  const box=(x,y,w,h,fill,r=0)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
  const path=(d,fill,stroke,width=1)=>{
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
  };
  const circle=(x,y,r,fill)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()};
  function grad(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
  const fade=(x,y,a,b,...colors)=>grad(c.createLinearGradient(x,y,a,b),colors);
  function label(txt,x,y,font,color,max=1000){
   c.fillStyle=color;c.font=font;c.fillText(txt,x,y,max);
  }
  let seed=812;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const white='#fbfbff',ink='#090b25';
  const big='italic 900 68px PassDisplay,Impact,sans-serif',type='bold 27px monospace';
  c.save();c.clearRect(0,0,1280,760);
  c.beginPath();c.roundRect(0,0,1280,760,52);c.clip();
  box(0,0,1280,760,fade(0,0,1050,900,ink,night,purple,night));
  box(0,0,1280,760,grad(c.createRadialGradient(960,363,15,960,363,540),[pink,purple+'90',night+'00']));
  for(let i=0;i<145;i++){
   const x=rand()*1280,y=rand()*460;
   circle(x,y,1+rand()*2.2,i%5?white+'77':mint);
  }
  c.save();c.beginPath();c.arc(973,350,264,0,Math.PI*2);c.clip();
  const sunset=fade(0,86,0,545,gold,pink,purple);
  box(690,75,570,178,sunset);
  for(let i=0,y=258;y<535;i++,y+=29)box(690,y,570,Math.max(3,24-i*2),sunset);
  c.restore();
  for(let i=0;i<2;i++){
   let d='M0 535';
   for(let x=0;x<=1360;x+=32)d+=' L'+x+' '+Math.round(421+i*54-rand()*91+Math.sin(x*.022)*35);
   path(d+' L1360 595 H0 Z',i?night:purple,pink+'99',2);
  }
  box(0,518,1280,242,fade(0,518,0,760,purple+'cb',night,ink));
  for(let x=-2500;x<3500;x+=127)path('M868 478 L'+x+' 760',null,mint+'55',2);
  for(let i=0;i<10;i++)box(0,518+i*i*3,1280,2,mint+'77');
  box(0,0,1280,760,fade(390,0,855,0,night+'f4',night+'bb',night+'00'));
  // Rosace orbitale et marques de repérage.
  c.save();c.translate(968,357);c.rotate(-.43);
  for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,0,357+i*12,114+i*10,0,0,Math.PI*2);c.lineWidth=2;c.strokeStyle=white+'54';c.stroke()}
  c.restore();
  for(const [x,y,size] of [[694,228,23],[1192,137,19],[630,126,10],[751,460,14],[1140,79,8]]){
   c.save();c.translate(x,y);c.scale(size/18,size/18);
   path('M0 -23 Q2 -2 17 0 Q2 2 0 23 Q-2 2 -17 0 Q-2 -2 0 -23',white);c.restore();
  }
  // Pilote au casque et visière teintée. Coordonnées locales autour de la tête.
  c.save();c.translate(964,365);c.rotate(-.11);
  const edge='#10102c',metal=fade(-200,-150,165,180,white,mint,'#839ae8',purple);
  const suit=fade(0,38,0,231,mint,purple,night);
  const shell=fade(0,-195,0,160,white,'#dae9ff','#848acf','#393170');
  c.lineJoin='round';
  path('M-80 94 Q-194 117 -220 247 L216 247 Q194 121 76 94Z',suit,edge,15);
  path('M-129 148 L-93 244 H92 L130 151 L79 202 H-67 Z',edge);
  path('M-205 222 L-169 181 L-153 217 M203 222 L169 181 L153 217',null,mint,12);
  path('M-186 12 Q-201 -174 0 -188 Q201 -174 186 12 L178 81 Q138 168 0 177 Q-138 168 -178 81 Z',metal,edge,16);
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   box(146,-49,71,143,edge,28);box(171,-31,39,106,metal,15);box(190,-11,11,62,mint,5);
   if(pilot===2){
    path('M130 -110 L155 -201',null,edge,14);
    circle(155,-201,24,edge);circle(155,-201,15,mint);
   }else{
    const ear=pilot===0?'M50 -113 Q103 -201 172 -224 Q184 -115 143 -32Z':'M33 -102 L142 -196 Q166 -160 151 -55Z';
    path(ear,pilot===0?gold:shell,edge,15);
    path(pilot===0?'M91 -127 L154 -189 L129 -86Z':'M81 -123 L132 -158 L131 -94Z',pink,edge,8);
   }
   c.restore();
  }
  path('M-161 -34 Q-148 -151 0 -158 Q148 -151 161 -34 Q188 84 89 130 Q0 178 -89 130 Q-188 84 -161 -34Z',pilot===0?fade(0,-160,0,94,gold,'#ff994a','#ff6033'):shell,edge,12);
  path('M-156 -34 Q-117 -148 0 -151 Q82 -151 118 -105',null,white+'a0',9);
  path('M-153 46 Q-134 121 -26 144 L0 158 L26 144 Q134 121 153 46 L102 70 L0 24 L-102 70Z',pilot===2?metal:white,edge,9);
  path('M-156 -39 Q-133 -83 0 -70 Q133 -83 156 -39 L151 19 Q138 84 68 70 Q37 68 0 44 Q-37 68 -68 70 Q-138 84 -151 19Z',fade(0,-73,0,83,'#453c97','#11163b','#090921','#382558'),edge,13);
  path('M-139 -31 Q-109 -60 0 -50 Q110 -60 139 -31',null,mint,7);
  for(let side of [-1,1]){
   const x=side*75;
   c.save();c.shadowBlur=22;c.shadowColor=mint;box(x-12,-19,25,55,mint,11);c.restore();
   if(pilot===1)for(let y of [62,83])path('M'+(side*120)+' '+y+' l'+side*50+' 8',null,edge,7);
  }
  if(pilot===2){for(let i=-1;i<=1;i++)box(i*28-6,92,12,24,edge,5)}
  else{
   path('M-23 74 Q0 65 23 74 Q13 94 0 95 Q-13 94 -23 74Z',edge);
   path('M0 94 Q-12 117 -34 104 M0 94 Q12 117 34 104',null,edge,7);
  }
  c.restore();
  box(0,580,1280,200,ink);
  box(0,580,1280,4,fade(0,0,1280,0,mint,purple,pink));
  // En-tête et bande d'identité.
  c.fillStyle=mint;
  const invader=['0010000100','0001001000','0011111100','0110110110','1111111111','1011111101','1010000101','0001001000'];
  invader.forEach((r,y)=>[...r].forEach((v,x)=>{if(v==='1')c.fillRect(66+x*9,70+y*9,9,9)}));
  label('GAMING',175,128,big,white);label('PASSPORT',388,128,big,mint);
  box(66,183,128,83,fade(66,182,193,275,gold,white,gold,'#df9359'),15);
  path('M66 207 H109 L118 183 M66 239 H109 L118 266 M194 207 H150 L144 183 M194 239 H150 L144 266 M109 207 V239 M150 207 V239',null,night+'80',4);
  label('PLAYER   /   '+String(level).padStart(2,'0'),219,235,type,white);
  let size=116;
  do{c.font='italic 900 '+size+'px PassDisplay,Impact,sans-serif';size-=3}while(size>48&&c.measureText(name).width>662);
  c.fillStyle=purple;c.fillText(name,63,402,657);c.fillStyle=white;c.fillText(name,63,395,657);
  label(rank.toUpperCase(),69,464,'bold 38px PassBody,system-ui',mint,625);
  for(let i=0;i<3;i++)path('M'+(66+32*i)+' 502 l14 0 14 18 -14 18 -14 0 14 -18Z',i===0?mint:i===1?purple:pink);
  box(184,517,384,2,mint+'66');
  label('JEUX',67,637,type,mint);label('TAMPONS',293,637,type,mint);label('NIVEAU',581,637,type,mint);
  [played,earned,level].forEach((v,i)=>label(String(v).padStart(2,'0'),[66,292,580][i],707,big,white));
  for(let x=835;x<1204;){const w=rand()<.37?9:4;box(x,620,w,78,white);x+=w+3+Math.floor(rand()*5)}
  c.lineWidth=6;c.strokeStyle=fade(0,0,1280,680,mint,white+'54',pink,white+'88');c.beginPath();c.roundRect(4,4,1272,752,48);c.stroke();
  c.restore();
 }
 window.PassportArt=Object.freeze({palettes,pilots,draw});
})();
