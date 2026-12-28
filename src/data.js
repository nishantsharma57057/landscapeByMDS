import { PRODUCTS } from './murals.js';

export const media = path => import.meta.env.BASE_URL + path.replace(/^\//, '');
export const categories = [
  {id:'wallpapers', name:'Wallpapers', label:'Walls with character', title:'Make every wall a story.', description:'Discover expressive murals, subtle textures and timeless patterns. From botanical scenes to understated finishes, find the backdrop that brings your room to life.', image:'assets/room-107.jpg'},
  {id:'curtains', name:'Curtains', label:'Light, layered beautifully', title:'Frame the light.', description:'Explore sheers, blackout drapes and patterned fabrics that give your rooms privacy, softness and personality.', image:'collections/curtains-sheer.webp'},
  {id:'flooring', name:'Carpets & flooring', label:'Grounded in texture', title:'Start from the ground up.', description:'From inviting area rugs to the natural warmth of wood-inspired flooring, explore finishes that create a sense of comfort underfoot.', image:'collections/flooring-wood.webp'},
  {id:'sofas', name:'Sofas & covers', label:'Comfort with character', title:'Make room for comfort.', description:'Explore ready-made sofa styles and textile covers for a refreshed living space. Enquire for current models, measurements, fabrics and availability.', image:'collections/sofa-curved.webp'},
  {id:'interiors', name:'Interiors', label:'The finishing touch', title:'A space that feels like you.', description:'Bring walls, windows, floors and furnishings together with a considered palette. Explore inspiration for homes, hospitality and workspaces.', image:'assets/room-119.jpg'},
];

const spotlight = [107,119,113,101,134,127];
export const murals = [...PRODUCTS].sort((a,b)=>(spotlight.includes(a.id)?spotlight.indexOf(a.id):99)-(spotlight.includes(b.id)?spotlight.indexOf(b.id):99)||a.id-b.id).map(p=>({...p,id:String(p.id),collection:'wallpapers',image:p.room,description:`${p.color} colourway. A digital wallcovering design from the Landscape by MDS catalogue, adaptable to your wall dimensions. Confirm final artwork, sizing and availability before ordering.`}));
const item = (collection,id,name,category,description,image) => ({collection,id,name,category,description,image,room:image,pattern:image,inspiration:true});
export const products = [
  ...murals,
  item('curtains','curtain-sheer','Sheer curtains','Light filtering','An airy layer that softly diffuses daylight. Pair with a heavier drape for a more flexible window treatment.','collections/curtains-sheer.webp'),
  item('curtains','curtain-blackout','Blackout curtains','Privacy & light control','Dense fabric options for bedrooms, media rooms and spaces that need adjustable daylight.','collections/curtains-blackout.webp'),
  item('curtains','curtain-pattern','Designer printed curtains','Patterned fabrics','A decorative window layer that brings personality to a neutral room. Enquire about fabric, lining and measurements.','collections/curtains-pattern.webp'),
  item('flooring','carpet-area','Handwoven-style area carpets','Area rugs','Introduce tactile warmth and define a seating area with a beautifully textured rug.','collections/flooring-rug.webp'),
  item('flooring','wood-floor','Wooden flooring','Wood finishes','Natural-looking grain and warm tones for a refined, grounded interior. Enquire about material and installation requirements.','collections/flooring-wood.webp'),
  item('flooring','carpet-broadloom','Wall-to-wall carpets','Full-room carpets','Soft continuous flooring for bedrooms, hospitality and quieter spaces.','collections/flooring-carpet.webp'),
  item('sofas','sofa-curved','Curved designer sofas','Ready-made sofas','Rounded silhouettes and soft upholstery for an elegant statement seating area.','collections/sofa-curved.webp'),
  item('sofas','sofa-sectional','Modern sectional sofas','Ready-made sofas','Generous, versatile seating for relaxed family spaces. Ask for dimensions and available configurations.','collections/sofa-sectional.webp'),
  item('sofas','sofa-covers','Sofa covers & upholstery','Covers & fabrics','Explore colour, texture and cover options to refresh your existing sofa. Share its dimensions for guidance.','collections/sofa-covers.webp'),
];

export const catalogues = [
  {name:'Landscape', detail:'42 nature-inspired mural designs', file:'assets/Landscape-by-MDS.pdf',image:'assets/room-107.jpg'},
  {name:'Prakriti', detail:'Nature-inspired wallcoverings',slug:'prakriti'},
  {name:'Nirvana Calm', detail:'Serene botanical patterns',slug:'nirvana-calm'},
  {name:'Nirvana Serene', detail:'Expressive colours & patterns',slug:'nirvana-serene'},
  {name:'Blanc Essence', detail:'Understated contemporary finishes',slug:'blanc'},
  {name:'S Living', detail:'Versatile wallcoverings',slug:'s-living'},
  {name:'Sketch', detail:'Modern textures & tones',slug:'sketch'},
  {name:'Texstyle', detail:'Textile-inspired textures',slug:'texstyle'},
].map(c=>({...c,image:c.image||'catalogues/'+c.slug+'.webp',file:c.file||'catalogues/'+c.slug+'.pdf'}));

const env=import.meta.env;
export const contact = {
  whatsapp:(env.VITE_WHATSAPP_NUMBER||'917428290686').replace(/\D/g,''),
  phone:env.VITE_PHONE||'', email:env.VITE_EMAIL||'', address:env.VITE_SHOWROOM_ADDRESS||'',
  maps:env.VITE_MAPS_URL||'', order:env.VITE_ORDER_URL||'',
  tawkProperty:env.VITE_TAWK_PROPERTY_ID||'6b32be3cef2612443fabd353', tawkWidget:env.VITE_TAWK_WIDGET_ID||'1kav3e7d5',
};
export const whatsappLink = msg => contact.whatsapp ? 'https://wa.me/'+contact.whatsapp+'?text='+encodeURIComponent(msg) : '';
export const mapsLink=contact.maps||(contact.address?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(contact.address):'');
export const externalOrder=contact.order;
export const getProduct=id=>products.find(p=>p.id===String(id));
