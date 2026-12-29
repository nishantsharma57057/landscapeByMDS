import React,{useEffect,useRef} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {wallpaperPlacement} from './wallpaperFit';

const palette={plaster:0xe8e6e0,ivory:0xf2eee6,dark:0x292927};
const timber={
 light:[0xbca483,0xc9b79b,0xbfa482,0xd0bfa3,0xb89f7e],
 dark:[0x605247,0x796856,0x6a5c4b,0x897765,0x594b40],
};
const material=(color,roughness=.82,extra={})=>new THREE.MeshStandardMaterial({color,roughness,...extra});
function canvasMap(width,height,draw,repeatX=1,repeatY=1){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 draw(canvas.getContext('2d'),width,height);
 const tex=new THREE.CanvasTexture(canvas);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(repeatX,repeatY);return tex;
}
function noise(x,y){const n=Math.sin(x*12.9898+y*78.233)*43758.5453;return n-Math.floor(n)}
function woodTexture(){
 // Continuous sinusoidal grain + seeded fine noise. Local, deterministic, no downloads.
 const t=canvasMap(512,128,(c,w,h)=>{
  const im=c.createImageData(w,h),d=im.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const bend=5*Math.sin(x*.017)+1.4*Math.sin(x*.047),grain=.6*Math.sin((y+bend)*.8)+.24*Math.sin((y+bend)*2.7)+.16*Math.sin(y*.18+x*.006);
   const n=noise(x,y);
   const v=Math.round(221+grain*17+n*8);
   const i=(y*w+x)*4;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255;
  }c.putImageData(im,0,0);
 });t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
