// AMUP virtual chemistry lab: drag substances into test tubes, pour liquids, watch the reaction, test the gas.
(() => {
const LIQ = {
  hcl:     {ml:'ഹൈഡ്രോക്ലോറിക് ആസിഡ്', f:'HCl', col:'rgba(190,235,255,.55)', glass:'#5b3a1a', acid:true, danger:true},
  vinegar: {ml:'വിനാഗിരി', f:'CH₃COOH', col:'rgba(255,236,170,.6)', glass:'#3f6b3a', acid:true},
  water:   {ml:'വെള്ളം', f:'H₂O', col:'rgba(140,200,255,.5)', glass:'#2d5f8a'},
};
const SOL = {
  zn:     {ml:'സിങ്ക്', f:'Zn', n:5, r:9},
  mg:     {ml:'മഗ്നീഷ്യം റിബൺ', f:'Mg', n:3, r:9},
  marble: {ml:'മാർബിൾ കഷണം', f:'CaCO₃', n:3, r:9},
  soda:   {ml:'അപ്പക്കാരം', f:'NaHCO₃', n:22, r:3},
  cu:     {ml:'ചെമ്പ്', f:'Cu', n:3, r:9},
  salt:   {ml:'ഉപ്പ്', f:'NaCl', n:16, r:3},
};
// how each solid behaves in each liquid
const RX = {
  'zn+hcl':      {rate:.045, gas:'H2', bub:16, ob:'സിങ്കിൽ നിന്ന് ധാരാളം കുമിളകൾ പൊങ്ങുന്നു. ഇത് ഹൈഡ്രജൻ വാതകം ആണ്. സിങ്ക് പതുക്കെ അലിഞ്ഞു തീരുന്നു.', eq:'Zn + 2HCl → ZnCl₂ + H₂↑'},
  'mg+hcl':      {rate:.22, gas:'H2', bub:45, heat:1, ob:'വളരെ വേഗത്തിൽ കുമിളകൾ. ട്യൂബ് ചൂടാകുന്നു. മഗ്നീഷ്യം വേഗം അലിഞ്ഞു തീരുന്നു. ഉണ്ടാകുന്നത് ഹൈഡ്രജൻ വാതകം.', eq:'Mg + 2HCl → MgCl₂ + H₂↑'},
  'marble+hcl':  {rate:.06, gas:'CO2', bub:22, ob:'മാർബിളിൽ നിന്ന് പതഞ്ഞ് കുമിളകൾ. ഇത് കാർബൺ ഡൈ ഓക്സൈഡ് വാതകം ആണ്.', eq:'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑'},
  'soda+hcl':    {rate:.16, gas:'CO2', bub:70, foam:1, ob:'ശക്തമായി പതഞ്ഞു പൊങ്ങുന്നു! കാർബൺ ഡൈ ഓക്സൈഡ് വാതകം ഉണ്ടാകുന്നു.', eq:'NaHCO₃ + HCl → NaCl + H₂O + CO₂↑'},
  'zn+vinegar':  {rate:.01, gas:'H2', bub:4, ob:'വളരെ പതുക്കെ കുറച്ച് കുമിളകൾ. വിനാഗിരി ദുർബലമായ ആസിഡ് ആണ്.', eq:'Zn + 2CH₃COOH → (CH₃COO)₂Zn + H₂↑'},
  'mg+vinegar':  {rate:.05, gas:'H2', bub:12, ob:'മഗ്നീഷ്യത്തിൽ നിന്ന് കുമിളകൾ പൊങ്ങുന്നു. ഹൈഡ്രജൻ വാതകം.', eq:'Mg + 2CH₃COOH → (CH₃COO)₂Mg + H₂↑'},
  'marble+vinegar':{rate:.02, gas:'CO2', bub:7, ob:'പതുക്കെ കുമിളകൾ. കാർബൺ ഡൈ ഓക്സൈഡ് വാതകം.', eq:'CaCO₃ + 2CH₃COOH → (CH₃COO)₂Ca + H₂O + CO₂↑'},
  'soda+vinegar':{rate:.12, gas:'CO2', bub:60, foam:1, ob:'പത പൊങ്ങി ട്യൂബ് നിറയുന്നു! കാർബൺ ഡൈ ഓക്സൈഡ് വാതകം ഉണ്ടാകുന്നു.', eq:'NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂↑'},
  'soda+water':  {rate:.2, dissolve:1, ob:'അപ്പക്കാരം വെള്ളത്തിൽ അലിയുന്നു. കുമിളകൾ ഇല്ല.'},
  'salt+water':  {rate:.25, dissolve:1, ob:'ഉപ്പ് വെള്ളത്തിൽ അലിഞ്ഞു ചേരുന്നു. ഇത് ലയനം ആണ്, പുതിയ വസ്തു ഉണ്ടാകുന്നില്ല.'},
  'salt+hcl':    {rate:.2, dissolve:1, ob:'ഉപ്പ് അലിയുന്നു. വാതകം ഒന്നും ഉണ്ടാകുന്നില്ല.'},
  'salt+vinegar':{rate:.2, dissolve:1, ob:'ഉപ്പ് അലിയുന്നു. വാതകം ഒന്നും ഉണ്ടാകുന്നില്ല.'},
};
const NONE = {cu:'ചെമ്പ് ആസിഡുമായി പ്രവർത്തിക്കുന്നില്ല. കുമിളകൾ ഒന്നും ഇല്ല. എല്ലാ ലോഹങ്ങളും ആസിഡുമായി പ്രവർത്തിക്കില്ല.', water:'വെള്ളത്തിൽ ഇതിന് ഒരു മാറ്റവും ഇല്ല.'};
const GASNOTE = {H2:'🔥 കത്തുന്ന കോൽ ട്യൂബിന്റെ വായിൽ കൊണ്ടുവരൂ: ഹൈഡ്രജൻ ആണെങ്കിൽ "പോപ്പ്" ശബ്ദം കേൾക്കും.', CO2:'🔥 കത്തുന്ന കോൽ ട്യൂബിന്റെ വായിൽ കൊണ്ടുവരൂ: കാർബൺ ഡൈ ഓക്സൈഡ് തീ കെടുത്തും.'};
const ITEMS = [['liq','hcl'],['liq','vinegar'],['liq','water'],['sol','zn'],['sol','mg'],['sol','marble'],['sol','soda'],['sol','cu'],['sol','salt'],['tool','splint']];
const NT = 4;

function open(host, opts={}){
  const ov = document.createElement('div'); ov.className='labov';
  ov.innerHTML = `<div class="labbar"><b>🧪 രസതന്ത്ര ലാബ്</b><span class="sp"></span>
    <button type="button" data-a="reset">↺ വീണ്ടും</button><button type="button" data-a="snap">📋 ബോർഡിലേക്ക്</button><button type="button" data-a="close" class="x">✕ അടയ്ക്കുക</button></div>
    <div class="labwrap"><canvas></canvas><div class="labinfo"></div></div>`;
  host.appendChild(ov);
  const cv = ov.querySelector('canvas'), c = cv.getContext('2d'), info = ov.querySelector('.labinfo');
  let CW=0, CH=0, DPR=1, L=null, raf=0, last=performance.now(), drag=null, splintLit=true, flashes=[], wisps=[], pours=[];
  let tubes = [];
  const fresh = () => { tubes = Array.from({length:NT}, () => ({liq:null, pieces:[], bubbles:[], gas:{H2:0,CO2:0}, foam:0, heat:0, seen:{}, pile:0, added:new Set()})); pours=[]; flashes=[]; wisps=[]; splintLit=true;
    say('<b>എങ്ങനെ ചെയ്യാം?</b> ഇടത്തുള്ള ഷെൽഫിൽ നിന്ന് സാധനം വിരൽ കൊണ്ട് വലിച്ച് ടെസ്റ്റ് ട്യൂബിൽ ഇടൂ. ഉദാഹരണം: ആദ്യം <b>സിങ്ക്</b> ഇടൂ, പിന്നെ <b>ഹൈഡ്രോക്ലോറിക് ആസിഡ്</b> ഒഴിക്കൂ.'.replace('ഇടത്തുള്ള', CW>=CH*1.1?'ഇടത്തുള്ള':'താഴെയുള്ള')); };
  function say(html){ info.innerHTML = html; }

  function layout(){
    const r = ov.querySelector('.labwrap').getBoundingClientRect(); CW=r.width; CH=r.height; DPR=Math.min(2, devicePixelRatio||1);
    cv.width=CW*DPR; cv.height=CH*DPR; cv.style.width=CW+'px'; cv.style.height=CH+'px';
    const land = CW >= CH*1.1;
    const shelf = land ? {x:0,y:0,w:Math.min(330,CW*.3),h:CH,cols:2} : {x:0,y:CH-Math.min(250,CH*.3),w:CW,h:Math.min(250,CH*.3),cols:5};
    const bench = land ? {x:shelf.w,y:0,w:CW-shelf.w,h:CH} : {x:0,y:0,w:CW,h:CH-shelf.h};
    const rows = Math.ceil(ITEMS.length/shelf.cols), cw=shelf.w/shelf.cols, ch=shelf.h/rows, s=Math.min(cw*.62, ch*.62, 110);
    const items = ITEMS.map((it,i)=>({kind:it[0], id:it[1], cx:shelf.x+cw*(i%shelf.cols+.5), cy:shelf.y+ch*(Math.floor(i/shelf.cols)+.5)-8, s}));
    const infoH = Math.min(170, bench.h*.24);
    const gap = bench.w/(NT+1), tw = Math.min(66, gap*.42), top = bench.y + Math.min(150, bench.h*.2);
    const th = Math.max(160, Math.min(330, bench.y+bench.h-infoH-70-top));
    L = {land, shelf, bench, items, gap, tw, th, top, infoH};
    info.style.left=(bench.x+12)+'px'; info.style.width=(bench.w-24)+'px'; info.style.top=(bench.y+bench.h-infoH-8)+'px'; info.style.height=infoH+'px';
  }
  const tubeX = i => L.bench.x + L.gap*(i+1);
  const surfY = t => L.top + L.th - (t.liq ? t.liq.amt : 0)*(L.th-14);

  // ---------- drawing helpers ----------
  function tubePath(x,y,w,h){ c.beginPath(); c.moveTo(x-w/2,y); c.lineTo(x-w/2,y+h-w/2); c.arc(x,y+h-w/2,w/2,Math.PI,0,true); c.lineTo(x+w/2,y); }
  function piece(kind,x,y,r,a=0){
    c.save(); c.translate(x,y); c.rotate(a);
    if(kind==='zn'){ c.fillStyle='#9aa3a8'; c.strokeStyle='#5f676c'; c.lineWidth=1.2; c.beginPath(); for(let k=0;k<7;k++){ const q=k/7*6.283, rr=r*(.75+.25*Math.sin(k*2.3)); c.lineTo(Math.cos(q)*rr, Math.sin(q)*rr); } c.closePath(); c.fill(); c.stroke(); }
    else if(kind==='mg'){ c.fillStyle='#dfe4e8'; c.strokeStyle='#8c959b'; c.lineWidth=1; c.fillRect(-r*1.4,-r*.35,r*2.8,r*.7); c.strokeRect(-r*1.4,-r*.35,r*2.8,r*.7); }
    else if(kind==='cu'){ c.fillStyle='#c8692e'; c.strokeStyle='#8a3f14'; c.lineWidth=1; c.fillRect(-r*1.3,-r*.4,r*2.6,r*.8); c.strokeRect(-r*1.3,-r*.4,r*2.6,r*.8); }
    else if(kind==='marble'){ c.fillStyle='#f4f1ea'; c.strokeStyle='#a9a294'; c.lineWidth=1.2; c.beginPath(); for(let k=0;k<6;k++){ const q=k/6*6.283+.4, rr=r*(.7+.3*Math.cos(k*1.7)); c.lineTo(Math.cos(q)*rr, Math.sin(q)*rr); } c.closePath(); c.fill(); c.stroke(); }
    else if(kind==='salt'){ c.fillStyle='#ffffff'; c.strokeStyle='#b8c4cc'; c.lineWidth=.8; c.fillRect(-r,-r,r*2,r*2); c.strokeRect(-r,-r,r*2,r*2); }
    else { c.fillStyle='#fbfbf6'; c.beginPath(); c.arc(0,0,r,0,7); c.fill(); }
    c.restore();
  }
  function label(x,y,w,name,f,danger,hr=.55){
    c.fillStyle='#fffdf4'; c.strokeStyle='#d9cfb4'; c.lineWidth=1; const h=w*hr; c.beginPath(); c.roundRect(x-w/2,y-h/2,w,h,4); c.fill(); c.stroke();
    if(danger){ c.fillStyle='#e8a400'; c.fillRect(x-w/2,y-h/2,w,5); }
    c.fillStyle='#1c1c1c'; c.textAlign='center'; c.textBaseline='middle';
    c.font=`700 ${Math.max(11,w*.2)}px sans-serif`; c.fillText(f, x, y-h*.12, w-6);
    c.font=`600 ${Math.max(9,w*.12)}px "Noto Sans Malayalam",sans-serif`; c.fillText(name, x, y+h*.24, w-4);
  }
  function bottle(id,x,y,s,tilt=0){
    const d=LIQ[id]; c.save(); c.translate(x,y); c.rotate(tilt);
    const w=s*.62, h=s*.78;
    c.fillStyle=d.glass; c.globalAlpha=.9; c.beginPath(); c.roundRect(-w/2,-h/2+s*.12,w,h,8); c.fill();
    c.fillRect(-w*.18,-h/2-s*.08,w*.36,s*.22); c.globalAlpha=1;
    c.fillStyle='#222'; c.fillRect(-w*.22,-h/2-s*.14,w*.44,s*.09);
    label(0,s*.12,w*.9,d.ml,d.f,d.danger);
    c.restore();
  }
  function jar(id,x,y,s){
    const d=SOL[id], w=s*.78, h=s*.62;
    c.save(); c.translate(x,y);
    c.fillStyle='rgba(220,240,255,.18)'; c.strokeStyle='rgba(255,255,255,.75)'; c.lineWidth=2; c.beginPath(); c.roundRect(-w/2,-h/2+6,w,h,10); c.fill(); c.stroke();
    c.fillStyle='#7a5a3a'; c.fillRect(-w/2-3,-h/2-4,w+6,11);
    for(let k=0;k<6;k++) piece(id, -w*.32+k*w*.13, h*.36-(k%2)*6, Math.min(d.r, s*.075), k);
    label(0,-h*.04,w*.78,d.ml,d.f,false,.42);
    c.restore();
  }
  function splint(x,y,s,lit,t){
    c.save(); c.translate(x,y); c.rotate(-.7);
    c.fillStyle='#c79a5b'; c.fillRect(0,-3,s*.95,6); c.fillStyle='#2b1d10'; c.fillRect(-4,-4,8,8);
    if(lit){ const f=1+.15*Math.sin(t*25)+.1*Math.sin(t*41); c.fillStyle='#ffb21f'; c.beginPath(); c.ellipse(-10,0,14*f,8,0,0,7); c.fill(); c.fillStyle='#fff3a0'; c.beginPath(); c.ellipse(-8,0,6*f,4,0,0,7); c.fill(); }
    else { c.strokeStyle='rgba(200,200,200,.6)'; c.lineWidth=2; c.beginPath(); c.moveTo(-4,0); c.bezierCurveTo(-14,-10+Math.sin(t*3)*4,-6,-22,-16,-34); c.stroke(); }
    c.restore();
    c.fillStyle='#fff'; c.font=`600 ${Math.max(11,s*.13)}px "Noto Sans Malayalam",sans-serif`; c.textAlign='center';
  }
  function itemArt(it,x,y,s,t){ if(it.kind==='liq') bottle(it.id,x,y,s); else if(it.kind==='sol') jar(it.id,x,y,s); else splint(x-s*.3,y,s,splintLit,t); }

  function drawTube(t,i,now){
    const x=tubeX(i), y=L.top, w=L.tw, h=L.th;
    c.save(); tubePath(x,y,w,h); c.fillStyle='rgba(255,255,255,.06)'; c.fill(); c.clip();
    if(t.liq){ const sy=surfY(t); c.fillStyle=LIQ[t.liq.kind].col; c.fillRect(x-w/2,sy,w,h+40); c.fillStyle='rgba(255,255,255,.35)'; c.fillRect(x-w/2,sy-1,w,2); }
    if(t.heat>.05){ const g=c.createRadialGradient(x,y+h-w/2,4,x,y+h-w/2,w*1.2); g.addColorStop(0,`rgba(255,90,40,${.35*t.heat})`); g.addColorStop(1,'rgba(255,90,40,0)'); c.fillStyle=g; c.fillRect(x-w/2,y+h-w*1.6,w,w*1.6); }
    for(const p of t.pieces) piece(p.kind, x+p.x, y+h-p.y, p.r*Math.sqrt(Math.max(.05,p.life)), p.a);
    c.strokeStyle='rgba(255,255,255,.85)'; c.lineWidth=1.3;
    for(const b of t.bubbles){ c.beginPath(); c.arc(x+b.x, y+h-b.y, b.r, 0, 7); c.stroke(); }
    if(t.foam>0.01){ const sy=surfY(t), fh=t.foam*(sy-y+10); c.fillStyle='rgba(255,255,255,.55)'; c.fillRect(x-w/2, sy-fh*.85, w, fh*.85+4);
      c.strokeStyle='rgba(200,205,210,.9)'; c.fillStyle='rgba(255,255,255,.92)'; c.lineWidth=1;
      for(let k=0;k<Math.ceil(fh*w/60);k++){ const bx=x-w/2+4+((k*37.7)%(w-8)), by=sy-((k*13.3)%Math.max(4,fh)), br=3+((k*7)%5)+Math.sin(now/300+k)*.6; c.beginPath(); c.arc(bx,by,br,0,7); c.fill(); c.stroke(); } }
    c.restore();
    // glass
    tubePath(x,y,w,h); c.strokeStyle='rgba(255,255,255,.9)'; c.lineWidth=2.5; c.stroke();
    c.strokeStyle='rgba(255,255,255,.35)'; c.lineWidth=4; c.beginPath(); c.moveTo(x-w/2+8,y+12); c.lineTo(x-w/2+8,y+h-w*.7); c.stroke();
    c.fillStyle='rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(x,y,w/2+4,5,0,0,7); c.fill(); c.fillStyle='rgba(30,50,46,.9)'; c.beginPath(); c.ellipse(x,y,w/2-1,3,0,0,7); c.fill();
    // label underneath
    const kinds=[...t.added];
    c.fillStyle='#ffffff'; c.textAlign='center'; c.textBaseline='top'; c.font='700 15px sans-serif'; c.fillText('ട്യൂബ് '+(i+1), x, y+h+30);
    c.font='600 13px sans-serif'; c.fillStyle='#cfe8df'; c.fillText(kinds.join(' + ') || 'ഒഴിഞ്ഞത്', x, y+h+50, L.gap-6);
    if(t.gas.H2>.12 || t.gas.CO2>.12){ c.font='700 14px sans-serif'; c.fillStyle='#fff6b0'; c.fillText(t.gas.H2>=t.gas.CO2?'H₂ ↑':'CO₂ ↑', x+w/2+22, y-28); }
  }
  function drawRack(){
    const x0=L.bench.x+L.gap*.4, x1=L.bench.x+L.bench.w-L.gap*.4, y=L.top+L.th*.45;
    c.fillStyle='#8a5a2b'; c.fillRect(x0,y,x1-x0,22); c.fillStyle='#6d4520'; c.fillRect(x0,y+18,x1-x0,4);
    c.fillStyle='#7a4e24'; c.fillRect(x0,L.top+L.th+8,x1-x0,16); c.fillRect(x0,y,10,L.th*.55+24); c.fillRect(x1-10,y,10,L.th*.55+24);
  }

  // ---------- simulation ----------
  function rxFor(t,p){ return t.liq ? (RX[p.kind+'+'+t.liq.kind] || null) : null; }
  function addSolid(i,id){
    const t=tubes[i], d=SOL[id], inner=L.tw/2-d.r-5;
    for(let k=0;k<d.n;k++){ const r=d.r*(.85+Math.random()*.3); t.pile += (r*r*3.4)/(L.tw-8);
      t.pieces.push({kind:id, x:(Math.random()*2-1)*Math.max(2,inner), y:L.th+20+k*14, vy:0, ty:Math.min(L.th*.5, r+3+t.pile*.8), r, life:1, a:Math.random()*3}); }
    t.added.add(d.f); note(i);
  }
  function startPour(i,id){ pours.push({i, id, t:0}); tubes[i].added.add(LIQ[id].f); }
  function note(i){ // describe what is happening in this tube
    const t=tubes[i]; if(!t.liq || !t.pieces.length) { if(t.liq && !t.pieces.length) say(`<b>ട്യൂബ് ${i+1}:</b> ${LIQ[t.liq.kind].ml} ഒഴിച്ചു. ഇനി ഷെൽഫിൽ നിന്ന് ഒരു ഖരവസ്തു ഇട്ടു നോക്കൂ.`); else if(t.pieces.length) say(`<b>ട്യൂബ് ${i+1}:</b> ${[...new Set(t.pieces.map(p=>SOL[p.kind].ml))].join(', ')} ഇട്ടു. ഇനി ഒരു ദ്രാവകം ഒഴിക്കൂ.`); return; }
    const kinds=[...new Set(t.pieces.map(p=>p.kind))]; const parts=[]; let eqs=[], gas=null;
    for(const k of kinds){ const r=RX[k+'+'+t.liq.kind]; const nm=`${SOL[k].ml} + ${LIQ[t.liq.kind].ml}`;
      if(r){ parts.push(`<b>${nm}:</b> ${r.ob}`); if(r.eq) eqs.push(r.eq); if(r.gas) gas=r.gas; }
      else parts.push(`<b>${nm}:</b> ${k==='cu'?NONE.cu:NONE.water}`); }
    say(`<div class="lt">ട്യൂബ് ${i+1}</div>${parts.join('<br>')}${eqs.map(e=>`<div class="eq">${e}</div>`).join('')}${gas?`<div class="tip">${GASNOTE[gas]}</div>`:''}`);
  }
  function step(dt,now){
    for(const po of pours){ po.t+=dt; const t=tubes[po.i];
      if(po.t>.45 && po.t<1.45){ if(!t.liq) t.liq={kind:po.id, amt:0}; else if(LIQ[po.id].acid || !LIQ[t.liq.kind].acid) t.liq.kind=po.id; t.liq.amt=Math.min(.82, t.liq.amt+dt*.42); }
      if(po.t>=1.45 && !po.done){ po.done=1; note(po.i); } }
    pours = pours.filter(p=>p.t<1.9);
    tubes.forEach((t,i)=>{
      const sy=L.th-(surfY(t)-L.top); // liquid surface height from bottom
      for(const p of t.pieces){ if(p.y>p.ty){ const inLiq=t.liq && p.y<sy; p.vy += (inLiq?260:900)*dt; if(inLiq) p.vy=Math.min(p.vy,90); p.y=Math.max(p.ty, p.y-p.vy*dt); } else p.vy=0;
        const r=rxFor(t,p); if(r && p.y<=sy+2){ p.life -= r.rate*dt; if(r.gas && Math.random() < r.bub*dt*(p.r/9)*Math.max(.3,p.life)) t.bubbles.push({x:p.x+(Math.random()-.5)*p.r, y:p.y+p.r*.6, r:1.5+Math.random()*2.5*(r.foam?.6:1), vy:50+Math.random()*80, gas:r.gas, ph:Math.random()*6});
          if(r.heat) t.heat=Math.min(1,t.heat+dt*.4); if(r.foam && t.liq) t.foam=Math.min(1, t.foam+dt*.5*Math.max(.2,p.life)); } }
      const before=t.pieces.length; t.pieces=t.pieces.filter(p=>p.life>0); if(t.pieces.length<before && !t.pieces.length){ t.pile=0; }
      for(const b of t.bubbles){ b.y+=b.vy*dt; b.x+=Math.sin(now/180+b.ph)*.4; b.vy+=40*dt; }
      t.bubbles = t.bubbles.filter(b=>{ if(b.y>=sy-1){ t.gas[b.gas]=Math.min(1,t.gas[b.gas]+.012); if(Math.random()<.25) wisps.push({x:tubeX(i)+(Math.random()-.5)*L.tw*.5, y:L.top, life:1, vx:(Math.random()-.5)*16}); return false; } return true; });
      t.gas.H2=Math.max(0,t.gas.H2-dt*.03); t.gas.CO2=Math.max(0,t.gas.CO2-dt*.015); t.heat=Math.max(0,t.heat-dt*.05);
      if(!t.pieces.some(p=>rxFor(t,p)?.foam)) t.foam=Math.max(0,t.foam-dt*.08);
    });
    for(const w of wisps){ w.y-=40*dt; w.x+=w.vx*dt; w.life-=dt*.8; } wisps=wisps.filter(w=>w.life>0);
    for(const f of flashes) f.t+=dt; flashes=flashes.filter(f=>f.t<1.4);
  }
  function splintTest(x,y){
    if(!splintLit) return; for(let i=0;i<NT;i++){ const t=tubes[i]; if(Math.abs(x-tubeX(i))>L.gap*.42 || Math.abs(y-L.top)>75) continue;
      if(t.gas.H2>.1 && t.gas.H2>=t.gas.CO2){ t.gas.H2=0; flashes.push({x:tubeX(i), y:L.top-10, t:0, kind:'pop'}); pop();
        say(`<div class="lt">ട്യൂബ് ${i+1}: "പോപ്പ്!" 💥</div>ഹൈഡ്രജൻ വാതകം കത്തുമ്പോൾ ചെറിയ പൊട്ടലോടെ കത്തുന്നു. ഈ പരീക്ഷണം കൊണ്ട് ഹൈഡ്രജൻ ആണെന്ന് തിരിച്ചറിയാം.<div class="eq">2H₂ + O₂ → 2H₂O</div>`); return; }
      if(t.gas.CO2>.1){ splintLit=false; flashes.push({x:tubeX(i), y:L.top-10, t:0, kind:'out'});
        say(`<div class="lt">ട്യൂബ് ${i+1}: തീ കെട്ടു 💨</div>കാർബൺ ഡൈ ഓക്സൈഡ് കത്താൻ സഹായിക്കുന്നില്ല, അതുകൊണ്ട് തീ കെടുന്നു. അതുകൊണ്ടാണ് അഗ്നിശമന ഉപകരണങ്ങളിൽ CO₂ ഉപയോഗിക്കുന്നത്.<div class="tip">കോൽ വീണ്ടും കത്തിക്കാൻ ഷെൽഫിലെ കോലിൽ തൊടൂ.</div>`); return; } }
  }
  let actx=null; function pop(){ try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); const n=actx.sampleRate*.18, buf=actx.createBuffer(1,n,actx.sampleRate), d=buf.getChannelData(0); for(let k=0;k<n;k++) d[k]=(Math.random()*2-1)*Math.pow(1-k/n,4);
    const src=actx.createBufferSource(), f=actx.createBiquadFilter(), g=actx.createGain(); f.type='lowpass'; f.frequency.value=1400; g.gain.value=1.4; src.buffer=buf; src.connect(f); f.connect(g); g.connect(actx.destination); src.start(); }catch{} }

  function frame(now){
    const dt=Math.min(.05,(now-last)/1000); last=now; step(dt,now); const tt=now/1000;
    c.setTransform(DPR,0,0,DPR,0,0);
    const g=c.createLinearGradient(0,0,0,CH); g.addColorStop(0,'#1e3b35'); g.addColorStop(1,'#14302a'); c.fillStyle=g; c.fillRect(0,0,CW,CH);
    // shelf
    const S=L.shelf; c.fillStyle='rgba(0,0,0,.22)'; c.fillRect(S.x,S.y,S.w,S.h);
    c.fillStyle='rgba(255,255,255,.6)'; c.font='600 13px "Noto Sans Malayalam",sans-serif'; c.textAlign='left'; c.textBaseline='top'; c.fillText('ഷെൽഫ്: വലിച്ച് ട്യൂബിൽ ഇടൂ', S.x+10, S.y+6);
    for(const it of L.items){ if(drag && drag.it===it) { c.globalAlpha=.3; } itemArt(it,it.cx,it.cy+6,it.s,tt); c.globalAlpha=1;
      if(it.kind==='tool'){ c.fillStyle='#fff'; c.font=`600 ${Math.max(11,it.s*.13)}px "Noto Sans Malayalam",sans-serif`; c.textAlign='center'; c.textBaseline='top'; c.fillText(splintLit?'കത്തുന്ന കോൽ':'കോൽ (കെട്ടു)', it.cx, it.cy+it.s*.42); } }
    // bench
    c.fillStyle='rgba(120,80,40,.25)'; c.fillRect(L.bench.x, L.top+L.th+24, L.bench.w, 6);
    drawRack(); tubes.forEach((t,i)=>drawTube(t,i,now));
    c.fillStyle='rgba(255,255,255,.5)'; for(const w of wisps){ c.globalAlpha=w.life*.6; c.beginPath(); c.arc(w.x,w.y,2.5,0,7); c.fill(); } c.globalAlpha=1;
    for(const po of pours){ const x=tubeX(po.i), y=L.top, k=Math.min(1,po.t/.4), out=po.t>1.5?Math.min(1,(po.t-1.5)/.4):0;
      const tilt=-(Math.PI*.62)*k*(1-out), bx=x+L.tw*.9+30*(1-k), by=y-70;
      if(po.t>.4 && po.t<1.5){ c.strokeStyle=LIQ[po.id].col.replace(/[\d.]+\)$/,'.95)'); c.lineWidth=5; c.beginPath(); c.moveTo(x+6,y-40); c.quadraticCurveTo(x+3,y, x+2, surfY(tubes[po.i])); c.stroke(); }
      bottle(po.id,bx,by,L.items[0].s*.95,tilt); }
    for(const f of flashes){ if(f.kind==='pop'){ const r=20+f.t*120; c.fillStyle=`rgba(255,220,90,${Math.max(0,.8-f.t*.9)})`; c.beginPath(); c.arc(f.x,f.y,r,0,7); c.fill();
        c.fillStyle=`rgba(255,255,255,${Math.max(0,1-f.t*.8)})`; c.font='800 34px sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('പോപ്പ്!', f.x, f.y-60-f.t*30); }
      else { c.fillStyle=`rgba(220,220,220,${Math.max(0,.7-f.t*.6)})`; for(let k=0;k<5;k++){ c.beginPath(); c.arc(f.x+Math.sin(k*2)*12, f.y-20-f.t*60-k*10, 6+k*2, 0, 7); c.fill(); } } }
    if(drag){ itemArt(drag.it, drag.x, drag.y, drag.it.s, tt); const i=dropTube(drag.x,drag.y); if(i>=0 && drag.it.kind!=='tool'){ c.strokeStyle='#ffe066'; c.lineWidth=3; c.setLineDash([8,6]); c.strokeRect(tubeX(i)-L.gap*.4, L.top-12, L.gap*.8, L.th+24); c.setLineDash([]); } }
    raf=requestAnimationFrame(frame);
  }
  function dropTube(x,y){ for(let i=0;i<NT;i++) if(Math.abs(x-tubeX(i))<L.gap*.45 && y>L.top-220 && y<L.top+L.th+40) return i; return -1; }
  const pt = e => { const r=cv.getBoundingClientRect(); return [e.clientX-r.left, e.clientY-r.top]; };
  cv.addEventListener('pointerdown', e => { const [x,y]=pt(e); const it=L.items.find(q=>Math.abs(x-q.cx)<q.s*.6 && Math.abs(y-q.cy)<q.s*.6); if(!it) return;
    if(it.kind==='tool' && !splintLit){ splintLit=true; }
    drag={it,x,y,id:e.pointerId}; try{ cv.setPointerCapture(e.pointerId); }catch{} });
  cv.addEventListener('pointermove', e => { if(!drag || e.pointerId!==drag.id) return; [drag.x,drag.y]=pt(e); if(drag.it.kind==='tool') splintTest(drag.x-drag.it.s*.3-10, drag.y+4); });
  const end = e => { if(!drag || e.pointerId!==drag.id) return; const d=drag; drag=null; const i=dropTube(d.x,d.y); if(i<0) return;
    if(d.it.kind==='liq'){ if(tubes[i].liq && tubes[i].liq.amt>.78) say(`<b>ട്യൂബ് ${i+1}</b> നിറഞ്ഞു. വേറെ ട്യൂബ് എടുക്കൂ.`); else startPour(i,d.it.id); }
    else if(d.it.kind==='sol'){ if(tubes[i].pieces.length>40) say(`<b>ട്യൂബ് ${i+1}</b>-ൽ ആവശ്യത്തിന് ഉണ്ട്.`); else addSolid(i,d.it.id); } };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', e=>{ if(drag && e.pointerId===drag.id) drag=null; });
  ov.querySelector('.labbar').addEventListener('click', e => { const a=e.target.closest('button')?.dataset.a; if(!a) return;
    if(a==='reset') fresh();
    if(a==='close') close();
    if(a==='snap'){ cv.toBlob(b=>{ if(b && opts.onSnap) opts.onSnap(b); close(); }, 'image/png'); } });
  const onResize = () => { layout(); };
  window.addEventListener('resize', onResize);
  function close(){ cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); ov.remove(); opts.onClose && opts.onClose(); }
  layout(); fresh(); raf=requestAnimationFrame(frame);
  return {close, _state:()=>({tubes, L})};
}
window.AMUPLab = {open};
})();
