"use strict";
/* ================= ESTADO ================= */
const $=id=>document.getElementById(id);
const S={m:null,i:0,wrong:0,pts:[],seen:new Set(),open:false,entered:new Set(),epi:new Set(),found:new Set()};
let SAVE={best:{},seen:[],epi:[]};
try{const s=JSON.parse(localStorage.getItem("cpdsim.v1")||"null");if(s&&s.best)SAVE=Object.assign(SAVE,s);}catch(e){}
S.seen=new Set(SAVE.seen||[]);S.epi=new Set((SAVE.epi||[]).filter(e=>EPI[e]));
function persist(){SAVE.seen=[...S.seen];SAVE.epi=[...S.epi];try{localStorage.setItem("cpdsim.v1",JSON.stringify(SAVE));}catch(e){}}
function roomAt(x,z){if(x>40.1)return"ext";if(Math.abs(z)<2)return"corr";if(z>0)return x<8?"acc":x<18?"ct":x<26?"bt":"sai";return x<12?"ge":x<18?"res":"ti";}
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
let toastT=0;
function toast(msg,ms){const t=$("toast");t.textContent=msg;t.style.display="block";clearTimeout(toastT);toastT=setTimeout(()=>t.style.display="none",ms||4200);}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const names=ids=>ids.map(e=>EPI[e].n.toLowerCase()).join(", ");
const missing=r=>(ACCESS[r]||[]).filter(e=>!S.epi.has(e));
const hunting=()=>!!(S.m&&S.m.hunt);

/* ================= BUCLE, MOVIMIENTO Y ENTRADA ================= */
const keys={};
function targetId(){if(!S.m)return null;const st=S.m.steps[S.i];return st?st.hs:null;}
function nearest(){let best=null,bs=1e9;const room=roomAt(P.x,P.z),fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);
 if(hunting()){for(const h of HAZ){if(h.r!==room||S.found.has(h.id))continue;const b=h.box,dx=(b[0]+b[1])/2-P.x,dz=(b[4]+b[5])/2-P.z,d=Math.hypot(dx,dz);if(d>4.2)continue;if(d>1&&(dx*fx+dz*fz)/d<0.86)continue;if(d<bs){bs=d;best="haz:"+h.id;}}return best;}
 for(const id in HS){const h=HS[id];if(h.r!==room)continue;const dx=h.p[0]-P.x,dz=h.p[2]-P.z,d=Math.hypot(dx,dz);if(d>4.6)continue;const dot=(dx*fx+dz*fz)/(d||1);if(d>0.9&&dot<0.72)continue;const sc=d-dot*2;if(sc<bs){bs=sc;best=id;}}return best;}
let last=0,near=null,gateT=0;
function gate(r,t){const mi=missing(r);if(!mi.length)return true;if(t-gateT>2600){gateT=t;toast("No puedes entrar en "+ROOMS[r].n+": la señal de obligación de la puerta pide "+names(ACCESS[r])+". Te falta: "+names(mi)+". Ve a la taquilla de Acceso y medios.",5600);}return false;}
function frame(t){requestAnimationFrame(frame);const dt=Math.min(0.05,(t-last)/1000);last=t;
 if(!S.open&&$("menu").style.display==="none"){
  const tu=(keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0);P.yaw+=tu*1.9*dt;
  const f=((keys.KeyW||keys.ArrowUp)?1:0)-((keys.KeyS||keys.ArrowDown)?1:0),s=(keys.KeyD?1:0)-(keys.KeyA?1:0);
  if(f||s){const sp=3.3*dt,fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);let nx=P.x+(fx*f-fz*s)*sp,nz=P.z+(fz*f+fx*s)*sp;const r0=roomAt(P.x,P.z);
   if(!blocked(nx,P.z)){const r=roomAt(nx,P.z);if(r===r0||gate(r,t))P.x=nx;}
   if(!blocked(P.x,nz)){const r=roomAt(P.x,nz);if(r===r0||gate(r,t))P.z=nz;}}
  const n=nearest();if(n!==near){near=n;hint();}
 }
 {const r=roomAt(P.x,P.z);if(r!==frame.r){frame.r=r;$("zonaN").textContent=ROOMS[r].n;if(ROOMS[r].in&&!S.entered.has(r)&&!hunting()&&!S.open&&$("menu").style.display==="none"){S.entered.add(r);toast(ROOMS[r].n+". "+ROOMS[r].in);}}}
 const tg=targetId(),hu=hunting();
 for(const id in hsSprites){const sp=hsSprites[id],u=sp.userData,isT=id===tg;sp.visible=!hu;const m=isT?u.tT:(S.seen.has(id)?u.tV:u.tI);if(sp.material.map!==m){sp.material.map=m;sp.material.needsUpdate=true;}const k=isT?0.44+Math.sin(t/220)*0.06:(id===near?0.4:0.3);sp.scale.set(k,k,1);}
 for(const n of npcObjs){const a=Math.atan2(P.x-n.g.position.x,P.z-n.g.position.z);let d=a-n.ry;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;const near2=Math.hypot(P.x-n.g.position.x,P.z-n.g.position.z)<7;const want=near2?Math.max(-1,Math.min(1,d)):0;n.head.rotation.y+=(want-n.head.rotation.y)*Math.min(1,dt*4);n.g.scale.y=1+Math.sin(t/900+n.ph)*0.004;}
 if(smokeGroup&&smokeGroup.visible)smokeGroup.children.forEach((s,i)=>{const k=(t/1500+i*0.31)%1;s.position.y=s.userData.b+k*1.1;s.material.opacity=0.34*(1-k);});
 if(has3D){camera.position.set(P.x,1.66,P.z);camera.rotation.y=P.yaw;camera.rotation.x=P.pitch;renderer.render(scene,camera);}
 drawMini(t);
}
function hint(){const h=$("hint");if(near&&near.startsWith("haz:"))h.innerHTML="<b>E</b> o clic · señalar como riesgo lo que tienes delante";else if(near)h.innerHTML="<b>E</b> o clic · "+(HS[near].npc?"hablar con ":"abrir: ")+HS[near].n;else h.innerHTML=hunting()?"Busca situaciones de riesgo y haz <b>clic</b> sobre ellas":"Arrastra para mirar · <b>W A S D</b> o flechas para moverte · <b>E</b> o clic para abrir un punto";}
const MR=[["acc",0,8,2,12],["ct",8,18,2,12],["bt",18,26,2,12],["sai",26,40,2,12],["ge",0,12,-12,-2],["res",12,18,-12,-2],["ti",18,40,-12,-2],["corr",0,40,-2,2],["ext",40,46,-4,4]];
const MN={acc:"Acceso",ct:"CT-01",bt:"BT",sai:"SAI",ge:"Grupo",res:"Res.",ti:"Sala TI",corr:"",ext:""};
function drawMini(t){const c=$("mini"),g=c.getContext("2d"),k=4.8,ox=4,oy=64;const X=x=>ox+x*k,Z=z=>oy-z*k;g.clearRect(0,0,c.width,c.height);const cur=roomAt(P.x,P.z);
 MR.forEach(r=>{g.fillStyle=r[0]===cur?"#2b3d4b":"#1a252e";g.strokeStyle=missing(r[0]).length?"#f0625d":"#465a69";g.lineWidth=1;g.fillRect(X(r[1]),Z(r[4]),(r[2]-r[1])*k,(r[4]-r[3])*k);g.strokeRect(X(r[1])+0.5,Z(r[4])+0.5,(r[2]-r[1])*k-1,(r[4]-r[3])*k-1);g.fillStyle="#9fb0bc";g.font="10px sans-serif";g.fillText(MN[r[0]],X(r[1])+4,Z(r[4])+12);});
 const tg=targetId();if(!hunting())for(const id in HS){const h=HS[id];g.fillStyle=id===tg?"#f2c230":h.npc?"#ffffff":S.seen.has(id)?"#45d08c":"#56c7dc";const rr=id===tg?3.5+Math.sin(t/220):1.8;g.beginPath();g.arc(X(h.p[0]),Z(h.p[2]),rr,0,7);g.fill();}
 else for(const h of HAZ)if(S.found.has(h.id)){g.fillStyle="#45d08c";g.beginPath();g.arc(X((h.box[0]+h.box[1])/2),Z((h.box[4]+h.box[5])/2),3,0,7);g.fill();}
 g.save();g.translate(X(P.x),Z(P.z));g.rotate(-P.yaw);g.fillStyle="#fff";g.beginPath();g.moveTo(0,-6);g.lineTo(4,5);g.lineTo(-4,5);g.fill();g.restore();}
