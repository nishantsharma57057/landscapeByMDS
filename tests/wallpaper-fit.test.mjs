import assert from 'node:assert/strict';
import {wallpaperPlacement,WALL_WIDTH,WALL_HEIGHT} from '../src/wallpaperFit.js';
for(const [w,h] of [[625,624],[624,624],[1200,350],[300,1000],[14,9]]){
 const cover=wallpaperPlacement(w,h);
 const sourceRegionRatio=(w*cover.repeatX)/(h*cover.repeatY);
 assert.ok(Math.abs(sourceRegionRatio-WALL_WIDTH/WALL_HEIGHT)<1e-9,'cover texture aspect ratio must match wall');
 assert.ok(cover.repeatX<=1&&cover.repeatY<=1&&cover.offsetX>=0&&cover.offsetY>=0);
 const fit=wallpaperPlacement(w,h,undefined,undefined,'contain');
 assert.ok(Math.abs(fit.width/fit.height-w/h)<1e-9,'full artwork ratio must match source');
 assert.ok(fit.width<=WALL_WIDTH&&fit.height<=WALL_HEIGHT+1e-9);
 assert.equal(fit.repeatX,1);assert.equal(fit.repeatY,1);
}
console.log('Wallpaper placement: all aspect-ratio tests passed.');
