import * as THREE from '../../vendor/three/three.module.js';
import {PI,cos,sin,root,rng,smooth,group,clamp,mat,surface,mesh,box,oval,rod,line,ring,tag,geom,cone,tree,obj,light} from './common.js';
const cases={stoi:['Still','#e3edf6',0],kochanski:['Kochanski','#ffaf3d',5.3],ptolemeusz:['Ptolemy','#e384e7',5.3],dzis:['Today','#29e1d3',2.45]};
export function height(x,z){
 const r=Math.hypot(x,z*1.12),f=1-smooth((r-12)/64);
 return f*(32+smooth((r-12)/20)*(2.2*sin(x*.26+z*.13)+1.55*sin(z*.44)+1.8*cos(.35*r-.4*z)+.8*sin(x*.7-z)));
}
function terrain(g,rand){
 const p=[],t=[],uv=[],col=[];const nx=136,nz=84;
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
 const x=2*i-188,z=2*j-84,y=height(x,z),k=j*(nx+1)+i;
 const field=Math.floor((z+x*.12+400)/16)+7*Math.floor((x-z*.15+328)/26);
 const tint=y<.01?['#8e9e58','#b1ae61','#c3ae69','#8b9b66','#8f9c54'][field%5]:
 Math.abs(height(x-1,z)-height(x+1,z))+Math.abs(height(x,z+1)-height(x,z-1))>2.9?'#928572':y>30?'#9ca969':'#768951';
 const c=new THREE.Color(tint).multiplyScalar(.82+rand()*.32);
 p.push(x,y,z);col.push(c.r,c.g,c.b);uv.push(x/14,z/14);
 if(i<nx&&j<nz)t.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2);
 }
 let tex=surface('grass');const s=mesh(g,'Mountain',geom(p,t,uv,col),mat('#fff',{map:tex,vertexColors:true,flatShading:true,side:THREE.DoubleSide}));s.userData={sources:['K19','R1'],plateau_m:32};
 const sides=mat('#816a46');for(let s of [-1,1]){
 box(g,'RimSide_'+s,sides,136*s-52,-.24,0,.06,.47,168);
 box(g,'RimEnd_'+s,sides,-52,-.24,s*84,272,.47,.06);}
 box(g,'Plain',mat('#564b3a'),-52,-3.225,0,272,5.55,168);
 box(g,'Base',mat('#263e3b'),-52,-6.45,0,273,.9,169);
}
function observer(p,name,x,y,z,i,palette){
 const {wool,boot,leather,cream,skin,brass}=palette,g=group(p,name,x,y,z);g.rotation.y=1.12+i*.063;
 const cloth=wool[i%wool.length];
 for(const d of [-1,1]){
 const u=group(g,d>0?'Right':'Left',d*.097,0,0);
 box(u,'Shoe',boot,0,.057,.032,.125,.114,.245);cone(u,'Stocking',cream,0,.3,0,.062,.047,.39);
 cone(u,'Breeches',cloth,0,.608,0,.09,.078,.3);
 rod(u,'Sleeve',cloth,[d*.09,1.31,0],[d*.167,1.04,.04],.077);
 rod(u,'Forearm',cloth,[d*.167,1.04,.04],[d*.14,.83,.132],.061);
 rod(u,'Cuff',cream,[d*.145,.877,.11],[d*.14,.83,.132],.068);
 oval(u,'Hand',skin,d*.14,.778,.145,.05,.074,.05,true);
 }
 cone(g,'CoatSkirt',cloth,0,.813,0,.169,.259,.412).scale.z=.72;
 cone(g,'Coat',cloth,0,1.169,0,.217,.151,.37).scale.z=.7;
 cone(g,'Belt',leather,0,1,0,.174,.179,.077).scale.z=.78;
 box(g,'Clasp',brass,0,1,.14,.07,.052,.016);
 const strap=box(g,'Sash',cream,0,1.171,.138,.059,.457,.018);strap.rotation.z=.694;
 cone(g,'Collar',cream,0,1.385,0,.082,.14,.083);
 oval(g,'Head',skin,0,1.533,.016,.112,.156,.114);
 oval(g,'Hair',boot,0,1.542,-.052,.124,.166,.091);
 cone(g,'Brim',boot,0,1.654,0,.261,.264,.021,18).rotation.z=.085;
 cone(g,'Hat',boot,0,1.727,0,.115,.149,.148,12);
 cone(g,'Ribbon',cloth,0,1.691,0,.148,.154,.034,12);
 oval(g,'Contact',palette.shade,0,.007,0,.29,.008,.194);
 return g;
}
// The four paths are explanatory drawings in a local frame, without a time or distance calibration.
export function sketch(u,v){
 const k=cases[v][2],f=v==='dzis'?smooth(u):smooth((u-.22)/.56);
 return [-k*f,32.13+10.9*sin(PI*u),0];
}
export function createModel(){
 const g=root('Experiment',['K14','K19','K22','R1','I1','I2','I3']);const rand=rng(8685);
 Object.assign(g.userData,{przesada:'Widok lokalny. Tor i znaki umowne, bez skali odległości i czasu.',symbolic:true,terrain_m:[272,32,168],observers:6});
 terrain(g,rand);
 const linen=surface('linen'),timber=mat('#774830',{map:surface('wood')}),leaf=mat('#325340'),moss=mat('#547142'),bark=mat('#534332'),gold=light('#ffca58',.42),stone=mat('#83776a');
 const f=group(g,'Grove');let used=[];
 for(let i=0;i<228;i++){
 const x=2*Math.round(-89+125*rand()),z=2*Math.round(-38+76*rand()),y=height(x,z);
 if(Math.abs(z)<5||Math.hypot(x,z)<16||used.some(([a,b])=>Math.hypot(a-x,b-z)<5.2))continue;
 used.push([x,z]);let h=2+rand()*3.4;
 if(y>4&&rand()<.44){oval(f,'Rock_'+i,stone,x,y-.45,z,2.4,1.4+rand(),1.7,true);continue;}
 tree(f,'Tree_'+i,x,y-.18,z,h,bark,leaf,moss);
 }
 const wl=group(g,'WestLine');
 const road=mat('#d7ba87');
 line(g,'Footpath',road,Array.from({length:34},(_,i)=>[-178+i*3,-.47,44+5*sin(i*.36)]),.62,60);
 const huts=group(g,'Hamlet');
 for(const [i,x] of [-151,-135,-124,-110].entries()){
   const z=35+5*sin(i*1.1),house=group(huts,'Cottage_'+i,x,0,z);
   house.rotation.y=.18*cos(i*2);box(house,'Wall',mat('#d4b68c'),0,1.19,0,5.15,2.38,3.8);
   box(house,'Door',bark,-1,.87,1.921,.86,1.74,.06);box(house,'Window',bark,1.18,1.35,1.922,.94,.76,.06);
   for(const d of [-1,1])box(house,d>0?'RoofNorth':'RoofSouth',timber,0,3.04,d*1.05,5.75,.28,2.64).rotation.x=.61*d;
 }

 for(let i=0;i<40;i++){const x=-i*2;rod(wl,'Line_'+i,gold,[x,height(x,0)+.1,0],[x-2,height(x-2,0)+.1,0],.092);}
 rod(wl,'Line_Plain',gold,[-80,.021,0],[-177,.021,0],.048);
 const flag=mat('#a74628',{map:linen,side:THREE.DoubleSide}),cream=mat('#efdeb8',{map:linen});
 const pal={wool:['#9e4031','#415768','#ac693c'].map(c=>mat(c,{map:linen})),cream,boot:mat('#332926'),leather:timber,skin:mat('#b88262'),brass:mat('#d7a455',{metalness:.35}),shade:mat('#514933',{transparent:true,opacity:.38})};
 for(let i=0;i<6;i++){
 const x=-90-i*15;observer(g,'Soldier_0'+(i+1),x,0,0,i,pal);
 const h=group(wl,'Flag_'+(i+1),x-.92,0,0);rod(h,'Pole',timber,[0,0,0],[0,2.94,0],.047);
 mesh(h,'Pennant',geom([0,2.9,0,-1.62,2.5,.1,0,2.15,0],[0,1,2],[0,1,1,.5,0,0]),flag);
 }
 observer(g,'Witness_01',1.45,32,-1.65,2,pal).rotation.y=-1.5;
 observer(g,'Witness_02',2.25,32,1.58,1,pal).rotation.y=-2;
 const a=group(g,'VerticalReference',0,32,0);ring(a,'Origin',gold,0,.03,0,.58,.04);
 for(let i=0;i<12;i++)rod(a,'Tick_'+i,cream,[0,.2+i*.287,-.1],[0,.37+i*.287,-.1],.023);
 tag(a,'SourceMeasure','XII',0,3.83,-.1,1.23,.57);
 const display=group(g,'Diagram');
 for(const [key,[name,color,k]] of Object.entries(cases)){
 const ink=light(color,.47);
 if(key==='stoi')rod(display,'Trail_'+name,ink,sketch(0,key),sketch(.5,key),.047);else line(display,'Trail_'+name,ink,Array.from({length:61},(_,i)=>sketch(i/60,key)),.047,88);
 ring(display,'Return_'+name,ink,-k,32.074,0,.345,.056);
 }
 oval(display,'Ball',light('#fffae0',.7),0,0,0,.246);
 setPhase(g,.55,'kochanski');return g;
}
export function setPhase(g,u,wariant='kochanski'){
 if(!Object.hasOwn(cases,wariant))throw new RangeError(wariant);u=clamp(u);
 for(const [key,[name]] of Object.entries(cases))for(let prefix of ['Trail_','Return_'])obj(g,prefix+name).visible=key===wariant;
 const q=obj(g,'Ball');q.position.set(...sketch(u,wariant));q.material.emissive.set(cases[wariant][1]);
 Object.assign(g.userData,{faza:u,wariant});
}
