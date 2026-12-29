import * as T from './three.js';
export function create(box,btn){
const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,80),renderer=new T.WebGLRenderer({alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.8));box.append(renderer.domElement);
const c=document.createElement('canvas');c.width=1024;c.height=512;const ctx=c.getContext('2d');
const gradient=ctx.createLinearGradient(0,0,0,512);
['#9fcbff','#162d52','#cce4ff','#090f1a','#779abc','#080a13'].forEach((col,i)=>gradient.addColorStop(i/5,col));ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,512);
for(const [x,w,k] of [[12,80,'white'],[170,60,'#09162a'],[260,40,'white'],[392,160,'#030810'],[554,22,'#bbdfff'],[678,85,'white'],[840,123,'#09162a'],[970,18,'white']]){ctx.fillStyle=k;ctx.fillRect(x,50,w,380)}
const env=new T.CanvasTexture(c);env.colorSpace=T.SRGBColorSpace;env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;
const steel=new T.MeshStandardMaterial({color:0xeaf0ff,roughness:.19,metalness:.94,side:T.DoubleSide,envMapIntensity:1.55});
const dark=steel.clone();dark.color.setHex(0x465679);dark.roughness=.28;
const root=new T.Group();scene.add(root);const beam=new T.Group();beam.position.y=1.44;root.add(beam);
function mesh(g,parent=root,m=steel){let obj=new T.Mesh(g,m);parent.add(obj);return obj}
function lathe(points,parent=root,m=steel){return mesh(new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),80),parent,m)}
function ring(x,y,r,t,parent=root,z=0){let obj=mesh(new T.TorusGeometry(r,t,10,52),parent);obj.position.set(x,y,z);return obj}
lathe([[0,-2.16],[1.22,-2.16],[1.25,-2.1],[1.25,-1.98],[1.15,-1.94],[1,-1.91],[.89,-1.76],[.78,-1.74],[.7,-1.62],[0,-1.6]],root,dark);
for(let [r,y] of [[1.24,-2.1],[1.22,-1.99],[1,-1.91],[.86,-1.75],[.69,-1.62],[.42,-1.46],[.28,-1.09],[.165,1.04],[.22,1.74]])ring(0,y,r,.032).rotation.x=Math.PI/2;
lathe([[0,-1.61],[.64,-1.61],[.61,-1.54],[.39,-1.49],[.29,-1.38],[.22,-1.19],[.32,-1.1],[.22,-1.04],[.21,-.8],[.16,-.25],[.13,.97],[.27,1.08],[.3,1.15],[.16,1.25],[.15,1.82],[.08,1.94],[.17,2.06],[.16,2.15],[.1,2.22],[0,2.46]]);
const pans=[];
for(const sign of [-1,1]){
 const line=new T.CatmullRomCurve3([[0,0],[.45,.04],[1.2,-.12],[1.65,-.08],[1.95,0]].map(([x,y])=>new T.Vector3(sign*x,y,0)));
 mesh(new T.TubeGeometry(line,50,.095,14,false),beam);
 const trim=mesh(new T.TubeGeometry(line,50,.025,8,false),beam,dark);trim.position.z=.09;
 const pan=new T.Group();pan.position.x=sign*1.95;beam.add(pan);pans.push(pan);ring(0,0,.112,.033,pan);
 ring(0,-.17,.085,.017,pan).rotation.y=Math.PI/2;
 lathe([[0,-2.78],[.2,-2.77],[.45,-2.71],[.68,-2.6],[.81,-2.49],[.84,-2.44],[.8,-2.43],[.67,-2.55],[.43,-2.66],[0,-2.73]],pan);
 ring(0,-2.44,.83,.03,pan).rotation.x=Math.PI/2;
 for(let j=0;j<3;j++){
 const a=j*2*Math.PI/3+.5;const end=new T.Vector3(.81*Math.sin(a),-2.44,.81*Math.cos(a));const begin=new T.Vector3(0,-.24,0);
 const chain=new T.Group();pan.add(chain);chain.position.copy(begin);chain.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),end.clone().sub(begin).normalize());
 const link=new T.TorusGeometry(.032,.009,6,12),length=end.distanceTo(begin);
 const inst= new T.InstancedMesh(link,steel,28),piece=new T.Object3D();
 for(let i=0;i<28;i++){piece.position.y=-(i+.5)*length/28;piece.rotation.y=i%2*Math.PI/2;piece.scale.y=1.68;piece.updateMatrix();inst.setMatrixAt(i,piece.matrix)}chain.add(inst);
 }}
for(const x of [1,-1]){const cap=mesh(new T.SphereGeometry(.253,32,20),beam,dark);cap.scale.z=.45;cap.position.z=x*.12;ring(0,0,.237,.03,beam,x*.16);ring(0,0,.14,.017,beam,x*.22)}
for(let i=0;i<2;i++){let l=new T.DirectionalLight(i?0x9acfff:0xffffff,2);l.position.set(i?-4:3,4,i?-1:4);scene.add(l)}
let angle=.1,tilt=.09,drag=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,t=0,last=0,frame;
function resize(){camera.aspect=box.clientWidth/Math.max(1,box.clientHeight);camera.position.z=Math.max(9.4,10.45/camera.aspect);camera.updateProjectionMatrix();renderer.setSize(box.clientWidth,box.clientHeight,false)}
new ResizeObserver(()=>{if(box.clientWidth)resize()}).observe(box);
box.onpointerdown=e=>{drag=true;box.setPointerCapture(e.pointerId)};box.onpointermove=e=>{if(drag){angle+=e.movementX*.009;tilt=T.MathUtils.clamp(tilt+e.movementY*.006,-.4,.48)}};box.onlostpointercapture=()=>drag=false;
function label(){btn.textContent=paused?'Включить движение':'Пауза'}label();btn.onclick=()=>{paused=!paused;label()};
function tick(now){frame=requestAnimationFrame(tick);if(now-last<30)return;if(!paused&&!drag)t+=Math.min(.06,(now-last)/1000);last=now;
 root.rotation.y=angle+.35*Math.sin(.63*t);root.rotation.x=tilt;beam.rotation.z=.095*Math.sin(t*1.4+.5);pans.forEach(p=>p.rotation.z=-beam.rotation.z);renderer.render(scene,camera)}
return {play(){cancelAnimationFrame(frame);resize();frame=requestAnimationFrame(tick)},stop(){cancelAnimationFrame(frame)}}
}
