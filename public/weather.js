import * as T from './vendor/three.module.js';
export function rain(box){
if(box&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
const canvas=document.createElement('canvas');
const gl=canvas.getContext('webgl2',{alpha:true});
if(gl){
const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true});box.append(canvas);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.1,30);
camera.position.z=6;
const coords=new Float32Array(6*460),geo=new T.BufferGeometry(),line=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xcadbdc,transparent:true,opacity:0.16}));
const pos=new T.BufferAttribute(coords,3);geo.setAttribute('position',pos);line.frustumCulled=false;scene.add(line);
for(let i=0;i<coords.length;i+=6){coords[i]=Math.random()*25-12.5;coords[i+1]=Math.random()*15-7;coords[i+2]=coords[i+5]=Math.random()*10-6}
const size=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)};
size();addEventListener('resize',size);let last=0;
let frame;function draw(t){frame=requestAnimationFrame(draw);if(t-last<32||document.hidden||!box.offsetWidth)return;let dt=Math.min(.06,(t-last)/1000);last=t;
for(let i=0;i<coords.length;i+=6){coords[i+1]-=dt*5;coords[i]-=dt*.65;if(coords[i+1]<-7){coords[i+1]=7;coords[i]=Math.random()*25-12.5}coords[i+3]=coords[i]+.018;coords[i+4]=coords[i+1]+.14}
pos.needsUpdate=true;renderer.render(scene,camera)}
frame=requestAnimationFrame(draw)
return ()=>{cancelAnimationFrame(frame);removeEventListener('resize',size);geo.dispose();line.material.dispose();renderer.dispose();canvas.remove()}
}else box.classList.add('fallback')
}
}
