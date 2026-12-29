// Repeat whole artwork tiles, never crop UVs or distort a tile to match the wall.
// If the source ratio does not divide the wall perfectly, centre the largest
// whole-tile rectangle and leave a narrow uncovered trim rather than cut artwork.
export const WALL_WIDTH=5.79;
export const WALL_HEIGHT=2.93;
export function wallpaperPlacement(imageWidth,imageHeight,wallWidth=WALL_WIDTH,wallHeight=WALL_HEIGHT,density=1){
 const sourceRatio=Number.isFinite(imageWidth/imageHeight)&&imageWidth>0&&imageHeight>0?imageWidth/imageHeight:1;
 const wallRatio=wallWidth/wallHeight;
 const cols=Math.max(1,Math.round(wallRatio/sourceRatio));
 const rows=Math.max(1,Math.round(sourceRatio/wallRatio));
 const scale=Number.isFinite(density)?Math.max(1,Math.min(3,Math.round(density))):1;
 const repeatX=cols*scale,repeatY=rows*scale;
 const tileWidth=Math.min(wallWidth/repeatX,wallHeight/repeatY*sourceRatio);
 const tileHeight=tileWidth/sourceRatio;
 return {width:tileWidth*repeatX,height:tileHeight*repeatY,repeatX,repeatY,offsetX:0,offsetY:0};
}
