import * as THREE from '../../vendor/three/three.module.js';
import land from './land.js';
import {PI,cos,sin,tau,root,clamp,smooth,group,mat,mesh,oval,rod,line,ring,tag,cone,light,canvas,rng,obj} from './common.js';
const phi=52*PI/180,R=3,arc=.86,start=-.33,lag=.215;
export const omega=7.2921e-5,earthRadius=6371000;
export const speed=deg=>omega*earthRadius*cos(deg*PI/180);
export const dropEast=(h,deg=52)=>omega*cos(deg*PI/180)*9.81*(2*h/9.81)**1.5/3;
const coords=(lat,a,r)=>[r*cos(lat)*sin(a),r*sin(lat),r*cos(lat)*cos(a)];
function map(){
 return canvas(1024,512,(c,w,h)=>{
 const rnd=rng(600);const grad=c.createLinearGradient(0,0,0,h);
 ['#367484','#164864','#123755','#175471','#468590'].forEach((a,i)=>grad.addColorStop(i/4,a));c.fillStyle=grad;c.fillRect(0,0,w,h);
 for(let poly of land){
 c.beginPath();for(let part of poly){part.forEach(([lon,lat],i)=>{let x=(lon+180)*w/360,y=(90-lat)*h/180;i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();}
 const grd=c.createLinearGradient(0,0,0,h);['#eee8c9','#82ab8d','#d5b275','#8da77d','#c3ae7b','#8eaf91','#efe8d8'].forEach((v,i)=>grd.addColorStop(i/6,v));
 c.fillStyle=grd;c.fill('evenodd');c.strokeStyle='#e7e1b4';c.lineWidth=.85;c.stroke();
 }
 c.fillStyle='rgba(236,245,225,.21)';for(let i=0;i<24;i++)c.fillRect(i*w/24,0,.7,h);
 for(let j=1;j<12;j++)c.fillRect(0,j*h/12,w,.7);
 for(let i=0;i<33500;i++){c.fillStyle=rnd()>.5?'#eada9822':'#05192e22';c.fillRect(rnd()*w,rnd()*h,1.3,1.3);}
 });
}
function meridianPoint(u){return coords(phi,-lag*smooth(u),R+.18+.94*sin(PI*u));}
export function createModel(){
 const g=root('Globe',['F1','F2','M1','K14','K22','R2']);
 g.userData.przesada={promien_modelu_m:R,skala:R/earthRadius,obrot_wzgledem_12_s:arc/(omega*12),kat_obrotu_rad:arc,odchylenie_umowne_rad:lag,skala_odchylenia:'symboliczna',wysokosc_umowna_m:.94};
 g.userData.speed52_m_s=speed(52);g.userData.axes={north:'+Y (axis)',east:'positive rotation about Y',local:'At the front equator east is +X and north is +Y.'};
 const surface=group(g,'Earth');const ocean=mesh(surface,'PhysicalMap',new THREE.SphereGeometry(R,96,64),mat('#fff',{map:map(),emissive:'#123344',emissiveIntensity:.26}));
 ocean.rotation.y=-PI/2-.31;
 const gold=light('#ffc667',.72),teal=light('#6be6de',.57),ivory=light('#f6e8c2',.47);
 rod(g,'Axis',ivory,[0,-3.69,0],[0,3.8,0],.017);cone(g,'North',gold,0,3.9,0,0,.09,.26);
 ring(surface,'Equator',teal,0,0,0,R+.012,.014);
 ring(surface,'Parallel52',gold,0,R*sin(phi),0,R*cos(phi)+.02,.022);
 const site=group(surface,'Summit',...coords(phi,0,R));site.rotation.x=PI/2-phi;
 cone(site,'Mountain',mat('#754532'),0,.085,0,.018,.104,.18,7);
 ring(site,'Site',gold,0,.011,0,.129,.014);
 rod(surface,'LocalVertical',ivory,coords(phi,0,R+.17),coords(phi,0,R+1.14),.008);
 const trac=group(surface,'Motion');line(trac,'WestwardArc',gold,Array.from({length:50},(_,i)=>meridianPoint(i/49)),.013,72);
 oval(trac,'Ball',light('#fff5c3',1),0,0,0,.088);
 const badge=tag(surface,'Latitude','52° N',...coords(phi,.44,R+.23),.6,.228);badge.rotation.order='YXZ';badge.rotation.y=.44;badge.rotation.x=-.48;
 const sky=group(g,'Sky'),rand=rng(111);
 const geo=new THREE.OctahedronGeometry(1),pos=[];
 for(let i=0;i<420;i++){
 const a=tau*rand(),b=Math.asin(2*rand()-1),origin=coords(b,a,5.6+rand()*.65),s=.009+.018*rand();
 for(let j=0;j<geo.attributes.position.count*3;j++)pos.push(origin[j%3]+s*geo.attributes.position.array[j]);
 }
 const stars=new THREE.BufferGeometry();stars.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));stars.computeVertexNormals();const st=mesh(sky,'Stars',stars,light('#ebf0ce',.9));st.material.depthWrite=false;st.renderOrder=-10;
 const skyCage=group(sky,'CelestialSphere');
 const mer=mat('#cebd99',{transparent:true,opacity:.23,depthWrite:false,emissive:'#bbbeae'});
 for(let i=0;i<5;i++){const m=ring(skyCage,'SkyCircle_'+i,mer,0,0,0,5.33,.008,false);m.rotation.y=PI*i/5;}
 ring(skyCage,'SkyEquator',mer,0,0,0,5.33,.009);
 // In the historical objection the sky carries the upper air west.
 // The arrowheads share the sky's rotation. Spacing and height are graphic conventions.
 const air=group(sky,'UpperAir');
 air.userData={sources:['K22','R2'],status:'historical hypothesis',direction:'west',angularScale:'schematic'};
 const violet=light('#d8a4ff',.46),ribbon=mat('#a37dcc',{emissive:'#c292ed',emissiveIntensity:.75,transparent:true,opacity:.77,depthWrite:false});
 for(const [row,latDeg,radius,count,offset] of [[0,39,3.54,8,.27],[1,51,3.74,7,.22],[2,62,3.9,6,.47]]){
  const lat=latDeg*PI/180, span=.72/(radius*cos(lat));
  for(let i=0;i<count;i++){
   const lon=offset+i*tau/count;
   const band=group(air,'AirStream_'+row+'_'+i);
   line(band,'Wisp',ribbon,Array.from({length:7},(_,j)=>coords(lat,lon+span*j/6,radius)),.018,12);
   const tip=cone(band,'WestTip',violet,...coords(lat,lon,radius),0,.058,.155,9);
   tip.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-cos(lon),0,sin(lon)));
  }
 }
 const arrows=group(g,'EastwardMotion');
 line(arrows,'EquatorialArc',teal,Array.from({length:19},(_,i)=>coords(0,(i-9)*.053,3.22)),.028,32);
 const head=cone(arrows,'Direction',teal,...coords(0,.49,3.22),0,.09,.23);
 head.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(cos(.49),0,-sin(.49)));
 setWidok(g,'kopernik');setPhase(g,.49);return g;
}
export function setWidok(g,widok='kopernik'){
 if(!['kopernik','ptolemeusz'].includes(widok))throw new RangeError(widok);g.userData.widok=widok;
 const old=widok==='ptolemeusz';obj(g,'CelestialSphere').visible=old;obj(g,'UpperAir').visible=old;
 const arr=obj(g,'EastwardMotion');arr.rotation.z=old?PI:0;arr.scale.setScalar(old?1.38:1);
 setPhase(g,g.userData.faza||0);
}
export function setPhase(g,u){
 u=clamp(u);const old=g.userData.widok==='ptolemeusz';
 obj(g,'Earth').rotation.y=start+(old?0:u*arc);obj(g,'Sky').rotation.y=old?-u*arc:0;
 obj(g,'Ball').position.set(...meridianPoint(u));g.userData.faza=u;
}
