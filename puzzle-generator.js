const Gen={
grid(n){let best;for(let r=1;r<=n;r++)if(n%r==0){const c=n/r,d=Math.abs(Math.log(c/r/(4/3)));if(!best||d<best.d)best={c,r,d}}return best},
// Satu kurva per sisi dalam; kedua kepingan memakai titik yang sama sehingga pas.
edge(x0,y0,x1,y1,nx,ny,amp){const j=()=>(Math.random()-.5)*.08,m=j(),h=1+j();
const u=[[.34,0],[.43+m,.02],[.40+m,.08],[.30+m,.26*h],[.70+m,.26*h],[.60+m,.08],[.57+m,.02],[.66,0],[1,0]];
return[[x0,y0],...u.map(([t,n])=>[x0+(x1-x0)*t+nx*n*amp,y0+(y1-y0)*t+ny*n*amp])]},
cut(n,W,H){const{c,r}=this.grid(n),w=W/c,h=H/r,a=Math.min(w,h),sg=()=>Math.random()<.5?1:-1;
const hz=[],vt=[];for(let y=0;y<=r;y++){hz[y]=[];for(let x=0;x<c;x++)hz[y][x]=this.edge(x*w,y*h,(x+1)*w,y*h,0,1,y&&y<r?a*sg():0)}
for(let y=0;y<r;y++){vt[y]=[];for(let x=0;x<=c;x++)vt[y][x]=this.edge(x*w,y*h,x*w,(y+1)*h,1,0,x&&x<c?a*sg():0)}
const out=[];for(let y=0;y<r;y++)for(let x=0;x<c;x++){const p=new Path2D();p.moveTo(x*w,y*h);
const add=(q,rev)=>{const s=rev?[...q].reverse():q;for(let i=1;i<10;i+=3)p.bezierCurveTo(...s[i],...s[i+1],...s[i+2])};
add(hz[y][x]);add(vt[y][x+1]);add(hz[y+1][x],1);add(vt[y][x],1);p.closePath();
out.push({path:p,hx:x*w,hy:y*h,edge:!x||!y||x==c-1||y==r-1})}
return{pieces:out,w,h,pad:a*.3}}};
