import assert from 'node:assert/strict';
import {wallpaperPlacement,WALL_WIDTH,WALL_HEIGHT} from '../src/wallpaperFit.js';
const dimensions=[[620,624],[623,624],[624,624],[625,624],[626,626],[627,626],[628,624],[1200,350],[300,1000],[14,9]];
for(const [w,h] of dimensions){
 const base=wallpaperPlacement(w,h);
 for(const density of [1,2,3]){
  const tile=wallpaperPlacement(w,h,undefined,undefined,density);
  assert.ok(Math.abs((tile.width/tile.repeatX)/(tile.height/tile.repeatY)-w/h)<1e-9,'each tile must preserve the source image aspect ratio');
  assert.ok(tile.width<=WALL_WIDTH+1e-9&&tile.height<=WALL_HEIGHT+1e-9,'whole tile grid must fit wall');
  assert.ok(Number.isInteger(tile.repeatX)&&Number.isInteger(tile.repeatY),'repeat must contain complete tiles');
  assert.equal(tile.offsetX,0);assert.equal(tile.offsetY,0);
  assert.equal(tile.repeatX,base.repeatX*density);assert.equal(tile.repeatY,base.repeatY*density);
  assert.ok(Math.abs(tile.width-base.width)<1e-9&&Math.abs(tile.height-base.height)<1e-9,'scale changes repeat density, not total wall coverage');
  assert.ok(Math.abs(tile.width-WALL_WIDTH)<1e-9||Math.abs(tile.height-WALL_HEIGHT)<1e-9,'grid fits at least one dimension exactly');
  if(w/h>.98&&w/h<1.02){
   assert.equal(tile.repeatX,2*density);assert.equal(tile.repeatY,density);
   assert.ok(tile.width*tile.height/(WALL_WIDTH*WALL_HEIGHT)>.98,'catalogue image covers at least 98% of wall');
  }
 }
}
console.log('Wallpaper repeat geometry: all aspect-ratio and whole-tile tests passed.');
