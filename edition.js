'use strict';

const {Raster,png}=require('./raster');
const {width,write,wrap}=require('./lettering');
const {select}=require('./news');

const W=896,H=1024,M=44,R=852;
const ink=[29,32,43], subdued=[70,72,80], paper=[246,239,221], thread=[165,155,139],
  rust=[157,58,43], midnight=[34,38,57], ivory=[255,240,206], apricot=[247,169,121],
  gauze=[203,197,207], lavender=[144,150,184], blue=[77,88,123], lilac=[216,210,228];
const nr=n=>String(n).padStart(2,'0');
function tag(c,s,x,y,color=rust,size=11){
  write(c,s.toUpperCase(),x,y,size,color,.86,1.18);
}
function right(c,s,x,y,size,color,weight=.78,tracking=0){
  write(c,s,x-width(s,size,tracking),y,size,color,weight,tracking);
}
function tagRight(c,s,x,y,color=rust,size=11){
  right(c,s.toUpperCase(),x,y,size,color,.86,1.18);
}
function rule(c,y,x=M,w=R-M,color=thread){c.rect(x,y,w,1,color);}
function mark(c,x,y,r,color){
  c.lines([[x-r,y],[x+r,y]],1.2,color);
  c.lines([[x,y-r],[x,y+r]],1.2,color);
  c.ellipse(x,y,r*.44,r*.44,color,1.15);
}
function artKind(story){
  const v=(story.section+' '+story.title).toLowerCase();
  return story.icon??(/\b(court|verdict|ruling|judge|sentence|appeal)\b/.test(v)?'court'
    : /quake|earthquake|tremor|tsunami/.test(v)?'quake'
    : /rights|accessib|disabilit/.test(v)?'rights'
    : /culture|unesco|heritage/.test(v)?'culture'
    : /sport|games|tournament|championship|ball/.test(v)?'sport':'orbit');
}
function artwork(c,kind,cx,cy,k,main,minor,fill) {
  const line=(a,b,d,e,w,color)=>c.line(cx+a*k,cy+b*k,cx+d*k,cy+e*k,w*k,color);
  const path=(pts,w,color)=>c.lines(pts.map(([x,y])=>[cx+k*x,cy+k*y]),k*w,color);
  const oval=(x,y,rx,ry,color,w=0,angle=0)=>c.ellipse(cx+k*x,cy+k*y,rx*k,ry*k,color,w*k,angle);
  const poly=(pts,color)=>c.polygon(pts.map(([x,y])=>[cx+k*x,cy+k*y]),color);
  if(kind==='court'){
    oval(0,0,89,89,minor,1);
    oval(0,0,79,79,minor,.8);
    for(let i=0;i<40;i++){
      const a=i*Math.PI/20,outer=i%5?88:95;
      line(84*Math.cos(a),84*Math.sin(a),outer*Math.cos(a),outer*Math.sin(a),.85,minor);
    }
    // A set of scales, not a depiction of the specific court or defendant.
    line(0,-48,0,52,5,main);
    oval(0,-46,7,7,main,2.3);
    line(-57,-26,57,-26,4.2,main);
    for(const x of [-49,49]){
      path([[x-21,22],[x,-25],[x+21,22]],1.5,main);
      const points=[[x-24,22],[x+24,22]];
      for(let i=0;i<=16;i++){
        const a=i*Math.PI/16;points.push([x+24*Math.cos(a),22+12*Math.sin(a)]);
      }
      poly(points,main);
      line(x-16,27,x+16,27,1,fill);
      oval(x,-26,3.7,3.7,main);
    }
    poly([[-26,55],[-14,45],[14,45],[26,55]],main);
    line(-34,58,34,58,2,main);
  } else if(kind==='quake'){
    for(let i=1;i<=5;i++)oval(0,0,i*16,i*16,minor,i===5?1.4:1);
    path([[-83,0],[-46,0],[-35,-12],[-24,14],[-12,-28],[0,43],[13,-52],[24,18],[35,-9],[44,0],[83,0]],3.4,main);
  } else if(kind==='rights'){
    oval(0,0,77,77,minor,1.3);oval(0,0,70,70,minor,1);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+Math.PI/4,x=34*Math.cos(a),y=34*Math.sin(a);
      oval(x,y,14,14,main,3);
      line(x*1.5,y*1.5,x*1.82,y*1.82,2.7,main);
    }
    oval(0,0,11,11,main);
  } else if(kind==='culture'){
    oval(0,0,81,72,minor,1,.2);
    oval(0,0,66,36,main,0,-.65);
    oval(0,0,46,16,fill,0,-.65);
    for(let i=0;i<32;i++){
      const a=i*2.39996,rx=48+((i*7)%12),ry=22+((i*13)%9);
      const px=rx*Math.cos(a),py=ry*Math.sin(a),cs=Math.cos(-.65),sn=Math.sin(-.65);
      oval(px*cs-py*sn,px*sn+py*cs,2.4,.85,fill,0,a);
    }
  } else if(kind==='sport'){
    oval(0,0,81,81,minor,1);
    oval(0,0,62,62,main,3.2);
    const a=.4;
    oval(0,0,62,24,main,2.9,a);
    oval(0,0,21,62,main,2.9,a);
    line(-42,46,42,-46,2.9,main);
  } else {
    oval(0,0,80,80,minor,1.3);
    oval(0,0,64,64,main,2.5);
    oval(0,0,35,64,main,1.4);
    oval(0,-17,59,14,main,1.4);
    oval(0,17,59,14,main,1.4);
    line(-64,0,64,0,1.7,main);
    line(0,-64,0,64,1.7,main);
    oval(1,1,92,25,minor,1.1,-.64);
    oval(66,-45,5,5,main);
  }
}
function fit(s,pixels,big,min,max){
  for(let size=big;size>=min;size--){
    const rows=wrap(s,pixels,size,max);
    if(size===min||!(rows.at(-1)??'').endsWith('…')) return [rows,size];
  }
}
function deck(c,s,x,y,w,size,lines,color){
  wrap(s,w,size,lines).forEach((line,i)=>write(c,line,x,y+i*(size+8),size,color,.72,.03));
}
function kicker(story){
  return [story.section,story.place].filter(Boolean).join(' / ')||'World desk';
}
function clipTag(s,w,size=11){
  while(s.length>1 && width(s.toUpperCase(),size,1.18)>w) s=s.slice(0,-1);
  return s;
}

