export function create(box,button){
const canvas=document.createElement('canvas'),g=canvas.getContext('2d');box.replaceChildren(canvas);
let yaw=.35,drag=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,raf,t=0,last=0;
const size=()=>{canvas.width=2*box.clientWidth;canvas.height=2*box.clientHeight};
new ResizeObserver(size).observe(box);size();
box.onpointerdown=e=>{drag=true;box.setPointerCapture(e.pointerId)};box.onlostpointercapture=()=>drag=false;box.onpointermove=e=>{if(drag)yaw+=e.movementX*.01};
function label(){button.textContent=paused?'Включить движение':'Пауза'}label();button.onclick=()=>{paused=!paused;label()};
const gradient=(x,w)=>{const a=g.createLinearGradient(x-w,0,x+w,0);['#6695bb','#eff6ff','#6689a8','#142338','#6b89a5','#f6fbff','#405878','#142539','#92bce6'].forEach((col,i)=>a.addColorStop(i/8,col));return a};
function shape(path,fill,stroke='#9bbddc',w=1){const p=new Path2D(path);g.fillStyle=fill;g.strokeStyle=stroke;g.lineWidth=w;g.fill(p);g.stroke(p)}
function oval(x,y,w,h,fill,stroke='#c0daff'){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=1.2;g.stroke()}
function draw(time){
 raf=requestAnimationFrame(draw);if(time-last<35)return;if(!paused&&!drag)t+=Math.min(.06,(time-last)/1000);last=time;
 const W=canvas.width,H=canvas.height,s=Math.min(W/635,H/535);g.setTransform(s,0,0,s,W/2,H/2);g.clearRect(-W/s,-H/s,2*W/s,2*H/s);
 const a=yaw+.36*Math.sin(t*.8),b=.115*Math.cos(t*1.6),X=202*Math.cos(a)*Math.cos(b),z=202*Math.sin(a)*Math.cos(b),Y=202*Math.sin(b)+.13*z;
 const metal=gradient(0,40);
 function branch(sign){
 const depth=sign*z,scale=900/(900-depth),x=sign*X*scale,y=(-139+sign*Y)*scale;
 g.save();g.translate(0,-139);g.rotate(Math.atan2(y+139,x));g.scale(Math.hypot(x,y+139)/200,1);
 shape('M0 -12 Q35 -20 98 0 T200 -6 L200 6 Q145 25 95 11 T0 10Z',gradient(100,100));g.restore();
 g.save();g.translate(x,y);g.scale(scale,scale);oval(0,0,11,11,gradient(0,11));oval(0,14,7,9,'transparent');
 const pts=[0,1,2].map(j=>[Math.sin(a+j*2*Math.PI/3)*81,221+Math.cos(a+j*2*Math.PI/3)*13]).sort((a,b)=>a[1]-b[1]);
 function chain([u,v]){g.save();g.translate(0,21);g.rotate(-Math.atan2(u,v-21));for(let i=0;i<31;i++)oval(0,i*Math.hypot(u,v-21)/30,i%2?1:2.5,4,'transparent',i%2?'#9ebed9':'#effaff');g.restore()}
 chain(pts[0]);shape('M-82 221 Q-62 265 0 264 Q62 265 82 221Z',gradient(0,82));oval(0,221,82,13,gradient(0,87),'#ebf8ff');oval(0,221,76,10,'#223448');chain(pts[1]);chain(pts[2]);g.restore()
 }
 branch(z>0?-1:1);
 oval(0,206,125,23,'#0a111f');shape('M-125 206L-125 190 L-100 176 L-75 151 L75 151 L100 176 L125 190 L125 206 Q0 241 -125 206',gradient(0,125));
 for(const [w,y] of [[125,190],[101,176],[80,155],[64,143]])oval(0,y,w,w*.15,gradient(0,w));
 shape('M-54 142Q-19 118 -15 75L-10 -98L-22 -110L-14 -175L0 -233L14 -175L22 -110L10 -98L15 75Q19 118 54 142Q0 156 -54 142',gradient(0,22));
 for(const [w,y] of [[24,88],[23,79],[25,-107],[20,-175],[17,-194]])oval(0,y,w,7,gradient(0,w));
 branch(z>0?1:-1);oval(0,-139,26,26,metal);oval(0,-139,20,20,'#142d4a');oval(0,-139,11,11,gradient(0,12));
}
return {play(){cancelAnimationFrame(raf);size();raf=requestAnimationFrame(draw)},stop(){cancelAnimationFrame(raf)}}}
