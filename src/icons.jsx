import React from 'react';
const paths={
 grid:<><rect x="3" y="3" width="7" height="7" rx=".8"/><rect x="14" y="3" width="7" height="7" rx=".8"/><rect x="3" y="14" width="7" height="7" rx=".8"/><rect x="14" y="14" width="7" height="7" rx=".8"/></>,
 layers:<><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
 sofa:<><path d="M5 11V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M4 19v2m16-2v2"/><path d="M3 10a2 2 0 0 1 2 2v3h14v-3a2 2 0 0 1 4 0v5a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2Z"/></>,

 arrow:<><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></>,
 diagonal:<><path d="M7 17 17 7"/><path d="M7 7h10v10"/></>,
 chevron:<path d="m9 18 6-6-6-6"/>, left:<path d="m15 18-6-6 6-6"/>,
 heart:<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>,
 menu:<><path d="M3 6h18M3 12h18M3 18h18"/></>,
 close:<path d="m6 6 12 12M18 6 6 18"/>,
 search:<><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></>,
 chat:<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"/>,
 pin:<><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
 phone:<path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3.08 5.18 2 2 0 0 1 5.06 3h3a2 2 0 0 1 2 1.72l.6 3a2 2 0 0 1-.57 2.11L8.8 11.1a16 16 0 0 0 4.1 4.1l1.27-1.29a2 2 0 0 1 2.11-.57l3 .6A2 2 0 0 1 22 16.92Z"/>,
 check:<path d="m4 12 5 5L20 6"/>, plus:<path d="M12 5v14M5 12h14"/>,
 download:<><path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/></>,
 swatch:<><rect x="3" y="3" width="12" height="18" rx="2"/><path d="M15 7l5 3-5 8M6 7h6M6 11h6M6 15h6"/></>,
 ruler:<><path d="M3 17 17 3l4 4-14 14L3 17Z"/><path d="m9 11 2 2m2-6 2 2m-10 6 2 2"/></>,
};
export function Icon({name,size=20,filled=false,...props}){if(name==='whatsapp')return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}><path d="M17.6 13.8c-.3-.15-1.75-.86-2.02-.95-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.65.07-1.77-.87-2.92-1.56-4.09-3.56-.3-.51.3-.48.88-1.56.1-.2.05-.37-.03-.52-.08-.15-.68-1.63-.93-2.23-.24-.58-.49-.5-.68-.5h-.58c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.21 5.09 4.51.71.31 1.27.49 1.7.63.71.22 1.37.19 1.89.12.58-.09 1.75-.72 2-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35zM12 2a10 10 0 0 0-8.62 15.08L2 22l5.03-1.32A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.07-1.11l-.36-.21-2.78.73.74-2.7-.24-.38A8 8 0 1 1 12 20z"/></svg>;return <svg width={size} height={size} viewBox="0 0 24 24" fill={filled?'currentColor':'none'} stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>}
