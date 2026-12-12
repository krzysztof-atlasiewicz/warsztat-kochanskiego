import * as T from '../../vendor/three/three.module.js';
export const {PI,sin,cos}=Math, tau=2*PI, V=(...a)=>new T.Vector3(...a);
export const clamp=x=>Math.max(0, Math.min(1, Number(x)||0)), smooth=x=>(x=clamp(x),x*x*(3-2*x));
export const rng=seed=>()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
export function group(parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);parent?.add(g);return g;
}
export function root(name,src){
 const g=group(null,name);g.userData={sources:src,units:"m",axes:{west:"-X",east:"+X",up:"+Y",north:"-Z"},status:"interpretation"};return g;
}
export function canvas(w,h,draw){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
export function surface(kind='linen',rep=1){
 const r=rng(311);let t=canvas(128,128,(c,w,h)=>{
 c.fillStyle='#eee';c.fillRect(0,0,w,h);
 for(let i=0;i<4700;i++){
 c.fillStyle='rgba(40,28,12,'+r()*.19+')';c.fillRect(r()*w,r()*h,kind==='wood'?1:1+r()*1.8,kind==='wood'?r()*25:1+r()*2);}
 if(kind==='linen')for(let i=0;i<w;i+=3){c.fillStyle='#734b2115';c.fillRect(i,0,1,h);c.fillRect(0,i,w,1);}
 });if(t){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);}return t;
}
export function mat(color,options={}){return new T.MeshStandardMaterial({color,roughness:.89,metalness:0,...options});}
export const light=(color,power=.65)=>mat(color,{emissive:color,emissiveIntensity:power,roughness:.6});
export function mesh(p,n,geo,m,x=0,y=0,z=0){
 let q=new T.Mesh(geo,m);q.name=n;q.position.set(x,y,z);p.add(q);return q;
}
const boxG=new T.BoxGeometry(),ballG=new T.SphereGeometry(1,18,12),pebbleG=new T.IcosahedronGeometry(1,0),tubeG=new T.CylinderGeometry(1,1,1,9);
export function box(p,n,m,x,y,z,w,h,d){
 const q=mesh(p,n,boxG,m,x,y,z);q.scale.set(w,h,d);return q;
}
export function oval(p,n,m,x,y,z,w,h=w,d=w,faceted=false){
 const q=mesh(p,n,faceted?pebbleG:ballG,m,x,y,z);q.scale.set(w,h,d);return q;
}
export function rod(p,n,m,a,b,r){
 const v=V(...a),d=V(...b).sub(v),c=v.addScaledVector(d,.5);
 const q=mesh(p,n,tubeG,m,...c.toArray()); q.scale.set(r,d.length(),r); q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return q;
}
export function line(p,n,m,points,r,steps=60){
 const crv=new T.CatmullRomCurve3(points.map(a=>V(...a)));
 return mesh(p,n,new T.TubeGeometry(crv,steps,r,6,false),m);
}
export function ring(p,n,m,x,y,z,r,w=.02,flat=true){
 let a=mesh(p,n,new T.TorusGeometry(r,w,6,96),m,x,y,z);
 if(flat)a.rotation.x=PI/2;return a;
}
export function tag(p,n,txt,x,y,z,w,h,bg='#142e37',fg='#fff4c9'){
 const W=Math.round(Math.min(512,Math.max(80,100*w/h))), H=100;
 const t=canvas(W,H,(c)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.font='bold 59px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.fillText(txt,W/2,H*.54,W*.88)});
 const q=mesh(p,n,new T.PlaneGeometry(w,h),mat('#fff',{map:t,side:T.DoubleSide,emissive:'#fff',emissiveMap:t,emissiveIntensity:.32}),x,y,z);
 q.userData.label=txt;return q;
}
export const obj=(g,name)=>g.getObjectByName(name);
export function geom(pos,idx,uv,col){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function cone(p,n,m,x,y,z,rt,rb,h,s=10){return mesh(p,n,new T.CylinderGeometry(rt,rb,h,s),m,x,y,z)}
export function tree(p,n,x,y,z,s,wood,leaf,moss){
 const g=group(p,n,x,y,z);g.scale.setScalar(s);
 cone(g,'Trunk',wood,0,.32,0,.043,.071,.7,7);
 for(const [i,a] of [[0,[0,.77,0,.35,.47,.34]],[1,[.19,.67,.06,.27,.3,.28]],[2,[-.17,.65,-.08,.24,.31,.25]]]){
  let q=oval(g,'Crown_'+i,i===1?moss:leaf,...a,true);q.rotation.y=i*1.6;
 }return g;
}
