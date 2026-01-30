export class Renderer3D{
  constructor(container){
    this.container=container;
    this.scene=new THREE.Scene();
    this.fog=new THREE.Fog(0x120515,12,60);
    this.scene.fog=this.fog;
    this.camera=new THREE.PerspectiveCamera(60,1,0.1,200);
    this.camera.position.set(0,0,18);
    this.target=new THREE.Vector3(0,0,0);
    this.renderer=new THREE.WebGLRenderer({antialias:true});
    this.renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
    this.container.appendChild(this.renderer.domElement);
    this.pink=new THREE.Color("#ff3b8d");
    this.layers=[];this.particles=null;this.love=null;this.mode='NEBULA';
    this.params={sensitivity:50,depth:25,smoothing:.06,gridSize:24,layerCount:5,perf:false};
    this.last=performance.now();this.fps=0;
    window.addEventListener("resize",()=>this.resize());
    this.resize();
    this.buildParticles();
    this.initLoveParticles();
  }
  resize(){
    const w=this.container.clientWidth||window.innerWidth;const h=this.container.clientHeight||window.innerHeight;
    this.camera.aspect=w/h;this.camera.updateProjectionMatrix();
    this.renderer.setSize(w,h,false);
  }
  setParams(p){Object.assign(this.params,p);this.rebuildParticles()}
  clearRoom(){this.layers.forEach(m=>this.scene.remove(m));this.layers=[]}
  plane(){return null}
  buildRoom(){this.clearRoom()}
  buildParticles(){
    const count=this.params.perf?600:1400;
    const g=new THREE.BufferGeometry();
    const p=new Float32Array(count*3);
    for(let i=0;i<count;i++){
      const x=(Math.random()-0.5)*28;
      const y=(Math.random()-0.5)*16;
      const z=-8-Math.random()*22;
      p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z;
    }
    g.setAttribute("position",new THREE.BufferAttribute(p,3));
    const tex=this.createGlowTexture();
    const m=new THREE.PointsMaterial({map:tex,color:this.pink,size:.1,transparent:true,opacity:.95,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true});
    this.particles=new THREE.Points(g,m);
    this.scene.add(this.particles);
  }
  rebuildParticles(){
    if(this.particles){this.scene.remove(this.particles);this.particles.geometry.dispose()}
    this.buildParticles();
  }
  initLoveParticles(){
    const count=this.params.perf?1400:2200;
    const g=new THREE.BufferGeometry();
    const pos=new Float32Array(count*3);
    const vel=new Float32Array(count*3);
    const tgt=new Float32Array(count*3);
    for(let i=0;i<count;i++){
      const x=(Math.random()-0.5)*24;
      const y=(Math.random()-0.5)*14;
      const z=(Math.random()-0.5)*20;
      pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;
      vel[i*3]=0;vel[i*3+1]=0;vel[i*3+2]=0;
      tgt[i*3]=x;tgt[i*3+1]=y;tgt[i*3+2]=z;
    }
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const tex=this.createGlowTexture();
    const m=new THREE.PointsMaterial({map:tex,color:this.pink,size:.14,transparent:true,opacity:.98,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true});
    const points=new THREE.Points(g,m);
    this.scene.add(points);
    this.love={points,geometry:g,pos,vel,tgt,count};
    this.prepareNebulaTargets();
  }
  createGlowTexture(){
    const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d');
    const grd=g.createRadialGradient(32,32,8,32,32,32);
    grd.addColorStop(0,'rgba(255,255,255,1)');
    grd.addColorStop(0.3,'rgba(255,59,141,0.9)');
    grd.addColorStop(1,'rgba(255,59,141,0)');
    g.fillStyle=grd;g.fillRect(0,0,64,64);
    const t=new THREE.CanvasTexture(c);
    t.minFilter=THREE.LinearFilter;t.magFilter=THREE.LinearFilter;
    return t;
  }
  heartPoint(t){
    const x=16*Math.pow(Math.sin(t),3);
    const y=(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t));
    return {x,y};
  }
  updateLoveTargets(pulse){
    if(!this.love) return;
    if(this.mode!=='HEART') return;
    const count=this.love.count;const half=Math.floor(count/2);
    const scale=0.6*pulse;
    for(let i=0;i<half;i++){
      const t=i/half*Math.PI*2;const h=this.heartPoint(t);
      const z=(Math.random()-0.5)*20;
      this.love.tgt[i*3]=h.x*0.6*scale;
      this.love.tgt[i*3+1]=h.y*0.6*scale;
      this.love.tgt[i*3+2]=z;
      const z2=(Math.random()-0.5)*20;
      this.love.tgt[(half+i)*3]=h.x*0.36*scale;
      this.love.tgt[(half+i)*3+1]=h.y*0.36*scale;
      this.love.tgt[(half+i)*3+2]=z2;
    }
  }
  prepareNebulaTargets(){
    if(!this.love) return;
    const count=this.love.count;
    for(let i=0;i<count;i++){
      const ix=i*3;
      this.love.tgt[ix]=(Math.random()-0.5)*24;
      this.love.tgt[ix+1]=(Math.random()-0.5)*14;
      this.love.tgt[ix+2]=(Math.random()-0.5)*20;
    }
  }
  setMode(m){
    if(this.mode===m) return;
    this.mode=m;
    if(this.love){
      for(let i=0;i<this.love.count;i++){const ix=i*3;this.love.vel[ix]=0;this.love.vel[ix+1]=0;this.love.vel[ix+2]=0}
      if(this.mode==='NEBULA') this.prepareNebulaTargets();
    }
  }
  updateLovePhysics(){
    if(!this.love) return;
    const pos=this.love.pos,vel=this.love.vel,tgt=this.love.tgt;
    const n=this.love.count;
    for(let i=0;i<n;i++){
      const ix=i*3;
      vel[ix]+= (tgt[ix]-pos[ix]) * 0.04;
      vel[ix+1]+= (tgt[ix+1]-pos[ix+1]) * 0.04;
      vel[ix+2]+= (tgt[ix+2]-pos[ix+2]) * 0.04;
      vel[ix]*=0.78;vel[ix+1]*=0.78;vel[ix+2]*=0.78;
      pos[ix]+=vel[ix];pos[ix+1]+=vel[ix+1];pos[ix+2]+=vel[ix+2];
    }
    this.love.geometry.attributes.position.needsUpdate=true;
  }
  applyParallax(offset){
    const s=this.params.sensitivity/100*2+this.params.sensitivity*.008;
    const d=this.params.depth/50*1.8;
    const ox=offset.x*s;const oy=offset.y*s;
    const camX=THREE.MathUtils.lerp(this.camera.position.x,ox*10*d,this.params.smoothing);
    const camY=THREE.MathUtils.lerp(this.camera.position.y,oy*6*d,this.params.smoothing);
    this.camera.position.x=camX;this.camera.position.y=camY;
    this.target.x=THREE.MathUtils.lerp(this.target.x,ox*2*d,0.08);
    this.target.y=THREE.MathUtils.lerp(this.target.y,oy*1.4*d,0.08);
    this.camera.lookAt(this.target);
    const lw=this.layers; // no walls now
    if(this.particles){
      this.particles.position.x=THREE.MathUtils.lerp(this.particles.position.x,ox*3.5,0.06);
      this.particles.position.y=THREE.MathUtils.lerp(this.particles.position.y,oy*2.4,0.06);
    }
    if(this.love){
      this.love.points.position.x=THREE.MathUtils.lerp(this.love.points.position.x,ox*4.0,0.08);
      this.love.points.position.y=THREE.MathUtils.lerp(this.love.points.position.y,oy*2.8,0.08);
    }
  }
  tick(){
    const now=performance.now();const dt=now-this.last;this.last=now;this.fps=1000/dt;
    const pulse=1+Math.sin(now*0.004)*0.14;
    this.updateLoveTargets(pulse);
    this.updateLovePhysics();
    if(this.love){
      const h=(Math.sin(now*0.0009)*0.08+0.95);
      this.love.points.material.color.setHSL(h,1,0.6);
    }
    this.renderer.render(this.scene,this.camera);
  }
}