function useNear(){if(!near)return;if(near.startsWith("haz:"))foundHaz(near.slice(4));else openHS(near);}
window.addEventListener("keydown",e=>{if(e.target.tagName==="SELECT")return;if(e.code==="Escape"){if(S.open)closeDlg();return;}
 if($("menu").style.display!=="none")return;
 if(!S.open&&(e.code==="KeyE"||e.code==="Enter")){useNear();e.preventDefault();return;}
 if(S.open)return;keys[e.code]=true;if(e.code.startsWith("Arrow"))e.preventDefault();});
window.addEventListener("keyup",e=>{keys[e.code]=false;});
window.addEventListener("blur",()=>{for(const k in keys)keys[k]=false;});
(function(){const cv=$("view");let dn=false,mv=0,lx=0,ly=0;
 cv.addEventListener("pointerdown",e=>{dn=true;mv=0;lx=e.clientX;ly=e.clientY;try{cv.setPointerCapture(e.pointerId);}catch(_){}cv.style.cursor="grabbing";});
 cv.addEventListener("pointermove",e=>{if(!dn)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;mv+=Math.abs(dx)+Math.abs(dy);if(S.open)return;P.yaw-=dx*0.0048;P.pitch=Math.max(-1,Math.min(1,P.pitch-dy*0.004));});
 cv.addEventListener("pointerup",e=>{dn=false;cv.style.cursor="grab";if(mv>7||!has3D||S.open)return;const v=new THREE.Vector2(e.clientX/window.innerWidth*2-1,-(e.clientY/window.innerHeight)*2+1),rc=new THREE.Raycaster();rc.setFromCamera(v,camera);const room=roomAt(P.x,P.z);
  if(hunting()){const hit=rc.intersectObjects(hazPick).find(h=>h.distance<9);if(hit)foundHaz(hit.object.userData.haz);else toast("Ahí no hay nada anómalo. Sigue buscando.",1800);return;}
  const hit=rc.intersectObjects(Object.values(hsSprites)).find(h=>h.distance<8&&HS[h.object.userData.id].r===room);if(hit)openHS(hit.object.userData.id);else useNear();});
 document.querySelectorAll("#pad button").forEach(b=>{const k=b.dataset.k;b.addEventListener("pointerdown",e=>{keys[k]=true;e.preventDefault();});["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false));});
})();
function goRoom(r,force){if(!force){gateT=-1e9;if(!gate(r,performance.now()))return false;}const tp=ROOMS[r].tp;P.x=tp[0];P.z=tp[1];P.yaw=tp[2];P.pitch=0;return true;}

/* ================= EPI ================= */
function epiIcon(id,on,size){const c=document.createElement("canvas");c.width=c.height=size*2;c.style.width=c.style.height=size+"px";const g=c.getContext("2d");if(on)epiSign(g,id,size,size,size*0.94);else{g.fillStyle="#2a3742";g.beginPath();g.arc(size,size,size*0.94,0,7);g.fill();g.globalAlpha=0.38;epiGlyph(g,id,size,size,size*1.18);}c.title=EPI[id].n+(on?" (puesto)":"");return c;}
function epiBar(){const b=$("epibar");b.textContent="";for(const id in EPI)b.appendChild(epiIcon(id,S.epi.has(id),15));$("brim").style.display=S.epi.has("casco")?"block":"none";$("visor").style.display=S.epi.has("pantalla")?"block":"none";}
function openEpi(st){const inAcc=roomAt(P.x,P.z)==="acc";openDlg("Acceso y medios · Bloque 5 · 5.3","Taquilla de EPI",!!st);$("dlg").classList.add("wide");const B=$("dB");
 if(st)B.appendChild(el("p",null,st.q));else B.appendChild(el("p",null,"El EPI se elige por el riesgo evaluado y por la tarea. Cada sala indica en su puerta el equipo obligatorio y cada trabajo añade el suyo."));
 if(!inAcc)B.appendChild(note("mis","Solo puedes cambiarte en la taquilla","Aquí ves lo que llevas puesto. Para ponerte o quitarte un equipo ve a Acceso y medios."));
 const W=el("div","epiwrap"),L=el("div","epilist");
 const draw=()=>{L.textContent="";for(const id in EPI){const on=S.epi.has(id),r=el("div","epirow"+(on?" on":""));r.appendChild(epiIcon(id,on,22));const d=el("div");d.appendChild(el("b",null,EPI[id].n));d.appendChild(el("span",null,EPI[id].d));r.appendChild(d);const b=el("button","btn",on?"Quitar":"Ponerse");b.disabled=!inAcc;b.onclick=()=>{if(on)S.epi.delete(id);else S.epi.add(id);persist();epiBar();draw();};r.appendChild(b);L.appendChild(r);}};draw();
 const R=el("div","episide"),im=el("img");im.src="img/epi_foto.jpg";im.alt="Guantes aislantes, casco con pantalla facial, guantes de protección mecánica y ropa de trabajo sobre una mesa";R.appendChild(im);
 const T=el("div","acc");T.appendChild(el("b",null,"Señales de obligación de cada puerta"));for(const r in ACCESS)T.appendChild(el("span",null,ROOMS[r].n+": "+names(ACCESS[r])+"."));T.appendChild(el("span",null,"Trabajo en un cuadro (OT-SIM-01): "+names(TASK_EPI)+"."));R.appendChild(T);
 W.appendChild(L);W.appendChild(R);B.appendChild(W);
 foot("Cómo se elige un EPI",()=>{$("dlg").classList.remove("wide");showInfo(HS.taquilla);});
 if(st){foot("Dejar para luego",closeDlg);foot("Listo",()=>{const mi=st.need.filter(e=>!S.epi.has(e)),fb=$("dFb");fb.textContent="";if(mi.length){S.wrong++;fb.appendChild(note("err","Todavía no estás equipado","Te falta: "+names(mi)+"."));}else stepDone();},true);}
 else foot("Cerrar",closeDlg,true);}
$("bEpi").onclick=()=>{if($("menu").style.display==="none"&&!(S.m&&S.m.exam))openEpi();};

/* ================= BOCADILLOS Y PREGUNTAS ================= */
function openDlg(tag,title,isQ){S.open=true;for(const k in keys)keys[k]=false;const d=$("dlg");d.className=isQ?"q":"";d.style.display="block";$("dTag").textContent=tag;$("dT").textContent=title;["dB","dO","dFb","dF"].forEach(i=>$(i).textContent="");d.scrollTop=0;}
function closeDlg(){if(S.m&&S.m.exam&&S.i<S.m.steps.length)return;$("dlg").style.display="none";S.open=false;}
function foot(txt,fn,pri){const b=el("button","btn"+(pri?" pri":""),txt);b.onclick=fn;$("dF").appendChild(b);return b;}
function note(cls,head,txt){const n=el("div","note "+cls);n.appendChild(el("b",null,head));n.appendChild(document.createTextNode(txt));return n;}
function infoBody(h){const B=$("dB");
 if(h.f){const f=el("figure","fig"),im=el("img");im.src="img/"+h.f+".jpg";im.alt="Figura del manual: "+h.n;f.appendChild(im);f.appendChild(el("figcaption",null,"Figura del manual del curso"));B.appendChild(f);}
 if(h.npc)B.appendChild(el("p","who",NPC[h.npc].rol));
 h.t.forEach(p=>B.appendChild(el("p",h.npc?"say":null,p)));if(h.tip)B.appendChild(note("","Consejo del profesional",h.tip));if(h.err)B.appendChild(note("err","Error habitual",h.err));}
function markSeen(id){if(!S.seen.has(id)){S.seen.add(id);persist();}hud();}
function showInfo(h){const st=S.m&&S.m.steps[S.i];openDlg(ROOMS[h.r].n+" · "+h.b,h.n);infoBody(h);
 if(st&&st.hs)$("dB").appendChild(note("mis","Misión en curso","Siguiente punto: "+HS[st.hs].n+" ("+ROOMS[HS[st.hs].r].n+")."));
 foot("Cerrar",closeDlg,true);}
function openHS(id){const h=HS[id];markSeen(id);const st=S.m&&S.m.steps[S.i];
 if(st&&st.hs===id)return runStep(st);
 if(id==="taquilla")return openEpi();
 showInfo(h);}
function runStep(st){const h=st.hs?HS[st.hs]:null,tag=(h?ROOMS[h.r].n+" · ":"")+S.m.k+" · paso "+(S.i+1)+" de "+S.m.steps.length;
 if(st.ty==="visit"){openDlg(tag,h.n);infoBody(h);$("dB").appendChild(note("","Paso completado",st.g));foot("Continuar",()=>stepDone(),true);return;}
 if(st.ty==="epi")return openEpi(st);
 if(st.ty==="panel")return uiPanel(st,tag);
 openDlg(tag,h?h.n:"Pregunta "+(S.i+1),true);$("dB").appendChild(el("p",null,st.q));
 if(st.ty==="q")uiQ(st);else if(st.ty==="order")uiOrder(st);else uiPick(st);}
function uiQ(st){const O=$("dO"),opts=shuffle(st.o);opts.forEach(o=>{const b=el("button",null,o[0]);b.onclick=()=>{const fb=$("dFb");
  if(o[2]){b.classList.add("ok");O.querySelectorAll("button").forEach(x=>x.disabled=true);fb.textContent="";fb.appendChild(note("","Correcto",o[1]));$("dF").textContent="";foot("Continuar",()=>stepDone(),true).focus();}
  else{b.classList.add("no");b.disabled=true;S.wrong++;fb.textContent="";fb.appendChild(note("err","No es eso",o[1]));
   if(S.m.exam){O.querySelectorAll("button").forEach((x,i)=>{x.disabled=true;if(opts[i][2])x.classList.add("ok");});S.wrong=9;$("dF").textContent="";foot("Continuar",()=>stepDone(),true).focus();}}};O.appendChild(b);});
 if(!S.m.exam)foot("Dejar para luego",closeDlg);}
function uiOrder(st){const O=$("dO"),items=shuffle(st.o.map((t,i)=>({t,i})));let seq=[];
 const draw=()=>{O.textContent="";items.forEach(it=>{const pos=seq.indexOf(it.i),b=el("button",pos>=0?"sel":"");b.appendChild(el("span","n",pos>=0?(pos+1)+".":"·"));b.appendChild(document.createTextNode(" "+it.t));b.onclick=()=>{if(pos>=0)seq=seq.slice(0,pos);else seq.push(it.i);draw();};O.appendChild(b);});};draw();
 foot("Dejar para luego",closeDlg);foot("Comprobar orden",()=>{const fb=$("dFb");fb.textContent="";if(seq.length<st.o.length){fb.appendChild(note("mis","Faltan etapas","Pulsa las cinco en el orden en que se aplican."));return;}
  if(seq.every((v,i)=>v===i)){fb.appendChild(note("","Correcto","Son las cinco etapas secuenciales del anexo II del RD 614/2001. No se autoriza el trabajo sin tensión hasta completar el proceso exigible."));$("dF").textContent="";O.querySelectorAll("button").forEach(x=>x.disabled=true);foot("Continuar",()=>stepDone(),true).focus();}
  else{S.wrong++;const k=seq.findIndex((v,i)=>v!==i);fb.appendChild(note("err","El orden no es correcto","Revisa a partir de la posición "+(k+1)+". Primero se separa de las fuentes, después se impide la realimentación y solo entonces se verifica."));seq=seq.slice(0,k);draw();}},true);}
function uiPick(st){const O=$("dO"),items=shuffle(st.o.map((o,i)=>({o,i}))),sel=new Set();
 items.forEach(it=>{const b=el("button",null,it.o[0]);b.setAttribute("aria-pressed","false");b.onclick=()=>{if(sel.has(it.i))sel.delete(it.i);else sel.add(it.i);b.classList.toggle("sel");b.setAttribute("aria-pressed",sel.has(it.i));};O.appendChild(b);});
 foot("Dejar para luego",closeDlg);foot("Comprobar selección",()=>{const fb=$("dFb");fb.textContent="";const bad=st.o.filter((o,i)=>!o[1]&&sel.has(i)),miss=st.o.filter((o,i)=>o[1]&&!sel.has(i));
  if(!bad.length&&!miss.length){fb.appendChild(note("","Correcto","Cada medio tiene su prestación acreditada para esta tarea. Disponible, revisado y apto son tres estados diferentes."));$("dF").textContent="";O.querySelectorAll("button").forEach(x=>x.disabled=true);foot("Continuar",()=>stepDone(),true).focus();}
  else{S.wrong++;if(bad.length)fb.appendChild(note("err","Has aceptado medios no aptos",bad.map(o=>o[2]).join(" ")));if(miss.length)fb.appendChild(note("mis","Faltan medios","La tarea necesita los cuatro tipos de medio con su prestación acreditada."));}},true);}

/* ================= PRÁCTICA INTERACTIVA: CUADRO QS-A-01 ================= */
const QF=[[10,"R-05 / PDU-A"],[11,"R-06 / PDU-A"],[12,"R-07 / PDU-A"],[13,"R-08 / PDU-A"],[14,"R-09 / PDU-A"],[15,"TS-A-03 · Toma serv."],[16,"Reserva"]];
function panelSVG(s){const scr=(x,y)=>`<circle cx="${x}" cy="${y}" r="6.5" fill="url(#gScr)" stroke="#555"/><path d="M${x-4} ${y}h8" stroke="#333" stroke-width="1.6"/>`;
 let h=`<svg viewBox="0 0 900 640" role="img" aria-label="Interior del cuadro QS-A-01"><defs>
 <linearGradient id="gPl" x1="0" x2="1"><stop offset="0" stop-color="#c4c9cc"/><stop offset=".5" stop-color="#e6e9ea"/><stop offset="1" stop-color="#c9cdd0"/></linearGradient>
 <linearGradient id="gMcb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fbfbf8"/><stop offset=".45" stop-color="#ecebe5"/><stop offset="1" stop-color="#d5d4cc"/></linearGradient>
 <linearGradient id="gCu" x1="0" x2="1"><stop offset="0" stop-color="#8a4a22"/><stop offset=".5" stop-color="#e0965a"/><stop offset="1" stop-color="#9a5527"/></linearGradient>
 <linearGradient id="gDk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3a3f44"/><stop offset="1" stop-color="#1c1f22"/></linearGradient>
 <radialGradient id="gScr"><stop offset="0" stop-color="#f2f2f2"/><stop offset="1" stop-color="#8d9296"/></radialGradient>
 <pattern id="pDuct" width="14" height="26" patternUnits="userSpaceOnUse"><rect width="14" height="26" fill="#aab1b6"/><rect x="5" y="4" width="4" height="18" fill="#6d757b"/></pattern>
 <pattern id="pGY" width="24" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><rect width="24" height="12" fill="#3f9b3a"/><rect width="12" height="12" fill="#f2e21f"/></pattern></defs>
 <rect width="900" height="640" rx="10" fill="#7d858a"/><rect x="14" y="14" width="872" height="612" rx="4" fill="url(#gPl)" stroke="#5d656a" stroke-width="2"/>`;
 /* embarrado */
 h+=`<g data-a="bar" class="hit"><rect x="30" y="34" width="96" height="570" fill="#aeb5b9" stroke="#6d757b"/>`;
 ["L1","L2","L3","N"].forEach((t,i)=>{h+=`<rect x="${42+i*20}" y="60" width="13" height="520" fill="${i===3?"#7fa7d9":"url(#gCu)"}" stroke="#5a3a20" stroke-width=".6"/><text x="${48.5+i*20}" y="52" class="t9">${t}</text>`;for(let y=110;y<560;y+=90)h+=scr(48.5+i*20,y);});
 h+=`<rect x="34" y="56" width="88" height="530" fill="rgba(190,225,255,.22)" stroke="#8fa3b0"/><path d="M78 300l22 38h-44z" fill="#f6c915" stroke="#111" stroke-width="2.5"/><path d="M79 311l-6 12h5l-3 10 9-14h-5z" fill="#111"/><text x="78" y="356" class="t9b">EN TENSIÓN</text>`;
 if(s.screen)h+=`<rect x="28" y="64" width="100" height="440" rx="4" fill="#e8731a" opacity=".93" stroke="#8a3f08" stroke-width="2"/><text x="78" y="290" class="t11w" transform="rotate(-90 78 290)">PANTALLA AISLANTE</text>`;
 h+=`</g><g data-a="ref" class="hit"><circle cx="78" cy="548" r="17" fill="#22262a" stroke="#56c7dc" stroke-width="3" stroke-dasharray="5 3"/><circle cx="72" cy="548" r="4" fill="#e0965a"/><circle cx="84" cy="548" r="4" fill="#7fa7d9"/><text x="78" y="580" class="t9b">Punto de referencia</text></g>`;
 /* interruptor general */
 h+=`<g data-a="qf:0" class="hit"><rect x="160" y="40" width="150" height="168" rx="8" fill="url(#gDk)" stroke="#0d0f10" stroke-width="2"/><rect x="172" y="52" width="126" height="112" rx="5" fill="#2d3237"/><rect x="214" y="66" width="42" height="84" rx="4" fill="#111"/><rect x="219" y="70" width="32" height="38" rx="3" fill="#3f454b"/><text x="235" y="94" class="t11w">I</text><rect x="184" y="70" width="14" height="24" fill="#d8342f"/><text x="276" y="88" class="t9w">160 A</text>${scr(184,180)+scr(235,180)+scr(286,180)}<rect x="166" y="190" width="138" height="22" fill="#f6f6f2" stroke="#333"/><text x="235" y="205" class="t11">QF-0 · GENERAL</text></g>`;
 /* analizador y pilotos */
 h+=`<rect x="340" y="44" width="136" height="118" rx="6" fill="#16191b"/><rect x="352" y="56" width="112" height="72" fill="#1d5a70"/><text x="408" y="76" class="lcd">L1  231 V</text><text x="408" y="96" class="lcd">L2  230 V</text><text x="408" y="116" class="lcd">L3  232 V</text><circle cx="366" cy="145" r="5" fill="#555"/><circle cx="386" cy="145" r="5" fill="#555"/><circle cx="450" cy="145" r="5" fill="#3ecf6a"/>`;
 [0,1,2].forEach(i=>h+=`<circle cx="${520+i*36}" cy="84" r="13" fill="#222"/><circle cx="${520+i*36}" cy="84" r="9.5" fill="#39d36c"/><circle cx="${517+i*36}" cy="81" r="3" fill="#d8ffe6"/><text x="${520+i*36}" y="116" class="t9">L${i+1}</text>`);
 /* zona de señalización */
 h+=`<g data-a="door" class="hit"><rect x="640" y="40" width="226" height="128" rx="6" fill="rgba(255,255,255,.25)" stroke="#5d656a" stroke-dasharray="7 5" stroke-width="2"/>`;
 h+=s.sign?`<rect x="652" y="52" width="202" height="104" fill="#f6c915" stroke="#111" stroke-width="3"/><text x="753" y="84" class="t14b">TRABAJOS EN CURSO</text><text x="753" y="110" class="t14b">NO CONECTAR</text><text x="753" y="138" class="t9b">Zona delimitada · OT-SIM-01</text>`:`<text x="753" y="100" class="t11">Puerta y zona de trabajo</text><text x="753" y="120" class="t9">(aquí va la señalización)</text>`;
 h+=`</g><rect x="150" y="222" width="720" height="26" fill="url(#pDuct)" stroke="#6d757b"/><rect x="150" y="300" width="720" height="16" fill="#cfd4d7" stroke="#8d9296"/>`;
 /* magnetotérmicos */
 QF.forEach((q,i)=>{const x=152+i*102,y=256,op=q[0]===15&&s.open;
  h+=`<g data-a="qf:${q[0]}" class="hit"><rect x="${x}" y="${y}" width="80" height="138" rx="5" fill="url(#gMcb)" stroke="#8a8f93" stroke-width="1.5"/><rect x="${x+3}" y="${y+3}" width="74" height="24" rx="3" fill="#dcdbd3"/><rect x="${x+3}" y="${y+111}" width="74" height="24" rx="3" fill="#dcdbd3"/>${scr(x+22,y+15)+scr(x+58,y+15)+scr(x+22,y+123)+scr(x+58,y+123)}
  <rect x="${x+25}" y="${y+38}" width="30" height="54" rx="3" fill="#1c1f22"/><rect x="${x+29}" y="${op?y+64:y+42}" width="22" height="24" rx="2" fill="#3b4147" stroke="#0d0f10"/><rect x="${x+33}" y="${op?y+82:y+45}" width="14" height="3" fill="#e9e9e9"/>
  <rect x="${x+9}" y="${y+52}" width="9" height="22" fill="${op?"#2fae5d":"#d8342f"}" stroke="#333" stroke-width=".8"/><text x="${x+64}" y="${y+60}" class="t9">C16</text><text x="${x+64}" y="${y+74}" class="t9">${op?"0·OFF":"I·ON"}</text><text x="${x+40}" y="${y+105}" class="t9">6 kA · 2P</text>
  <rect x="${x-4}" y="${y+144}" width="88" height="38" fill="#fbfbf8" stroke="#333"/><text x="${x+40}" y="${y+159}" class="t11b">QF-${q[0]}</text><text x="${x+40}" y="${y+174}" class="t8">${q[1]}</text>`;
  if(q[0]===15&&s.lock)h+=`<path d="M${x+31} ${y+76}v-9a9 9 0 0 1 18 0v9" fill="none" stroke="#d7dbde" stroke-width="5"/><rect x="${x+25}" y="${y+74}" width="30" height="24" rx="3" fill="#d8342f" stroke="#7a1512" stroke-width="1.5"/><circle cx="${x+40}" cy="${y+84}" r="3" fill="#3b0a08"/><path d="M${x+52} ${y+90}l14 12" stroke="#888" stroke-width="1.5"/><rect x="${x+50}" y="${y+98}" width="44" height="30" rx="2" fill="#fff" stroke="#d8342f" stroke-width="2.5"/><text x="${x+72}" y="${y+110}" class="t7r">NO</text><text x="${x+72}" y="${y+121}" class="t7r">MANIOBRAR</text>`;
  h+=`</g>`;});
 h+=`<rect x="150" y="446" width="720" height="26" fill="url(#pDuct)" stroke="#6d757b"/><rect x="150" y="520" width="420" height="14" fill="#cfd4d7" stroke="#8d9296"/>`;
 /* contactores, SPD y fuente */
 [["KM1","ALUMBRADO"],["KM2","CLIMA AUX"]].forEach((k,i)=>{const x=156+i*104;h+=`<rect x="${x}" y="480" width="88" height="112" rx="5" fill="#ebe7dc" stroke="#8a8578" stroke-width="1.5"/><rect x="${x}" y="480" width="88" height="26" rx="5" fill="#25282b"/><rect x="${x}" y="566" width="88" height="26" rx="5" fill="#25282b"/>${[0,1,2].map(j=>scr(x+18+j*26,493)+scr(x+18+j*26,579)).join("")}<rect x="${x+30}" y="516" width="28" height="22" rx="2" fill="#2b62b0" stroke="#173a6b"/><rect x="${x+36}" y="523" width="16" height="8" fill="#dfe9f7"/><text x="${x+44}" y="552" class="t9b">${k[0]}</text><text x="${x+44}" y="562" class="t7">${k[1]}</text><text x="${x+74}" y="520" class="t7">A1</text><text x="${x+74}" y="532" class="t7">A2</text>`;});
 h+=`<rect x="364" y="480" width="100" height="112" rx="4" fill="#f2f1ec" stroke="#8a8f93" stroke-width="1.5"/>`;[0,1,2,3].forEach(j=>h+=`<rect x="${370+j*23}" y="490" width="19" height="92" rx="2" fill="#e2e0d8" stroke="#aaa"/><rect x="${374+j*23}" y="520" width="11" height="14" fill="#2fae5d"/>`);h+=`<text x="414" y="604" class="t9b">SPD-01</text>`;
 h+=`<rect x="478" y="480" width="84" height="112" rx="4" fill="#9aa2a8" stroke="#5d656a" stroke-width="1.5"/><rect x="486" y="490" width="68" height="34" fill="#7d858a"/><circle cx="500" cy="545" r="5" fill="#39d36c"/><text x="530" y="549" class="t9">24 V DC</text><text x="520" y="576" class="t9b">G1</text>`;
 /* bornero */
 h+=`<rect x="582" y="482" width="286" height="12" fill="#cfd4d7" stroke="#8d9296"/>`;
 for(let j=0;j<14;j++){const x=586+j*20,c=j>=11?"url(#pGY)":j>=9?"#3a78c9":"#b9bfc4";h+=`<rect x="${x}" y="486" width="18" height="70" rx="2" fill="${c}" stroke="#5d656a" stroke-width=".8"/>${scr(x+9,500)+scr(x+9,542)}`;}
 h+=`<g data-a="out" class="hit"><rect x="722" y="478" width="66" height="86" rx="4" fill="rgba(86,199,220,.16)" stroke="#1b8aa3" stroke-width="2.5" stroke-dasharray="6 4"/><text x="755" y="578" class="t9b">X1 · salida QF-15</text></g><text x="640" y="578" class="t9">X1 · bornero de salidas</text>`;
 h+=`<rect x="150" y="606" width="720" height="12" fill="url(#pGY)" stroke="#2c6b28"/><text x="884" y="616" class="t9b" text-anchor="end"></text>`;
 return h+`<text x="510" y="208" class="t11b">QS-A-01 · RUTA A · SALA TI</text></svg>`;}
function uiPanel(st,tag){openDlg(tag,"Interior del cuadro QS-A-01",true);const mi=TASK_EPI.filter(e=>!S.epi.has(e));
 if(mi.length){$("dB").appendChild(note("err","No puedes abrir el cuadro","La evaluación de la tarea exige "+names(TASK_EPI)+". Te falta: "+names(mi)+". Vuelve a la taquilla."));foot("Cerrar",closeDlg,true);return;}
 $("dlg").classList.add("wide");const s={open:false,lock:false,t1:false,abs:false,t2:false,proc:false,screen:false,sign:false,tool:"mano",read:"— V",msg:["mis","Orden OT-SIM-01","Sustituir la base de la toma de servicio TS-A-03. Deja sin tensión su circuito, QF-15, aplicando las cinco etapas. El resto del cuadro sigue en servicio."]};
 const B=$("dB");B.appendChild(el("p",null,"Supuesto de aula. Elige una herramienta y pulsa sobre el elemento del cuadro. El embarrado y los demás circuitos permanecen en tensión."));
 const W=el("div","pwrap"),V=el("div","pview"),R=el("div","pside");W.appendChild(V);W.appendChild(R);B.appendChild(W);
 const TOOLS=[["mano","Mano (maniobrar)"],["candado","Candado y etiqueta"],["comp","Comprobador de tensión"],["pantalla","Pantalla aislante"],["senal","Señalización"]];
 const STG=[["Desconectar",()=>s.open],["Prevenir la realimentación",()=>s.lock],["Verificar la ausencia de tensión",()=>s.abs&&s.t2],["Puesta a tierra y en cortocircuito: decidir",()=>s.proc],["Proteger y señalizar",()=>s.screen&&s.sign]];
 const say=(c,h,t)=>{s.msg=[c,h,t];},bad=(t)=>{S.wrong++;say("err","Alto",t);};
 function act(a){
  if(a.startsWith("qf:")){const n=+a.slice(3);
   if(s.tool!=="mano"&&s.tool!=="candado")return say("mis","Herramienta","Para maniobrar usa la mano; para bloquear, el candado.");
   if(n===0)return bad("El interruptor general dejaría sin ruta A a todos los racks. La orden solo afecta a QF-15.");
   if(n!==15)return bad("QF-"+n+" alimenta "+QF.find(q=>q[0]===n)[1]+" y no figura en la orden. Identifica el circuito por su etiqueta antes de tocar.");
   if(s.tool==="mano"){if(s.lock)return say("mis","Bloqueado","QF-15 tiene tu candado: no puede maniobrarse.");s.open=!s.open;if(!s.open){s.abs=false;s.t2=false;}return say("","Etapa 1"+(s.open?"":" deshecha"),s.open?"QF-15 abierto: el circuito queda separado de su fuente. Abrir no basta: todavía puede cerrarlo cualquiera.":"QF-15 vuelve a estar cerrado.");}
   if(!s.open)return bad("Primero se desconecta. No tiene sentido bloquear un interruptor cerrado.");
   if(s.lock)return say("mis","Ya está","El candado y la etiqueta ya están colocados.");
   s.lock=true;return say("","Etapa 2","Candado personal y etiqueta colocados. Una etiqueta sola informa, pero no impide la maniobra.");}
  if(a==="ref"){if(s.tool!=="comp")return say("mis","Punto de referencia","Es un punto con tensión conocida. Sirve para probar el comprobador.");s.read="230 V";
   if(!s.abs){s.t1=true;return say("","Comprobador probado","Responde en un punto con tensión conocida. Ahora su lectura es fiable.");}
   s.t2=true;return say("","Etapa 3","El comprobador sigue funcionando después de la medida: la ausencia de tensión queda verificada.");}
  if(a==="out"){if(s.tool!=="comp")return say("mis","Bornes de salida","Aquí llega el circuito de QF-15. Mide con el comprobador.");
   if(!s.open){s.read="230 V";return say("mis","Hay tensión","Los bornes de salida de QF-15 siguen alimentados.");}
   if(!s.lock)return bad("Antes de verificar se impide la realimentación: falta el bloqueo de QF-15.");
   if(!s.t1)return bad("¿Y si el comprobador no funciona? Pruébalo antes en el punto de referencia.");
   s.read="0 V";s.abs=true;return say("","Sin tensión","0 V entre fase, neutro y tierra en la salida de QF-15. Vuelve a probar el comprobador en el punto de referencia.");}
  if(a==="proc"){if(!(s.abs&&s.t2))return say("mis","Cuarta etapa","Se decide después de verificar la ausencia de tensión.");s.proc=true;return say("","Etapa 4","En baja tensión se aplica cuando la instalación pueda ponerse accidentalmente en tensión. El procedimiento de OT-SIM-01 no identifica ese riesgo en este circuito terminal: no procede y queda registrado.");}
  if(a==="bar"){if(s.tool!=="pantalla")return say("mis","Embarrado","Sigue en tensión, a pocos centímetros de donde vas a trabajar.");if(!s.proc)return bad("Todavía no. Las etapas son secuenciales: completa las anteriores.");s.screen=true;return say("","Etapa 5","Pantalla aislante colocada sobre el embarrado en tensión."+(s.sign?"":" Falta señalizar la zona."));}
  if(a==="door"){if(s.tool!=="senal")return say("mis","Puerta y zona","Aquí se coloca la señalización de la zona de trabajo.");if(!s.proc)return bad("Todavía no. Las etapas son secuenciales: completa las anteriores.");s.sign=true;return say("","Etapa 5","Zona delimitada y señalizada."+(s.screen?"":" Falta proteger el embarrado próximo."));}}
 function draw(){V.innerHTML=panelSVG(s);R.textContent="";const T=el("div","ptools");TOOLS.forEach(t=>{const b=el("button","btn"+(s.tool===t[0]?" on":""),t[1]);b.onclick=()=>{s.tool=t[0];draw();};T.appendChild(b);});const pb=el("button","btn","Consultar procedimiento (4.ª etapa)");pb.onclick=()=>{act("proc");draw();};T.appendChild(pb);R.appendChild(T);
  const rd=el("div","pread");rd.appendChild(el("small",null,"Comprobador"));rd.appendChild(el("b",null,s.read));R.appendChild(rd);
  const L=el("ol","pstg");STG.forEach(x=>L.appendChild(el("li",x[1]()?"done":"",x[0])));R.appendChild(L);
  R.appendChild(note(s.msg[0],s.msg[1],s.msg[2]));
  const F=$("dF");F.textContent="";if(s.screen&&s.sign){R.appendChild(note("","Zona preparada","Completado el proceso, puede autorizarse el inicio del trabajo sin tensión."));foot("Continuar",()=>stepDone(),true);}else foot("Dejar para luego",closeDlg);}
 V.addEventListener("click",e=>{const t=e.target.closest("[data-a]");if(!t)return;act(t.dataset.a);draw();});draw();window.__panel={s,act,draw};}

/* ================= MISIONES ================= */
function stepDone(){S.pts.push(Math.max(S.m.exam?0:2,10-4*S.wrong));S.wrong=0;S.i++;hud();
 if(S.i>=S.m.steps.length)return finish();
 const nx=S.m.steps[S.i],pv=S.m.steps[S.i-1];if(nx.ev==="smoke"&&smokeGroup)smokeGroup.visible=true;
 if(S.m.exam||(nx.hs===pv.hs&&nx.ty!=="visit"))return runStep(nx);
 $("dlg").style.display="none";S.open=false;toast("Siguiente: "+nx.g,5200);}
function foundHaz(id){if(S.found.has(id))return toast("Ese riesgo ya lo habías señalado.",1800);const h=HAZ.find(x=>x.id===id);S.found.add(id);S.i=S.found.size;hud();
 openDlg(ROOMS[h.r].n+" · riesgo "+S.found.size+" de "+HAZ.length,h.n,true);$("dB").appendChild(el("p",null,h.t));$("dB").appendChild(note("","Qué se hace",h.a));
 foot(S.found.size===HAZ.length?"Terminar":"Seguir buscando",()=>{$("dlg").style.display="none";S.open=false;if(S.found.size===HAZ.length)finish();},true);}
function finish(){const m=S.m;let tot,max;if(m.hunt){tot=S.found.size*10;max=HAZ.length*10;}else{tot=S.pts.reduce((a,b)=>a+b,0);max=m.steps.length*10;}const pc=Math.round(tot/max*100);
 if(!(SAVE.best[m.id]>=pc)){SAVE.best[m.id]=pc;persist();}
 if(smokeGroup)smokeGroup.visible=false;if(hazGroup)hazGroup.visible=false;S.m=null;hud();hint();
 openDlg(m.k,m.n+": "+pc+" %",true);const B=$("dB");
 B.appendChild(el("p",null,tot+" de "+max+" puntos. "+(m.hunt?"Cada riesgo localizado vale 10 puntos.":m.exam?"Cada pregunta tenía un solo intento.":"Cada paso vale 10 puntos y cada intento fallido resta 4.")));
 if(m.hunt){const miss=HAZ.filter(h=>!S.found.has(h.id));if(miss.length)B.appendChild(note("mis","Riesgos que no has localizado",miss.map(h=>h.n+" ("+ROOMS[h.r].n+")").join(" · ")));}
 B.appendChild(note(pc>=70?"":"mis",pc>=90?"Muy buen trabajo":pc>=70?"Misión superada":"Conviene repasar",pc>=70?"Has justificado las decisiones con las evidencias del supuesto.":"Vuelve a los bocadillos del bloque y repite la misión."));
 B.appendChild(el("p",null,"Resultado orientativo de práctica. No es una nota oficial ni una acreditación profesional."));
 foot("Seguir explorando",closeDlg);foot("Volver al menú",()=>{closeDlg();showMenu();},true);}
function startMission(m){S.m=m;S.i=0;S.wrong=0;S.pts=[];S.found=new Set();if(smokeGroup)smokeGroup.visible=false;if(hazGroup)hazGroup.visible=!!m.hunt;
 if(m.exam){const bank=[];MISSIONS.forEach(x=>x.steps.forEach(s=>{if(s.ty==="q"&&!x.exam)bank.push({ty:"q",hs:null,g:s.g,q:s.q,o:s.o});}));m.steps=shuffle(bank).slice(0,10);}
 $("menu").style.display="none";goRoom("corr",true);hud();hint();
 if(m.exam)runStep(m.steps[0]);else if(m.hunt)toast("Caza de riesgos. Hay "+HAZ.length+" situaciones de riesgo repartidas por el centro. Haz clic sobre cada una. No hay marcadores.",7000);else toast(m.n+". Primer paso: "+m.steps[0].g,6000);}
function hud(){const n=Object.keys(HS).length;
 if(S.m){$("modoL").textContent=S.m.n;$("modoV").textContent=S.m.hunt?S.found.size+" / "+HAZ.length+" riesgos":"Paso "+Math.min(S.i+1,S.m.steps.length)+" / "+S.m.steps.length;}
 else{$("modoL").textContent="Exploración";$("modoV").textContent=S.seen.size+" / "+n+" puntos";}
 const M=$("mis");if(S.m&&!S.m.exam){M.style.display="block";$("misT").textContent=S.m.n;const L=$("misL");L.textContent="";
  if(S.m.hunt){HAZ.forEach(h=>L.appendChild(el("li",S.found.has(h.id)?"done":"",S.found.has(h.id)?h.n:"Riesgo sin localizar")));const b=el("button","btn","Terminar inspección");b.style.marginTop="8px";b.onclick=finish;L.appendChild(b);}
  else S.m.steps.forEach((s,i)=>{const li=el("li",i<S.i?"done":i===S.i?"cur":"",s.g);L.appendChild(li);if(i===S.i)setTimeout(()=>li.scrollIntoView({block:"nearest"}),0);});}else M.style.display="none";}
function showMenu(){const C=$("cards");C.textContent="";
 MISSIONS.forEach(m=>{const b=el("button","card"+(m.id==="m7"||m.id==="m8"?" saf":""));b.appendChild(el("span","k",m.k));b.appendChild(el("h3",null,m.n));b.appendChild(el("p",null,m.d));b.appendChild(el("span","best",SAVE.best[m.id]!=null?"Mejor resultado: "+SAVE.best[m.id]+" %":(m.exam?"10 preguntas":m.hunt?HAZ.length+" riesgos":m.steps.length+" pasos")));b.onclick=()=>startMission(m);C.appendChild(b);});
 const f=el("button","card free");f.appendChild(el("span","k","Sin puntuación"));f.appendChild(el("h3",null,"Exploración libre"));f.appendChild(el("p",null,"Pasea por las ocho zonas, habla con el personal y abre los "+Object.keys(HS).length+" bocadillos con las figuras del manual."));f.appendChild(el("span","best",S.seen.size+" de "+Object.keys(HS).length+" puntos visitados"));
 f.onclick=()=>{S.m=null;if(smokeGroup)smokeGroup.visible=false;if(hazGroup)hazGroup.visible=false;$("menu").style.display="none";hud();hint();toast("Exploración libre. Empieza por la taquilla de Acceso y medios: sin el EPI de cada puerta no podrás entrar en las salas.",6000);};C.appendChild(f);
 $("dlg").style.display="none";S.open=false;$("menu").style.display="block";}
$("bMenu").onclick=showMenu;
$("bReset").onclick=()=>{SAVE={best:{},seen:[],epi:[]};S.seen=new Set();S.epi=new Set();persist();epiBar();showMenu();hud();};
$("bLista").onclick=()=>{if(hunting())return toast("En la caza de riesgos no hay lista: tienes que encontrarlos mirando.",3000);const r=roomAt(P.x,P.z);openDlg(ROOMS[r].n,"Puntos de esta zona");const O=$("dO"),tg=targetId();let n=0;
 for(const id in HS)if(HS[id].r===r){n++;const b=el("button",id===tg?"sel":S.seen.has(id)?"ok":"",HS[id].n+(id===tg?"  ·  paso de la misión":""));b.onclick=()=>{$("dlg").style.display="none";S.open=false;openHS(id);};O.appendChild(b);}
 if(!n)$("dB").appendChild(el("p",null,"En esta zona no hay puntos informativos. Usa «Ir a…» para cambiar de sala."));foot("Cerrar",closeDlg,true);};
(function(){const s=$("ira");for(const r in ROOMS){const o=el("option",null,ROOMS[r].n);o.value=r;s.appendChild(o);}s.onchange=()=>{if(s.value&&goRoom(s.value)&&S.open&&!(S.m&&S.m.exam))closeDlg();s.value="";s.blur();};})();

/* ================= ARRANQUE ================= */
function boot(){if(boot.done)return;boot.done=true;
 try{if(window.THREE)build3D();}catch(e){has3D=false;console.error(e);}
 if(!has3D){$("cross").style.display="none";toast("Este dispositivo no puede mostrar la vista 3D. Puedes hacer las misiones con «Ir a…» y «Puntos de la zona».",9000);}
 hud();epiBar();requestAnimationFrame(frame);}
showMenu();setTimeout(boot,1500);
try{document.fonts.load("600 40px 'Barlow Condensed'").then(boot,boot);}catch(e){boot();}
