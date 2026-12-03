'use strict';

class Raster {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.rgb = new Uint8Array(w*h*3);
  }
  set(x,y,c,a=1) {
    if (x<0 || x>=this.w || y<0 || y>=this.h || a<=0) return;
    const i = (y*this.w+x)*3, p=this.rgb;
    if (a>=1) { p[i]=c[0]; p[i+1]=c[1]; p[i+2]=c[2]; }
    else {
      p[i]=Math.round(p[i]+(c[0]-p[i])*a);
      p[i+1]=Math.round(p[i+1]+(c[1]-p[i+1])*a);
      p[i+2]=Math.round(p[i+2]+(c[2]-p[i+2])*a);
    }
  }
  rect(x,y,w,h,c) {
    for (let r=Math.max(0,y); r<Math.min(y+h,this.h); r++)
      for (let j=Math.max(0,x); j<Math.min(x+w,this.w); j++) this.set(j,r,c);
  }
  line(a,b,c,d,weight,color) {
    const dx=c-a, dy=d-b, len=dx*dx+dy*dy, radius=weight/2;
    const xlo=Math.max(0,Math.floor(Math.min(a,c)-radius-1)), xhi=Math.min(this.w,Math.ceil(Math.max(a,c)+radius+1));
    const ylo=Math.max(0,Math.floor(Math.min(b,d)-radius-1)), yhi=Math.min(this.h,Math.ceil(Math.max(b,d)+radius+1));
    for (let y=ylo;y<yhi;y++) for (let x=xlo;x<xhi;x++) {
      const ex=x+.5-a, ey=y+.5-b;
      const t=len?Math.max(0,Math.min(1,(ex*dx+ey*dy)/len)):0;
      const dist=Math.sqrt((ex-t*dx)**2+(ey-t*dy)**2);
      this.set(x,y,color,radius+.5-dist);
    }
  }
  lines(points, thickness, color) {
    for(let i=1;i<points.length;i++) this.line(...points[i-1],...points[i],thickness,color);
  }
  ellipse(cx,cy,rx,ry,color,outline=0,angle=0) {
    const cs=Math.cos(angle), sn=Math.sin(angle);
    const wx=Math.sqrt((rx*cs)**2+(ry*sn)**2);
    const wy=Math.sqrt((ry*cs)**2+(rx*sn)**2);
    const margin=outline/2+1, r=Math.min(rx,ry);
    for(let y=Math.max(0,Math.floor(cy-wy-margin));y<Math.min(this.h,Math.ceil(cy+wy+margin));y++)
      for(let x=Math.max(0,Math.floor(cx-wx-margin));x<Math.min(this.w,Math.ceil(cx+wx+margin));x++){
        const u=x+.5-cx,v=y+.5-cy;
        const d=(Math.sqrt(((cs*u+sn*v)/rx)**2+((cs*v-sn*u)/ry)**2)-1)*r;
        this.set(x,y,color,outline?outline/2+.5-Math.abs(d):.5-d);
      }
  }
  polygon(points,color) {
    const top=Math.max(0,Math.floor(Math.min(...points.map(p=>p[1]))));
    const end=Math.min(this.h,Math.ceil(Math.max(...points.map(p=>p[1]))));
    const rows=new Float32Array(this.w);
    for(let y=top;y<end;y++){
      rows.fill(0);
      let lo=this.w,hi=0;
      for(let sample=0;sample<4;sample++){
        const sy=y+(sample+.5)/4, edges=[];
        for(let i=0;i<points.length;i++){
          const [a,b]=points[i], [c,d]=points[(i+1)%points.length];
          if ((b<=sy && sy<d)||(d<=sy && sy<b)) edges.push(a+(sy-b)*(c-a)/(d-b));
        }
        edges.sort((a,b)=>a-b);
        for(let i=0;i+1<edges.length;i+=2){
          const l=edges[i],r=edges[i+1];
          const q=Math.max(0,Math.floor(l)),s=Math.min(this.w,Math.ceil(r));
          lo=Math.min(q,lo);hi=Math.max(s,hi);
          for(let x=q;x<s;x++) rows[x]+=.25*(Math.min(r,x+1)-Math.max(l,x));
        }
      }
      for(let x=lo;x<hi;x++) this.set(x,y,color,rows[x]);
    }
  }
}

