import React,{useEffect,useRef} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const palette = {plaster:0xe8e6e0, ivory:0xf2eee6, dark:0x292927, stone:0xd0cbc1};
function material(color,roughness=.82){return new THREE.MeshStandardMaterial({color,roughness})}
function textileTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const c=canvas.getContext('2d');c.fillStyle='#cfcfcf';c.fillRect(0,0,128,128);
 for(let i=0;i<128;i+=2){c.fillStyle=i%4===0?'rgba(255,255,255,.28)':'rgba(45,45,45,.20)';c.fillRect(i,0,1,128);c.fillRect(0,i,128,1)}
 const t=new THREE.CanvasTexture(canvas);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,5);return t;
}
function box(parent,w,h,d,x,y,z,mat,radius=0){
 const mesh=new THREE.Mesh(radius?new RoundedBoxGeometry(w,h,d,3,radius):new THREE.BoxGeometry(w,h,d),mat);
 mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function cylinder(parent,r1,r2,h,x,y,z,mat,segments=48){
 const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function makeRoom(scene){
 const room=new THREE.Group();scene.add(room);
 const plaster=material(palette.plaster), trim=material(0x494743), floor=material(0xc3b8a7), black=material(palette.dark), ivory=material(palette.ivory);
 const weave=textileTexture();
 const upholstery=material(0xdedbd3);upholstery.bumpMap=weave;upholstery.bumpScale=.016;
 const rugMat=material(0xd4d0c7);rugMat.bumpMap=weave;rugMat.bumpScale=.026;
 const curtain=material(0xbab7af);curtain.bumpMap=weave;curtain.bumpScale=.012;
 const muralMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1});
 // A cutaway room on a raised plinth. The front and right sides remain open for viewing.
 box(room,6.05,.18,4.95,0,-.12,0,plaster,.025);
 box(room,5.86,.065,4.7,0,.006,0,floor);
 const plankColors=[0xb8a68d,0xc7b9a1,0xbeac92,0xc9bca7,0xbda98e].map(v=>material(v));
 let planks=[];for(let i=0;i<13;i++){const z=-2.15+i*.351;for(let j=0;j<4;j++){
 const start=-2.91+j*1.455;const p=box(room,1.442,.024,.339,start+.724,.05,z,plankColors[(i*3+j*2)%5]);p.castShadow=false;planks.push(p);
 }}
 box(room,5.92,3.08,.15,0,1.54,-2.38,plaster);
 const mural=new THREE.Mesh(new THREE.PlaneGeometry(5.79,2.93),muralMat);mural.position.set(0,1.59,-2.299);mural.receiveShadow=true;room.add(mural);
 box(room,5.93,.075,.065,0,.13,-2.275,trim);
 // Left wall with a real window opening and thin dark mullions.
 const wx=-2.93;
 box(room,.14,3.08,.78,wx,1.54,-1.97,plaster);box(room,.14,3.08,1.03,wx,1.54,1.83,plaster);
 box(room,.14,.66,2.47,wx,.33,-.35,plaster);box(room,.14,.43,2.47,wx,2.86,-.35,plaster);
 const windowFrame=material(0x575650);
 for(const z of [-1.58,.88])box(room,.075,2.01,.055,wx+.04,1.665,z,windowFrame);
 box(room,.075,.055,2.5,wx+.04,2.65,-.35,windowFrame);box(room,.075,.055,2.5,wx+.04,.69,-.35,windowFrame);
 box(room,.075,1.99,.045,wx+.04,1.665,-.35,windowFrame);
 box(room,.075,.045,2.43,wx+.04,1.66,-.35,windowFrame);
 const glass=new THREE.MeshStandardMaterial({color:0xe6eef0,transparent:true,opacity:.24,roughness:.25,metalness:.15,side:THREE.DoubleSide,depthWrite:false});
 const pane=new THREE.Mesh(new THREE.PlaneGeometry(2.41,1.95),glass);pane.rotation.y=Math.PI/2;pane.position.set(wx+.045,1.665,-.35);room.add(pane);
 // Woven, pleated curtains and a slim rail.
 const rail=cylinder(room,.024,.024,2.92,wx+.13,2.78,-.35,black,16);rail.rotation.x=Math.PI/2;
 for(let i=0;i<8;i++){let z=-1.76+i*.081;box(room,.11,2.65,.10,wx+.15+Math.sin(i*1.8)*.032,1.39,z,curtain,.045)}
 for(let i=0;i<8;i++){let z=.53+i*.081;box(room,.11,2.65,.10,wx+.15+Math.sin(i*1.8)*.032,1.39,z,curtain,.045)}
 box(room,.065,.075,4.68,wx+.08,.13,0,trim);
 // Upholstered designer sofa: softly rounded back, arms and separate cushions.
 const sofa=new THREE.Group();sofa.position.set(.17,.09,-1.56);room.add(sofa);
 const legMat=material(0x514a42);
 for(let x of [-1.46,1.46])for(let z of [-.37,.37])cylinder(sofa,.043,.03,.18,x,.12,z,legMat,16);
 box(sofa,3.22,.29,.98,0,.31,0,upholstery,.12);
 box(sofa,3.13,.7,.23,0,.75,-.40,upholstery,.10);
 for(let x of [-1.45,1.45])box(sofa,.30,.62,.98,x,.59,0,upholstery,.13);
 for(let i=0;i<3;i++){const x=(i-1)*.90;box(sofa,.88,.21,.73,x,.54,.06,upholstery,.095);const back=box(sofa,.88,.53,.22,x,.82,-.24,upholstery,.09);back.rotation.x=-.12}
 const pillowMat=material(0xb3aea5), pillowLight=material(0xe9e5dc);pillowMat.bumpMap=pillowLight.bumpMap=weave;
 for(const [x,rot,m] of [[-1.06,.19,pillowMat],[1.05,-.2,pillowLight]]){const pillow=box(sofa,.40,.42,.15,x,.86,.03,m,.07);pillow.rotation.z=rot;pillow.rotation.x=-.12}
 // A low rug, sculptural coffee table, books and ceramic vase.
 box(room,3.85,.035,2.35,.14,.089,.57,rugMat,.015);
 const tableMat=material(0x9c9387,.57);
 cylinder(room,.68,.68,.10,.33,.49,.48,tableMat);
 cylinder(room,.26,.36,.40,.33,.25,.48,material(0x766e64));
 box(room,.31,.035,.23,.13,.56,.39,ivory,.006);
 box(room,.25,.027,.18,.12,.59,.40,material(0x676764),.005);
 cylinder(room,.085,.13,.22,.53,.65,.56,material(0xc8c3bb));
 cylinder(room,.055,.065,.06,.53,.79,.56,material(0xc8c3bb));
 // Tall potted foliage adds scale, without obscuring the mural.
 const pot=material(0xb2aea6);cylinder(room,.22,.17,.38,2.28,.27,-1.56,pot);
 cylinder(room,.19,.19,.025,2.28,.47,-1.56,material(0x544f45));
 const leaves=material(0x737c65);const twig=material(0x766e56);
 for(let i=0;i<8;i++){const a=i*2.4;const length=.55+(i%3)*.19;const stem=cylinder(room,.010,.014,length,2.28+Math.cos(a)*.12,.48+length*.46,-1.56+Math.sin(a)*.12,twig,8);stem.rotation.z=Math.cos(a)*.28;stem.rotation.x=Math.sin(a)*.28;const leaf=new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),leaves);leaf.scale.set(.60,.24,1.8);leaf.rotation.set(.6,a,.45);leaf.position.set(2.28+Math.cos(a)*.25,.63+length,-1.56+Math.sin(a)*.25);leaf.castShadow=true;room.add(leaf)}
 return {muralMat,upholstery,rugMat,plankColors,planks};
}
export default function RoomScene({wall,sofa,floor,command,onReady,onUnavailable}){
 const host=useRef(null),api=useRef(null);const callbacks=useRef({onReady,onUnavailable});callbacks.current={onReady,onUnavailable};
 useEffect(()=>{
  const element=host.current;if(!element)return;let renderer,controls,observer,scene,disposed=false,frame=0;let render=()=>{};
  try{
   renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;
   renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
   renderer.domElement.setAttribute('aria-label','Illustrative 3D living room. Drag to orbit, or use the view buttons.');renderer.domElement.setAttribute('role','img');element.appendChild(renderer.domElement);
   scene=new THREE.Scene();scene.background=new THREE.Color(0xecebe8);
   const camera=new THREE.PerspectiveCamera(35,1,.1,65);camera.position.set(7.6,5.55,8.15);
   const model=makeRoom(scene);
   scene.add(new THREE.HemisphereLight(0xffffff,0xa6a096,1.5));
   const key=new THREE.DirectionalLight(0xfff8ee,2.35);key.position.set(3.5,8,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.5,far:18});key.shadow.bias=-.0002;key.shadow.normalBias=.018;scene.add(key);
   const fill=new THREE.DirectionalLight(0xffffff,.7);fill.position.set(-5,4,2);scene.add(fill);
   const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:0xecebe8,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.225;ground.receiveShadow=true;scene.add(ground);
   controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,1.12,-.25);controls.enablePan=false;controls.enableDamping=false;controls.minDistance=7;controls.maxDistance=16;controls.minPolarAngle=.38;controls.maxPolarAngle=1.4;controls.minAzimuthAngle=-.14;controls.maxAzimuthAngle=1.23;controls.enableZoom=false;controls.update();controls.saveState();
   let firstRender=true;
   render=()=>{if(disposed||frame)return;frame=requestAnimationFrame(()=>{frame=0;if(disposed)return;try{renderer.render(scene,camera);if(firstRender){firstRender=false;callbacks.current.onReady?.()}}catch{callbacks.current.onUnavailable?.()}})};
   controls.addEventListener('change',render);
   const resize=()=>{const w=element.clientWidth,h=element.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.fov=w/h<1.1?45:w/h<1.35?41:35;camera.updateProjectionMatrix();renderer.setSize(w,h,false);render()};observer=new ResizeObserver(resize);observer.observe(element);resize();
   api.current={model,render,reset:()=>{controls.reset();render()},rotate:dir=>{const offset=camera.position.clone().sub(controls.target);offset.applyAxisAngle(new THREE.Vector3(0,1,0),dir*.20);camera.position.copy(controls.target).add(offset);controls.update();render()},zoom:dir=>{const offset=camera.position.clone().sub(controls.target);offset.setLength(THREE.MathUtils.clamp(offset.length()+dir*1.15,7,16));camera.position.copy(controls.target).add(offset);controls.update();render()}};
  }catch(error){callbacks.current.onUnavailable?.();renderer?.dispose();renderer?.domElement.remove();return}
  function lost(event){event.preventDefault();callbacks.current.onUnavailable?.()}
  renderer.domElement.addEventListener('webglcontextlost',lost);
  return()=>{disposed=true;if(frame)cancelAnimationFrame(frame);observer?.disconnect();controls?.dispose();renderer?.domElement.removeEventListener('webglcontextlost',lost);const mats=new Set(),geo=new Set(),textures=new Set();scene?.traverse(obj=>{if(obj.geometry)geo.add(obj.geometry);if(obj.material)for(const m of (Array.isArray(obj.material)?obj.material:[obj.material]))mats.add(m)});mats.forEach(m=>{for(const v of Object.values(m))if(v?.isTexture)textures.add(v);m.dispose()});geo.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());renderer?.dispose();renderer?.domElement.remove();api.current=null};
 },[]);
 useEffect(()=>{const a=api.current;if(!a)return;let cancelled=false;const loader=new THREE.TextureLoader();loader.load(wall,texture=>{if(cancelled){texture.dispose();return}texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;const previous=a.model.muralMat.map;a.model.muralMat.map=texture;a.model.muralMat.needsUpdate=true;previous?.dispose();a.render()},undefined,()=>{});return()=>{cancelled=true}},[wall]);
 useEffect(()=>{const a=api.current;if(!a)return;a.model.upholstery.color.set(sofa);a.render()},[sofa]);
 useEffect(()=>{const a=api.current;if(!a)return;const colors=floor==='dark'?[0x60554a,0x766756,0x685c4e,0x7e7061,0x51483c]:[0xb8a68d,0xc7b9a1,0xbeac92,0xc9bca7,0xbda98e];a.model.plankColors.forEach((m,i)=>m.color.set(colors[i]));a.model.rugMat.color.set(floor==='dark'?0xc9c8c3:0xd4d0c7);a.render()},[floor]);
 useEffect(()=>{if(!command||!api.current)return;const a=api.current;if(command.action==='reset')a.reset();else if(command.action==='left')a.rotate(-1);else if(command.action==='right')a.rotate(1);else if(command.action==='in')a.zoom(-1);else if(command.action==='out')a.zoom(1)},[command]);
 return <div className="room-canvas" ref={host}/>;
}
