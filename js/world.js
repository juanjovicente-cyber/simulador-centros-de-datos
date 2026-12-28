"use strict";
/* ================= MUNDO 3D: salas, equipos con fotos del manual, personas ================= */
const P={x:2,z:0,yaw:-Math.PI/2,pitch:0};
const colliders=[],hsSprites={},hazPick=[],npcObjs=[];
let renderer=null,scene=null,camera=null,smokeGroup=null,hazGroup=null,has3D=false;

/* Pictogramas de EPI: se usan en las señales de las puertas y en la barra inferior */
function epiGlyph(g,id,cx,cy,s){g.save();g.translate(cx,cy);g.scale(s/100,s/100);g.fillStyle="#fff";g.strokeStyle="#fff";g.lineWidth=7;g.lineCap="round";g.lineJoin="round";
 const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
 if(id==="casco"){g.beginPath();g.arc(0,6,30,Math.PI,0);g.closePath();g.fill();rr(-38,6,76,9,4);g.fill();g.fillStyle="rgba(0,0,0,.25)";g.fillRect(-3,-24,6,30);}
 else if(id==="gafas"){rr(-36,-12,30,24,8);g.stroke();rr(6,-12,30,24,8);g.stroke();g.beginPath();g.moveTo(-6,-4);g.lineTo(6,-4);g.stroke();}
 else if(id==="auditiva"){g.beginPath();g.arc(0,2,27,Math.PI*1.05,Math.PI*1.95);g.stroke();rr(-38,-2,17,30,7);g.fill();rr(21,-2,17,30,7);g.fill();}
 else if(id==="calzado"){g.beginPath();g.moveTo(-20,-30);g.lineTo(2,-30);g.lineTo(4,-4);g.quadraticCurveTo(34,0,36,18);g.lineTo(36,26);g.lineTo(-24,26);g.closePath();g.fill();g.fillStyle="rgba(0,0,0,.3)";g.fillRect(-24,19,60,4);}
 else if(id==="gaisl"||id==="gmec"){rr(-17,-6,34,36,8);g.fill();for(let i=0;i<4;i++){rr(-17+i*9,-32,7,30,3.5);g.fill();}g.save();g.rotate(-0.7);rr(-33,-4,9,24,4);g.fill();g.restore();if(id==="gaisl"){g.fillStyle="#f2c230";g.beginPath();g.moveTo(3,2);g.lineTo(-7,15);g.lineTo(0,15);g.lineTo(-4,27);g.lineTo(8,11);g.lineTo(1,11);g.closePath();g.fill();}}
 else if(id==="pantalla"){g.beginPath();g.arc(0,-8,27,Math.PI,0);g.closePath();g.fill();g.globalAlpha=0.6;rr(-25,-6,50,38,10);g.fill();g.globalAlpha=1;rr(-25,-6,50,38,10);g.lineWidth=4;g.stroke();}
 else if(id==="ropa"){g.beginPath();g.moveTo(-12,-30);g.lineTo(12,-30);g.lineTo(36,-16);g.lineTo(27,4);g.lineTo(18,-2);g.lineTo(18,30);g.lineTo(-18,30);g.lineTo(-18,-2);g.lineTo(-27,4);g.lineTo(-36,-16);g.closePath();g.fill();g.fillStyle="rgba(0,0,0,.28)";g.fillRect(-18,6,36,6);g.fillRect(-1.5,-30,3,60);}
 g.restore();}
function epiSign(g,id,cx,cy,r){g.fillStyle="#1b62b5";g.beginPath();g.arc(cx,cy,r,0,7);g.fill();g.strokeStyle="#fff";g.lineWidth=r*0.07;g.beginPath();g.arc(cx,cy,r*0.93,0,7);g.stroke();epiGlyph(g,id,cx,cy,r*1.25);}
function warnTri(g,cx,cy,r){g.fillStyle="#f6c915";g.strokeStyle="#111";g.lineWidth=r*0.1;g.lineJoin="round";g.beginPath();g.moveTo(cx,cy-r);g.lineTo(cx+r*0.95,cy+r*0.7);g.lineTo(cx-r*0.95,cy+r*0.7);g.closePath();g.fill();g.stroke();g.fillStyle="#111";g.beginPath();g.moveTo(cx+r*0.12,cy-r*0.5);g.lineTo(cx-r*0.28,cy+r*0.12);g.lineTo(cx,cy+r*0.12);g.lineTo(cx-r*0.14,cy+r*0.55);g.lineTo(cx+r*0.3,cy-r*0.08);g.lineTo(cx+r*0.02,cy-r*0.08);g.closePath();g.fill();}

