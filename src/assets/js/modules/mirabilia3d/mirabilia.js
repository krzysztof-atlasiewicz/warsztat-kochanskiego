import * as THREE from '../../vendor/three/three.module.js';
import { mergeVertices } from '../../vendor/three/BufferGeometryUtils.js';

// One millimetre in model space. The assembly converts all local dimensions to metres.
export const R = 0.018;
const r=R*1000, tau=2*Math.PI, state=new WeakMap(), V=THREE.Vector2;
const group=(p,n)=>{const a=new THREE.Group();a.name=n;p.add(a);return a};
const mesh=(p,n,g,m,x=0,y=0,z=0)=>{const a=new THREE.Mesh(g,m);a.name=n;a.position.set(x,y,z);p.add(a);return a};
const shape=points=>new THREE.Shape(points.map(([x,y])=>new V(x,y)));
function extrusion(s,t,bevel=0,steps=40){
  const g=new THREE.ExtrudeGeometry(s,{depth:t,curveSegments:steps,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2});
  // Circular contours may end with a coincident point. Remove zero-area triangles
  // before indexing so BVH tests and glTF normals only use real surfaces.
  const keep=[],tri=new THREE.Triangle(),pos=g.attributes.position;
  for(let i=0;i<pos.count;i+=3){
    tri.setFromAttributeAndIndices(pos,i,i+1,i+2);
    if(tri.getArea()>1e-8)keep.push(i,i+1,i+2);
  }
  g.setIndex(keep);g.clearGroups();
  const h=mergeVertices(g,1e-5);g.dispose();return h;
}
function circle(rad,x=0,y=0,hole=false){const s=hole?new THREE.Path():new THREE.Shape();s.absarc(x,y,rad,0,tau,hole);return s}
function annulus(outer,inner,t,steps=50){const s=circle(outer);s.holes.push(circle(inner,0,0,true));return extrusion(s,t,0,steps)}
function roundHole(s,x,y,rad){s.holes.push(circle(rad,x,y,true))}
function clipUV(g,w,h){
  const {uv,position:p}=g.attributes;
  for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/w,.5+p.getY(i)/h);
  return g;
}
function canvas(size,paint){
  const c=typeof document==='undefined'?new OffscreenCanvas(size,size):document.createElement('canvas');
  c.width=c.height=size;const b=c.getContext('2d');b.translate(size/2,size/2);
  paint(b,size);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
function materials(){
  const m=(name,color,metalness,roughness,map=null)=>new THREE.MeshStandardMaterial({name,color,metalness,roughness,map});
  const wood=canvas(256,b=>{
    b.fillStyle='#241915';b.fillRect(-128,-128,256,256);
    for(let i=-134;i<134;i++){
      b.strokeStyle=i%4?'rgba(0,0,0,.24)':'rgba(173,112,65,.14)';b.lineWidth=.85;
      b.beginPath();for(let j=-128;j<=128;j+=4)b.lineTo(i+1.6*Math.sin(j/37+i/14)+.65*Math.cos(j/19-.37*i),j);b.stroke();
    }
  });
  return {gold:m('Warm gilded brass',0xe8b562,.77,.31),shadow:m('Antique bronze',0x815122,.74,.45),
    pale:m('Polished edge',0xffd787,.73,.27),silver:m('Silvered brass',0xe0d4be,.62,.44),
    black:m('Ebony moulding',0x170f0b,.12,.34),wood:m('Ebony grain',0xffffff,.07,.45,wood),
    blue:m('Blued steel',0x163467,.66,.30),ink:m('Blackened engraving',0x251810,.12,.58),
    dark:m('Midnight enamel',0x112539,.34,.31),copper:m('Drive copper',0xb35e32,.58,.36),
    guide:m('Pointer trace',0x07afad,.12,.36),dial:m('Engraved silver',0xffffff,.47,.47,dialArt()),
    crest:m('Sun medallion',0xffffff,.49,.42,roundArt('brak')),
    planety:m('Seven planets',0xffffff,.31,.4,roundArt('planety')),
    zodiak:m('Twelve signs',0xffffff,.31,.4,roundArt('zodiak'))};
}
function ring(b,r,stroke,w=1){b.beginPath();b.arc(0,0,r,0,tau);b.strokeStyle=stroke;b.lineWidth=w;b.stroke()}
function star(b,x,y,r,n=4){b.beginPath();for(let i=0;i<2*n;i++){let a=Math.PI*i/n,z=i%2?r*.27:r;b.lineTo(x+Math.cos(a)*z,y+Math.sin(a)*z)}b.closePath();b.fill()}
function dialArt(){
  return canvas(1024,b=>{
    b.fillStyle='#e2d9c5';b.fillRect(-512,-512,1024,1024);
    for(let j=0;j<1024;j++){b.fillStyle='rgba(104,67,23,'+(.03*(1+Math.sin(j*213.1)))+')';b.fillRect(-512,j-512,1024,1)}
    for(let k of [478,484,495,500]){b.lineWidth=k===495?6:1.6;b.strokeStyle=k===495?'#aa783b':'#624323';b.strokeRect(-k,-k,2*k,2*k)}
    for(let x of [-1,1])for(let y of [-1,1]){
      b.save();b.scale(x,y);b.translate(458,458);b.scale(-1,-1);
      const leaf=(x,y,a,l,w)=>{
        b.save();b.translate(x,y);b.rotate(a);b.beginPath();b.moveTo(0,0);
        b.bezierCurveTo(l*.43,w,l*.72,-w*.53,l,0);b.bezierCurveTo(l*.6,-w,l*.36,-w*.7,0,0);
        b.fillStyle='#c19b58';b.fill();b.lineWidth=1.5;b.strokeStyle='#654521';b.stroke();b.restore();
      };
      for(let i=0;i<2;i++){
        b.save();if(i)b.transform(0,1,1,0,0,0);
        for(let j=0;j<3;j++){
          b.save();b.translate(3+j*96,6);b.scale(1-j*.21,1-j*.21);
          b.beginPath();b.moveTo(0,0);b.bezierCurveTo(85,-8,146,58,87,98);b.bezierCurveTo(43,130,21,62,54,51);b.bezierCurveTo(84,39,92,80,68,76);
          b.lineWidth=5;b.strokeStyle='#815724';b.stroke();b.lineWidth=2;b.strokeStyle='#e4bf76';b.stroke();
          leaf(96,81,-.53,64,16);leaf(56,15,.08,65,21);leaf(78,100,-.06,78,15);leaf(123,44,-.13,54,13);
          b.restore();
        }
        b.restore();
      }
      b.fillStyle='#644221';star(b,20,20,23,8);star(b,175,25,11);b.restore()
    }
  });
}
// Explicit line drawings keep the glyphs reproducible on systems without symbol fonts.
const symbols={
  '☉':'M0 -20a20 20 0 1 1 -.01 0M0 -2a2 2 0 1 1 -.01 0',
  '☽':'M8 -24 C-21 -23 -24 22 8 24 C-8 12 -9 -12 8 -24Z',
  '☿':'M-14 -24Q0 -3 14 -24 M0 -13a12 12 0 1 1 -.01 0 M0 11V25M-9 18H9',
  '♀':'M0 -24a15 15 0 1 1 -.01 0 M0 6V25M-10 15H10',
  '♂':'M-6 -9a15 15 0 1 1 -.01 0 M5 -5L22 -22H8M22 -22V-8',
  '♃':'M-17 -13C-17 -29 9 -26 -4 -7L-18 9H19 M9 -22V24',
  '♄':'M-9 -24V9Q7 -18 13 -4C17 6 -1 22 13 24M-18 -14H2',
  '♈':'M0 22C0 -38 -32 -28 -17 -4M0 22C0 -38 32 -28 17 -4',
  '♉':'M-22 -21Q0 3 22 -21 M0 -9a16 16 0 1 1 -.01 0',
  '♊':'M-18 -21Q0 -15 18 -21M-18 21Q0 15 18 21M-10 -18V18M10 -18V18',
  '♋':'M-12 -14a8 8 0 1 1 -.01 0M12 0a8 8 0 1 1 -.01 0M-20 -6Q-15 -25 20 -15M20 8Q15 25 -20 16',
  '♌':'M-13 1a9 9 0 1 1 -.01 0M-5 5C-21 -38 24 -28 12 1Q1 32 22 15',
  '♍':'M-23 -17Q-14 -26 -14 -3V13M-14 -8Q-4 -32 -4 -3V13 M-4 -8Q6 -32 6 -3Q4 14 21 21M6 0C22 -24 29 9 2 21',
  '♎':'M-22 14H22M-22 5H-8A13 13 0 1 1 8 5H22',
  '♏':'M-23 -17Q-14 -26 -14 -3V13M-14 -8Q-4 -32 -4 -3V13 M-4 -8Q6 -32 6 -3V9Q6 21 22 14L15 10M22 14L18 22',
  '♐':'M-18 19L19 -19V-3M19 -19H3M-17 -4L4 17',
  '♑':'M-23 -12Q-15 -36 -11 8Q0 -44 4 -1C5 30 31 16 19 3Q10 -5 1 8L-11 21',
  '♒':'M-23 -4L-11 -14V-4L1 -14V-4L13 -14V-4L24 -14M-23 13L-11 3V13L1 3V13L13 3V13L24 3',
  '♓':'M-16 -21Q1 0 -16 21M16 -21Q-1 0 16 21M-20 0H20'
};
function roundArt(kind){
  return canvas(512,b=>{
    b.fillStyle='#10273c';b.fillRect(-256,-256,512,512);
    const gold='#f5cb79';b.fillStyle=gold;
    for(let i=0;i<96;i++){
      b.rotate(tau/96);b.fillRect(-.85,224,1.7,i%4===0?13:7);
      if(i%4===0)star(b,0,111,8,4);
    }
    for(let i of [87,93,128,134,215,220,239,244])ring(b,i,gold,i===239?3:1.3);
    for(let i=0;i<32;i++){b.rotate(tau/32);b.beginPath();b.moveTo(-4,-40);b.lineTo(0,i%2?-64:-82);b.lineTo(4,-40);b.fill()}
    ring(b,36,gold,4);ring(b,30,gold,1);
    let list=kind==='planety'?'♄♃♂☉♀☿☽':kind==='zodiak'?'♈♉♊♋♌♍♎♏♐♑♒♓':'';
    for(let i=0;i<list.length;i++){
      b.save();b.rotate(tau*(i+.5)/list.length);b.translate(0,-174);
      b.fillStyle=i%2?'#293949':'#633032';b.beginPath();b.arc(0,0,35,0,tau);b.fill();
      ring(b,35,gold,2);ring(b,31,gold,1);
      b.strokeStyle='#ffdea2';b.lineWidth=3.5;b.lineJoin='round';b.lineCap='round';b.stroke(new Path2D(symbols[list[i]]));b.restore();
    }
  });
}
function buildCase(p,M){
  const B=new THREE.BoxGeometry(1,1,1),ball=new THREE.SphereGeometry(1,18,12);
  function box(n,x,y,z,w,h,d,m){let a=mesh(p,n,B,m,x,y,z);a.scale.set(w,h,d);return a}
  const spindle=(name,x,y,z,profile,m)=>mesh(p,name,new THREE.LatheGeometry(profile.map(([r,y])=>new V(r,y)),32),m,x,y,z);
  box('Back',0,0,-94,239,255,10,M.wood);
  for(let side of [-1,1]){
    let x=side*116;
    box('Stile'+side,x,0,-51,22,260,96,M.wood);
    box('GiltFillet'+side,side*106,0,-3,3,242,7,M.gold);
    box('SidePanel'+side,side*127,0,-53,3,203,62,M.black);
    for(let k of [-1,1]){
      box('SideBead'+side+'_'+k,side*128,0,-53+k*31,2,205,1.7,M.gold);
      box('Rail'+side+'_'+k,side*128,k*103,-53,2,2,65,M.gold);
    }
    spindle('Column'+side,x,0,3,[[0,-107],[9,-107],[8,-95],[7.2,88],[8,95],[9,107],[0,107]],M.black);
    for(let k=-3;k<=3;k++){
      let a=k*.37,rod=box('Flute'+side+'_'+k,x+7.86*Math.sin(a),0,3+7.86*Math.cos(a),.8,182,.8,k===0?M.shadow:M.wood);
      rod.rotation.y=a;
    }
    for(let s of [-1,1]){
      box('Capital'+side+'_'+s,x,s*115,2,23,17,22,M.wood);
      spindle('Collar'+side+'_'+s,x,s*101,3,[[0,-8],[9,-8],[10,-6],[8,-5],[8,-3],[10,-2],[11,1],[9,4],[11,5],[11,7],[0,7]],M.gold);
      box('EndBand'+side+'_'+s,x,s*116,2,24,2.1,23,M.gold);
      const foot=spindle('Foot'+side+'_'+s,x*.92,-148,s===1?-6:-88,[[0,-16],[11,-16],[11,-13],[8,-12],[12,-9],[13,-4],[11,0],[7,2],[9,5],[0,5]],M.gold);
    }
  }
  for(let s of [-1,1]){
    for(let [i,y,h,w,z,m] of [[0,124,8,258,109,M.wood],[1,129,2,263,112,M.gold],[2,133,6,270,115,M.black],[3,139,6,281,119,M.wood],[4,143,2,277,117,M.gold],[5,146,4,284,122,M.black]]){
      box('Cornice'+s+'_'+i,0,s*y,-44,w,h,z,m);
    }
    box('Lip'+s,0,s*121,0,212,2,5,M.gold);
  }
  mesh(p,'Pediment',extrusion(shape([[-137,148],[137,148],[0,201]]),92,.7),M.wood,0,0,-90);
  for(let side of [-1,1]){
    for(let [i,dy,w,h,m] of [[0,0,153,9,M.black],[1,5,153,1.7,M.gold],[2,-9,131,1.5,M.shadow]]){
      box('Rake'+i+'_'+side,side*68,174.5+dy,-41,w,h,101,m).rotation.z=-side*Math.atan(53/137);
    }
  }
  for(let s of [-1,0,1]){
    spindle('Finial'+s,115*s,s?167:207,-39,[[0,-4],[9,-4],[8,0],[4,2],[4,4],[8,7],[8.6,11],[7.4,15],[3,18],[4,20],[0,26]],M.gold);
  }
  let gem=mesh(p,'Crest',new THREE.CircleGeometry(17,72),M.crest,0,171,3);
  mesh(p,'CrestBezel',new THREE.TorusGeometry(17,1.4,8,64),M.gold,0,171,3);
  let cap=mesh(p,'CrestBoss',ball,M.pale,0,171,3);cap.scale.set(3.2,3.2,2.5);
}
// The cut is the union of a 36 mm bore and four rounded radial slots.
function fixedShape(w,h){
  const s=shape([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]);
  let cut=new THREE.Path(),hw=1.55,alpha=Math.asin(hw/r);
  for(let i=0;i<4;i++){
    let a=i*tau/4;
    cut.absarc(2*r*Math.cos(a),2*r*Math.sin(a),hw,a-Math.PI/2,a+Math.PI/2,false);
    cut.lineTo(r*Math.cos(a+alpha),r*Math.sin(a+alpha));
    cut.absarc(0,0,r,a+alpha,a+Math.PI/2-alpha,false);
  }
  cut.closePath();s.holes.push(cut);return s;
}
function buildRear(d){
  let {wheel,hidden,M}=d;
  const gear=new THREE.Shape(),n=60;
  for(let i=0;i<n;i++)for(let [f,l] of [[0,43],[.18,45.4],[.59,45.4],[.77,43]]){
    let a=(i+f)*tau/n;gear[i===0&&!f?'moveTo':'lineTo'](l*Math.cos(a),l*Math.sin(a));
  }
  gear.closePath();
  for(let i=0;i<6;i++){
    let a=i*tau/6+Math.PI*.75,cut=new THREE.Path();
    cut.absarc(0,0,37,a+.082,a+tau/6-.082,false);cut.absarc(0,0,10,a+tau/6-.28,a+.28,true);cut.closePath();gear.holes.push(cut);
  }
  mesh(wheel,'HourGear',extrusion(gear,3,0,28),M.gold,0,0,-14);
  let shaft=mesh(wheel,'Arbor',new THREE.CylinderGeometry(3.4,3.4,22,32),M.blue,0,0,-25);shaft.rotation.x=Math.PI/2;
  mesh(wheel,'ArborBush',annulus(7,3.5,4,22),M.shadow,0,0,-18);
  const a=-20,b=20;
  let drive=mesh(wheel,'DrivePin_R',new THREE.CylinderGeometry(1.7,1.7,6.8,32),M.copper,a,b,-7.6);drive.rotation.x=Math.PI/2;
  let rotor=circle(38.1);roundHole(rotor,a,b,2.05);
  mesh(hidden,'Carrier',extrusion(rotor,3,0,64),M.gold,0,0,-6.5);
  for(let sign of [1,-1]){
    const cut=new THREE.Shape(),theta=Math.asin(11.9/17.77);
    cut.absarc(0,0,17.77,theta,Math.PI-theta,false);cut.closePath();
    const seg=mesh(hidden,sign>0?'Segment_E':'Segment_G',extrusion(cut,3,0,42),M.shadow,0,0,-3.5);
    if(sign<0)seg.rotation.z=Math.PI;
  }
  // The bridge clears the fixed plate. A small tenon connects it to the upper segment.
  mesh(hidden,'PivotStalk',extrusion(circle(1.55),.94,0,16),M.gold,0,14.8,-.5);
  mesh(hidden,'Bridge_E',new THREE.BoxGeometry(4.4,7.5,.58),M.gold,0,16.9,.73);
  mesh(hidden,'Pivot_E',extrusion(circle(1.7),.48,0,24),M.copper,0,r,1.02);
}
function face(d){
  let {faceRoot,M,q}=d;
  let a=r*(q-1),b=r*(q+1),w=Math.max(210,2*a+72),h=Math.max(246,2*b+66);
  d.case.scale.set(w/210,h/246,1);d.w=w;d.ht=h;
  const plate=mesh(faceRoot,'FixedPlate',clipUV(extrusion(fixedShape(w,h),3,0,80),w,h),M.dial,0,0,-3);
  for(let [key,desc] of [['Opening','r = 18 mm'],['Slot_H','M–H, F–K'],['Slot_V','I–E, G–L']]){
    let tag=group(plate,key);tag.userData.description=desc;
  }
  const ellipse=group(faceRoot,'HourEllipse'),marks=group(faceRoot,'HourMarks'),nums=group(faceRoot,'Numerals');
  function curve(n,x,y,z,thick,mat,parent=ellipse){
    const path=new THREE.CatmullRomCurve3(Array.from({length:128},(_,i)=>new THREE.Vector3(x*Math.sin(tau*i/128),y*Math.cos(tau*i/128),0)),true);
    return mesh(parent,n,new THREE.TubeGeometry(path,192,thick,5,true),mat,0,0,z);
  }
  curve('IndexLine',a,b,.12,.39,M.ink);
  for(let [i,off] of [3.7,29,30.2].entries())curve('ChapterLine'+i,a+off,b+off,.16,.29,M.shadow);
  const romans=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  const bar=new THREE.BoxGeometry(1,1,.28);
  const arc=Math.min(1,(a+21)/52);
  for(let i=0;i<60;i++){
    let t=i*tau/60,u=Math.sin(t),v=Math.cos(t),l=i%5?2.45:8;
    let mark=mesh(marks,'Division_'+i,bar,i%5?M.shadow:M.ink,(a+l/2)*u,(b+l/2)*v,.19);
    mark.rotation.z=-t;mark.scale.set(i%5?.4:1.24,l,1);
    if(i%5)continue;
    const j=i/5,txt=romans[j],sheet=d.numbers[j];
    const label=mesh(nums,'Roman_'+txt,new THREE.PlaneGeometry(33*arc,16.5*arc),sheet,(a+19.2)*u,(b+19.2)*v,.55);
    label.rotation.z=-Math.atan2((b+19.2)*u,(a+19.2)*v);
  }
  d.trace=curve('Locus',a,b,7.4,.78,M.guide,d.traceRoot);
  for(let j=0;j<12;j++){let t=j*tau/12;mesh(d.traceRoot,'HourPoint_'+j,new THREE.SphereGeometry(1.3,12,8),M.pale,a*Math.sin(t),b*Math.cos(t),7.4)}
}
function visible(d){
  const {front,M}=d;
  const sub=group(front,'FrontBody'),rad=55.6;
  mesh(sub,'MovingPlate',extrusion(circle(rad),2.4,0,72),M.gold,0,0,1.5);
  mesh(sub,'VitreousGround',new THREE.CircleGeometry(54.35,144),M.dark,0,0,3.95);
  for(let [i,k] of [54,51.9,19.5].entries())mesh(sub,'Beading'+i,new THREE.TorusGeometry(k,i?.32:.76,7,96),M.pale,0,0,4.08);
  const ball=new THREE.SphereGeometry(1,10,6);
  for(let i=0;i<48;i++){
    const t=i*tau/48,p=mesh(sub,'Stud'+i,ball,M.gold,50.7*Math.sin(t),50.7*Math.cos(t),4.3);p.scale.set(.52,.52,.45)
  }
  d.orn={};for(let k of ['planety','zodiak']){
    const g=group(sub,k==='planety'?'Ornament_Planets':'Ornament_Zodiac');
    mesh(g,k==='planety'?'PlanetaryEnamel':'ZodiacEnamel',new THREE.CircleGeometry(53.35,128),M[k],0,0,4.04);
    d.orn[k]=g;
  }
  d.sub=sub;
  d.helpers=group(front,'ConstructionOverlay');
  const wire=new THREE.MeshStandardMaterial({name:'Construction lines',color:0x147e82,metalness:.1,roughness:.7,transparent:true,opacity:.8});
  mesh(d.helpers,'DiscOutline',new THREE.TorusGeometry(rad,.31,5,96),wire,0,0,4);
  mesh(d.helpers,'PinAxis',new THREE.BoxGeometry(.8,2*r,.23),wire,0,0,3.98);
  mesh(d.helpers,'PointerAxis',new THREE.BoxGeometry(.62,1,.22),wire,0,0,4);
  for(let sign of [1,-1])mesh(d.helpers,'PinMarker'+sign,new THREE.TorusGeometry(2.16,.65,6,36),wire,0,sign*r,4.46);
  d.helpers.visible=false;
  for(let [n,y] of [['Pin_H',-r],['Pin_V',r]]){
    const pin=mesh(front,n,new THREE.CylinderGeometry(1.18,1.18,3.85,32),M.blue,0,y,-.425);pin.rotation.x=Math.PI/2;
    const cap=mesh(front,n+'_head',ball,M.pale,0,y,4.3);cap.scale.set(1.45,1.45,.8);
  }
  let stud=mesh(front,'CentralBoss',ball,M.gold,0,0,4.45);stud.scale.set(6.6,6.6,2.5);
  mesh(front,'SlotScrew',new THREE.BoxGeometry(7.7,.76,.35),M.shadow,0,0,6.87).rotation.z=.5;
  d.arm=group(front,'Pointer');d.tip=group(front,'Tip');
}
function pointer(d){
  const {arm,tip,q,M}=d,l=q*r,tail=Math.min(47,l-18);
  // A blued steel lance terminating in the fleur-de-lis P.
  mesh(arm,'Stem',extrusion(shape([[-2.2,tail-8],[0,tail-12],[2.2,tail-8],[1.3,l-12],[-1.3,l-12]]),.65,.17,12),M.blue,0,0,5.25);
  mesh(arm,'StemInlay',new THREE.BoxGeometry(.61,l-tail+1,.18),M.pale,0,(tail+l-13)/2,6.1);
  let s=new THREE.Shape();s.moveTo(0,0);
  {
    s.bezierCurveTo(1,-2,4.1,-4.8,2.4,-9.6);s.bezierCurveTo(11,-3.2,11,-16,5.3,-13);
    s.bezierCurveTo(7,-9.2,3.1,-10,2,-14.5);s.lineTo(3,-16);s.lineTo(0,-20);s.lineTo(-3,-16);s.lineTo(-2,-14.5);
    s.bezierCurveTo(-3.1,-10,-7,-9.2,-5.3,-13);s.bezierCurveTo(-11,-16,-11,-3.2,-2.4,-9.6);s.bezierCurveTo(-4.1,-4.8,-1,-2,0,0);
  }
  mesh(arm,'Lily_P',extrusion(s,.81,0,10),M.blue,0,l,6.15);
  mesh(arm,'LilyBand',new THREE.BoxGeometry(7,1.1,.38),M.gold,0,l-14,7);
  mesh(arm,'LilyInlay',extrusion(shape([[0,-1.7],[.78,-6],[0,-12.5],[-.78,-6]]),.1),M.pale,0,l,6.98);
  tip.position.set(0,l,6.7);
  const marker=d.helpers.getObjectByName('PointerAxis');marker.scale.y=l;marker.position.y=l/2;
}
function wipe(g){const geo=new Set();g.traverse(n=>{if(n.isMesh)geo.add(n.geometry)});geo.forEach(h=>h.dispose());g.clear()}
export function createModel(){
  const model=new THREE.Group();model.name='Mirabilia';const base=group(model,'Assembly');base.scale.setScalar(.001);
  const d={M:materials(),case:group(base,'Case'),wheel:group(base,'HourWheel'),hidden:group(base,'HiddenDisc'),faceRoot:group(base,'Dial'),front:group(base,'VisibleDisc'),traceRoot:group(base,'Trace'),s:0,h:0};
  state.set(model,d);
  d.numbers=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].map(t=>{
    const tex=canvas(128,(b)=>{b.scale(1,2);b.fillStyle='#18120d';b.font='bold 56px "Times New Roman",serif';b.textAlign='center';b.textBaseline='middle';b.fillText(t,0,3,124)});
    return new THREE.MeshStandardMaterial({name:'Engraved '+t,map:tex,alphaTest:.35,roughness:.65,metalness:.1});
  });
  buildCase(d.case,d.M);buildRear(d);visible(d);setD(model,4);setOzdoba(model,'planety');setSlad(model,false);setRozlozenie(model,0);
  return model;
}
export function setPhase(model,h){
  const d=state.get(model);d.h=Number(h);const t=d.h*tau/12;
  d.wheel.rotation.z=t;d.hidden.rotation.z=t;d.front.rotation.z=-t;
  d.front.position.set(-r*Math.sin(t),r*Math.cos(t),d.s*85);
  model.userData.h=d.h;
}
export function setD(model,q){
  const d=state.get(model);q=THREE.MathUtils.clamp(Number(q),1.5,9);if(q===d.q)return;
  d.q=q;wipe(d.faceRoot);wipe(d.arm);wipe(d.traceRoot);face(d);pointer(d);setPhase(model,d.h);
  model.userData.d_do_r=q;
  setCutaway(model,d.cut);
}
export function setRozlozenie(model,s){
  const d=state.get(model);d.s=THREE.MathUtils.clamp(Number(s),0,1);d.case.position.z=-203*d.s;d.wheel.position.z=-165*d.s;d.hidden.position.z=-91*d.s;
  d.front.position.z=d.traceRoot.position.z=85*d.s;model.userData.exploded=d.s;
}
export function setOzdoba(model,k){
  if(!['planety','zodiak','brak'].includes(k))throw Error('planety | zodiak | brak');
  const d=state.get(model);for(let n in d.orn)d.orn[n].visible=n===k;model.userData.ornament=k;
}
export function setSlad(model,b){state.get(model).traceRoot.visible=!!b;model.userData.trace=!!b}
export function setCutaway(model,b){const d=state.get(model);d.cut=!!b;d.sub.visible=!d.cut;d.helpers.visible=d.cut;
  const ghost=d.q<3.65;
  d.sub.traverse(n=>{
    if(!n.isMesh)return;
    n.solidMaterial??=n.material;
    if(ghost&&!n.xrayMaterial){n.xrayMaterial=n.solidMaterial.clone();n.xrayMaterial.transparent=true;n.xrayMaterial.opacity=.16;n.xrayMaterial.depthWrite=false}
    n.material=ghost?n.xrayMaterial:n.solidMaterial;
  })}
export function clockClip(model,seconds=36){
  // Sample the same equation only for players of the exported glTF.
  const times=[],v=[],back=[],front=[],z=state.get(model).s*85;
  for(let i=0;i<=360;i++){let t=tau*i/360;times.push(seconds*i/360);v.push(-r*Math.sin(t),r*Math.cos(t),z);back.push(0,0,Math.sin(t/2),Math.cos(t/2));front.push(0,0,-Math.sin(t/2),Math.cos(t/2))}
  const Q=THREE.QuaternionKeyframeTrack;
  const tracks=[new Q('HourWheel.quaternion',times,back),new Q('HiddenDisc.quaternion',times,back),new Q('VisibleDisc.quaternion',times,front),new THREE.VectorKeyframeTrack('VisibleDisc.position',times,v)];
  return new THREE.AnimationClip('Twelve_hours',seconds,tracks.filter(t=>model.getObjectByName(t.name.split('.')[0]).visible));
}
