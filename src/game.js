const $=id=>document.getElementById(id);
const parts=[
 {id:"block",name:"Engine block",symbol:"BLOCK",w:6,h:3,hp:0,tq:0,cost:0},
 {id:"crank",name:"Crankshaft",symbol:"CRANK",w:5,h:1,hp:0,tq:0,cost:0},
 {id:"pistons",name:"Piston set ×4",symbol:"PISTONS",w:4,h:2,hp:18,tq:25,cost:35},
 {id:"rods",name:"Connecting rods",symbol:"RODS",w:4,h:1,hp:4,tq:8,cost:20},
 {id:"head",name:"Cylinder head",symbol:"HEAD",w:6,h:1,hp:5,tq:4,cost:25},
 {id:"cam",name:"Camshaft",symbol:"CAM",w:5,h:1,hp:8,tq:3,cost:30},
 {id:"intake",name:"Intake manifold",symbol:"INTAKE",w:3,h:2,hp:7,tq:2,cost:25},
 {id:"fuel",name:"Fuel system",symbol:"FUEL",w:3,h:1,hp:9,tq:5,cost:30},
 {id:"exhaust",name:"Exhaust manifold",symbol:"EXHAUST",w:3,h:2,hp:6,tq:1,cost:25},
 {id:"turbo",name:"Turbocharger",symbol:"TURBO",w:2,h:2,hp:35,tq:42,cost:90}
];
const CELL=30, COLS=30, ROWS=16;
let installed={},selected=null,mode="free",credits=250,tested=false,hover={x:0,y:0};
try{const s=JSON.parse(localStorage.getItem("cae-save")||"{}");installed=s.installed||{};credits=s.credits??250;tested=!!s.tested}catch(e){}
const canvas=$("engine"),ctx=canvas.getContext("2d");
function save(){localStorage.setItem("cae-save",JSON.stringify({installed,credits,tested}))}
function can(id){if(id==="block")return true;if(!installed.block)return false;if(id==="crank")return true;if(id==="pistons"||id==="rods")return !!installed.crank;if(["head","cam","intake","fuel","exhaust","turbo"].includes(id))return !!installed.pistons&&!!installed.rods;return false}
function note(t){$("message").textContent=t}
function catalog(){
 $("catalog").innerHTML="";
 parts.forEach(p=>{const locked=!can(p.id),d=document.createElement("div");d.className="part"+(selected===p.id?" selected":"")+(locked?" locked":"");
 d.innerHTML='<span class="glyph">'+p.symbol.slice(0,1)+'</span><span><b>'+p.name+'</b><small>'+(installed[p.id]?"Placed on grid":locked?"Install prerequisites first":selected===p.id?"Tap grid to place":"Select, then tap grid")+'</small></span>';
 d.onclick=()=>{if(locked||installed[p.id]){note(locked?"Install the earlier components first.":"That component is already placed.");return}selected=p.id;catalog();draw();note("Selected "+p.name+". Tap an empty grid area to place it.")};$("catalog").appendChild(d)});
}
function occupied(x,y,w,h,ignore=null){return Object.entries(installed).some(([id,v])=>id!==ignore&&x<v.x+v.w&&x+w>v.x&&y<v.y+v.h&&y+h>v.y)}
function draw(){
 ctx.clearRect(0,0,900,500);ctx.fillStyle="#17232c";ctx.fillRect(0,0,900,500);
 ctx.strokeStyle="#2b3e49";ctx.lineWidth=1;for(let x=0;x<=900;x+=CELL){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,500);ctx.stroke()}for(let y=0;y<=480;y+=CELL){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(900,y);ctx.stroke()}
 Object.entries(installed).forEach(([id,v])=>{const p=parts.find(a=>a.id===id),x=v.x*CELL,y=v.y*CELL,w=v.w*CELL,h=v.h*CELL;
 ctx.fillStyle=id==="block"?"#526a78":id==="turbo"?"#426b7a":id==="fuel"?"#8a6934":"#52606b";ctx.strokeStyle="#d1a15b";ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x+2,y+2,w-4,h-4,6);ctx.fill();ctx.stroke();
 ctx.fillStyle="#f1f5f6";ctx.font="bold 12px Arial";ctx.textAlign="center";ctx.fillText(p.symbol,x+w/2,y+h/2+4);ctx.textAlign="left";
 });
 if(selected){const p=parts.find(a=>a.id===selected),x=Math.max(0,Math.min(COLS-p.w,Math.floor(hover.x/CELL))),y=Math.max(0,Math.min(ROWS-p.h,Math.floor(hover.y/CELL))),ok=!occupied(x,y,p.w,p.h);
 ctx.fillStyle=ok?"rgba(240,164,60,.25)":"rgba(220,80,70,.25)";ctx.strokeStyle=ok?"#f0a43c":"#e65c50";ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.strokeRect(x*CELL+2,y*CELL+2,p.w*CELL-4,p.h*CELL-4);ctx.fillRect(x*CELL+2,y*CELL+2,p.w*CELL-4,p.h*CELL-4);ctx.setLineDash([])}
 ctx.fillStyle="#a9bac4";ctx.font="12px Arial";ctx.fillText("SNAP GRID · SELECT A PART, THEN TAP TO PLACE",16,20);
}
canvas.addEventListener("pointermove",e=>{const r=canvas.getBoundingClientRect();hover={x:(e.clientX-r.left)*900/r.width,y:(e.clientY-r.top)*500/r.height};if(selected)draw()});
canvas.addEventListener("pointerdown",e=>{
 if(!selected){note("Choose a component from the catalog first.");return}
 const p=parts.find(a=>a.id===selected),r=canvas.getBoundingClientRect(),px=(e.clientX-r.left)*900/r.width,py=(e.clientY-r.top)*500/r.height;
 const x=Math.max(0,Math.min(COLS-p.w,Math.floor(px/CELL))),y=Math.max(0,Math.min(ROWS-p.h,Math.floor(py/CELL)));
 if(!can(selected)){note("Install the required components first.");return}
 if(occupied(x,y,p.w,p.h)){note("That space is occupied. Choose an empty grid area.");return}
 installed[selected]={x,y,w:p.w,h:p.h};selected=null;tested=false;save();update();note(p.name+" placed on the build grid.");
});
function update(){
 const n=Object.keys(installed).length,pct=Math.round(n/parts.length*100),ready=["block","crank","pistons","rods","head"].every(k=>installed[k]);
 $("count").textContent=n+" / "+parts.length;$("percent").textContent=pct+"%";$("bar").style.width=pct+"%";
 $("installed").innerHTML=n?parts.filter(p=>installed[p.id]).map(p=>'<div class="installed-item"><span>'+p.name+'</span><b>✓</b></div>').join(""):"No components installed.";
 const hp=ready?parts.reduce((a,p)=>a+(installed[p.id]?p.hp:0),0):0,tq=ready?parts.reduce((a,p)=>a+(installed[p.id]?p.tq:0),0);
 $("hp").textContent=hp+" HP";$("torque").textContent=tq+" Nm";$("rpm").textContent=ready?(installed.turbo?"7200":"6200"):"0";
 $("reliability").textContent=ready?Math.max(35,Math.min(99,100-n*2.5+(installed.cam?4:0)))+"%":"0%";
 $("credits").textContent=credits+" CR";$("mission").textContent=tested?"Mission complete!":"Mission in progress";$("test").textContent=tested?"Test complete":"Not tested";
 catalog();draw();
}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t===b));$("catalogPanel").hidden=mode!=="free";$("careerPanel").hidden=mode!=="career"});
$("remove").onclick=()=>{const id=Object.keys(installed).at(-1);if(!id){note("No installed parts to remove.");return}delete installed[id];tested=false;save();update();note("Removed "+parts.find(p=>p.id===id).name+".")};
$("reset").onclick=()=>{if(!confirm("Reset your engine build?"))return;installed={};selected=null;tested=false;save();update();note("Grid cleared. Start by placing the engine block.")};
$("dyno").onclick=()=>{const ready=["block","crank","pistons","rods","head"].every(k=>installed[k]);if(!ready){note("Dyno locked: place the block, crankshaft, pistons, rods and cylinder head.");return}tested=true;if(mode==="career")credits+=150;save();update();note("Dyno test complete! Estimated output: "+$("hp").textContent+" · "+$("torque").textContent+".")};
update();note("Select ENGINE BLOCK, then tap the grid to place it.");