function draw(markdown='',json='') {
  const {stories,edition}=select(markdown,json);
  const lead=stories[0], c=new Raster(W,H);
  c.rect(0,0,W,H,paper);
  // Offset-print registration references; no random surface asset.
  c.rect(16,44,2,936,rust);
  c.rect(24,44,1,936,[224,210,188]);
  for(let y=44;y<=980;y+=18)c.rect(16,y,y%90===44?10:5,1,rust);
  c.rect(M,36,R-M,2,ink);
  tag(c,'The international news sheet',M,51,ink,11);
  tagRight(c,'December 2026 / Issue 03',R,51,ink,11);
  write(c,'MERIDIAN',M-3,81,66,ink,1.44,2);
  c.rect(685,79,1,86,thread);
  write(c,'03',700,87,56,rust,1.05,-.8);
  tag(c,'DEC',810,91,ink,13);
  tag(c,'THU',810,116,ink,13);
  rule(c,166,M,R-M,ink);
  const dense=stories.length>=6;
  const hy=187,hh=dense?300:330;
  c.rect(M,hy,R-M,hh,midnight);
  c.rect(M,hy,6,hh,rust);
  const ax=701, ay=hy+hh/2-8;
  for(let y=hy+17;y<hy+hh-17;y+=7)for(let x=543;x<835;x+=7){
    const co=((x*31+y*19)%50)<3?lavender:blue;
    c.rect(x,y,1,1,co);
  }
  c.line(533,hy+18,533,hy+hh-18,1,blue);
  artwork(c,artKind(lead),ax,ay,1.28,apricot,lavender,midnight);
  mark(c,555,hy+25,5,lavender);mark(c,829,hy+25,5,lavender);
  mark(c,555,hy+hh-25,5,lavender);mark(c,829,hy+hh-25,5,lavender);
  tag(c,'01 / '+clipTag(kicker(lead),383),70,hy+24,apricot,11);
  tagRight(c,'Illustration',810,hy+hh-29,gauze,9);
  const [heads,cap]=fit(lead.title,438,39,23,3);
  const start=hy+(dense?60:67);
  for(let i=0;i<heads.length;i++)write(c,heads[i],70,start+i*(cap+12),cap,ivory,1.035);
  const descY=start+(heads.length-1)*(cap+12)+cap+22;
  const descLines=Math.max(1,Math.min(4,Math.floor((hy+hh-46-descY)/23)+1));
  deck(c,lead.summary,70,descY,432,15,descLines,gauze);
  if(lead.source)tag(c,clipTag('Source: '+lead.source,429,9),70,hy+hh-27,apricot,9);

  const top=hy+hh+24;
  tag(c,stories.length===1?'Brief index':'Also in this edition',M,top,ink,12);
  tagRight(c,nr(stories.length)+' dispatch'+(stories.length===1?'':'es'),R,top,rust,10);
  const bodyTop=top+25, bottom=956;
  rule(c,bodyTop,M,R-M,ink);
  const articles=stories.slice(1);
  const nrows=Math.ceil(articles.length/2);
  if(!articles.length){
    artwork(c,'orbit',448,764,1.40,rust,thread,paper);
    const message='One story in this edition.';
    write(c,message,(W-width(message,17))/2,893,17,subdued);
  }
  if(nrows){
    const rowH=Math.floor((bottom-bodyTop)/nrows);
    c.rect(448,bodyTop,1,rowH*nrows,thread);
    articles.forEach((story,i)=>{
      const row=Math.floor(i/2), x=i%2?468:M, y=bodyTop+row*rowH;
      if(row>0 && i%2===0)rule(c,y);
      tag(c,nr(i+2)+' / '+clipTag(kicker(story),271,10),x,y+15,rust,10);
      const compact=rowH<152;
      if(!compact){
        const cx=x+345,cy=y+47;
        c.rect(cx-28,cy-28,57,57,lilac);
        artwork(c,artKind(story),cx,cy,.26,ink,blue,lilac);
      }
      const [rows,s]=fit(story.title,compact?378:306,compact?22:25,15,2);
      const headY=y+38;
      rows.forEach((line,j)=>write(c,line,x,headY+j*(s+7),s,ink,.97));
      const dsize=compact?13:14;
      const dY=headY+(rows.length-1)*(s+7)+s+12;
      const max=Math.max(0,Math.min(3,Math.floor((y+rowH-24-dY-dsize)/(dsize+8))+1));
      if(max)deck(c,story.summary,x,dY,378,dsize,max,subdued);
      if(story.source)tag(c,clipTag(story.source,378,9),x,y+rowH-18,rust,9);
    });
  }
  rule(c,962,M,R-M,ink);
  tag(c,'Meridian / '+edition,M,980,ink,10);
  const pos=663;
  c.rect(pos,977,1,17,thread);
  mark(c,pos+19,985,5,rust);
  tagRight(c,'2026.12.03 / 01',R,980,rust,10);
  return c;
}
const render=(md,json)=>png(draw(md,json));
module.exports={draw,render};
