import {FaceTracker} from "./faceTracker.js";
import {Renderer3D} from "./renderer3D.js";

const container=document.getElementById("scene-container");
const video=document.getElementById("video");
const overlay=document.getElementById("overlay");
const statusText=document.getElementById("statusText");
const fpsEl=document.getElementById("fps");
const coordsEl=document.getElementById("coords");
const startBtn=document.getElementById("startBtn");
const stopBtn=document.getElementById("stopBtn");
const sensitivity=document.getElementById("sensitivity");
const depth=document.getElementById("depth");
const smoothing=document.getElementById("smoothing");
const gridSize=document.getElementById("gridSize");
const layerCount=document.getElementById("layerCount");
const perfMode=document.getElementById("perfMode");
const debugMode=document.getElementById("debugMode");
const debugBox=document.querySelector(".debug");

let closedFrames=0, openFrames=0;
const tracker=new FaceTracker({
  videoEl:video,
  overlayEl:overlay,
  onUpdate:(face)=>{
    const f=face.smoothed;
    coordsEl.textContent=`X: ${f.x.toFixed(2)} Y: ${f.y.toFixed(2)}`;
    statusText.textContent=face.detected? "Hand Detected":"Not Detected";
    const offset={x:-((f.x-0.5)*2),y:(f.y-0.5)*2};
    r3d.applyParallax(offset);
    if(face.detected){
      if(face.handClosed){closedFrames++;openFrames=0}else{openFrames++;closedFrames=0}
      if(closedFrames>=4){r3d.setMode('HEART');closedFrames=0}
      if(openFrames>=6){r3d.setMode('NEBULA');openFrames=0}
    } else {
      closedFrames=0;openFrames=0;
    }
  }
});
const r3d=new Renderer3D(container);

let running=true;
function loop(){if(!running) return;r3d.tick();fpsEl.textContent=`FPS: ${Math.round(r3d.fps)}`;requestAnimationFrame(loop)}
startBtn.addEventListener("click",async()=>{await tracker.start();debugBox.classList.toggle("show",debugMode.checked)});
stopBtn.addEventListener("click",()=>{tracker.stop()});
perfMode.addEventListener("change",()=>{r3d.setParams({perf:perfMode.checked})});
debugMode.addEventListener("change",()=>{debugBox.classList.toggle("show",debugMode.checked)});
sensitivity.addEventListener("input",()=>{r3d.setParams({sensitivity:parseFloat(sensitivity.value)})});
depth.addEventListener("input",()=>{r3d.setParams({depth:parseFloat(depth.value)})});
smoothing.addEventListener("input",()=>{tracker.setSmoothing(parseFloat(smoothing.value)/10);r3d.setParams({smoothing:parseFloat(smoothing.value)/100})});
gridSize.addEventListener("input",()=>{r3d.setParams({gridSize:parseInt(gridSize.value,10)})});
layerCount.addEventListener("input",()=>{r3d.setParams({layerCount:parseInt(layerCount.value,10)})});
loop();