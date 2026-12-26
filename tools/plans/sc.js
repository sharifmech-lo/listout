// stands in for the AI: the true lengths and names with small errors, and one length read wrong
const fs=require('fs'),P=require('../../lib/plan-core.js'),D=process.env.DIR||__dirname,T=JSON.parse(fs.readFileSync(D+'/truth.json'));let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647,N=a=>(R()-.5)*2*a;
for(const t of T){if(t.photo)continue;const w=t.gw,h=t.gh,g=new Uint8Array(fs.readFileSync(D+'/'+t.id+'.gray')),geo=P.read(g,w,h),k=t.k_ft/w,X=x=>(x+7)/k+N(8),Y=y=>(y+8)/k+N(8);
const dims=[{m:t.W*.3048,x1:X(0),y1:Y(-5),x2:X(t.W),y2:Y(-5)},{m:t.H*.3048,x1:X(-5),y1:Y(0),x2:X(-5),y2:Y(t.H)},{m:t.W*.3048*3,x1:X(0),y1:Y(-5),x2:X(t.W),y2:Y(-5)}],bar={m:t.unit==='m'?5:20*.3048,x1:X(0)-N(5),y1:Y(t.H+3),x2:X(t.unit==='m'?16.4:20),y2:Y(t.H+3)};
const rooms=t.rooms.map(r=>({type:r.type,name:r.type,x0:r.x0*w+N(12),y0:r.y0*h+N(12),x1:r.x1*w+N(12),y1:r.y1*h+N(12)}));
const e=q=>q?((q.k/k-1)*100).toFixed(1)+'%'+(q.sure?' sure':''):'none',nr=P.nameRooms(geo,{rooms}),good=nr.filter(r=>t.rooms.some(q=>q.type===r.type&&Math.abs(q.x0*w-r.x0)<12&&Math.abs(q.y1*h-r.y1)<12)).length;
const walls=[];t.rooms.forEach(r=>{const a=r.x0*w+N(6),b=r.y0*h+N(6),c=r.x1*w+N(6),d=r.y1*h+N(6);walls.push([a,b,c,b],[a,d,c,d],[a,b,a,d],[c,b,c,d])});const f=P.fromAI({walls},w,h);
console.log(t.id,'written',e(P.scaleOf({dims},geo,w,h)),'bar',e(P.scaleOf({bar},geo,w,h)),'door',e(P.scaleOf(null,geo,w,h)),'names',good+'/'+t.rooms.length,'AI walls rooms',f&&f.rooms.length);}
