"use strict";
/* Atlas interativo: arrastar no esquema do aparelho percorre o exame (1 quadro/s, 02:07–08:25)
   e atualiza juntos as janelas de EUS e TC. Os quadros são os originais do vídeo, apenas
   redimensionados; as "janelas" são só enquadramentos de exibição (CSS) do mesmo quadro. */
(function(){
const T0=127, T1=505;
/* 1 = quadro com inserção de TC */
const CT="1111111111110111111111110000001111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111111000000000111111111111111111111000000000000000000000000000000000111000000000000000000000000000000000000000000000000000000011111111111111111111111111111111111111111111111111111111111111110000000000000000000000000001111111111111111000001111111111111111".split("").map(Number);
/* regiões no quadro (coordenadas 1280×720) */
const R={scope:{x:0,y:20,w:256,h:420},ct:{x:72,y:440,w:390,h:280},eus:{x:240,y:78,w:960,h:642}};
const SC=[
 {a:127,b:149,st:"Estômago",t:"Setor lateral E: S2 e S3",sg:["II","III"],eus:"VHE no centro; S2 acima, S3 abaixo, com P2 e P3. Doppler pulsado: onda trifásica da VHE.",tc:"Corte na altura da VHE; setor lateral pintado, S2 marcado.",d:"A VHE corre entre II e III; os ramos portais ficam dentro dos segmentos."},
 {a:150,b:185,st:"Estômago",t:"Porção umbilical e lig. redondo: S3 × S4b",sg:["III","IVb"],eus:"UP (porção umbilical do ramo portal E) e lig. redondo; S3 de um lado, S4b do outro.",tc:"Lig. redondo pontilhado separando S4 (ocre) de S3.",d:"Lig. redondo/fissura umbilical = limite entre setor lateral (II/III) e medial (IV)."},
 {a:186,b:239,st:"Estômago",t:"Lig. venoso, caudado e VHM: S1, S4a, S8",sg:["I","IVa","VIII"],eus:"Lig. venoso separa S1 (junto à VCI) de S4a; mais fundo, a VHM separa S4a de S8.",tc:"S4, S8 e S1 junto à VCI, com o lig. venoso tracejado.",d:"Lig. venoso marca o caudado; VHM = linha de Cantlie."},
 {a:240,b:259,st:"Estômago",t:"VHD: S8 × S7",sg:["I","VIII","VII"],eus:"VCI com S1 adjacente; a VHD separa S8 (anterior) de S7 (posterior).",tc:"S8 e S7 separados pela VHD.",d:"As três veias hepáticas foram vistas desta mesma estação."},
 {a:260,b:294,st:"Estômago",t:"VP principal e ramo direito: S4 × S5",sg:["IVb","V"],eus:"Ramo portal E; depois a VP principal se divide e o ramo direito corre entre S4 e S5. Doppler: artéria hepática direita.",tc:"Bifurcação portal com S4 e S5; RPV e VP indicados.",d:"Doppler arterial diferencia artéria de ramo portal no hilo."},
 {a:295,b:323,st:"Estômago",t:"Pedículo hepático e vesícula: S5",sg:["V"],eus:"AHC, colédoco (sem fluxo) e VP no pedículo; vesícula (fundo, colo) com S5 adjacente.",tc:"Fundo e colo da vesícula com S5 no mesmo nível.",d:"O leito da vesícula marca a transição S4b/S5."},
 {a:324,b:354,st:"Bulbo",t:"Orientação no bulbo: confluência esplenoportal",sg:[],eus:"Visão endoscópica do bulbo; VP, veia esplênica, VMS e cabeça do pâncreas.",tc:"—",d:"A partir da confluência, segue-se a VP em direção ao fígado."},
 {a:355,b:379,st:"Bulbo",t:"Artérias do pedículo",sg:[],eus:"AHC dividindo-se em artéria hepática própria e gastroduodenal (Doppler colorido).",tc:"—",d:"Referencial para não confundir artéria com ramo portal."},
 {a:380,b:414,st:"Bulbo",t:"Bifurcação portal vista do bulbo: S4, S5",sg:["IVb","V"],eus:"VP dividindo-se em ramo D e E com S4 entre eles; girando, o ramo D é seguido entre S4 e S5.",tc:"S4 com LPV, VP e RPV; depois S4 e S5.",d:"Mesmo par da cena 5, agora por outro ângulo."},
 {a:415,b:444,st:"Bulbo",t:"Ramos anterior e posterior do RPV: S5–S8",sg:["V","VI","VII","VIII"],eus:"Ramo anterior (P5, P8) e posterior (P6, P7); S5/S6 perto do transdutor, S8/S7 mais fundos.",tc:"S8 com o ramo anterior; S7 com o ramo posterior.",d:"Corte-chave do fígado direito: anterior × posterior = limite da VHD."},
 {a:445,b:464,st:"Bulbo",t:"Ramo anterior: P5 × P8",sg:["V","VIII"],eus:"O ramo anterior se divide em P8 (S8, superior) e P5 (S5, inferior).",tc:"—",d:"O plano portal separa superior de inferior dentro do setor."},
 {a:465,b:499,st:"Bulbo",t:"Plano posterior: VCI, art. renal D e S6",sg:["VI"],eus:"VCI, artéria renal direita e aorta; S6 encostado no rim direito.",tc:"VCI, aorta e ARD; abaixo, S6 junto ao rim D.",d:"S6 é o segmento mais caudal e posterior."},
 {a:500,b:505,st:"Bulbo",t:"S4 e fundo da vesícula",sg:["IVb"],eus:"Fechamento do percurso.",tc:"S4 com o fundo da vesícula adjacente.",d:"Mesmo referencial da cena 6, visto do bulbo."}];
const SEGC={I:"--s1",II:"--s2",III:"--s3",IVa:"--s4",IVb:"--s4",V:"--s5",VI:"--s6",VII:"--s7",VIII:"--s8"};
const JUMP=[["I",210],["II",135],["III",160],["IV",390],["V",275],["VI",495],["VII",250],["VIII",420]];
const N=T1-T0+1, $=s=>document.querySelector(s);
const url=t=>"atlas/"+t+".webp";
const fmt=t=>String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0");
const sceneOf=t=>SC.findIndex(s=>t>=s.a&&t<=s.b);
let i=0, play=null, cache={};

function fit(el,r,u){
  const W=el.clientWidth,H=el.clientHeight, k=Math.min(W/r.w,H/r.h);
  const ox=(W-r.w*k)/2, oy=(H-r.h*k)/2;
  el.style.backgroundImage=`url(${u})`;
  el.style.backgroundSize=`${1280*k}px ${720*k}px`;
  el.style.backgroundPosition=`${ox-r.x*k}px ${oy-r.y*k}px`;
  el.style.setProperty("--clipw",r.w*k+"px");el.style.setProperty("--cliph",r.h*k+"px");
}
function nearestCT(t,s){
  if(CT[t-T0]) return t;
  const sc=SC[s]; let best=null;
  for(let d=1;d<=60;d++){for(const u of [t-d,t+d]){if(u>=sc.a&&u<=sc.b&&CT[u-T0]){best=u;break;}} if(best)break;}
  return best;
}
function preload(t){for(let d=-3;d<=4;d++){const u=t+d;if(u>=T0&&u<=T1&&!cache[u]){const im=new Image();im.src=url(u);cache[u]=im;}}}
function render(){
  const t=T0+i, s=sceneOf(t), sc=SC[s];
  fit($("#atScope"),R.scope,url(t));
  fit($("#atEus"),R.eus,url(t));
  const c=nearestCT(t,s), ctEl=$("#atCt");
  if(c){fit(ctEl,R.ct,url(c));ctEl.classList.remove("none");$("#atCtTag").textContent=c===t?"TC":"TC da cena · "+fmt(c);$("#atCtTag").classList.toggle("dim",c!==t);}
  else{ctEl.style.backgroundImage="none";ctEl.classList.add("none");$("#atCtTag").textContent="Sem TC nesta cena";$("#atCtTag").classList.add("dim");}
  $("#atRange").value=i; $("#atTime").textContent=fmt(t);
  $("#atRail i").style.top=(i/(N-1)*100)+"%";
  $("#atEye").textContent=`Estação: ${sc.st} · Cena ${s+1}/${SC.length}`;
  $("#atTitle").textContent=sc.t;
  $("#atSegs").innerHTML=sc.sg.map(g=>`<span class="badge" style="background:var(${SEGC[g]})">${g}</span>`).join("")||'<span class="muted" style="font-size:.85rem">Orientação vascular — sem segmento marcado</span>';
  $("#atEusT").textContent=sc.eus; $("#atTcT").textContent=sc.tc; $("#atDica").textContent=sc.d;
  document.querySelectorAll("#atScenes button").forEach((b,k)=>b.classList.toggle("on",k===s));
  preload(t);
}
function go(n){i=Math.max(0,Math.min(N-1,n));render();}
function show(){const r=$("#v-atlas .at-top").getBoundingClientRect();if(r.top<60||r.top>window.innerHeight*.5)window.scrollBy({top:r.top-90,behavior:"smooth"});}
function stop(){if(play){clearInterval(play);play=null;$("#atPlay").textContent="▶";}}

function build(){
  const v=$("#v-atlas");
  // faixa da linha do tempo: estações, cenas, presença de TC
  const bar=$("#atBar");
  SC.forEach((s,k)=>{const d=document.createElement("div");d.className="sc "+(s.st==="Bulbo"?"b":"g");
    d.style.left=((s.a-T0)/N*100)+"%";d.style.width=((s.b-s.a+1)/N*100)+"%";d.title=s.t;bar.appendChild(d);});
  let ctb="";CT.forEach((c,k)=>{if(c)ctb+=`<i style="left:${k/N*100}%;width:${100/N+.05}%"></i>`;});$("#atCtBar").innerHTML=ctb;
  $("#atScenes").innerHTML=SC.map((s,k)=>`<button class="chip" data-k="${k}">${k+1}</button>`).join("");
  $("#atScenes").onclick=e=>{const b=e.target.closest("button");if(b){stop();go(SC[+b.dataset.k].a-T0);show();}};
  $("#atJump").innerHTML=JUMP.map(([g,t])=>`<button class="badge" style="background:var(${SEGC[g]||"--s4"})" data-t="${t}">${g}</button>`).join("");
  $("#atJump").onclick=e=>{const b=e.target.closest("button");if(b){stop();go(+b.dataset.t-T0);show();}};
  $("#atRange").max=N-1; $("#atRange").oninput=e=>{stop();go(+e.target.value);};
  $("#atPrev").onclick=()=>{stop();go(i-1);}; $("#atNext").onclick=()=>{stop();go(i+1);};
  $("#atPlay").onclick=()=>{if(play){stop();return;}$("#atPlay").textContent="❚❚";play=setInterval(()=>{if(i>=N-1)stop();else go(i+1);},+$("#atSpeed").value);};
  $("#atSpeed").onchange=()=>{if(play){stop();$("#atPlay").click();}};
  // arrastar sobre o aparelho
  const sp=$("#atScopeWrap"); let drag=null;
  sp.addEventListener("pointerdown",e=>{stop();drag={y:e.clientY,x:e.clientX,i};sp.setPointerCapture(e.pointerId);sp.classList.add("drag");});
  sp.addEventListener("pointermove",e=>{if(!drag)return;const d=(e.clientY-drag.y)+(e.clientX-drag.x)*.5;go(drag.i+Math.round(d/5));});
  const end=()=>{drag=null;sp.classList.remove("drag");};
  sp.addEventListener("pointerup",end);sp.addEventListener("pointercancel",end);
  sp.addEventListener("wheel",e=>{e.preventDefault();stop();go(i+Math.sign(e.deltaY)*(Math.abs(e.deltaY)>60?2:1));},{passive:false});
  document.addEventListener("keydown",e=>{if(!v.classList.contains("on"))return;if(e.key==="ArrowRight"||e.key==="ArrowDown"){go(i+1);e.preventDefault();}if(e.key==="ArrowLeft"||e.key==="ArrowUp"){go(i-1);e.preventDefault();}});
  // quadro inteiro
  $("#atEus").onclick=()=>{const z=$("#zoomImg");z.src=url(T0+i);$("#zoom").showModal();};
  $("#atCt").onclick=()=>{if(!$("#atCt").classList.contains("none")){$("#zoomImg").src=url(nearestCT(T0+i,sceneOf(T0+i)));$("#zoom").showModal();}};
  window.addEventListener("resize",()=>{if(v.classList.contains("on"))render();});
  new MutationObserver(()=>{if(v.classList.contains("on"))requestAnimationFrame(render);else stop();}).observe(v,{attributes:true,attributeFilter:["class"]});
}
window.ATLAS={build,go};
build();
if($("#v-atlas").classList.contains("on"))render();
})();
