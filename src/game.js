"use strict";
const $=id=>document.getElementById(id),CELL=30,COLS=30,ROWS=17;
const parts=[
{id:"block",name:"Engine block",symbol:"BLOCK",w:7,h:4,hp:0,tq:0,cost:0,group:"core"},
{id:"crank",name:"Crankshaft",symbol:"CRANK",w:6,h:1,hp:0,tq:0,cost:0,group:"core"},
{id:"pistons",name:"Piston set ×4",symbol:"PISTONS",w:5,h:2,hp:18,tq:25,cost:35,group:"core"},
{id:"rods",name:"Connecting rods",symbol:"RODS",w:5,h:1,hp:4,tq:8,cost:20,group:"core"},
{id:"head",name:"Cylinder head",symbol:"HEAD",w:7,h:2,hp:5,tq:4,cost:25,group:"core"},
{id:"cam",name:"Camshaft",symbol:"CAM",w:6,h:1,hp:8,tq:3,cost:30,group:"extra"},
{id:"intake",name:"Intake manifold",symbol:"INTAKE",w:4,h:2,hp:7,tq:2,cost:25,group:"air"},
{id:"fuel",name:"Fuel system",symbol:"FUEL",w:3,h:1,hp:9,tq:5,cost:30,group:"extra"},
{id:"exhaust",name:"Exhaust manifold",symbol:"EXHAUST",w:4,h:2,hp:6,tq:1,cost:25,group:"air"},
{id:"turbo",name:"Turbocharger",symbol:"TURBO",w:2,h:2,hp:35,tq:42,cost:90,group:"air"}];
const missions=[
{title:"First assembly",text:"Place the five core components and complete your first dyno test.",goal:5,reward:150},
{title:"Breathing better",text:"Add an intake manifold and an exhaust manifold, then pass the dyno.",goal:7,reward:200},
{title:"More power",text:"Install a camshaft, fuel system and turbocharger. Run the dyno.",goal:10,reward:350},
{title:"Workshop graduate",text:"Complete a full ten-part engine and test it successfully.",goal:10,reward:500}];
let installed={},selected=null,mode="free",credits=250,tested=false,mission=0,completed=[],filter="all",deleteMode=false,rotated=false,hover={x:0,y:0};
try{const s=JSON.parse(localStorage.getItem("cae-save")||"{}");installed=s.installed||{};credits=s.credits??250;tested=!!s.tested;mission=s.mission||0;completed=s.completed||[]}catch(e){}
const canvas=$("engine"),ctx=canvas.getContext("2d");
function save(){localStorage.setItem("cae-save",JSON.stringify({installed,credits,tested,mission,completed}));$("saveStatus").textContent="● SAVED";$("saveStatus").style.color="var(--green)"}
function changed(){tested=false;save();update()}
function getPart(id){return parts.find(p=>p.id===id)}
function can(id){if(installed[id])return false;if(id==="block")return true;if(!installed.block)return false;if(id==="crank")return true;if(["pistons","rods"].includes(id))return !!installed.crank;if(["head","cam","intake","fuel","exhaust","turbo"].includes(id))return !!installed.pistons&&!!installed.rods;return false}
function note(t){$("message").textContent=t}
function occupied(x,y,w,h){return Object.values(installed).some(v=>x<v.x+v.w&&x+w>v.x&&y<v.y+v.h&&y+h>v.y)}
function sizeFor(p){return rotated?{w:p.h,h:p.w}:{w:p.w,h:p.h}}
function catalog(){
 $("catalog").innerHTML="";
 parts.filter(p=>filter==="all"||p.group===filter).forEach(p=>{
  const locked=!can(p.id)&&!installed[p.id],d=document.createElement("div");
  d.className="part"+(selected===p.id?" selected":"")+(locked?" locked":"");d.tabIndex=0;
  d.innerHTML='<span class="glyph">'+p.symbol.slice(0,1)+'</span><span><b>'+p.name+'</b><small>'+(installed[p.id]?"Installed":locked?"Prerequisites needed":(mode==="career"&&p.cost?"Career part · "+p.cost+" CR":"Tap to select"))+'</small></span>';
  const choose=()=>{if(installed[p.id]){note("This component is already installed.");return}if(locked){note("Install the engine block, crankshaft, pistons and rods first.");return}selected=p.id;deleteMode=false;catalog();draw();note("Selected "+p.name+". Tap an empty grid space to place it.")};
  d.onclick=choose;d.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose()}};$("catalog").appendChild(d);
 });
}
function drawPart(id,v){
 const p=getPart(id),x=v.x*CELL,y=v.y*CELL,w=v.w*CELL,h=v.h*CELL,cx=x+w/2,cy=y+h/2;
 ctx.save();ctx.translate(x,y);
 const rounded=(xx,yy,ww,hh,r,fill,stroke="#24333b")=>{ctx.fillStyle=fill;ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(xx,yy,ww,hh,r);ctx.fill();ctx.stroke()};
 const metal="#9aabb3",dark="#354751",light="#c2cdd1",gold="#d69a43";
 // Every installed component is a distinct 2D illustration, not a text tile.
 if(id==="block"){
  rounded(3,4,w-6,h-8,8,"#627987");rounded(12,10,w-24,h-20,5,"#344954");
  for(let n=0;n<4;n++){ctx.fillStyle="#17252d";ctx.beginPath();ctx.arc(25+n*48,h*.48,17,0,Math.PI*2);ctx.fill();ctx.strokeStyle=metal;ctx.lineWidth=4;ctx.stroke()}
  ctx.fillStyle=light;ctx.font="bold 11px Arial";ctx.textAlign="center";ctx.fillText("INLINE ENGINE BLOCK",w/2,h-12);
 }else if(id==="crank"){
  ctx.strokeStyle=metal;ctx.lineWidth=7;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(8,h/2);ctx.lineTo(w-8,h/2);ctx.stroke();
  for(let n=0;n<4;n++){const xx=18+n*(w-36)/3;ctx.fillStyle=gold;ctx.beginPath();ctx.arc(xx,h/2,8,0,Math.PI*2);ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=2;ctx.stroke()}
 }else if(id==="pistons"){
  for(let n=0;n<4;n++){const xx=8+n*(w-34)/3;rounded(xx,4,25,h-8,4,light,dark);ctx.strokeStyle=dark;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(xx+4,12);ctx.lineTo(xx+21,12);ctx.moveTo(xx+4,17);ctx.lineTo(xx+21,17);ctx.stroke();ctx.fillStyle=gold;ctx.fillRect(xx+10,h-13,5,8)}
 }else if(id==="rods"){
  ctx.strokeStyle=metal;ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(12,h/2);ctx.lineTo(w-12,h/2);ctx.stroke();
  [12,w-12].forEach(xx=>{ctx.fillStyle=gold;ctx.beginPath();ctx.arc(xx,h/2,7,0,Math.PI*2);ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=2;ctx.stroke()});
 }else if(id==="head"){
  rounded(3,5,w-6,h-10,7,"#84959d");for(let n=0;n<4;n++){const xx=22+n*48;ctx.fillStyle="#263943";ctx.beginPath();ctx.arc(xx,h/2,10,0,Math.PI*2);ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=3;ctx.stroke()}
  ctx.fillStyle=light;ctx.font="bold 10px Arial";ctx.textAlign="center";ctx.fillText("CYLINDER HEAD",w/2,h-8);
 }else if(id==="cam"){
  ctx.strokeStyle=metal;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(7,h/2);ctx.lineTo(w-7,h/2);ctx.stroke();for(let n=0;n<6;n++){const xx=15+n*(w-30)/5;ctx.fillStyle=gold;ctx.beginPath();ctx.ellipse(xx,h/2-5,7,12,n*.4,0,Math.PI*2);ctx.fill()}
 }else if(id==="intake"||id==="exhaust"){
  const col=id==="intake"?"#6e9ba9":"#b47b50";rounded(4,5,w-8,h-10,6,col);
  for(let n=0;n<4;n++){const xx=14+n*(w-28)/3;ctx.strokeStyle=light;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(xx,h-8);ctx.quadraticCurveTo(xx-5,h/2,xx+5,8);ctx.stroke()}
 }else if(id==="fuel"){
  rounded(4,4,w-8,h-8,6,"#a77d42");ctx.fillStyle=light;ctx.fillRect(w/2-3,8,6,h-16);ctx.fillStyle=gold;ctx.beginPath();ctx.arc(w/2,h/2,6,0,Math.PI*2);ctx.fill();
 }else if(id==="turbo"){
  ctx.fillStyle="#477b8b";ctx.strokeStyle=light;ctx.lineWidth=3;ctx.beginPath();ctx.arc(w/2,h/2,Math.min(w,h)*.38,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle="#263943";ctx.beginPath();ctx.arc(w/2,h/2,Math.min(w,h)*.2,0,Math.PI*2);ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(w/2,h/2);ctx.lineTo(w*.82,h*.22);ctx.stroke();
 }
 ctx.restore();
}
function draw(){
 ctx.clearRect(0,0,900,510);ctx.fillStyle="#172630";ctx.fillRect(0,0,900,510);
 // Subtle workshop wall and floor, with a clear 2D snap grid.
 const wall=ctx.createLinearGradient(0,0,0,510);wall.addColorStop(0,"#1b2b35");wall.addColorStop(.72,"#1a2a33");wall.addColorStop(.721,"#29383e");wall.addColorStop(1,"#29383e");ctx.fillStyle=wall;ctx.fillRect(0,0,900,510);
 ctx.strokeStyle="rgba(133,163,177,.16)";ctx.lineWidth=1;
 for(let x=0;x<=900;x+=CELL){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,510);ctx.stroke()}
 for(let y=0;y<=510;y+=CELL){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(900,y);ctx.stroke()}
 // Bench baseline
 ctx.fillStyle="#3b4b50";ctx.fillRect(0,478,900,4);ctx.fillStyle="#1b252b";ctx.fillRect(0,482,900,28);
 Object.entries(installed).forEach(([id,v])=>drawPart(id,v));
 if(selected){const p=getPart(selected),s=sizeFor(p),x=Math.max(0,Math.min(COLS-s.w,Math.floor(hover.x/CELL))),y=Math.max(0,Math.min(ROWS-s.h,Math.floor(hover.y/CELL))),ok=!occupied(x,y,s.w,s.h);
  ctx.fillStyle=ok?"rgba(240,164,60,.20)":"rgba(220,80,70,.2)";ctx.strokeStyle=ok?"#f0a43c":"#e65c50";ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.strokeRect(x*CELL+2,y*CELL+2,s.w*CELL-4,s.h*CELL-4);ctx.fillRect(x*CELL+2,y*CELL+2,s.w*CELL-4,s.h*CELL-4);ctx.setLineDash([]);
 }
 ctx.fillStyle="#d4e0e5";ctx.font="bold 11px Arial";ctx.fillText(deleteMode?"DELETE MODE · TAP A PART":"2D WORKSHOP · PLACE PARTS ON THE GRID",16,19);
}
function graphDraw(power=0,torque=0){
 const c=$("dynoGraph"),g=c.getContext("2d");g.clearRect(0,0,c.width,c.height);g.strokeStyle="#293b45";g.lineWidth=1;
 for(let y=10;y<110;y+=25){g.beginPath();g.moveTo(0,y);g.lineTo(520,y);g.stroke()}
 g.strokeStyle="#f0a43c";g.lineWidth=3;g.beginPath();
 for(let x=0;x<=520;x+=5){const t=x/520,val=power*(.1+Math.sin(t*Math.PI)*.9)-torque*.08*t*t,y=100-Math.max(0,val/Math.max(1,power+torque)*95);if(x===0)g.moveTo(x,y);else g.lineTo(x,y)}
 g.stroke();g.fillStyle="#91a3af";g.font="9px Arial";g.fillText("RPM →",470,105);
}
function ready(){return ["block","crank","pistons","rods","head"].every(k=>installed[k])}
function stats(){const n=Object.keys(installed).length,hp=parts.reduce((a,p)=>a+(installed[p.id]?p.hp:0),0),tq=parts.reduce((a,p)=>a+(installed[p.id]?p.tq:0),0),ok=ready();return {hp:ok?85+hp:0,tq:ok?145+tq:0,rpm:ok?(installed.turbo?7600:installed.cam?6800:6200):0,reliability:ok?Math.max(48,Math.min(99,96-n*2+(installed.cam?2:0))):0,n}}
function updateMission(){const m=missions[Math.min(mission,missions.length-1)],n=Object.keys(installed).length;$("missionTitle").textContent=m.title;$("missionText").textContent=m.text;$("missionProgress").textContent=Math.min(n,m.goal)+" / "+m.goal+" parts";$("missionReward").textContent="+"+m.reward+" CR";$("missionBar").style.width=Math.min(100,n/m.goal*100)+"%"}
function update(){
 const s=stats(),pct=Math.round(s.n/parts.length*100),value=parts.reduce((a,p)=>a+(installed[p.id]?p.cost:0),0);
 $("count").textContent=s.n+" / 10 INSTALLED";$("partCount").textContent="10 PARTS";$("percent").textContent=pct+"%";$("bar").style.width=pct+"%";$("fitted").textContent=s.n+" / 10";$("buildValue").textContent=value+" CR";
 $("hp").innerHTML=s.hp+' <small>HP</small>';$("torque").innerHTML=s.tq+' <small>NM</small>';$("rpm").textContent=s.rpm;$("reliability").textContent=s.reliability+"%";$("credits").textContent=credits+" CR";
 $("installed").innerHTML=s.n?parts.filter(p=>installed[p.id]).map(p=>'<div class="installed-item"><span>'+p.name+'</span><b>✓</b></div>').join(""):"No components installed.";
 $("test").textContent=tested?"TEST PASSED":"NO TEST DATA";$("testResult").textContent=tested?"Estimated output recorded.":"Complete the core assembly to unlock the dyno.";
 updateMission();catalog();draw();graphDraw(tested?s.hp:0,tested?s.tq:0);
}
function placeAt(px,py){
 const x=Math.max(0,Math.min(COLS-1,Math.floor(px/CELL))),y=Math.max(0,Math.min(ROWS-1,Math.floor(py/CELL)));
 if(deleteMode){const hit=Object.entries(installed).find(([id,v])=>x>=v.x&&x<v.x+v.w&&y>=v.y&&y<v.y+v.h);if(!hit){note("Tap an installed component to remove it.");return}delete installed[hit[0]];changed();note(getPart(hit[0]).name+" removed.");return}
 if(!selected){const hit=Object.entries(installed).find(([id,v])=>x>=v.x&&x<v.x+v.w&&y>=v.y&&y<v.y+v.h);if(hit){note(getPart(hit[0]).name+" is installed. Use DELETE PART to remove it.")}else note("Choose a component from the catalog.");return}
 const p=getPart(selected),s=sizeFor(p),gx=Math.min(COLS-s.w,x),gy=Math.min(ROWS-s.h,y);
 if(!can(selected)){note("Install the required components first.");return}
 if(occupied(gx,gy,s.w,s.h)){note("That area is occupied. Try an empty grid space.");return}
 if(mode==="career"&&p.cost>credits){note("Not enough credits. Complete a contract to earn more.");return}
 if(mode==="career")credits-=p.cost;
 installed[selected]={x:gx,y:gy,w:s.w,h:s.h,rotated};const name=p.name;selected=null;rotated=false;changed();note(name+" placed on the grid.");
}
canvas.addEventListener("pointermove",e=>{const r=canvas.getBoundingClientRect();hover={x:(e.clientX-r.left)*900/r.width,y:(e.clientY-r.top)*510/r.height};if(selected)draw()});
canvas.addEventListener("pointerdown",e=>{const r=canvas.getBoundingClientRect();placeAt((e.clientX-r.left)*900/r.width,(e.clientY-r.top)*510/r.height)});
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t===b));$("careerPanel").hidden=mode!=="career";note(mode==="career"?"Career mode: parts cost credits, contracts reward credits.":"Free Build: experiment without spending credits.");catalog()});
document.querySelectorAll(".filter").forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll(".filter").forEach(t=>t.classList.toggle("active",t===b));catalog()});
$("deleteTool").onclick=()=>{deleteMode=!deleteMode;selected=null;$("deleteTool").classList.toggle("primary",deleteMode);catalog();draw();note(deleteMode?"Delete mode: tap a component on the grid.":"Placement mode enabled.")};
$("rotateTool").onclick=()=>{if(!selected){note("Select a component before rotating it.");return}rotated=!rotated;draw();note("Placement orientation: "+(rotated?"rotated 90°":"default"))};
$("newBuild").onclick=()=>{if(!confirm("Start a new engine build? Your career balance and contracts stay saved."))return;installed={};selected=null;tested=false;changed();note("New build started. Place the engine block first.")};
$("saveBuild").onclick=()=>{save();note("Build saved on this device.")};
$("dyno").onclick=()=>{
 if(!ready()){note("Dyno locked: install the block, crankshaft, pistons, rods and cylinder head.");return}
 const s=stats();tested=true;
 if(mode==="career"){const goal=mission===0?ready():mission===1?!!installed.intake&&!!installed.exhaust:mission===2?!!installed.cam&&!!installed.fuel&&!!installed.turbo:Object.keys(installed).length===10;
  if(goal&&!completed.includes(mission)){const reward=missions[mission].reward;credits+=reward;completed.push(mission);mission=Math.min(mission+1,missions.length-1);note("Contract complete! +"+reward+" credits earned.")}else note("Dyno test passed. Keep building to complete your contract.")
 }else note("Dyno test passed. Estimated output: "+s.hp+" HP / "+s.tq+" Nm.");
 save();update();
};
$("exportBuild").onclick=()=>{const data={game:"Create an Engine",version:2,installed,credits,mission,completed,tested};const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="create-an-engine-build.json";a.click();URL.revokeObjectURL(url);note("Build exported as JSON.")};
$("importBuild").onclick=()=>$("importFile").click();
$("importFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(!data.installed||typeof data.installed!=="object")throw Error("Invalid build file");const clean={};for(const [id,v] of Object.entries(data.installed)){const p=getPart(id);if(!p||!Number.isInteger(v.x)||!Number.isInteger(v.y)||v.x<0||v.y<0||!Number.isInteger(v.w)||!Number.isInteger(v.h)||v.x+v.w>COLS||v.y+v.h>ROWS)throw Error("Invalid component placement");if(Object.values(clean).some(o=>v.x<o.x+o.w&&v.x+v.w>o.x&&v.y<o.y+o.h&&v.y+v.h>o.y))throw Error("Overlapping parts in file");clean[id]=v}installed=clean;tested=!!data.tested;save();update();note("Build imported successfully.")}catch(err){note("Could not import: "+err.message)}e.target.value=""};
$("soundBtn").onclick=()=>note("Sound effects will be added in a later update.");

let installPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("installBtn").hidden=false});
$("installBtn").onclick=async()=>{if(!installPrompt){note("Use your browser menu and choose Install app or Add to Home screen.");return}installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("installBtn").hidden=true};
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>note("Offline mode could not be enabled in this browser.")))}
update();note("Select ENGINE BLOCK, then tap the grid to place it.");
