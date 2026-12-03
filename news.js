'use strict';

const DATE='2026-12-03';
const FALLBACK=[
  { section:'Courts', place:'Seoul', title:"South Korea's top court upholds Kim's five-year term",
    summary:'Former first lady Kim Keon Hee lost her appeal in a case over luxury gifts exchanged for favors.',
    source:'SBS News', icon:'court',
    url:'https://news.sbs.co.kr/english/article.do?news_id=N1008876033' },
  { section:'Earth', place:'Queensland', title:'5.3 quake strikes off Queensland',
    summary:'Geoscience Australia located the tremor off Mackay. No tsunami threat was reported.',
    source:'Nine', icon:'quake',
    url:'https://www.nine.com.au/australia-news/qld/earthquake-rocks-north-queensland-20261203-p61jlh.html' },
  { section:'Rights', place:'New York', title:'UN marks 20 years of disability treaty',
    summary:'The Dec. 3 observance puts accessible communication and employment in focus.',
    source:'UN DESA', icon:'rights',
    url:'https://desapublications.un.org/un-desa-voice/more-from-undesa/december-2026/celebrating-20-years-convention-rights-persons' },
  { section:'Space', place:'Atlantic', title:'Europa Clipper swings past Earth',
    summary:'NASA plans a flyby west of Africa to give the Jupiter-bound probe a gravity assist.',
    source:'NASA JPL', icon:'orbit',
    url:'https://www.jpl.nasa.gov/news/nasas-europa-clipper-zooming-by-earth-on-way-to-jupiters-icy-moon/' },
  { section:'Sport', place:'Antalya', title:"Women's handball Euros open",
    summary:'Co-host Türkiye is scheduled to face tournament debutant Greece in Antalya.',
    source:'EHF', icon:'sport',
    url:'https://ehfel.eurohandball.com/women/2026-27/news/en/womens-ehf-euro-2026-set-for-exciting-throw-off-in-oradea-and-antalya/' }
];
const first=(...values)=>values.find(v=>typeof v==='string' && v.trim())??'';
function clean(text) {
  return String(text??'').replace(/\r/g,'')
    .replace(/!\[[^\]]*\]\([^)]*\)/g,'')
    .replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')
    .replace(/<[^>\n]*>/g,' ').replace(/\bhttps?:\/\/\S+/gi,'')
    .replace(/&(?:amp|quot|apos|lt|gt|nbsp|#39|#160);/gi,m=>({
      amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' ','#39':"'",'#160':' '
    })[m.slice(1,-1).toLowerCase()])
    .replace(/(\*{1,3}|_{1,3})(?=\S)(.+?)(?<=\S)\1/g,'$2')
    .replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim();
}
function field(value) {
  if (typeof value==='string') return value;
  if (!value || typeof value!=='object') return '';
  return first(value.name, value.title, value.label, value.text);
}
function item(value) {
  if(typeof value==='string')value={title:value};
  if(!value||typeof value!=='object')return null;
  const title=clean(first(value.title,value.headline,value.name,value.story,value.heading)).slice(0,240);
  if(title.length<2)return null;
  return {title,
    summary:clean(first(value.summary,value.description,value.dek,value.deck,value.excerpt,value.blurb,
      value.subheadline,value.details,value.body,value.content,value.why_it_matters)).slice(0,640),
    section:clean(first(field(value.section),field(value.category),field(value.topic),field(value.tag))).slice(0,40),
    place:clean(first(field(value.place),field(value.location),field(value.region),field(value.country),value.dateline)).slice(0,40),
    source:clean(first(field(value.source),field(value.publisher),field((value.sources??[])[0]))).slice(0,48)
  };
}

