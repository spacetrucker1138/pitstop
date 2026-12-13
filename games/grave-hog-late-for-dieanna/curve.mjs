// World-space centerline in front of the cemetery gate. Simulation always
// runs in local road coordinates: lane, distance, height. No camera roll.
const L=35,A=3.18;
export function bend(d){
 if(d<=0||d>=L)return 0;
 return A*Math.sin(Math.PI*d/L)**2
}
export function slope(d){
 return d<=0||d>=L?0:A*Math.PI/L*Math.sin(2*Math.PI*d/L)
}
// Only the long first paving section and paired curb strips need extra loops.
export function windSurface(geometry,mid,plane=false){
 const p=geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const at=mid+(plane?p.getY(i):-p.getZ(i));
  p.setX(i,p.getX(i)+bend(at))
 }
 geometry.userData.wound=true;geometry.computeVertexNormals();
 return geometry
}
// Move fixed scenery down the road as one batch. Fence rails get the
// centerline secant, not gaps between tangent segments.
export function hedge(matrix){
 const e=matrix.elements,d=-e[14],length=e[10];
 if(d<=0||d>=L)return;
 e[12]+=bend(d);
 if(length>1.95&&length<2.3&&Math.abs(e[8])<.01){
  e[8]+=bend(d-length*.5)-bend(d+length*.5)
 }
}