function fabricTexture(repeat=5){
 return canvasMap(128,128,(c,w,h)=>{
  const im=c.createImageData(w,h),d=im.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const warp=(Math.cos(x*Math.PI/2)+1)*.5,weft=(Math.sin(y*Math.PI/2)+1)*.5;
   const v=Math.round(172+warp*35+weft*27+noise(x,y)*13),i=(y*w+x)*4;
   d[i]=d[i+1]=d[i+2]=v;d[i+3]=255;
  }c.putImageData(im,0,0);
 },repeat,repeat);
}
function box(parent,w,h,d,x,y,z,mat,radius=0){
 const mesh=new THREE.Mesh(radius?new RoundedBoxGeometry(w,h,d,3,radius):new THREE.BoxGeometry(w,h,d),mat);
 mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function cylinder(parent,r1,r2,h,x,y,z,mat,segments=36){
 const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function makeInstanced(parent,geometry,mat,transforms,colors){
 const mesh=new THREE.InstancedMesh(geometry,mat,transforms.length),dummy=new THREE.Object3D();
 transforms.forEach((t,i)=>{
  dummy.position.set(...t.position);dummy.rotation.set(...(t.rotation||[0,0,0]));dummy.scale.set(...(t.scale||[1,1,1]));dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
  if(colors)mesh.setColorAt(i,new THREE.Color(colors[i]));
 });
 mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();parent.add(mesh);return mesh;
}
function curtainMesh(parent,x,zStart,zEnd,mat){
 // Procedural drapery surface: each vertical fold is a wave; lower fabric flares naturally.
 const g=new THREE.PlaneGeometry(1,1,48,22),pos=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<pos.count;i++){
  const u=uv.getX(i),v=uv.getY(i),wave=Math.sin(u*Math.PI*2*7),foldAmplitude=.045+.022*(1-v);
  pos.setXYZ(i,x+wave*foldAmplitude+.016*Math.sin(v*8+u*12)*(1-v),.10+v*2.57,zStart+(zEnd-zStart)*u+.025*Math.sin(u*Math.PI)*(1-v));
 }
 g.computeVertexNormals();const mesh=new THREE.Mesh(g,mat);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function makeRoom(scene){
 const room=new THREE.Group();scene.add(room);
 const plaster=material(palette.plaster,.94),trim=material(0x55534e,.78),floorBase=material(0x8e8170,.9),ivory=material(palette.ivory,.76);
 const weave=fabricTexture(6),rugWeave=fabricTexture(10),grain=woodTexture();
 // Physically based surfaces: diffuse colour, micro-relief, roughness, and metalness.
 const upholstery=new THREE.MeshPhysicalMaterial({color:0xddd8ce,roughness:.91,metalness:0,bumpMap:weave,bumpScale:.012,sheen:1,sheenColor:new THREE.Color(0x69655e),sheenRoughness:.85});
 const rugMat=material(0xd4d0c7,.95,{bumpMap:rugWeave,bumpScale:.020});
 const curtain=material(0xd0ccc2,.9,{side:THREE.DoubleSide,bumpMap:weave,bumpScale:.010});
 const muralMat=material(0xffffff,.95);
 const black=material(palette.dark,.42,{metalness:.45});
 const brushedMetal=new THREE.MeshPhysicalMaterial({color:0x676058,roughness:.31,metalness:.72,clearcoat:.16});
 // Architectural cutaway plinth and GPU-instanced, staggered timber floorboards.
 box(room,6.05,.18,4.95,0,-.12,0,plaster,.025);
 box(room,5.86,.065,4.7,0,.006,0,floorBase);
 const floorMat=material(0xffffff,.76,{map:grain,bumpMap:grain,bumpScale:.014});
 const boards=[],boardIndices=[];
 const left=-2.92,right=2.92,rowWidth=4.64/14;
 for(let row=0;row<14;row++){
  let x=left,part=0;const first=[1.48,.73,1.14][row%3];
  while(x<right-.02){const length=Math.min(part===0?first:1.48,right-x);const z=-2.32+(row+.5)*rowWidth;
   boards.push({position:[x+length/2,.05,z],scale:[Math.max(.01,length-.008),.026,rowWidth-.007]});boardIndices.push((row*3+part*2)%5);
   x+=length;part++;
  }
 }
 const plankMesh=makeInstanced(room,new THREE.BoxGeometry(1,1,1),floorMat,boards,boardIndices.map(i=>timber.light[i]));plankMesh.castShadow=false;
 const updateFloor=mode=>{const colors=timber[mode]||timber.light;boardIndices.forEach((v,i)=>plankMesh.setColorAt(i,new THREE.Color(colors[v])));plankMesh.instanceColor.needsUpdate=true};
 box(room,5.92,3.08,.15,0,1.54,-2.38,plaster);
 const mural=new THREE.Mesh(new THREE.PlaneGeometry(1,1),muralMat);mural.position.set(0,1.59,-2.299);mural.receiveShadow=true;mural.visible=false;room.add(mural);
 box(room,5.93,.075,.065,0,.13,-2.275,trim);
 // Left wall, framed opening and true procedural curtain geometry.
 const wx=-2.93;
 box(room,.14,3.08,.78,wx,1.54,-1.97,plaster);box(room,.14,3.08,1.03,wx,1.54,1.83,plaster);
 box(room,.14,.66,2.47,wx,.33,-.35,plaster);box(room,.14,.43,2.47,wx,2.86,-.35,plaster);
 const windowFrame=material(0x575650,.46,{metalness:.25});
 for(const z of [-1.58,.88])box(room,.075,2.01,.055,wx+.04,1.665,z,windowFrame);
 box(room,.075,.055,2.5,wx+.04,2.65,-.35,windowFrame);box(room,.075,.055,2.5,wx+.04,.69,-.35,windowFrame);
 box(room,.075,1.99,.045,wx+.04,1.665,-.35,windowFrame);box(room,.075,.045,2.43,wx+.04,1.66,-.35,windowFrame);
 const glass=new THREE.MeshPhysicalMaterial({color:0xe7ecee,transparent:true,opacity:.18,roughness:.18,metalness:0,side:THREE.DoubleSide,depthWrite:false});
 const pane=new THREE.Mesh(new THREE.PlaneGeometry(2.41,1.95),glass);pane.rotation.y=Math.PI/2;pane.position.set(wx+.045,1.665,-.35);room.add(pane);
 const rail=cylinder(room,.024,.024,2.92,wx+.14,2.78,-.35,black,16);rail.rotation.x=Math.PI/2;
 curtainMesh(room,wx+.17,-1.78,-1.06,curtain);curtainMesh(room,wx+.17,.49,1.17,curtain);
 box(room,.065,.075,4.68,wx+.08,.13,0,trim);
 // Rounded, modular sofa; each cushion is its own procedural geometry.
 const sofa=new THREE.Group();sofa.position.set(.17,.09,-1.56);room.add(sofa);
 const legMat=material(0x514a42,.42,{metalness:.18});
 for(let x of [-1.46,1.46])for(let z of [-.37,.37])cylinder(sofa,.043,.03,.18,x,.12,z,legMat,16);
 box(sofa,3.22,.29,.98,0,.31,0,upholstery,.12);box(sofa,3.13,.7,.23,0,.75,-.40,upholstery,.10);
 for(let x of [-1.45,1.45])box(sofa,.30,.62,.98,x,.59,0,upholstery,.13);
 for(let i=0;i<3;i++){const x=(i-1)*.90;box(sofa,.88,.21,.73,x,.54,.06,upholstery,.095);const back=box(sofa,.88,.53,.22,x,.82,-.24,upholstery,.09);back.rotation.x=-.12}
 const pillowMat=material(0xa29c8f,.9,{bumpMap:weave,bumpScale:.012}),pillowLight=material(0xe9e5dc,.9,{bumpMap:weave,bumpScale:.012});
 for(const [x,rot,m] of [[-1.06,.19,pillowMat],[1.05,-.2,pillowLight]]){const pillow=box(sofa,.40,.42,.15,x,.86,.03,m,.07);pillow.rotation.z=rot;pillow.rotation.x=-.12}
 // Rug and instanced fringe, round coffee table, ceramic objects and books.
 box(room,3.85,.035,2.35,.14,.089,.57,rugMat,.015);
 const fringe=[];for(let i=0;i<50;i++)for(const z of [-.64,1.78])fringe.push({position:[-1.72+i*.076,.092,z],scale:[.014,.015,.10]});
 const rugFringe=makeInstanced(room,new THREE.BoxGeometry(1,1,1),rugMat,fringe);rugFringe.castShadow=false;
 const tableMat=new THREE.MeshPhysicalMaterial({color:0xb2a99b,roughness:.42,metalness:0,clearcoat:.27,clearcoatRoughness:.49});
 cylinder(room,.68,.68,.10,.33,.49,.48,tableMat);cylinder(room,.26,.36,.40,.33,.25,.48,material(0x766e64,.68));
 box(room,.31,.035,.23,.13,.56,.39,ivory,.006);box(room,.25,.027,.18,.12,.59,.40,material(0x676764),.005);
 const ceramic=new THREE.MeshPhysicalMaterial({color:0xd1ccc3,roughness:.38,clearcoat:.35,clearcoatRoughness:.3});
 const vaseProfile=[new THREE.Vector2(.055,0),new THREE.Vector2(.105,.025),new THREE.Vector2(.122,.09),new THREE.Vector2(.103,.15),new THREE.Vector2(.06,.195),new THREE.Vector2(.052,.25),new THREE.Vector2(.042,.25),new THREE.Vector2(.04,.19),new THREE.Vector2(.068,.09),new THREE.Vector2(.045,.02)];
 const vase=new THREE.Mesh(new THREE.LatheGeometry(vaseProfile,28),ceramic);vase.position.set(.53,.54,.56);vase.castShadow=vase.receiveShadow=true;room.add(vase);
 // Emissive opal-glass floor lamp plus a real local light.
 cylinder(room,.19,.19,.06,-1.99,.11,-1.31,brushedMetal);
 cylinder(room,.018,.018,1.52,-1.99,.89,-1.31,brushedMetal,16);
 const lampMat=new THREE.MeshPhysicalMaterial({color:0xeee4d1,roughness:.43,emissive:0xffd69b,emissiveIntensity:.38,clearcoat:.18});
 const globe=new THREE.Mesh(new THREE.SphereGeometry(.19,24,16),lampMat);globe.position.set(-1.99,1.77,-1.31);room.add(globe);
 const lampLight=new THREE.PointLight(0xffc884,.65,4.5,2);lampLight.position.copy(globe.position);room.add(lampLight);
 // Plants: procedural stems and shared GPU-instanced leaves.
 const pot=material(0xb2aea6,.8);cylinder(room,.22,.17,.38,2.28,.27,-1.56,pot);cylinder(room,.19,.19,.025,2.28,.47,-1.56,material(0x544f45));
 const leafMat=material(0xffffff,.74),twig=material(0x766e56),leaves=[],leafColors=[];
 for(let i=0;i<12;i++){
  const a=i*2.39996,length=.55+(i%4)*.16;const stem=cylinder(room,.009,.013,length,2.28+Math.cos(a)*.12,.48+length*.46,-1.56+Math.sin(a)*.12,twig,8);stem.rotation.z=Math.cos(a)*.28;stem.rotation.x=Math.sin(a)*.28;
  leaves.push({position:[2.28+Math.cos(a)*.23,.58+length,-1.56+Math.sin(a)*.24],rotation:[.8,a,.43+Math.cos(a)*.12],scale:[.62,.17,1.85]});
  leafColors.push([0x6d775b,0x7e886d,0x515e4b,0x8c9275][i%4]);
 }
 makeInstanced(room,new THREE.SphereGeometry(.14,12,8),leafMat,leaves,leafColors);
 return {mural,muralMat,upholstery,rugMat,updateFloor,lampMat,lampLight};
}

export default function RoomScene({wall,wallDensity,sofa,floor,lighting,depthOfField,command,onReady,onUnavailable,onWallStatus,onDepthUnavailable}){
 const host=useRef(null),api=useRef(null),densityRef=useRef(wallDensity);
 densityRef.current=wallDensity;
 const callbacks=useRef({onReady,onUnavailable,onWallStatus,onDepthUnavailable});callbacks.current={onReady,onUnavailable,onWallStatus,onDepthUnavailable};
 useEffect(()=>{
  const element=host.current;if(!element)return;
  let renderer,controls,observer,entryObserver,scene,model,camera,composer,bokeh,renderPass,outputPass,disposed=false,frame=0,introFrame=0,dof=false,firstRender=true;
  let render=()=>{};
  const disposeComposer=()=>{bokeh?.dispose();renderPass?.dispose?.();outputPass?.dispose();composer?.dispose();composer=bokeh=renderPass=outputPass=undefined};
  const stopIntro=()=>{if(introFrame){cancelAnimationFrame(introFrame);introFrame=0}};
  try{
   renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
   renderer.domElement.setAttribute('aria-label','Illustrative 3D living room. Drag to orbit, or use the view buttons.');renderer.domElement.setAttribute('role','img');element.appendChild(renderer.domElement);
   scene=new THREE.Scene();scene.background=new THREE.Color(0xecebe8);
   camera=new THREE.PerspectiveCamera(35,1,.1,65);camera.position.set(7.6,5.55,8.15);model=makeRoom(scene);
   const hemisphere=new THREE.HemisphereLight(0xffffff,0xa6a096,1.5);scene.add(hemisphere);
   const key=new THREE.DirectionalLight(0xfff8ee,2.35);key.position.set(3.5,8,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
   Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.5,far:18});key.shadow.bias=-.0002;key.shadow.normalBias=.028;scene.add(key);
   const fill=new THREE.DirectionalLight(0xffffff,.7);fill.position.set(-5,4,2);scene.add(fill);
   const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),material(0xecebe8,1));ground.rotation.x=-Math.PI/2;ground.position.y=-.225;ground.receiveShadow=true;scene.add(ground);
   controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,1.12,-.25);controls.enablePan=false;controls.enableDamping=false;controls.minDistance=7;controls.maxDistance=16;controls.minPolarAngle=.38;controls.maxPolarAngle=1.4;controls.minAzimuthAngle=-.14;controls.maxAzimuthAngle=1.23;controls.enableZoom=false;controls.update();controls.saveState();
   const applyWallpaper=()=>{
    const texture=model.muralMat.map;if(!texture)return;
    const image=texture.image,p=wallpaperPlacement(image.naturalWidth||image.width,image.naturalHeight||image.height,undefined,undefined,densityRef.current);
    model.mural.scale.set(p.width,p.height,1);
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.repeat.set(p.repeatX,p.repeatY);texture.offset.set(p.offsetX,p.offsetY);texture.updateMatrix();
    model.mural.visible=true;render();
   };
   const setupComposer=()=>{
    if(composer)return;
    composer=new EffectComposer(renderer);composer.setPixelRatio(Math.min(1,renderer.getPixelRatio()));
    renderPass=new RenderPass(scene,camera);bokeh=new BokehPass(scene,camera,{focus:camera.position.distanceTo(controls.target),aperture:.0045,maxblur:.0075});
    outputPass=new OutputPass();composer.addPass(renderPass);composer.addPass(bokeh);composer.addPass(outputPass);composer.setSize(element.clientWidth,element.clientHeight);
   };
   render=()=>{if(disposed||frame)return;frame=requestAnimationFrame(()=>{
    frame=0;if(disposed)return;
    try{
     if(dof){try{setupComposer();bokeh.uniforms.focus.value=camera.position.distanceTo(controls.target);composer.render()}catch{dof=false;disposeComposer();callbacks.current.onDepthUnavailable?.();renderer.render(scene,camera)}}
     else renderer.render(scene,camera);
     if(firstRender){firstRender=false;callbacks.current.onReady?.()}
    }catch{callbacks.current.onUnavailable?.()}
   })};
   controls.addEventListener('change',render);controls.addEventListener('start',stopIntro);
   const resize=()=>{const w=element.clientWidth,h=element.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.fov=w/h<1.1?45:w/h<1.35?41:35;camera.updateProjectionMatrix();renderer.setSize(w,h,false);composer?.setSize(w,h);render()};observer=new ResizeObserver(resize);observer.observe(element);resize();
   // Scroll-entry animation. It settles once, never fights the visitor's controls.
   if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    entryObserver=new IntersectionObserver(entries=>{
     if(!entries.some(e=>e.isIntersecting))return;entryObserver.disconnect();element.classList.add('room-entered');
     // Animate the actual camera on capable devices; lower-powered devices still get the CSS entrance.
     if((navigator.hardwareConcurrency||2)<6||matchMedia('(pointer: coarse)').matches)return;
     const initial=camera.position.clone().sub(controls.target),start=performance.now();
     const tick=now=>{introFrame=0;if(disposed)return;const t=Math.min(1,(now-start)/650),angle=.095*(1-t)**3;camera.position.copy(controls.target).add(initial.clone().applyAxisAngle(new THREE.Vector3(0,1,0),angle));controls.update();render();if(t<1)introFrame=requestAnimationFrame(tick)};
     introFrame=requestAnimationFrame(tick);
    },{threshold:.28});entryObserver.observe(element);
   }
   api.current={model,render,applyWallpaper,
    setLighting:mode=>{const evening=mode==='evening';hemisphere.intensity=evening ? .65 : 1.5;key.intensity=evening ? .95 : 2.35;fill.intensity=evening ? .28 : .7;model.lampMat.emissiveIntensity=evening ? 2.6 : .38;model.lampLight.intensity=evening ? 17 : .65;renderer.toneMappingExposure=evening ? 1.18 : 1.02;render()},
    setDepth:enabled=>{dof=enabled;render()},
    reset:()=>{stopIntro();controls.reset();render()},
    rotate:dir=>{stopIntro();const offset=camera.position.clone().sub(controls.target);offset.applyAxisAngle(new THREE.Vector3(0,1,0),dir*.20);camera.position.copy(controls.target).add(offset);controls.update();render()},
    zoom:dir=>{stopIntro();const offset=camera.position.clone().sub(controls.target);offset.setLength(THREE.MathUtils.clamp(offset.length()+dir*1.15,7,16));camera.position.copy(controls.target).add(offset);controls.update();render()}
   };
  }catch{callbacks.current.onUnavailable?.();renderer?.dispose();renderer?.domElement.remove();return}
  const lost=event=>{event.preventDefault();callbacks.current.onUnavailable?.()};renderer.domElement.addEventListener('webglcontextlost',lost);
  return()=>{
   disposed=true;if(frame)cancelAnimationFrame(frame);stopIntro();observer?.disconnect();entryObserver?.disconnect();controls?.dispose();disposeComposer();
   renderer.domElement.removeEventListener('webglcontextlost',lost);
   const mats=new Set(),geo=new Set(),textures=new Set();
   scene?.traverse(obj=>{if(obj.geometry)geo.add(obj.geometry);if(obj.material)for(const m of(Array.isArray(obj.material)?obj.material:[obj.material]))mats.add(m);if(obj.isLight)obj.shadow?.map?.dispose();if(obj.isInstancedMesh)obj.dispose()});
   mats.forEach(m=>{for(const v of Object.values(m))if(v?.isTexture)textures.add(v);m.dispose()});geo.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());
   renderer.dispose();renderer.domElement.remove();api.current=null;
  };
 },[]);
 useEffect(()=>{
  const a=api.current;if(!a)return;let cancelled=false;callbacks.current.onWallStatus?.('loading');a.model.mural.visible=false;a.render();
  new THREE.TextureLoader().load(wall,texture=>{
   if(cancelled){texture.dispose();return}texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
   const previous=a.model.muralMat.map;a.model.muralMat.map=texture;a.model.muralMat.needsUpdate=true;previous?.dispose();a.applyWallpaper();callbacks.current.onWallStatus?.('ready');
  },undefined,()=>{if(!cancelled)callbacks.current.onWallStatus?.('error')});
  return()=>{cancelled=true};
 },[wall]);
 useEffect(()=>{api.current?.applyWallpaper()},[wallDensity]);
 useEffect(()=>{const a=api.current;if(!a)return;a.model.upholstery.color.set(sofa);a.render()},[sofa]);
 useEffect(()=>{const a=api.current;if(!a)return;a.model.updateFloor(floor);a.model.rugMat.color.set(floor==='dark'?0xc9c8c3:0xd4d0c7);a.render()},[floor]);
 useEffect(()=>{api.current?.setLighting(lighting)},[lighting]);
 useEffect(()=>{api.current?.setDepth(depthOfField)},[depthOfField]);
 useEffect(()=>{if(!command||!api.current)return;const a=api.current;if(command.action==='reset')a.reset();else if(command.action==='left')a.rotate(-1);else if(command.action==='right')a.rotate(1);else if(command.action==='in')a.zoom(-1);else if(command.action==='out')a.zoom(1)},[command]);
 return <div className="room-canvas" ref={host}/>;
}
