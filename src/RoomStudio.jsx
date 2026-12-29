import React,{lazy,Suspense,useEffect,useMemo,useRef,useState} from 'react';
import {getProduct,media,murals} from './data';
import {Icon} from './icons';
const Scene=lazy(()=>import('./RoomScene.jsx'));
const featuredIds=['119','107','113'];
const walls=[...featuredIds.map(getProduct),...murals.filter(w=>!featuredIds.includes(w.id))];
const sofas=[{name:'Ivory',color:'#ddd8ce'},{name:'Mist',color:'#a6a6a2'},{name:'Charcoal',color:'#50504d'}];
const floors=[{name:'Natural oak',id:'light',color:'#c3b298'},{name:'Smoked oak',id:'dark',color:'#83776b'}];
const wallDensities=[{id:1,label:'Large'},{id:2,label:'Medium'},{id:3,label:'Small'}];
class StudioBoundary extends React.Component{
 constructor(props){super(props);this.state={failed:false}}
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.onError?.()}
 render(){return this.state.failed?null:this.props.children}
}
export default function RoomStudio({openEnquiry}){
 const section=useRef(null),swatchList=useRef(null);
 const [active,setActive]=useState(false),[status,setStatus]=useState('loading'),[wall,setWall]=useState(walls[0]),[sofa,setSofa]=useState(sofas[0]),[floor,setFloor]=useState(floors[0]),[command,setCommand]=useState(null);
 const [query,setQuery]=useState(''),[wallDensity,setWallDensity]=useState(1),[lighting,setLighting]=useState('day'),[depthOfField,setDepthOfField]=useState(false),[depthSupported,setDepthSupported]=useState(true),[wallStatus,setWallStatus]=useState('loading');
 const visibleWalls=useMemo(()=>{const q=query.toLowerCase().trim();return walls.filter(w=>[w.name,w.code,w.color,w.category].join(' ').toLowerCase().includes(q))},[query]);
 useEffect(()=>{if(!section.current)return;if(!('IntersectionObserver'in window)){setActive(true);return}const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setActive(true);obs.disconnect()}},{rootMargin:'240px 0px'});obs.observe(section.current);return()=>obs.disconnect()},[]);
 useEffect(()=>{if(swatchList.current)swatchList.current.scrollTop=0},[query]);
 const action=a=>setCommand(prev=>({action:a,seq:(prev?.seq||0)+1}));
 const resetDesign=()=>{setWall(walls[0]);setSofa(sofas[0]);setFloor(floors[0]);setWallDensity(1);setLighting('day');setDepthOfField(false);setQuery('');if(swatchList.current)swatchList.current.scrollTop=0;action('reset')};
 return <section className="section studio-section" id="room-studio" ref={section}>
  <div className="studio-heading reveal"><div><p className="kicker">Interactive room studio</p><h2>See it in your <em>space.</em></h2></div><p>Explore {walls.length} wallpaper designs, experiment with materials and view your room in 3D.</p></div>
  <div className="studio-layout studio-layout-v2">
   <div className="studio-view">
    <div className="studio-stage">
     {status!=='ready'&&<div className="studio-fallback"><img src={media(wall.room)} alt={wall.name+' interior reference'} loading="lazy"/><div>{status==='unavailable'?'3D preview unavailable on this device':'Loading room preview…'}</div></div>}
     {active&&status!=='unavailable'&&<StudioBoundary onError={()=>setStatus('unavailable')}><Suspense fallback={null}><Scene wall={media(wall.pattern)} wallDensity={wallDensity} sofa={sofa.color} floor={floor.id} lighting={lighting} depthOfField={depthOfField} command={command} onReady={()=>setStatus('ready')} onUnavailable={()=>setStatus('unavailable')} onWallStatus={setWallStatus} onDepthUnavailable={()=>{setDepthSupported(false);setDepthOfField(false)}}/></Suspense></StudioBoundary>}
     <div className="studio-stage-label"><span className={status==='ready'?'ready-dot':'pending-dot'}/> {status==='ready'?'Interactive 3D':status==='unavailable'?'Room reference':'3D room preview'}</div>
     {status==='ready'&&<><div className="studio-view-status" role="status">{wallStatus==='loading'?'Applying wallpaper…':wallStatus==='error'?'Wallpaper image unavailable':''}</div><div className="studio-controls" role="group" aria-label="3D camera controls"><button onClick={()=>action('left')} aria-label="Rotate left"><Icon name="left" size={18}/></button><button onClick={()=>action('right')} aria-label="Rotate right"><Icon name="chevron" size={18}/></button><button onClick={()=>action('in')} aria-label="Zoom in"><Icon name="plus" size={17}/></button><button onClick={()=>action('out')} aria-label="Zoom out">−</button><button className="studio-reset" onClick={()=>action('reset')}>Reset view</button></div></>}
    </div>
    <div className="studio-caption"><span>{wall.name} · {wall.code}</span><span>{status==='ready'?'Drag to rotate · Use + / − to zoom':'Styled interior reference'}</span></div>
    <div className="studio-render-options" aria-label="Preview rendering options">
      <div className="studio-render-option"><span>Lighting</span><div className="studio-segment" role="group" aria-label="Lighting"><button disabled={status!=='ready'} aria-pressed={lighting==='day'} onClick={()=>setLighting('day')}>Daylight</button><button disabled={status!=='ready'} aria-pressed={lighting==='evening'} onClick={()=>setLighting('evening')}>Warm glow</button></div></div>
      <div className="studio-render-option"><span>Depth of field</span><button className={'studio-switch'+(depthOfField?' selected':'')} type="button" aria-pressed={depthOfField} disabled={status!=='ready'||!depthSupported} onClick={()=>setDepthOfField(v=>!v)}><span aria-hidden="true"/>{depthOfField?'On':'Off'}</button></div>
    </div>
   </div>
   <div className="studio-config">
     <fieldset className="studio-wall-field"><legend>Wallpaper <small>{walls.length} designs</small></legend><div className="selected-wall-info"><img src={media(wall.pattern)} alt=""/><div><strong>{wall.name}</strong><p>{wall.code} · {wall.color}</p></div></div>
       <label className="studio-search"><Icon name="search" size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search designs, code or colour" aria-label="Search studio wallpapers"/>{query&&<button onClick={()=>setQuery('')} aria-label="Clear wallpaper search"><Icon name="close" size={14}/></button>}</label>
       <div className="wall-swatches wall-swatches-expanded" ref={swatchList} role="group" aria-label="Choose a wallpaper design">{visibleWalls.length?visibleWalls.map(w=><button key={w.id} className={wall.id===w.id?'selected':''} aria-label={w.name+' wallpaper · '+w.code+' · '+w.color} aria-pressed={wall.id===w.id} title={w.name+' · '+w.color} onClick={()=>setWall(w)}><div><img src={media(w.pattern)} alt="" loading="lazy" decoding="async"/>{wall.id===w.id&&<span><Icon name="check" size={12}/></span>}</div><small>{w.code}</small></button>):<p className="studio-empty">No matching designs.</p>}</div>
       <div className="studio-fit"><span>Pattern scale</span><div className="studio-segment" role="group" aria-label="Wallpaper pattern scale">{wallDensities.map(m=><button key={m.id} onClick={()=>setWallDensity(m.id)} aria-pressed={wallDensity===m.id}>{m.label}</button>)}</div><small>Whole artwork repeats across the wall, without cropping or stretching.</small></div>
     </fieldset>
     <fieldset><legend>Sofa upholstery</legend><div className="tone-swatches">{sofas.map(s=><button key={s.name} className={sofa.name===s.name?'selected':''} onClick={()=>setSofa(s)} aria-pressed={sofa.name===s.name}><span style={{background:s.color}}/>{s.name}</button>)}</div></fieldset>
     <fieldset><legend>Floor finish</legend><div className="tone-swatches floors">{floors.map(f=><button key={f.id} onClick={()=>setFloor(f)} className={floor.id===f.id?'selected':''} aria-pressed={floor.id===f.id}><span style={{background:f.color}}/>{f.name}</button>)}</div></fieldset>
     <button className="button primary studio-enquiry" onClick={()=>openEnquiry(`Room studio: ${wall.name} (${wall.code}), ${wallDensities.find(m=>m.id===wallDensity).label.toLowerCase()} pattern repeat, ${sofa.name} upholstery, ${floor.name}`)}>Enquire about this look <Icon name="arrow" size={18}/></button>
     <button className="studio-reset-design text-link" onClick={resetDesign}>Reset all selections</button>
     <small>Conceptual preview. Confirm actual finishes, dimensions and availability before ordering.</small>
   </div>
  </div>
 </section>
}
