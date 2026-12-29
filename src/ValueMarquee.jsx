import React,{useState} from 'react';
import {Icon} from './icons';
const items=[
 ['swatch','Curated collections'],
 ['ruler','Size & finish guidance'],
 ['chat','Personal design enquiries'],
 ['grid','42 designer wallpapers'],
 ['layers','Curtains, carpets & flooring'],
 ['sofa','Sofas & interior inspiration'],
];
function MarqueeItems({duplicate=false}){
 return <div className="value-strip-group" aria-hidden={duplicate||undefined}>{items.map(([icon,label])=><div className="value-strip-item" key={label}><span className="value-strip-icon"><Icon name={icon} size={23}/></span><span className="value-strip-copy">{label}</span><span className="value-strip-divider" aria-hidden="true"/></div>)}</div>;
}
export default function ValueMarquee(){
 const [paused,setPaused]=useState(false);
 return <section className={'value-strip value-marquee'+(paused?' is-paused':'')} aria-label="Our collections and services">
  <div className="value-marquee-viewport" tabIndex={0} aria-label="Scrolling collections and services"><div className="value-marquee-track"><MarqueeItems/><MarqueeItems duplicate/></div></div>
  <div className="value-marquee-controls"><button className="value-marquee-toggle" onClick={()=>setPaused(v=>!v)} aria-label={paused?'Resume scrolling services':'Pause scrolling services'} aria-pressed={paused} title={paused?'Resume scrolling':'Pause scrolling'}>{paused?<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="m8 5 13 7-13 7z"/></svg>:<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>}</button></div>
 </section>;
}