function build3D(){
 const cvEl=document.getElementById("view");
 renderer=new THREE.WebGLRenderer({canvas:cvEl,antialias:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
 scene=new THREE.Scene();scene.background=new THREE.Color(0xa8c4d8);
 camera=new THREE.PerspectiveCamera(66,1,0.08,90);camera.rotation.order="YXZ";
 scene.add(new THREE.AmbientLight(0xffffff,0.56));
 scene.add(new THREE.HemisphereLight(0xf2f6fa,0x6a6f72,0.22));
 [[4,7],[13,7],[22,7],[33,7],[6,-7],[15,-7],[24,-7],[34,-7],[10,0],[30,0]].forEach(p=>{const l=new THREE.PointLight(0xfff6e6,0.36,15,1.6);l.position.set(p[0],2.85,p[1]);scene.add(l);});
 const FF="'Barlow Condensed','Arial Narrow',Arial,sans-serif";
 /* ---------- materiales y texturas ---------- */
 const mats={};
 const mat=(c,o)=>{const k=c+(o?JSON.stringify(o):"");return mats[k]||(mats[k]=new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})));};
 function cv(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");draw(g,w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;}
 const ptc={};
 function ptex(n){if(ptc[n])return ptc[n];const t=new THREE.Texture();t.anisotropy=8;const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;};im.src=TEX[n];return ptc[n]=t;}
 function speck(g,w,h,n,a){for(let i=0;i<n;i++){const v=Math.random()<0.5?255:0;g.fillStyle="rgba("+v+","+v+","+v+","+(Math.random()*a)+")";const s=1+Math.random()*2.5;g.fillRect(Math.random()*w,Math.random()*h,s,s);}}
 function txt(g,t,x,y,fs,col,al,maxw){g.fillStyle=col||"#111";g.textAlign=al||"center";g.textBaseline="middle";let f=fs;g.font="600 "+f+"px "+FF;if(maxw){const m=g.measureText(t).width;if(m>maxw){f*=maxw/m;g.font="600 "+f+"px "+FF;}}g.fillText(t,x,y);}
 function tex(lines,o){o=Object.assign({w:256,h:128,bg:"#f2c230",fg:"#16130a",fs:44},o||{});return cv(o.w,o.h,(g,w,h)=>{g.fillStyle=o.bg;g.fillRect(0,0,w,h);if(o.border){g.strokeStyle=o.border;g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);}lines=[].concat(lines);lines.forEach((t,i)=>txt(g,t,w/2,h/2+(i-(lines.length-1)/2)*o.fs*0.95,i?o.fs*0.6:o.fs,o.fg,"center",w-28));if(o.draw)o.draw(g,w,h);});}
 function box(x0,x1,y0,y1,z0,z1,c,o){o=o||{};const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),o.mat||(o.basic?new THREE.MeshBasicMaterial({color:c}):mat(c,o.m)));m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);(o.g||scene).add(m);if(o.col)colliders.push({x0,x1,z0,z1});return m;}
 function plane(t,x,y,z,ry,w,h,o){o=o||{};const geo=new THREE.PlaneGeometry(w,h);if(o.uv){const a=geo.attributes.uv,u=o.uv;a.setXY(0,u[0],u[3]);a.setXY(1,u[1],u[3]);a.setXY(2,u[0],u[2]);a.setXY(3,u[1],u[2]);}
  const M=o.basic?THREE.MeshBasicMaterial:THREE.MeshLambertMaterial;const m=new THREE.Mesh(geo,new M({map:t,transparent:!!o.tr,alphaTest:o.at||0,side:o.ds?THREE.DoubleSide:THREE.FrontSide,depthWrite:o.dw!==false}));m.position.set(x,y,z);m.rotation.y=ry;(o.g||scene).add(m);return m;}
 const label=(t,x,y,z,ry,w,h,o)=>plane(tex(t,o),x,y,z,ry,w,h,{basic:true});
 function cyl(r1,r2,h,c,x,y,z,o){o=o||{};const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,o.seg||16),o.mat||mat(c,o.m));m.position.set(x,y,z);if(o.rx)m.rotation.x=o.rx;if(o.rz)m.rotation.z=o.rz;(o.g||scene).add(m);return m;}
 const shT=cv(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);const gr=g.createRadialGradient(64,64,10,64,64,62);gr.addColorStop(0,"rgba(0,0,0,.55)");gr.addColorStop(0.6,"rgba(0,0,0,.34)");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(0,0,w,h);});
 function shadow(x0,x1,z0,z1,m){m=m==null?0.45:m;const s=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0+m*2,z1-z0+m*2),new THREE.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false}));s.rotation.x=-Math.PI/2;s.position.set((x0+x1)/2,0.006,(z0+z1)/2);scene.add(s);}
 /* ---------- suelos, techo y muros ---------- */
 const H=3.2;
 function floorT(base,joint){return cv(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);speck(g,w,h,5200,0.07);for(let i=0;i<14;i++){const r=g.createRadialGradient(Math.random()*w,Math.random()*h,2,Math.random()*w,Math.random()*h,90+Math.random()*90);r.addColorStop(0,"rgba(255,255,255,.05)");r.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=r;g.fillRect(0,0,w,h);}if(joint){g.strokeStyle="rgba(0,0,0,.22)";g.lineWidth=2;g.strokeRect(0,0,w,h);}});}
 const fConc=floorT("#989c9b",true),fEpoxy=floorT("#7f8a86",true),fDark=floorT("#868a84",true);
 const fTile=cv(512,512,(g,w,h)=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){const v=198+Math.floor(Math.random()*10);g.fillStyle="rgb("+v+","+(v+2)+","+(v+3)+")";g.fillRect(i*256,j*256,256,256);g.strokeStyle="#7d858a";g.lineWidth=3;g.strokeRect(i*256+1,j*256+1,254,254);if(i===j){g.fillStyle="rgba(40,48,54,.55)";for(let a=28;a<236;a+=16)for(let b=28;b<236;b+=16){g.beginPath();g.arc(i*256+a,j*256+b,3.2,0,7);g.fill();}}}speck(g,w,h,2500,0.05);});
 function floor(x0,x1,z0,z1,T,rep){const t=T.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set((x1-x0)/rep,(z1-z0)/rep);const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),new THREE.MeshPhongMaterial({map:t,shininess:38,specular:0x2a2a2a}));m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,0,(z0+z1)/2);scene.add(m);}
 floor(0,40,-2,2,fConc,2.4);floor(0,8,2,12,fConc,2.4);floor(8,18,2,12,fEpoxy,2.4);floor(18,26,2,12,fConc,2.4);floor(26,40,2,12,fConc,2.4);
 floor(0,12,-12,-2,fDark,2.4);floor(12,18,-12,-2,fDark,2.4);floor(18,40,-12,-2,fTile,1.2);
 const fOut=cv(256,256,(g,w,h)=>{g.fillStyle="#6f7772";g.fillRect(0,0,w,h);speck(g,w,h,4200,0.12);});floor(40,46,-4,4,fOut,2);
 const cT=cv(256,256,(g,w,h)=>{g.fillStyle="#c9ced1";g.fillRect(0,0,w,h);speck(g,w,h,900,0.05);g.strokeStyle="#9aa2a7";g.lineWidth=3;g.strokeRect(0,0,w,h);});cT.wrapS=cT.wrapT=THREE.RepeatWrapping;cT.repeat.set(40/1.2,24/1.2);
 const ce=new THREE.Mesh(new THREE.PlaneGeometry(40,24),new THREE.MeshLambertMaterial({map:cT}));ce.rotation.x=Math.PI/2;ce.position.set(20,H,0);scene.add(ce);
 for(let x=3;x<40;x+=5)for(const z of [0,5,9.5,-5,-9.5]){box(x-0.6,x+0.6,H-0.04,H-0.005,z-0.15,z+0.15,0xffffff,{basic:true});box(x-0.66,x+0.66,H-0.06,H-0.035,z-0.2,z+0.2,0x8f979c);}
 const wT=cv(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#bfc5c7");gr.addColorStop(0.1,"#d6dadb");gr.addColorStop(0.8,"#cfd4d5");gr.addColorStop(1,"#a9b0b3");g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle="#5f6f7c";g.fillRect(0,h*0.62,w,h*0.045);g.fillStyle="#4a5056";g.fillRect(0,h*0.965,w,h*0.035);});
 const wM=new THREE.MeshLambertMaterial({map:wT}),lM=mat(0xd0d5d6);
 function wallH(z,x0,x1,gaps){let a=x0;(gaps||[]).concat([[x1,x1]]).forEach(g=>{if(g[0]>a)box(a,g[0],0,H,z-0.1,z+0.1,0,{col:true,mat:wM});if(g[1]>g[0]){box(g[0],g[1],2.3,H,z-0.1,z+0.1,0,{mat:lM});box(g[0]-0.06,g[0],0,2.3,z-0.13,z+0.13,0x4b5258);box(g[1],g[1]+0.06,0,2.3,z-0.13,z+0.13,0x4b5258);box(g[0]-0.06,g[1]+0.06,2.3,2.36,z-0.13,z+0.13,0x4b5258);}a=g[1];});}
 function wallV(x,z0,z1,gaps){let a=z0;(gaps||[]).concat([[z1,z1]]).forEach(g=>{if(g[0]>a)box(x-0.1,x+0.1,0,H,a,g[0],0,{col:true,mat:wM});if(g[1]>g[0])box(x-0.1,x+0.1,2.3,H,g[0],g[1],0,{mat:lM});a=g[1];});}
 wallH(12,0,40);wallH(-12,0,40);wallV(0,-12,12);wallV(40,-12,12,[[-1,1]]);
 wallH(2,0,40,[[3,5],[12,14],[21,23],[32,34]]);wallH(-2,0,40,[[5,7],[14,16],[28,30]]);
 wallV(8,2,12);wallV(18,2,12);wallV(26,2,12);wallV(12,-12,-2);wallV(18,-12,-2);
 /* bandejas de cables y tuberías del pasillo */
 box(0.2,39.8,2.78,2.82,0.9,1.4,0x9aa1a6);box(0.2,39.8,2.82,2.9,0.95,1.08,0x1b1b1b);box(0.2,39.8,2.82,2.88,1.12,1.2,0x2b62b0);box(0.2,39.8,2.82,2.87,1.24,1.32,0xd9822b);
 for(let x=1;x<40;x+=2.5)box(x-0.02,x+0.02,2.82,H,0.88,0.92,0x8c9499);
 cyl(0.06,0.06,39.6,0xb33a2e,20,2.95,-1.5,{rz:Math.PI/2});
 /* extintores y luces de emergencia */
 [[10,1.88,Math.PI],[25,-1.88,0],[36,1.88,Math.PI]].forEach(e=>{cyl(0.08,0.08,0.5,0xc0261c,e[0],0.95,e[1]*0.955);cyl(0.03,0.03,0.12,0x222222,e[0],1.26,e[1]*0.955);plane(cv(64,64,(g)=>{g.fillStyle="#c0261c";g.fillRect(0,0,64,64);g.fillStyle="#fff";g.fillRect(24,12,16,34);g.fillRect(18,8,28,8);}),e[0],1.75,e[1]*0.994,e[2],0.22,0.22,{basic:true});});
 /* exterior */
 [[40,46,3.9,4.1],[40,46,-4.1,-3.9],[45.9,46.1,-4,4]].forEach(f=>{box(f[0],f[1],0,1.6,f[2],f[3],0x4f6a58,{col:true,m:{transparent:true,opacity:0.55}});});
 cyl(0.04,0.04,2.6,0x5b6468,45.2,1.3,0);plane(ptex("reunion"),45.14,2.0,0,-Math.PI/2,0.95,1.26,{basic:true});
 label(["SALIDA V-55"],39.88,2.65,0,-Math.PI/2,1.9,0.5,{w:512,h:128,bg:"#1e8f4d",fg:"#fff",fs:70});
 /* rótulos y señales de obligación de cada puerta */
 function doorSign(t,x,north,room,warn){const zz=north?1.885:-1.885,ry=north?Math.PI:0;
  label(t,x,2.72,zz,ry,1.9,0.5,{w:512,h:134,bg:"#22303c",fg:"#eef2f5",fs:58,border:"#56c7dc"});
  const need=ACCESS[room]||[];if(!need.length&&!warn)return;const n=need.length+(warn?1:0);
  const T=cv(128*n,128,(g,w,h)=>{g.fillStyle="#f4f5f5";g.fillRect(0,0,w,h);let i=0;if(warn){warnTri(g,64,68,50);i=1;}need.forEach((id,k)=>epiSign(g,id,64+(k+i)*128,64,54));});
  const sx=north?x+1.55+n*0.14:x-1.55-n*0.14;plane(T,sx,1.72,zz,ry,0.28*n,0.28,{basic:true});}
 doorSign(["ACCESO Y MEDIOS"],4,true,"acc");doorSign(["CENTRO DE TRANSFORMACIÓN CT-01"],13,true,"ct",true);doorSign(["SALA BT · QGBT-01"],22,true,"bt",true);doorSign(["SAI-02 · BATERÍAS"],33,true,"sai",true);
 doorSign(["GRUPO ELECTRÓGENO GE-01"],6,false,"ge",true);doorSign(["ALMACÉN DE RESIDUOS"],15,false,"res");doorSign(["SALA TI"],29,false,"ti");
 /* hojas de puerta abiertas (foto del manual) */
 function leaf(x,z0,z1,u0,u1,face){const pt=ptex("puerta");box(x-0.025,x+0.025,0,2.25,z0,z1,0x8f979c,{col:true});plane(pt,x+face*0.03,1.125,(z0+z1)/2,face>0?Math.PI/2:-Math.PI/2,z1-z0,2.25,{uv:[u0,u1,0.02,0.98]});}
 leaf(12.0,2.12,3.1,0.5,0.0,1);leaf(14.0,2.12,3.1,0.5,1.0,-1);leaf(32.0,2.12,3.1,0.5,0.0,1);leaf(34.0,2.12,3.1,0.5,1.0,-1);leaf(5.0,-3.1,-2.12,0.0,0.5,1);leaf(7.0,-3.1,-2.12,1.0,0.5,-1);
 /* armario genérico dibujado */
 function cabT(o){o=Object.assign({c:"#b9bfc2",w:256,h:512},o);return cv(o.w,o.h,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,"rgba(0,0,0,.10)");gr.addColorStop(0.12,"rgba(255,255,255,.06)");gr.addColorStop(0.9,"rgba(0,0,0,0)");gr.addColorStop(1,"rgba(0,0,0,.14)");g.fillStyle=o.c;g.fillRect(0,0,w,h);g.fillStyle=gr;g.fillRect(0,0,w,h);speck(g,w,h,500,0.04);
  g.strokeStyle="rgba(0,0,0,.35)";g.lineWidth=3;g.strokeRect(6,6,w-12,h-12);g.fillStyle="rgba(0,0,0,.55)";g.fillRect(0,h-22,w,22);
  if(o.vent){g.fillStyle="rgba(0,0,0,.5)";for(let y=h-110;y<h-40;y+=9)g.fillRect(w*0.2,y,w*0.6,4);}
  if(o.handle!==false){g.fillStyle="#17191b";g.fillRect(w-34,h*0.46,12,62);g.fillStyle="#7f878c";g.fillRect(w-31,h*0.46+26,6,10);}
  if(o.draw)o.draw(g,w,h);if(o.label){g.fillStyle=o.lbg||"#f4f5f5";g.fillRect(w*0.14,26,w*0.72,46);g.strokeStyle="#333";g.lineWidth=2;g.strokeRect(w*0.14,26,w*0.72,46);txt(g,o.label,w/2,50,36,o.lfg||"#111","center",w*0.66);}});}
 function cab(x0,x1,z0,z1,h,face,T,c){box(x0,x1,0,h,z0,z1,c||0xaeb4b7,{col:true});shadow(x0,x1,z0,z1);const cx=(x0+x1)/2,cz=(z0+z1)/2,e=0.006;
  if(face==="S")return plane(T,cx,h/2,z0-e,Math.PI,x1-x0,h);if(face==="N")return plane(T,cx,h/2,z1+e,0,x1-x0,h);if(face==="E")return plane(T,x1+e,h/2,cz,Math.PI/2,z1-z0,h);return plane(T,x0-e,h/2,cz,-Math.PI/2,z1-z0,h);}
 const lamp=(g,x,y,c)=>{g.fillStyle="#222";g.beginPath();g.arc(x,y,11,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(x,y,8,0,7);g.fill();g.fillStyle="rgba(255,255,255,.5)";g.beginPath();g.arc(x-2,y-3,3,0,7);g.fill();};
 const lcd=(g,x,y,w,h,lines,c)=>{g.fillStyle="#15181a";g.fillRect(x-6,y-6,w+12,h+12);g.fillStyle=c||"#1d4f66";g.fillRect(x,y,w,h);lines.forEach((t,i)=>txt(g,t,x+w/2,y+h*(i+0.5)/lines.length,h/lines.length*0.7,"#d9f4ff","center",w-8));};
 /* ---------- Acceso y medios ---------- */
 const lockT=cv(512,512,(g,w,h)=>{g.fillStyle="#2f5f86";g.fillRect(0,0,w,h);for(let i=0;i<4;i++){const x=i*128;g.fillStyle=i%2?"#33658e":"#2d5b80";g.fillRect(x+4,6,120,h-30);g.strokeStyle="rgba(0,0,0,.45)";g.lineWidth=3;g.strokeRect(x+4,6,120,h-30);g.fillStyle="rgba(0,0,0,.5)";for(let y=30;y<70;y+=9)g.fillRect(x+30,y,68,4);g.fillStyle="#d7dde1";g.fillRect(x+96,250,10,34);g.fillStyle="#f4f5f5";g.fillRect(x+34,96,60,30);txt(g,["CASCOS","GUANTES","PANTALLAS","ROPA"][i],x+64,111,17,"#111","center",54);}g.fillStyle="#1a1d20";g.fillRect(0,h-24,w,24);speck(g,w,h,700,0.04);});
 cab(0.2,0.85,8.3,11.0,2.0,"E",lockT,0x2f5f86);
 box(1.6,2.9,0.42,0.47,8.9,9.3,0x8a6a45,{col:true});box(1.65,1.7,0,0.42,8.95,9.25,0x3a3f43);box(2.8,2.85,0,0.42,8.95,9.25,0x3a3f43);
 const hm=new THREE.Mesh(new THREE.SphereGeometry(0.13,14,8,0,6.3,0,Math.PI/2),mat(0xf2c230));hm.position.set(1.9,0.47,9.1);scene.add(hm);box(2.3,2.62,0.47,0.52,9.0,9.2,0xe2552d);
 box(3,5.6,0.72,0.77,10.5,11.6,0xc7b08a,{col:true});[[3.06,10.56],[5.5,10.56],[3.06,11.5],[5.5,11.5]].forEach(p=>box(p[0],p[0]+0.05,0,0.72,p[1],p[1]+0.05,0x4a4f53));shadow(3,5.6,10.5,11.6,0.3);
 const planT=cv(512,360,(g,w,h)=>{g.fillStyle="#f7f8f6";g.fillRect(0,0,w,h);g.strokeStyle="#1b3c66";g.lineWidth=3;g.strokeRect(8,8,w-16,h-16);txt(g,"UNIFILAR · REV. 04",150,34,26,"#1b3c66");g.lineWidth=2.5;g.beginPath();g.moveTo(256,60);g.lineTo(256,110);g.stroke();g.strokeRect(236,110,40,34);g.beginPath();g.moveTo(256,144);g.lineTo(256,180);g.moveTo(90,180);g.lineTo(430,180);g.stroke();[110,200,310,410].forEach((x,i)=>{g.beginPath();g.moveTo(x,180);g.lineTo(x,215);g.lineTo(x+10,235);g.moveTo(x,240);g.lineTo(x,290);g.stroke();g.strokeRect(x-22,290,44,30);txt(g,["QS-A-01","SAI-02","QS-B-01","AUX"][i],x,305,14,"#1b3c66");});g.fillStyle="#b3261e";g.fillRect(400,20,96,26);txt(g,"VIGENTE",448,33,18,"#fff");});
 const pp=new THREE.Mesh(new THREE.PlaneGeometry(1.0,0.7),new THREE.MeshBasicMaterial({map:planT}));pp.rotation.x=-Math.PI/2;pp.position.set(3.75,0.775,11.02);scene.add(pp);
 box(4.5,5.0,0.77,0.79,10.85,11.2,0x2a2d30);box(4.5,5.0,0.79,1.1,11.2,11.22,0x2a2d30);plane(cv(128,80,(g)=>{g.fillStyle="#e8eef2";g.fillRect(0,0,128,80);txt(g,"OT-SIM-01",64,22,18,"#1b3c66");g.fillStyle="#9fb0bc";for(let y=38;y<74;y+=9)g.fillRect(10,y,108,4);}),4.75,0.95,11.198,Math.PI,0.46,0.28,{basic:true});
 label(["PLAN DE EMERGENCIA","Salida V-55 · Punto de reunión · 112"],7.88,1.6,7,-Math.PI/2,1.7,1.0,{w:512,h:300,bg:"#f3f6f8",fg:"#1e8f4d",fs:52,border:"#1e8f4d"});
 plane(cv(512,200,(g)=>{g.fillStyle="#f3f6f8";g.fillRect(0,0,512,200);warnTri(g,90,105,62);g.fillStyle="#d8342f";g.beginPath();g.arc(256,100,60,0,7);g.fill();g.fillStyle="#fff";g.beginPath();g.arc(256,100,44,0,7);g.fill();g.strokeStyle="#d8342f";g.lineWidth=13;g.beginPath();g.moveTo(222,66);g.lineTo(290,134);g.stroke();epiSign(g,"casco",420,100,60);}),0.115,1.6,5,Math.PI/2,1.8,0.7,{basic:true});
 /* ---------- CT-01 ---------- */
 const mtT=cv(384,768,(g,w,h)=>{g.fillStyle="#cdd0cd";g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,"rgba(0,0,0,.16)");gr.addColorStop(0.1,"rgba(255,255,255,.10)");gr.addColorStop(0.85,"rgba(0,0,0,0)");gr.addColorStop(1,"rgba(0,0,0,.18)");g.fillStyle=gr;g.fillRect(0,0,w,h);const gv=g.createLinearGradient(0,0,0,h);gv.addColorStop(0,"rgba(255,255,255,.10)");gv.addColorStop(1,"rgba(0,0,0,.10)");g.fillStyle=gv;g.fillRect(0,0,w,h);speck(g,w,h,1400,0.035);
  const door=(y0,y1)=>{g.strokeStyle="rgba(0,0,0,.42)";g.lineWidth=3;g.strokeRect(14,y0,w-28,y1-y0);g.strokeStyle="rgba(255,255,255,.35)";g.lineWidth=1.5;g.strokeRect(17,y0+3,w-34,y1-y0-6);};door(12,250);door(256,560);door(566,730);g.fillStyle="#16181a";g.fillRect(0,h-34,w,34);
  g.fillStyle="#1b1e21";g.fillRect(150,54,92,112);g.fillStyle="#3c4247";g.fillRect(158,62,76,72);const sg=g.createLinearGradient(158,62,234,134);sg.addColorStop(0,"#9fb3bd");sg.addColorStop(1,"#6d8490");g.fillStyle=sg;g.fillRect(164,68,64,56);g.fillStyle="#d9dcdc";[0,1,2].forEach(i=>g.fillRect(168+i*20,142,12,8));
  [150,200].forEach(x=>{g.fillStyle="#f3f4f2";g.fillRect(x,188,36,42);g.strokeStyle="#555";g.lineWidth=2;g.strokeRect(x,188,36,42);g.fillStyle="#2a2d30";g.fillRect(x+10,198,16,14);});
  g.fillStyle="#c8281f";g.fillRect(40,282,34,40);g.fillStyle="#fff";g.fillRect(46,290,22,5);g.fillRect(46,300,22,5);
  g.fillStyle="#0f1113";g.fillRect(48,360,40,150);g.fillStyle="#2a2e32";g.fillRect(56,372,24,104);g.fillStyle="#0f1113";g.fillRect(52,484,32,18);
  warnTri(g,170,452,34);g.fillStyle="#0f1113";g.fillRect(330,330,22,34);g.fillRect(330,470,22,34);
  g.fillStyle="#e2b616";g.fillRect(70,596,40,44);g.fillStyle="#111";g.fillRect(78,606,24,6);g.fillRect(78,618,24,6);g.fillStyle="#101214";g.fillRect(64,652,100,48);g.fillStyle="#2c3034";g.fillRect(72,660,84,22);
  [0,1,2].forEach(i=>{g.fillStyle="#222";g.beginPath();g.arc(236+i*36,620,13,0,7);g.fill();g.fillStyle="#ff6a3d";g.beginPath();g.arc(236+i*36,620,9,0,7);g.fill();});txt(g,"L1   L2   L3",272,652,18,"#222");txt(g,"PRESENCIA DE TENSIÓN",272,676,15,"#222");});
 for(let i=0;i<3;i++){cab(9+i*1.2,10.19+i*1.2,10.8,11.8,2.25,"S",mtT,0xc3c7c6);label(["MT-"+(i+1)+(i===0?" · LÍNEA":i===1?" · PROTECCIÓN":" · MEDIDA")],9.6+i*1.2,2.36,10.79,Math.PI,1.05,0.16,{w:512,h:78,bg:"#f4f5f5",fg:"#111",fs:50});}
 /* transformador seco en su cerramiento: foto del manual en el frente */
 const meshT=cv(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle="rgba(150,158,163,.95)";g.lineWidth=2;for(let i=0;i<=w;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i);g.stroke();}g.lineWidth=12;g.strokeRect(0,0,w,h);});
 plane(ptex("trafo"),15.5,1.3,7.6,Math.PI,2.97,2.6);plane(ptex("trafo"),15.5,1.3,7.64,0,2.97,2.6);
 [[14.015,1],[16.985,-1]].forEach(s=>{const m=plane(meshT,s[0],1.3,9.7,Math.PI/2,4.2,2.6,{tr:true,ds:true,dw:false,basic:true});});
 colliders.push({x0:13.95,x1:17.05,z0:7.55,z1:11.9});
 box(14.5,16.5,0,0.3,9.2,10.4,0x33383b);for(let i=0;i<3;i++)cyl(0.3,0.3,1.25,0x7a2d1e,14.85+i*0.65,1.0,9.8,{seg:20});box(14.45,16.55,1.62,1.82,9.45,10.15,0x2b3033);box(14.45,16.55,0.3,0.42,9.45,10.15,0x2b3033);
 for(let i=0;i<3;i++)cyl(0.035,0.035,1.3,0x1a1a1a,15.0+i*0.5,2.5,9.8);shadow(14,17,7.6,11.8,0.2);
 label(["TR-01 · 1.000 kVA","20 kV / 400 V"],16.62,0.24,7.585,Math.PI,0.6,0.28,{w:256,h:124,bg:"#f4f5f5",fg:"#111",fs:40,border:"#333"});
 plane(cv(256,170,(g,w,h)=>{g.fillStyle="#4a5055";g.fillRect(0,0,w,h);g.fillStyle="#14181b";for(let y=12;y<h-8;y+=20)g.fillRect(12,y,w-24,11);g.strokeStyle="#2b3033";g.lineWidth=6;g.strokeRect(3,3,w-6,h-6);}),17.885,1.25,4.7,-Math.PI/2,1.5,1.0);
 const cart=cv(128,128,(g,w,h)=>{g.fillStyle="#b08d5b";g.fillRect(0,0,w,h);speck(g,w,h,500,0.08);g.fillStyle="#c9b58c";g.fillRect(0,54,w,18);g.strokeStyle="rgba(0,0,0,.3)";g.strokeRect(1,1,w-2,h-2);});const cartM=new THREE.MeshLambertMaterial({map:cart});
 box(17.1,17.78,0,0.55,4.05,4.85,0,{col:true,mat:cartM});box(17.15,17.78,0.55,1.05,4.25,5.25,0,{mat:cartM});box(17.1,17.78,0,0.5,4.9,5.55,0,{col:true,mat:cartM});shadow(17.1,17.8,4.05,5.55,0.25);
 label(["V-02"],17.87,2.0,4.7,-Math.PI/2,0.5,0.2,{w:256,h:100,bg:"#f4f5f5",fg:"#111",fs:70});
 const hatch=cv(256,64,(g,w,h)=>{g.fillStyle="#e8c21c";g.fillRect(0,0,w,h);g.fillStyle="#1b1b1b";for(let x=-64;x<w;x+=64){g.beginPath();g.moveTo(x,h);g.lineTo(x+32,h);g.lineTo(x+96,0);g.lineTo(x+64,0);g.fill();}});
 function mark(x0,x1,z0,z1,alongX){const t=hatch.clone();t.needsUpdate=true;t.wrapS=THREE.RepeatWrapping;const L=alongX?x1-x0:z1-z0;t.repeat.set(L/0.6,1);const m=new THREE.Mesh(new THREE.PlaneGeometry(L,alongX?z1-z0:x1-x0),new THREE.MeshBasicMaterial({map:t}));m.rotation.x=-Math.PI/2;if(!alongX)m.rotation.z=Math.PI/2;m.position.set((x0+x1)/2,0.004,(z0+z1)/2);scene.add(m);}
 mark(8.6,13.4,9.55,9.67,true);mark(13.2,17.6,6.85,6.97,true);
 /* ---------- Sala BT ---------- */
 box(19,24,0,2.2,10.9,11.8,0xa9adab,{col:true});plane(ptex("qgbt"),21.5,1.1,10.894,Math.PI,5,2.2);shadow(19,24,10.9,11.8);
 label(["QGBT-01 · CUADRO GENERAL DE BAJA TENSIÓN"],21.5,2.32,10.89,Math.PI,2.6,0.18,{w:1024,h:72,bg:"#f4f5f5",fg:"#111",fs:50});mark(18.6,24.4,9.65,9.77,true);
 cab(18.2,18.95,5,6.5,2.1,"E",cabT({w:384,vent:true,label:"ATS-01",draw:(g,w,h)=>{lcd(g,70,110,120,70,["RED  400 V","GRUPO  0 V"]);lamp(g,240,125,"#3ecf6a");lamp(g,280,125,"#555");txt(g,"RED",240,152,16,"#222");txt(g,"GRUPO",284,152,16,"#222");g.strokeStyle="#1d1f21";g.lineWidth=5;g.beginPath();g.moveTo(110,230);g.lineTo(110,290);g.lineTo(190,330);g.moveTo(270,230);g.lineTo(270,290);g.moveTo(190,330);g.lineTo(190,390);g.stroke();g.fillStyle="#17191b";g.beginPath();g.arc(190,270,24,0,7);g.fill();g.fillStyle="#b9bfc2";g.fillRect(170,266,26,8);}}));
 plane(ptex("tierra"),25.885,1.0,7,-Math.PI/2,1.6,0.15);label(["BORNE PRINCIPAL DE TIERRA"],25.885,1.3,7,-Math.PI/2,1.4,0.2,{w:512,h:76,bg:"#3c8f3a",fg:"#f7e64a",fs:44});
 cab(24.9,25.8,3.2,4.0,1.9,"N",cabT({vent:true,label:"BAT. COND.",draw:(g)=>{lcd(g,60,110,110,60,["cos φ 0,98"]);}}));
 /* ---------- Sala SAI y baterías ---------- */
 box(27,30,0,2.0,10.9,11.8,0x55585a,{col:true});plane(ptex("sai"),28.5,1.0,10.894,Math.PI,3,2.0);shadow(27,30,10.9,11.8);
 label(["SAI-02 · 200 kVA"],28.5,2.1,10.89,Math.PI,1.3,0.17,{w:512,h:70,bg:"#f4f5f5",fg:"#111",fs:52});
 label(["AVISO","VENTILADOR"],29.8,1.52,10.887,Math.PI,0.24,0.15,{w:256,h:160,bg:"#2a1c05",fg:"#f2c230",fs:60,border:"#f2c230"});
 cab(30.5,31.6,10.9,11.8,2.0,"S",cabT({c:"#5b5f62",vent:true,label:"BYPASS SAI-02",draw:(g,w,h)=>{g.fillStyle="#17191b";g.beginPath();g.arc(128,200,34,0,7);g.fill();g.fillStyle="#d7dde1";g.fillRect(120,172,16,40);txt(g,"NORMAL",60,160,16,"#eee");txt(g,"BYPASS",200,160,16,"#eee");lamp(g,128,280,"#3ecf6a");}}),0x5b5f62);
 const vt=ptex("batcab");vt.wrapS=THREE.RepeatWrapping;vt.repeat.set(2,1);
 box(34,39,0,2.0,10.75,11.75,0x6f7376,{col:true});plane(vt,36.5,1.0,10.744,Math.PI,5,2.0);shadow(34,39,10.75,11.75);
 label(["BAT-02 · VRLA"],36.5,2.1,10.74,Math.PI,1.2,0.17,{w:512,h:74,bg:"#f4f5f5",fg:"#111",fs:54});mark(33.6,39.4,9.55,9.67,true);
 box(39.1,39.8,0,2.0,4.4,6.8,0x1b1d1f,{col:true});plane(ptex("lib"),39.094,1.0,5.6,-Math.PI/2,2.4,2.0);shadow(39.1,39.8,4.4,6.8);
 label(["LIB-54 · ION-LITIO"],39.09,2.1,5.6,-Math.PI/2,1.2,0.17,{w:512,h:74,bg:"#f4f5f5",fg:"#111",fs:54});
 label(["FUERA DE USO","Módulo golpeado"],39.085,0.82,5.0,-Math.PI/2,0.42,0.22,{w:256,h:134,bg:"#d8342f",fg:"#fff",fs:42,border:"#fff"});
 plane(cv(256,128,(g,w,h)=>{g.fillStyle="#4a5055";g.fillRect(0,0,w,h);g.fillStyle="#14181b";for(let y=12;y<h-8;y+=18)g.fillRect(12,y,w-24,10);}),39.885,2.6,9,-Math.PI/2,1.2,0.5);
 smokeGroup=new THREE.Group();for(let i=0;i<11;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(0.28+Math.random()*0.3,8,6),new THREE.MeshBasicMaterial({color:0xb4b8ba,transparent:true,opacity:0.3,depthWrite:false}));s.position.set(38.8-Math.random()*0.7,0.7+i*0.22,5.2+(Math.random()-0.5)*1.2);s.userData.b=s.position.y;smokeGroup.add(s);}smokeGroup.visible=false;scene.add(smokeGroup);
 /* ---------- Grupo electrógeno: foto recortada en ambos costados ---------- */
 const gt=ptex("grupo"),GL=4.7,GH=GL*502/869,gx=5.5;
 plane(gt,gx,GH/2,-7.72,0,GL,GH,{tr:true,at:0.5});plane(gt,gx,GH/2,-8.88,Math.PI,GL,GH,{tr:true,at:0.5,uv:[1,0,0,1]});
 box(3.2,7.82,0.04,0.42,-8.86,-7.74,0x101214,{col:true});box(3.35,3.95,0.42,2.2,-8.84,-7.76,0x131516);box(4.0,6.05,0.42,1.55,-8.8,-7.8,0x1d4c94);box(6.05,6.95,0.42,1.4,-8.8,-7.8,0x1a4388);box(7.0,7.6,0.5,2.0,-8.8,-7.8,0xb8bcbd);
 cyl(0.09,0.09,1.9,0x9aa0a4,5.72,2.3,-8.3);box(3.2,7.82,0.0,0.04,-8.9,-7.7,0x0c0d0e);shadow(3.2,7.82,-8.9,-7.7,0.5);colliders.push({x0:3.15,x1:7.87,z0:-8.95,z1:-7.65});
 label(["GE-01 · 750 kVA / 600 kW"],5.5,0.22,-7.715,0,1.3,0.16,{w:512,h:64,bg:"#f4f5f5",fg:"#111",fs:44});mark(2.6,8.4,-7.1,-6.98,true);
 cab(9,9.9,-11.8,-11.1,1.9,"N",cabT({label:"GE-01 · MANDO",draw:(g)=>{lamp(g,60,330,"#3ecf6a");lamp(g,100,330,"#555");txt(g,"AUTO",80,360,18,"#222");}}),0xb8bcbd);plane(ptex("gectrl"),9.38,1.25,-11.088,0,0.36,0.65);
 cab(2,2.9,-11.8,-11.2,1.3,"N",cabT({h:384,vent:true,label:"CARGADOR",draw:(g)=>{lcd(g,70,100,110,54,["27,2 V"]);lamp(g,128,200,"#3ecf6a");}}),0x9aa1a5);
 box(3.05,3.6,0,0.3,-11.75,-11.35,0x23272a,{col:true});box(3.12,3.2,0.3,0.36,-11.6,-11.5,0xb3261e);box(3.45,3.53,0.3,0.36,-11.6,-11.5,0x1d4c94);
 box(9.3,11.7,0,0.4,-6.25,-6.1,0xe2bd1e,{col:true});box(9.3,11.7,0,0.4,-3.9,-3.75,0xe2bd1e,{col:true});box(9.3,9.45,0,0.4,-6.1,-3.9,0xe2bd1e,{col:true});box(11.55,11.7,0,0.4,-6.1,-3.9,0xe2bd1e,{col:true});
 cyl(0.62,0.62,1.9,0xa9b0b4,10.5,1.05,-5.0,{rz:Math.PI/2,seg:24});[9.9,11.1].forEach(x=>box(x-0.08,x+0.08,0,0.6,-5.5,-4.5,0x5b6468));cyl(0.05,0.05,0.9,0x6d757a,10.9,2.0,-5.0);colliders.push({x0:9.45,x1:11.55,z0:-6.1,z1:-3.9});shadow(9.3,11.7,-6.25,-3.75,0.3);
 label(["DD-01 · GASÓLEO","200 L utilizables"],10.5,1.05,-5.63,Math.PI,0.9,0.32,{w:256,h:96,bg:"#f4f5f5",fg:"#111",fs:36,border:"#333"});
 /* ---------- Almacén de residuos ---------- */
 const crate=(x,c,l,pic)=>{cab(x,x+1.2,-11.8,-10.9,1.05,"N",cv(256,224,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);speck(g,w,h,500,0.05);g.strokeStyle="rgba(0,0,0,.4)";g.lineWidth=4;g.strokeRect(4,4,w-8,h-8);g.fillRect(0,h-16,w,16);g.fillStyle="#f4f5f5";g.fillRect(26,40,204,96);g.strokeStyle="#111";g.lineWidth=2;g.strokeRect(26,40,204,96);txt(g,l,128,66,30,"#111","center",190);txt(g,pic,128,108,20,"#b3261e","center",190);}),0x5b6468);};
 crate(12.5,"#6b747b","BATERÍAS USADAS","Residuo peligroso · separar");crate(15.5,"#d9b62f","ABSORBENTES","Contaminados · identificar");
 box(13.95,15.25,0,0.22,-11.85,-10.85,0x2b2f33,{col:true});[14.3,14.9].forEach(x=>{cyl(0.27,0.27,0.85,0x1d4c94,x,0.65,-11.35,{seg:20});cyl(0.275,0.275,0.03,0x15376b,x,0.9,-11.35,{seg:20});});
 label(["ACEITE USADO","No mezclar"],14.6,0.62,-11.07,0,0.5,0.24,{w:256,h:124,bg:"#f4f5f5",fg:"#111",fs:38,border:"#b3261e"});shadow(13.95,15.25,-11.85,-10.85,0.3);
 box(12.2,13.3,0,1.6,-6,-4.4,0,{col:true,mat:new THREE.MeshBasicMaterial({map:meshT,transparent:true,side:THREE.DoubleSide,depthWrite:false})});box(12.4,13.1,0,0.55,-5.8,-4.7,0x3a3f43);box(12.45,12.95,0.55,0.8,-5.6,-5.0,0xcfd3d6);
 label(["RAEE"],13.31,1.3,-5.2,Math.PI/2,0.7,0.24,{w:256,h:90,bg:"#f4f5f5",fg:"#111",fs:64});
 /* ---------- Sala TI ---------- */
 const rk=ptex("r07"),lt=cv(256,512,(g,w,h)=>{g.fillStyle="#0c0d0f";g.fillRect(0,0,w,h);for(let y=30;y<h-40;y+=22){g.fillStyle="#1b1f23";g.fillRect(26,y,w-52,17);g.fillStyle=Math.random()<0.75?"#35d07a":"#f2c230";g.fillRect(32,y+6,4,4);g.fillStyle="#2f8fd0";g.fillRect(40,y+6,3,4);if(Math.random()<0.5){g.fillStyle="#35d07a";g.fillRect(w-40,y+6,4,4);}}
  g.fillStyle="rgba(6,7,8,.72)";g.fillRect(18,14,w-36,h-44);g.fillStyle="rgba(120,128,134,.34)";for(let y=18;y<h-34;y+=5)for(let x=22+((y/5)%2)*2.5;x<w-22;x+=5)g.fillRect(x,y,1.6,1.6);
  g.strokeStyle="#2b2f33";g.lineWidth=10;g.strokeRect(9,7,w-18,h-34);g.strokeStyle="#44494e";g.lineWidth=2;g.strokeRect(15,13,w-30,h-46);g.fillStyle="#3a3f44";g.fillRect(w-34,h*0.44,12,70);g.fillStyle="#9aa1a6";g.fillRect(w-31,h*0.44+30,6,10);g.fillStyle="#050607";g.fillRect(0,h-22,w,22);});
 for(let i=0;i<6;i++){
  box(21+i,21.97+i,0,2.1,-6.2,-5.2,0x15171a,{col:true});plane(lt,21.485+i,1.05,-6.206,Math.PI,0.97,2.1);label(["R-0"+(i+1)],21.485+i,2.19,-6.21,Math.PI,0.36,0.13,{w:256,h:92,bg:"#f4f5f5",fg:"#111",fs:64});
  box(21+i,21.97+i,0,2.1,-9.8,-8.8,0x15171a,{col:true});
  if(i===0)plane(rk,21.485,1.05,-8.794,0,0.97,2.1);else plane(lt,21.485+i,1.05,-8.794,0,0.97,2.1);
  label(["R-"+String(i+7).padStart(2,"0")],21.485+i,2.19,-8.79,0,0.36,0.13,{w:256,h:92,bg:i?"#f4f5f5":"#f2c230",fg:"#111",fs:64});}
 shadow(21,27,-6.2,-5.2,0.5);shadow(21,27,-9.8,-8.8,0.5);
 label(["PDU-A"],21.1,0.22,-8.79,0,0.2,0.08,{w:128,h:52,bg:"#2b7bd6",fg:"#fff",fs:36});label(["PDU-B"],21.87,0.22,-8.79,0,0.2,0.08,{w:128,h:52,bg:"#d8342f",fg:"#fff",fs:36});
 [[-5.95,0x2b7bd6,"BARRA A"],[-5.5,0xd8342f,"BARRA B"],[-9.5,0x2b7bd6,"BARRA A"],[-9.05,0xd8342f,"BARRA B"]].forEach(b=>{box(19.2,27.6,2.5,2.66,b[0]-0.1,b[0]+0.1,0xc5cacd);box(19.2,27.6,2.56,2.6,b[0]-0.104,b[0]+0.104,b[1]);for(let i=0;i<6;i++)box(21.3+i,21.66+i,2.3,2.5,b[0]-0.09,b[0]+0.09,0xd7dbdd);for(let x=20;x<27.6;x+=2.4)box(x-0.015,x+0.015,2.66,H,b[0]-0.015,b[0]+0.015,0x8c9499);});
 cab(18.2,18.78,-5,-4,2.0,"E",cabT({vent:true,label:"QS-A-01",lbg:"#2b7bd6",lfg:"#fff",draw:(g)=>{warnTri(g,128,150,34);lcd(g,78,210,100,48,["RUTA A"]);}}));cab(18.2,18.78,-10,-9,2.0,"E",cabT({vent:true,label:"QS-B-01",lbg:"#d8342f",lfg:"#fff",draw:(g)=>{warnTri(g,128,150,34);lcd(g,78,210,100,48,["RUTA B"]);}}));
 mark(18.8,19.9,-3.92,-3.8,true);mark(18.8,19.9,-5.2,-5.08,true);
 plane(ptex("tierra"),18.115,1.05,-7.5,Math.PI/2,1.3,0.12);label(["BE-S01"],18.115,1.3,-7.5,Math.PI/2,0.55,0.18,{w:256,h:86,bg:"#3c8f3a",fg:"#f7e64a",fs:60});
 box(18.22,20.98,0.012,0.04,-9.32,-9.28,0x9bc53d);box(18.2,18.24,0.012,0.04,-9.32,-7.5,0x9bc53d);box(18.2,18.24,0.012,1.0,-7.52,-7.48,0x9bc53d);
 box(34,36.8,0.72,0.77,-11.7,-10.85,0xd9dcdd,{col:true});box(34.05,34.1,0,0.72,-11.65,-10.9,0x4a4f53);box(36.7,36.75,0,0.72,-11.65,-10.9,0x4a4f53);shadow(34,36.8,-11.7,-10.85,0.3);
 const scr=(x,lines,c)=>{box(x-0.36,x+0.36,0.86,1.32,-11.6,-11.57,0x111315);plane(cv(320,200,(g,w,h)=>{g.fillStyle="#0c1a24";g.fillRect(0,0,w,h);g.fillStyle=c;g.fillRect(0,0,w,26);lines.forEach((t,i)=>txt(g,t,14,52+i*30,i?22:24,i===2?"#f2c230":"#d9f4ff","left",w-28));g.strokeStyle="#56c7dc";g.lineWidth=2;g.beginPath();for(let k=0;k<12;k++)g.lineTo(20+k*14,180-(k<8?20+Math.sin(k)*8:0));g.stroke();}),x,1.09,-11.566,0,0.68,0.42,{basic:true});box(x-0.04,x+0.04,0.77,0.86,-11.62,-11.58,0x222528);};
 scr(34.7,["PDU-B · R-07","Última lectura 10:00","Sin datos 11:40"],"#b3261e");scr(35.6,["SAI-02 · Normal","Carga 62 %","Aviso: ventilador"],"#1b62b5");box(35.0,35.5,0.77,0.79,-11.3,-11.12,0x1d2023);
 box(34.9,35.4,0.42,0.47,-10.6,-10.15,0x23272a,{col:true});cyl(0.03,0.03,0.42,0x4a4f53,35.15,0.21,-10.38);box(34.9,35.4,0.47,0.95,-10.2,-10.15,0x23272a);
 cab(38.6,39.8,-8,-5,2.2,"W",cabT({w:512,c:"#dfe3e5",label:"CLIMA-01",draw:(g,w,h)=>{g.fillStyle="rgba(0,0,0,.45)";for(let y=110;y<230;y+=10)g.fillRect(40,y,w-80,5);lcd(g,206,270,100,56,["21,5 °C"]);g.fillStyle="rgba(0,0,0,.45)";for(let y=h-130;y<h-40;y+=10)g.fillRect(40,y,w-80,5);}}),0xdfe3e5);
 box(31,32,0.004,0.008,-7,-6,0x040607);box(31.04,31.96,-0.3,0.004,-6.96,-6.04,0x1a1d1f);colliders.push({x0:31,x1:32,z0:-7,z1:-6});
 [[30.9,-7.1],[32.1,-7.1],[30.9,-5.9],[32.1,-5.9]].forEach(p=>{const c=new THREE.Mesh(new THREE.ConeGeometry(0.13,0.52,10),mat(0xf07a1c));c.position.set(p[0],0.27,p[1]);scene.add(c);box(p[0]-0.16,p[0]+0.16,0,0.03,p[1]-0.16,p[1]+0.16,0x1b1b1b);cyl(0.134,0.14,0.07,0xf4f5f5,p[0],0.3,p[1],{seg:10});});
 const tape=cv(256,32,(g)=>{g.fillStyle="#fff";g.fillRect(0,0,256,32);g.fillStyle="#d8342f";for(let x=-32;x<256;x+=64){g.beginPath();g.moveTo(x,32);g.lineTo(x+32,32);g.lineTo(x+64,0);g.lineTo(x+32,0);g.fill();}});
 [[31.5,-7.1,0],[31.5,-5.9,0],[30.9,-6.5,Math.PI/2],[32.1,-6.5,Math.PI/2]].forEach(t=>plane(tape,t[0],0.46,t[1],t[2],1.2,0.06,{ds:true,basic:true}));
 label(["¡ATENCIÓN!","HUECO"],31.5,0.82,-5.88,0,0.5,0.3,{w:256,h:150,bg:"#f2c230",fg:"#16130a",fs:56,border:"#16130a"});
 /* ---------- objetos de la caza de riesgos (solo visibles en esa misión) ---------- */
 hazGroup=new THREE.Group();scene.add(hazGroup);hazGroup.visible=false;const hg={g:hazGroup};
 const alu=mat(0xc9ced1);[34.55,35.05].forEach(x=>{const r=box(x-0.025,x+0.025,0,2.25,10.3,10.36,0,{g:hazGroup,mat:alu});r.rotation.x=-0.2;r.position.z=10.3;});for(let i=0;i<7;i++){const s=box(34.55,35.05,0.28+i*0.29,0.31+i*0.29,10.52-i*0.06,10.56-i*0.06,0,{g:hazGroup,mat:alu});}
 box(35.3,35.62,0.98,1.0,10.66,10.72,0x9aa0a4,hg);
 cyl(0.29,0.29,0.9,0x3b6ea8,10.6,0.45,-8.95,{g:hazGroup,seg:20});const st=new THREE.Mesh(new THREE.CircleGeometry(0.7,24),new THREE.MeshBasicMaterial({color:0x1d1a12,transparent:true,opacity:0.55}));st.rotation.x=-Math.PI/2;st.position.set(10.75,0.007,-8.75);st.scale.set(1.2,0.8,1);hazGroup.add(st);
 const gr=cv(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle="#e2bd1e";g.lineWidth=5;for(let i=0;i<=w;i+=18){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.moveTo(0,i);g.lineTo(w,i);g.stroke();}g.lineWidth=12;g.strokeRect(0,0,w,h);});const gp=plane(gr,2.25,0.68,-6.9,Math.PI/2+0.35,1.3,1.3,{tr:true,ds:true,g:hazGroup,basic:true});gp.rotation.x=0;
 box(37.9,39.3,0,0.14,-0.6,0.6,0x9c7a4d,hg);box(38.0,38.7,0.14,0.74,-0.5,0.15,0,{g:hazGroup,mat:cartM});box(38.5,39.2,0.14,0.64,-0.1,0.55,0,{g:hazGroup,mat:cartM});box(38.1,38.75,0.74,1.24,-0.4,0.2,0,{g:hazGroup,mat:cartM});
 box(24.07,24.13,0.005,0.03,-8.8,-6.2,0xe8731a,hg);box(23.95,24.25,0.005,0.06,-7.7,-7.58,0xf4f5f5,hg);
 HAZ.forEach(h=>{const b=h.box,m=new THREE.Mesh(new THREE.BoxGeometry(b[1]-b[0],b[3]-b[2],b[5]-b[4]),new THREE.MeshBasicMaterial({visible:false}));m.position.set((b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2);m.userData.haz=h.id;scene.add(m);hazPick.push(m);});
 /* ---------- personas ---------- */
 function faceT(o){return cv(256,128,(g,w,h)=>{g.fillStyle=o.skinC||"#d9a781";g.fillRect(0,0,w,h);const hair=o.hairC||"#2a2018";g.fillStyle=hair;g.fillRect(0,0,w,o.helmet?10:26);g.fillRect(118,0,138,h);g.fillRect(0,0,10,h);if(o.female){g.fillRect(100,0,20,h);g.fillRect(8,0,14,h*0.8);}
  const cx=64;[-1,1].forEach(s=>{g.fillStyle="#fff";g.beginPath();g.ellipse(cx+s*15,58,6.5,3.6,0,0,7);g.fill();g.fillStyle="#3b2a1c";g.beginPath();g.arc(cx+s*15,58,2.9,0,7);g.fill();g.strokeStyle=hair;g.lineWidth=2.6;g.beginPath();g.moveTo(cx+s*8,49);g.quadraticCurveTo(cx+s*15,45,cx+s*23,49);g.stroke();});
  g.strokeStyle="rgba(120,70,40,.5)";g.lineWidth=2;g.beginPath();g.moveTo(cx-2,62);g.lineTo(cx-4,78);g.lineTo(cx+3,79);g.stroke();g.strokeStyle=o.female?"#a8483c":"#8a4a3a";g.lineWidth=2.6;g.beginPath();g.moveTo(cx-9,93);g.quadraticCurveTo(cx,97,cx+9,93);g.stroke();
  if(o.beard){g.fillStyle="rgba(42,32,24,.75)";g.beginPath();g.moveTo(20,74);g.quadraticCurveTo(cx,134,108,74);g.lineTo(108,128);g.lineTo(20,128);g.fill();g.fillStyle=o.skinC||"#d9a781";g.beginPath();g.ellipse(cx,92,10,4,0,0,7);g.fill();g.strokeStyle="#8a4a3a";g.beginPath();g.moveTo(cx-8,92);g.lineTo(cx+8,92);g.stroke();}
  if(o.glasses){g.strokeStyle="#16181a";g.lineWidth=2.5;g.fillStyle="rgba(200,230,255,.25)";[-1,1].forEach(s=>{g.beginPath();g.ellipse(cx+s*15,58,11,8,0,0,7);g.fill();g.stroke();});g.beginPath();g.moveTo(cx-4,57);g.lineTo(cx+4,57);g.moveTo(cx-26,57);g.lineTo(18,54);g.moveTo(cx+26,57);g.lineTo(110,54);g.stroke();}});}
 function jacketT(o){return cv(256,128,(g,w,h)=>{const c=o.vest?"#e7e21f":("#"+(o.suit||0x1f2c44).toString(16).padStart(6,"0"));g.fillStyle=c;g.fillRect(0,0,w,h);speck(g,w,h,300,0.05);g.fillStyle=o.vest?"#c9ced1":"#9aa2a8";g.fillRect(0,40,w,12);if(o.vest)g.fillRect(0,84,w,12);g.fillStyle="rgba(0,0,0,.35)";g.fillRect(0,0,3,h);g.fillRect(w-3,0,3,h);g.fillStyle=o.vest?"#1f2c44":"rgba(0,0,0,.25)";g.beginPath();g.moveTo(0,0);g.lineTo(16,0);g.lineTo(0,26);g.fill();g.beginPath();g.moveTo(w,0);g.lineTo(w-16,0);g.lineTo(w,26);g.fill();g.fillStyle="#f4f5f5";g.fillRect(22,18,26,14);});}
 function person(id,d){const o=d.o||{},G=new THREE.Group(),suit=mat(o.suit||0x1f2c44),skin=mat(0xd9a781),dark=mat(0x17191b);const add=(m,x,y,z,p)=>{m.position.set(x,y,z);(p||G).add(m);return m;};const C=(r1,r2,h,m,s)=>new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,s||14),m);
  [-0.1,0.1].forEach(s=>{add(C(0.088,0.068,0.86,suit),s,0.52,0);add(new THREE.Mesh(new THREE.BoxGeometry(0.115,0.1,0.28),dark),s,0.05,0.045);});
  const hip=add(C(0.19,0.185,0.16,suit),0,0.98,0);hip.scale.z=0.66;
  const tor=add(C(0.215,0.18,0.56,new THREE.MeshLambertMaterial({map:jacketT(o)}),20),0,1.31,0);tor.scale.z=0.6;
  const sh=add(new THREE.Mesh(new THREE.SphereGeometry(0.215,16,8),o.vest?mat(0xe7e21f):suit),0,1.57,0);sh.scale.set(1.08,0.3,0.62);
  [-1,1].forEach(s=>{const A=new THREE.Group();A.position.set(s*0.255,1.55,0);G.add(A);const tab=o.pose==="tablet";A.rotation.x=tab?-0.35:0;A.rotation.z=s*0.07;
   add(C(0.062,0.055,0.33,suit),0,-0.17,0,A);const F=new THREE.Group();F.position.set(0,-0.34,0);F.rotation.x=tab?-1.15:-0.12;A.add(F);add(C(0.052,0.045,0.29,suit),0,-0.145,0,F);add(new THREE.Mesh(new THREE.SphereGeometry(0.05,10,8),skin),0,-0.33,0,F);});
  if(o.pose==="tablet"){const t=add(new THREE.Mesh(new THREE.BoxGeometry(0.3,0.016,0.21),dark),0,1.13,0.36);t.rotation.x=0.5;const s=add(new THREE.Mesh(new THREE.PlaneGeometry(0.27,0.18),new THREE.MeshBasicMaterial({color:0xbfe3f2})),0,1.14,0.365);s.rotation.x=0.5-Math.PI/2;}
  add(C(0.052,0.058,0.1,skin),0,1.66,0);
  const HD=new THREE.Group();HD.position.set(0,1.79,0);G.add(HD);const head=add(new THREE.Mesh(new THREE.SphereGeometry(0.108,24,18),new THREE.MeshLambertMaterial({map:faceT({helmet:o.helmet!=null,beard:o.beard,glasses:o.glasses,female:o.female,hairC:o.hair?"#"+o.hair.toString(16).padStart(6,"0"):null})})),0,0,0,HD);head.scale.set(0.95,1.16,1.0);
  add(new THREE.Mesh(new THREE.ConeGeometry(0.018,0.045,6),skin),0,-0.012,0.105,HD).rotation.x=Math.PI/2;
  if(o.helmet!=null){const hc=mat(o.helmet);add(new THREE.Mesh(new THREE.SphereGeometry(0.128,18,10,0,6.3,0,Math.PI/2),hc),0,0.035,0,HD).scale.set(1,0.92,1.08);const br=add(C(0.15,0.15,0.014,hc,18),0,0.04,0.035,HD);br.scale.z=1.12;add(new THREE.Mesh(new THREE.BoxGeometry(0.03,0.05,0.24),hc),0,0.13,0,HD);}
  else if(o.female){const hr=add(new THREE.Mesh(new THREE.SphereGeometry(0.118,16,10),mat(o.hair||0x3a2a1e)),0,0.012,-0.02,HD);hr.scale.set(1,1.15,1);add(C(0.05,0.035,0.2,mat(o.hair||0x3a2a1e)),0,-0.1,-0.11,HD);}
  if(o.ear){[-1,1].forEach(s=>{add(C(0.045,0.045,0.04,mat(0xd8342f),12),s*0.118,0,0,HD).rotation.z=Math.PI/2;});}
  G.position.set(d.p[0],0,d.p[2]);G.rotation.y=d.ry;scene.add(G);colliders.push({x0:d.p[0]-0.22,x1:d.p[0]+0.22,z0:d.p[2]-0.22,z1:d.p[2]+0.22});shadow(d.p[0]-0.2,d.p[0]+0.2,d.p[2]-0.2,d.p[2]+0.2,0.3);
  npcObjs.push({g:G,head:HD,ry:d.ry,ph:Math.random()*6});}
 for(const k in NPC)person(k,NPC[k]);
 /* ---------- marcadores ---------- */
 const mk=(col,ch)=>cv(128,128,(g)=>{g.clearRect(0,0,128,128);g.fillStyle=col;g.beginPath();g.arc(64,64,54,0,7);g.fill();g.fillStyle="#0e151c";g.beginPath();g.arc(64,64,42,0,7);g.fill();g.fillStyle=col;g.font="700 64px Georgia,serif";g.textAlign="center";g.textBaseline="middle";g.fillText(ch,64,68);});
 const tI=mk("#56c7dc","i"),tT=mk("#f2c230","!"),tV=mk("#45d08c","i"),tN=mk("#ffffff","…");
 for(const id in HS){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:HS[id].npc?tN:tI,transparent:true}));sp.position.set(...HS[id].p);sp.scale.set(0.3,0.3,1);sp.userData={id,tI:HS[id].npc?tN:tI,tT,tV:HS[id].npc?tN:tV};scene.add(sp);hsSprites[id]=sp;}
 has3D=true;resize();
}
function resize(){if(!has3D)return;const w=window.innerWidth,h=window.innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
window.addEventListener("resize",resize);
function blocked(x,z){const r=0.3;if(x<0.4||x>45.6)return true;for(const c of colliders)if(x>c.x0-r&&x<c.x1+r&&z>c.z0-r&&z<c.z1+r)return true;return false;}
