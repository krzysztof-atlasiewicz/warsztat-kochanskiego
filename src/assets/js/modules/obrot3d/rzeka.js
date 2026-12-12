import * as THREE from '../../vendor/three/three.module.js';
import {PI,cos,sin,tau,root,clamp,smooth,group,mat,mesh,oval,rod,line,ring,tag,geom,light,box,canvas,rng,obj,tree,surface} from './common.js';
export const L=.586, D=10*L, entry=(1+Math.SQRT1_2)/2, exit=1-entry, speed=.8, duration=8;
const drift=u=>(u-.5)*duration*speed;
function fish(p){
 const f=group(p,'Fish'),rand=rng(387);
 const skin=canvas(256,128,(c,w,h)=>{
 const gr=c.createLinearGradient(0,0,0,h);
 ['#344945','#586d62','#acaa70','#d9c897','#f5e1bb'].forEach((col,i)=>gr.addColorStop(i/4,col));c.fillStyle=gr;c.fillRect(0,0,w,h);
 for(let j=1;j<16;j++)for(let i=0;i<34;i++){
 c.strokeStyle='rgba(25,41,34,'+(.15+rand()*.28)+')';c.lineWidth=1.2;
 c.beginPath();c.arc(i*8+4*(j%2),j*8,5.2,-1.25,1.25);c.stroke();}
 });
 const pos=[],uv=[],idx=[],N=28,F=24;
 for(let i=0;i<=N;i++)for(let j=0;j<=F;j++){
 const u=i/N,t=tau*j/F,s=Math.pow(sin(PI*u),.76)*(1.12-.56*u)+.082+.11*u,y=cos(t)*s;
 pos.push(-.452*u,.084*y-.012*sin(PI*u),.056*s*sin(t));uv.push(u,(1+y/1.1)/2);
 const k=i*(F+1)+j;if(i<N&&j<F)idx.push(k,k+1,k+F+1,k+1,k+F+2,k+F+1);
 }
 mesh(f,'Flank',geom(pos,idx,uv),mat('#fff',{map:skin,side:THREE.DoubleSide,roughness:.55}));
 const red=mat('#b45832',{side:THREE.DoubleSide}),tail=mat('#805939',{side:THREE.DoubleSide});
 const fin=(n,m,pts,ix)=>mesh(f,n,geom(pts,ix),m);
 fin('Tail',tail,[-.441,0,0,-.565,.079,0,-.535,0,.009,-.565,-.079,0],[0,1,2,0,2,3]);
 fin('Dorsal',tail,[-.18,.042,0,-.27,.117,0,-.314,.038,0],[0,1,2]);
 for(let d of [-1,1]){
 const s=d===1?'Near':'Far';
 fin('Fin_'+s,red,[-.12,-.024,.039*d,-.215,-.089,.079*d,-.188,-.037,.044*d],[0,1,2]);
 fin('Pelvic_'+s,red,[-.25,-.052,.021*d,-.327,-.121,.036*d,-.31,-.043,.02*d],[0,1,2]);
 oval(f,'Iris_'+s,light('#ebbc56',.3),-.074,.013,.041*d,.015);
 oval(f,'Pupil_'+s,mat('#191e1f'),-.072,.014,.051*d,.009);
 }
 oval(f,'Mouth',mat('#754530'),-.01,-.004,0,.011,.012,.014);
 return f;
}
export function local(u,rzut){
 const s=rzut===20?smooth((u-exit)/(entry-exit)):0;
 return [-2*L*s,(-10+rzut*4*u*(1-u))*L,0];
}
function path(u,rzut,frame){let [x,y,z]=local(u,rzut);return [x+(frame==='brzeg'?drift(u):0),y,z];}
function scale(g){
 const s=group(g,'Scale',-6.2,0,.4),white=light('#fff2c3',.37),ice=light('#72d8d1',.3);
 rod(s,'Ruler',white,[0,-D,0],[0,D,0],.025);
 for(let i=-10;i<=10;i++){
 const major=i%5===0;
 rod(s,'Tick_'+(i+10),major?white:ice,[0,i*L,0],[major?.42:.19,i*L,0],major?.021:.014);
 if(major)tag(s,'Label_'+(i+10),(i>0?'+':'')+i,-.51,i*L,0,.88,.455);
 }
}
export function createModel(){
 const g=root('River',['K15','K16','K17','U1','I4','Z1','R3']);const rand=rng(167);
 Object.assign(g.userData,{lokiec_m:L,prad_m_s:speed,czas_umowny_s:duration,przesada:{perla:'symbol; promień 0,045 m dla czytelności',czas:'umowny'},uklad:'ryba'});
 const shore=group(g,'Bank'),sand=mat('#a2875b',{map:surface('sand',3)}),clay=mat('#70503a'),stones=['#776652','#92866c','#404d50','#beb18b'].map(c=>mat(c));
 box(shore,'Alluvium',clay,0,-7.44,0,38,.72,5.7);box(shore,'Bed',sand,0,-6.97,0,38,.23,5.66);
 const bed=group(shore,'Pebbles');
 for(let i=0;i<160;i++){let s=.055+.23*rand();oval(bed,'Stone_'+i,stones[i%4],(rand()-.5)*31,-6.86,(rand()-.5)*5.25,s*1.52,s*.72,s,true).rotation.y=rand()*6;}
 box(shore,'BankCut',mat('#305650',{map:surface('rock',4)}),0,-3.33,-2.95,38,7.16,.52);
 box(shore,'Grass',mat('#68854a'),0,.27,-3.12,38,.21,1);
 const wood=mat('#685141'),leaf=mat('#345f4c'),moss=mat('#6a8a4b');
 for(let i=0;i<14;i++){let x=i*2.15-14;if(Math.abs(x)>2.6)tree(shore,'Willow_'+i,x,.37,-3.15,.88+rand()*1.23,wood,leaf,moss);}
 const plants=group(shore,'Rushes'),reed=mat('#789447'),stem=mat('#516939');
 for(let i=0;i<36;i++){const x=(rand()-.5)*30;if(Math.abs(x)<2)continue;
 for(let j=0;j<4;j++)rod(plants,'Reed_'+i+'_'+j,j%2?reed:stem,[x,.36,-2.69],[x+(rand()-.5)*.51,.59+rand()*.64,-2.64],.027);
 }
 const w=group(g,'Water');
 box(w,'WaterVolume',mat('#109ca9',{transparent:true,opacity:.22,depthWrite:false,roughness:.36,emissive:'#004859',emissiveIntensity:.3}),0,-3.426,0,30,6.852,5.34);
 box(w,'Waterline',light('#6be9de',.32),0,0,2.669,30,.036,.03);
 const shimmer=light('#80ddd4',.16);shimmer.transparent=true;shimmer.opacity=.56;shimmer.depthWrite=false;
 const streaks=group(w,'Currents');for(let i=0;i<65;i++){
 const len=.21+rand()*.86,q=box(streaks,'Flow_'+i,shimmer,0,-rand()*6.46-.11,rand()*1.8-2.2,len,.014,.02);q.userData.offset=rand()*24;
 }
 const foam=light('#bcefe7',.18);for(let i=0;i<51;i++){
 let q=box(streaks,'Ripple_'+i,foam,0,.014,rand()*5-2.5,.15+.86*rand(),.014,.042);q.userData.offset=rand()*24;}
 scale(g);fish(g);
 const pearl=oval(g,'Pearl',mat('#fff0c1',{emissive:'#ffe4a3',emissiveIntensity:.72,roughness:.21,metalness:.2}),0,0,0,.045);
 const tracks=group(g,'Tracks'),ink=light('#ffe49a',.67);
 for(let frame of ['ryba','brzeg'])for(let r of [9,20]){
 const a=group(tracks,frame==='ryba'?'FishPath_'+r:'BankPath_'+r);
 if(r===9&&frame==='ryba')rod(a,'Trace',ink,[0,-D,0],[0,-L,0],.022);
 else line(a,'Trace',ink,Array.from({length:101},(_,i)=>path(i/100,r,frame)),.023,128);
 if(r===20)ring(a,'Splash',ink,...path(entry,r,frame),.255,.033);
 }
 const halo=ring(g,'Highlight',light('#fff5cc',.7),0,0,0,.108,.013,false);
 const origin=group(g,'ReferenceMarks');
 for(let i=0;i<13;i++)rod(origin,'Plumb_'+i,shimmer,[0,-D+.455*i,-.12],[0,-D+.455*i+.205,-.12],.013);
 const span=group(origin,'TwoCubits');rod(span,'Span',ink,[-2*L,-D-.36,0],[0,-D-.36,0],.018);
 for(let x of [-2*L,0])rod(span,x?'Left':'Right',ink,[x,-D-.43,0],[x,-D-.255,0],.02);
 tag(span,'SpanLabel','2',-L,-D-.36,.07,.29,.29);
 setPhase(g,.55,20);return g;
}
export function setUklad(g,u='ryba'){
 if(!['ryba','brzeg'].includes(u))throw new RangeError(u);
 g.userData.uklad=u;setPhase(g,g.userData.faza||0,g.userData.rzut||20);
}
export function setPhase(g,u,rzut=20){
 if(![9,20].includes(+rzut))throw new RangeError(rzut);rzut=+rzut;u=clamp(u);
 const frame=g.userData.uklad,fish=frame==='ryba',dx=fish?0:drift(u);
 obj(g,'Bank').position.x=fish?-drift(u):0;
 obj(g,'Fish').position.set(dx,-D,0);
 obj(g,'Pearl').position.set(...path(u,rzut,frame));obj(g,'Highlight').position.copy(obj(g,'Pearl').position);obj(g,'Highlight').visible=u>.045&&u<.955;obj(g,'ReferenceMarks').position.x=dx;
 obj(g,'TwoCubits').visible=rzut===20;
 for(let q of obj(g,'Currents').children)q.position.x=(q.userData.offset+dx+24)%24-12;
 for(let q of obj(g,'Tracks').children)q.visible=q.name===(fish?'FishPath_':'BankPath_')+rzut;
 Object.assign(g.userData,{faza:u,rzut});
}
