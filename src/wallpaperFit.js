// Keep the source image's aspect ratio on a wall. Cover crops UVs rather than
// distorting the artwork; contain scales the mesh and shows the complete design.
export const WALL_WIDTH=5.79;
export const WALL_HEIGHT=2.93;
export function wallpaperPlacement(imageWidth,imageHeight,wallWidth=WALL_WIDTH,wallHeight=WALL_HEIGHT,mode='cover'){
 const sourceRatio=imageWidth>0&&imageHeight>0?imageWidth/imageHeight:1;
 const wallRatio=wallWidth/wallHeight;
 if(mode==='contain'){
  const width=Math.min(wallWidth,wallHeight*sourceRatio);
  const height=width/sourceRatio;
  return {width,height,repeatX:1,repeatY:1,offsetX:0,offsetY:0};
 }
 const repeatX=Math.min(1,wallRatio/sourceRatio);
 const repeatY=Math.min(1,sourceRatio/wallRatio);
 return {width:wallWidth,height:wallHeight,repeatX,repeatY,offsetX:(1-repeatX)/2,offsetY:(1-repeatY)/2};
}