function readJson(text) {
  try{
    const obj=JSON.parse(text.trim().replace(/^\uFEFF/,''));
    const list=[];
    const keys=['stories','headlines','articles','news','items','entries','results','data','sections','world','top_stories'];
    function collect(o,depth=0){
      if(depth>5||list.length>=80||o==null)return;
      if(Array.isArray(o)) { for(const child of o.slice(0,80))collect(child,depth+1); return; }
      if(typeof o==='object'&&keys.some(k=>o[k]&&typeof o[k]==='object')){
        for(const k of keys)if(o[k]&&typeof o[k]==='object')collect(o[k],depth+1);
        return;
      }
      const card=item(o);
      if(card)list.push(card);
    }
    collect(obj);
    return list;
  }catch{return [];}
}
const unlabel=s=>s.replace(/^\s*(?:\d{1,3}[.)]\s+)?/,'').replace(/\s+#+$/,'');
const isMasthead=s=>/^(?:world news|news (?:brief|digest|roundup)|daily (?:news|brief(?:ing)?)|news|headlines|top stories|news image)\b/i.test(s)
  && !/\b(?:said|upheld|agreed|reports|faces|launches|announces|strike|kills|dead)\b/i.test(s)
  || /^(?:(?:Thu(?:rsday)?)[ ,]+)?(?:20\d\d-\d\d-\d\d|\d{1,2} Dec(?:ember)?(?: 20\d\d)?|Dec(?:ember)? \d{1,2}(?:,? 20\d\d)?)$/i.test(s);
function readMarkdown(text){
  const lines=text.replace(/^\uFEFF/,'').replace(/\r/g,'').split('\n');
  const cards=[];
  let current=null, section='', fenced=false;
  const push=()=>{if(current && cards.length<80){const v=item(current); if(v)cards.push(v);}current=null;};
  const open=(title)=>{push(); if(title&&!isMasthead(title))current={title,summary:'',section};};
  for(const raw of lines){
    const line=raw.trim();
    if(/^(?:\x60{3}|~{3})/.test(line)){fenced=!fenced;continue;}
    if(fenced||!line||/^(?:---+|\*\*\*+|___+)$/.test(line))continue;
    const heading=line.match(/^(#{1,6})\s+(.+)$/);
    if(heading){
      const title=clean(unlabel(heading[2]));
      if(isMasthead(title)){push();continue;}
      if(/^(world|politics|business|science|technology|culture|sport(?:s)?|environment|economy|asia|africa|europe|americas|middle east|oceania)$/i.test(title)){
        push();section=title;continue;
      }
      open(title); continue;
    }
    const bullet=line.match(/^([-*+]|\d+[.)])\s+(.+)$/);
    if(bullet){
      const bold=bullet[2].match(/^\*\*(.+?)\*\*\s*(?:[:-]\s*|[–—]\s*)?(.*)$/);
      if(bold){open(clean(bold[1]));if(current)current.summary=clean(bold[2]);}
      else if(/^\s/.test(raw)&&current&&!/^\s*\[(?:source|link)/i.test(bullet[2]))current.summary+=' '+clean(bullet[2]);
      else {
        const [head,...rest]=bullet[2].split(/\s+[–—]\s+|\s+-\s+/);
        open(clean(head));if(current)current.summary=clean(rest.join(' - '));
      }
      continue;
    }
    const label=line.match(/^\*{0,2}(source|publisher|place|location|category|section|summary)\s*:\*{0,2}\s*(.*)$/i);
    if(label&&current){
      const aliases={publisher:'source',location:'place',category:'section'};
      const name=label[1].toLowerCase();
      current[aliases[name]??name]=clean(label[2]); continue;
    }
    if(/^\*\*.+\*\*$/.test(line) && (!current || current.summary)){open(clean(line));continue;}
    if(current)current.summary+=' '+clean(line);
    else { const v=clean(line); if(v&&!isMasthead(v)&&!line.startsWith('['))open(v); }
  }
  push();return cards;
}

function fingerprints(title) {
  return title.toLowerCase().normalize('NFKD').replace(/\p{Mark}/gu,'').match(/[\p{Letter}\p{Number}]+/gu)??[];
}
function similar(a,b){
  if(a.join(' ')===b.join(' '))return true;
  const as=new Set(a), bs=new Set(b);
  if(as.size<5||bs.size<5)return false;
  const intersection=[...as].filter(t=>bs.has(t)).length;
  return intersection/(as.size+bs.size-intersection)>=.8;
}
function select(markdown='',json=''){
  const cards=[], terms=[];
  for(const candidate of [...readJson(json),...readMarkdown(markdown)]){
    const key=fingerprints(candidate.title);
    if(!key.length)continue;
    const index=terms.findIndex(t=>similar(t,key));
    if(index<0){cards.push({...candidate});terms.push(key);continue;}
    const previous=cards[index];
    for(const field of ['summary','section','place','source'])if(!previous[field])previous[field]=candidate[field];
  }
  return cards.length ? {date:DATE,edition:'Input dispatch', stories:cards.slice(0,7)}
    : {date:DATE,edition:'World edition',stories:FALLBACK};
}
module.exports={DATE,FALLBACK,readJson,readMarkdown,select};
