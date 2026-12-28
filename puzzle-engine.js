class Puzzle{
constructor(cv,img,count,opt){Object.assign(this,{cv,img,opt,x:cv.getContext('2d'),W:1200,H:900,undo:[],redo:[],sel:new Set,ptr:new Map,multi:false,hintAt:null});
Object.assign(this,Gen.cut(count,this.W,this.H));this.order=this.pieces.map((_,i)=>i);
this.pieces.forEach(p=>Object.assign(p,{x:0,y:0,r:0,l:false}));this.bind()}
scatter(list){const{w,h,W,H}=this,sx=w*1.55,sy=h*1.55,land=this.cv.clientWidth>this.cv.clientHeight,n=Math.max(1,Math.floor((land?H:W)/(land?sy:sx)));
list.forEach((i,k)=>{const a=k%n,b=Math.floor(k/n),p=this.pieces[i];p.x=land?W+w*.6+b*sx:a*sx;p.y=land?a*sy:H+h*.6+b*sy})}
start(){this.scatter([...this.order].sort(()=>Math.random()-.5));if(this.opt.rotate)this.pieces.forEach(p=>p.r=Math.random()*4|0);this.fit()}
sort(){const free=this.order.filter(i=>!this.pieces[i].l),b=this.snapAll(free);this.scatter(free.sort((a,c)=>this.pieces[c].edge-this.pieces[a].edge));this.commit(b);this.fit()}
resize(){const d=Math.min(devicePixelRatio||1,2);this.cv.width=this.cv.clientWidth*d;this.cv.height=this.cv.clientHeight*d;this.d=d;this.draw()}
fit(){let a=0,b=0,c=this.W,e=this.H;for(const p of this.pieces){const x=p.l?p.hx:p.x,y=p.l?p.hy:p.y;a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x+this.w);e=Math.max(e,y+this.h)}
const W=this.cv.clientWidth,H=this.cv.clientHeight,m=this.pad*2;this.z=Math.min(W/(c-a+m),H/(e-b+m));this.ox=(W-(c+a)*this.z)/2;this.oy=(H-(e+b)*this.z)/2;this.resize()}
zoom(f,cx=this.cv.clientWidth/2,cy=this.cv.clientHeight/2){const z=Math.min(8,Math.max(.03,this.z*f)),k=z/this.z;this.ox=cx-(cx-this.ox)*k;this.oy=cy-(cy-this.oy)*k;this.z=z;this.draw()}
sprite(p){if(p.c)return p.c;const{w,h,pad}=this,s=Math.min(2,Math.max(1,200/w)),c=document.createElement('canvas');c.width=Math.ceil((w+pad*2)*s);c.height=Math.ceil((h+pad*2)*s);const x=c.getContext('2d');x.scale(s,s);x.translate(pad-p.hx,pad-p.hy);x.save();x.clip(p.path);x.drawImage(this.img,0,0,this.W,this.H);x.restore();x.lineWidth=Math.max(1,w*.02);x.strokeStyle='#ffffffb0';x.stroke(p.path);return p.c=c}
draw(){if(this.raf)return;this.raf=requestAnimationFrame(()=>{this.raf=0;const{x,w,h,pad,d,z}=this;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,this.cv.width,this.cv.height);x.setTransform(d*z,0,0,d*z,d*this.ox,d*this.oy);
x.fillStyle='#b98ab522';x.fillRect(0,0,this.W,this.H);if(this.opt.ghost){x.globalAlpha=.25;x.drawImage(this.img,0,0,this.W,this.H);x.globalAlpha=1}x.lineWidth=2/z;x.strokeStyle='#e83e8c';x.strokeRect(0,0,this.W,this.H);
const top=[...this.order].sort((a,b)=>this.pieces[b].l-this.pieces[a].l);
for(const i of top){const p=this.pieces[i];x.save();x.translate(p.x+w/2,p.y+h/2);x.rotate(p.r*Math.PI/2);if(this.sel.has(i)){x.shadowColor='#7b2ff7';x.shadowBlur=20}x.drawImage(this.sprite(p),-w/2-pad,-h/2-pad,w+pad*2,h+pad*2);x.restore()}
if(this.hintAt!=null){const p=this.pieces[this.hintAt];x.lineWidth=5/z;x.strokeStyle='#f4a300';x.stroke(p.path);x.strokeRect(p.x-pad,p.y-pad,w+pad*2,h+pad*2)}})}
world(e){const b=this.cv.getBoundingClientRect(),sx=e.clientX-b.left,sy=e.clientY-b.top;return{sx,sy,x:(sx-this.ox)/this.z,y:(sy-this.oy)/this.z}}
hit(q){for(let k=this.order.length-1;k>=0;k--){const i=this.order[k],p=this.pieces[i];if(p.l)continue;const dx=q.x-p.x-this.w/2,dy=q.y-p.y-this.h/2,a=-p.r*Math.PI/2,lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a);
this.x.setTransform(1,0,0,1,0,0);if(this.x.isPointInPath(p.path,p.hx+this.w/2+lx,p.hy+this.h/2+ly))return i}return null}
near(q){let best=null,d=Math.max(Math.max(this.w,this.h)*.75,28/this.z);for(const i of this.order){const p=this.pieces[i];if(p.l)continue;const j=Math.hypot(q.x-p.x-this.w/2,q.y-p.y-this.h/2);if(j<=d){d=j;best=i}}return best}
snapAll(ids){return ids.map(i=>{const p=this.pieces[i];return{i,x:p.x,y:p.y,r:p.r,l:p.l}})}
commit(before){this.undo.push(before);this.redo=[];this.opt.onMove()}
step(from,to){const s=from.pop();if(!s)return;to.push(this.snapAll(s.map(o=>o.i)));s.forEach(o=>Object.assign(this.pieces[o.i],o));this.sel.clear();this.draw();this.opt.onChange()}
check(ids){let got=0;for(const i of ids){const p=this.pieces[i];if(!p.l&&!p.r&&Math.hypot(p.x-p.hx,p.y-p.hy)<Math.max(Math.min(this.w,this.h)*.5,32/this.z)){Object.assign(p,{x:p.hx,y:p.hy,l:true});this.sel.delete(i);if(this.hintAt==i)this.hintAt=null;got++}}
if(got){Sound.play('snap');Sound.buzz()}else Sound.play('drop')}
rotate(ids){ids=ids.filter(i=>!this.pieces[i].l);if(!ids.length)return;const b=this.snapAll(ids);ids.forEach(i=>this.pieces[i].r=(this.pieces[i].r+1)%4);this.check(ids);this.commit(b);this.draw()}
hint(){const i=this.order.find(i=>!this.pieces[i].l);if(i==null)return;this.hintAt=i;const p=this.pieces[i];this.ox=this.cv.clientWidth/2-(p.hx+p.x)/2*this.z;this.oy=this.cv.clientHeight/2-(p.hy+p.y)/2*this.z;Sound.play('hint');this.draw()}
bind(){const c=this.cv;
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);const q=this.world(e);this.ptr.set(e.pointerId,q);if(this.ptr.size>1){this.cancel();return}
const i=this.hit(q)??this.near(q);this.moved=0;this.start0=q;if(i==null){this.drag=null;return}
if(this.multi){this.sel.has(i)?0:this.sel.add(i);this.fresh=1}else if(!this.sel.has(i)){this.sel=new Set([i])}
const ids=[...this.sel];this.order=this.order.filter(k=>!this.sel.has(k)).concat(ids);this.drag={i,ids,before:this.snapAll(ids)};Sound.play('pick');this.draw()};
c.onpointermove=e=>{const old=this.ptr.get(e.pointerId);if(!old)return;const q=this.world(e);
if(this.ptr.size==2){const o=[...this.ptr].find(a=>a[0]!=e.pointerId)[1],d0=Math.hypot(old.sx-o.sx,old.sy-o.sy),d1=Math.hypot(q.sx-o.sx,q.sy-o.sy);this.ox+=(q.sx-old.sx)/2;this.oy+=(q.sy-old.sy)/2;this.ptr.set(e.pointerId,q);this.zoom(d1/(d0||1),(q.sx+o.sx)/2,(q.sy+o.sy)/2);return}
const dx=q.sx-old.sx,dy=q.sy-old.sy;this.ptr.set(e.pointerId,q);if(Math.hypot(q.sx-this.start0?.sx,q.sy-this.start0?.sy)>6)this.moved=1;
if(this.drag){this.drag.ids.forEach(i=>{this.pieces[i].x+=dx/this.z;this.pieces[i].y+=dy/this.z})}else if(e.pointerType=='mouse'){this.ox+=dx;this.oy+=dy}this.draw()};
c.onpointerup=c.onpointercancel=e=>{this.ptr.delete(e.pointerId);const g=this.drag;this.drag=null;if(!g)return;
if(this.moved){this.check(g.ids);this.commit(g.before)}else if(this.opt.rotate&&!this.multi)this.rotate([g.i]);this.draw()};
c.onwheel=e=>{e.preventDefault();const q=this.world(e);this.zoom(e.deltaY<0?1.15:.87,q.sx,q.sy)}}
cancel(){if(this.drag){this.drag.before.forEach(o=>Object.assign(this.pieces[o.i],o));this.drag=null}}
}
