import React,{lazy,Suspense,useEffect,useRef,useState} from 'react';
import {getProduct,media} from './data';
import {Icon} from './icons';
const Scene=lazy(()=>import('./RoomScene.jsx'));
const walls=['119','107','113'].map(getProduct);
const sofas=[{name:'Ivory',color:'#dedbd3'},{name:'Mist',color:'#a6a6a2'},{name:'Charcoal',color:'#50504d'}];
const floors=[{name:'Natural oak',id:'light',color:'#c3b298'},{name:'Smoked oak',id:'dark',color:'#83776b'}];
class StudioBoundary extends React.Component{
 constructor(props){super(props);this.state={failed:false}}
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.onError?.()}
 render(){return this.state.failed?null:this.props.children}
}
export default function RoomStudio({openEnquiry}){
 const section=useRef(null);
 const [active,setActive]=useState(false),[status,setStatus]=useState('loading'),[wall,setWall]=useState(walls[0]),[sofa,setSofa]=useState(sofas[0]),[floor,setFloor]=useState(floors[0]),[command,setCommand]=useState(null);
 useEffect(()=>{if(!section.current)return;if(!('IntersectionObserver'in window)){setActive(true);return}const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setActive(true);obs.disconnect()}},{rootMargin:'240px 0px'});obs.observe(section.current);return()=>obs.disconnect()},[]);
 const action=a=>setCommand(prev=>({action:a,seq:(prev?.seq||0)+1}));
 return <section className="section studio-section" id="room-studio" ref={section}>
  <div className="studio-heading reveal"><div><p className="kicker">Interactive room studio</p><h2>See it in your <em>space.</em></h2></div><p>Mix a wallpaper, sofa tone and floor finish in a rotatable 3D room.</p></div>
  <div className="studio-layout">
   <div className="studio-view">
    <div className="studio-stage">
     {status!=='ready'&&<div className="studio-fallback"><img src={media(wall.room)} alt={wall.name+' interior reference'} loading="lazy"/><div>{status==='unavailable'?'3D preview unavailable on this device':'Loading room preview…'}</div></div>}
     {active&&status!=='unavailable'&&<StudioBoundary onError={()=>setStatus('unavailable')}><Suspense fallback={null}><Scene wall={media(wall.pattern)} sofa={sofa.color} floor={floor.id} command={command} onReady={()=>setStatus('ready')} onUnavailable={()=>setStatus('unavailable')}/></Suspense></StudioBoundary>}
     <div className="studio-stage-label"><span className={status==='ready'?'ready-dot':'pending-dot'}/> {status==='ready'?'Interactive 3D':status==='unavailable'?'Room reference':'3D room preview'}</div>
     {status==='ready'&&<div className="studio-controls" role="group" aria-label="3D camera controls"><button onClick={()=>action('left')} aria-label="Rotate left"><Icon name="left" size={18}/></button><button onClick={()=>action('right')} aria-label="Rotate right"><Icon name="chevron" size={18}/></button><button onClick={()=>action('in')} aria-label="Zoom in"><Icon name="plus" size={17}/></button><button onClick={()=>action('out')} aria-label="Zoom out">−</button><button className="studio-reset" onClick={()=>action('reset')}>Reset view</button></div>}
    </div>
    <div className="studio-caption"><span>{wall.name} · {wall.code}</span><span>{status==='ready'?'Drag to rotate · Use + / − to zoom':'Styled interior reference'}</span></div>
   </div>
   <div className="studio-config">
     <fieldset><legend>Wallpaper</legend><p>{wall.name} <span>{wall.code}</span></p><div className="wall-swatches">{walls.map(w=><button key={w.id} className={wall.id===w.id?'selected':''} aria-label={w.name+' wallpaper'} aria-pressed={wall.id===w.id} onClick={()=>setWall(w)}><img src={media(w.pattern)} alt=""/>{wall.id===w.id&&<span><Icon name="check" size={12}/></span>}</button>)}</div></fieldset>
     <fieldset><legend>Sofa upholstery</legend><div className="tone-swatches">{sofas.map(s=><button key={s.name} className={sofa.name===s.name?'selected':''} onClick={()=>setSofa(s)} aria-pressed={sofa.name===s.name}><span style={{background:s.color}}/>{s.name}</button>)}</div></fieldset>
     <fieldset><legend>Floor finish</legend><div className="tone-swatches floors">{floors.map(f=><button key={f.id} onClick={()=>setFloor(f)} className={floor.id===f.id?'selected':''} aria-pressed={floor.id===f.id}><span style={{background:f.color}}/>{f.name}</button>)}</div></fieldset>
     <button className="button primary studio-enquiry" onClick={()=>openEnquiry(`Room studio: ${wall.name} (${wall.code}), ${sofa.name} upholstery, ${floor.name}`)}>Enquire about this look <Icon name="arrow" size={18}/></button>
     <small>Conceptual preview. Confirm actual finishes, dimensions and availability before ordering.</small>
   </div>
  </div>
 </section>
}