const crcTable = Uint32Array.from({length:256}, (_, n) => {
  for(let i=0;i<8;i++) n=(n>>>1)^((n&1)?0xedb88320:0);
  return n>>>0;
});
function uint(n) { return Uint8Array.of(n>>>24,n>>>16,n>>>8,n); }
function join(...arrays) {
  const result = new Uint8Array(arrays.reduce((n,a)=>n+a.length,0));
  let offset=0;
  for (const a of arrays) { result.set(a,offset); offset+=a.length; }
  return result;
}
function chunk(type, data) {
  const body=join(Uint8Array.from(type,c=>c.charCodeAt(0)),data);
  let crc=0xffffffff;
  for(const b of body) crc=(crc>>>8)^crcTable[(crc^b)&255];
  return join(uint(data.length),body,uint(crc^0xffffffff));
}
function reverse(n,bits) {
  let r=0;
  while(bits--) { r=(r<<1)|(n&1); n>>>=1; }
  return r;
}
const lengthBase=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
const distBase=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
function codes(base, max) {
  const result=new Uint8Array(max+1);
  for(let i=0;i<base.length;i++) result.fill(i,base[i],base[i+1]??max+1);
  return result;
}
const lengthCode=codes(lengthBase,258), distCode=codes(distBase,32768);
const lengths=Uint8Array.from({length:288},(_,n)=>n<144?8:n<256?9:n<280?7:8);
const symbols=Uint16Array.from(lengths, (w,n)=>reverse(n<144?48+n:n<256?400+n-144:n<280?n-256:192+n-280,w));

// Deterministic zlib stream, one fixed-Huffman DEFLATE block. Three-byte
// hash chains are bounded so even adversarial input stays quick.
function compress(data) {
  const out=[0x78,0x01];
  let register=0, bits=0;
  const put=(v,n)=>{
    register|=v<<bits;bits+=n;
    while(bits>=8){out.push(register&255);register>>>=8;bits-=8;}
  };
  const sym=x=>put(symbols[x],lengths[x]);
  const heads=new Int32Array(65536).fill(-1), prev=new Int32Array(data.length);
  const hash=(i)=>((data[i]*251+data[i+1])*251+data[i+2])&65535;
  function add(i){
    if(i+2>=data.length)return;
    const h=hash(i);
    prev[i]=heads[h];heads[h]=i;
  }
  put(3,3);
  for(let i=0;i<data.length;){
    let best=2,distance=0;
    if(i+2<data.length){
      const stop=Math.min(data.length-i,258);
      let p=heads[hash(i)];
      for(let tries=0;tries<40 && p>=Math.max(0,i-32768);tries++,p=prev[p]){
        if(data[p+best]!==data[i+best] || data[p]!==data[i] || data[p+1]!==data[i+1])continue;
        let n=2;
        while(n<stop && data[p+n]===data[i+n])n++;
        if(n>best){best=n;distance=i-p;if(n===stop)break;}
      }
    }
    if(best>=3){
      const l=lengthCode[best],d=distCode[distance];
      sym(l+257);
      if(l>=8 && l<28)put(best-lengthBase[l],(l-4)>>2);
      put(reverse(d,5),5);
      if(d>=4)put(distance-distBase[d],(d>>1)-1);
      while(best--)add(i++);
    }else{
      sym(data[i]);add(i++);
    }
  }
  sym(256);
  if(bits)out.push(register&255);
  let a=1,b=0;
  for(const byte of data){a=(a+byte)%65521;b=(b+a)%65521;}
  return join(Uint8Array.from(out),uint((b<<16)|a));
}

function png(raster) {
  const {w,h,rgb}=raster;
  const stride=w*3, raw=new Uint8Array((stride+1)*h);
  const row=new Uint8Array(stride), up=new Uint8Array(stride);
  for(let y=0;y<h;y++) {
    let scoreSub=0,scoreUp=0;
    for(let x=0;x<stride;x++){
      const b=rgb[y*stride+x];
      const s=(b-(x>=3?rgb[y*stride+x-3]:0))&255;
      const u=(b-(y?rgb[(y-1)*stride+x]:0))&255;
      row[x]=s;up[x]=u;
      scoreSub+=Math.min(s,256-s);scoreUp+=Math.min(u,256-u);
    }
    const i=y*(stride+1);
    raw[i]=scoreUp<scoreSub?2:1;
    raw.set(raw[i]===2?up:row,i+1);
  }
  return join(Uint8Array.of(137,80,78,71,13,10,26,10),
    chunk('IHDR',join(uint(w),uint(h),Uint8Array.of(8,2,0,0,0))),
    chunk('IDAT',compress(raw)),chunk('IEND',new Uint8Array()));
}
module.exports={Raster,png};
