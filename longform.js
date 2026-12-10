"use strict";
const briefs = {
  bid:{title:"澄川市地方志馆馆藏数字化二期投标文件",scenario:"Scenario 2 · Procurement · With references",description:"A technical and commercial bid with an amended deadline, a fixed-price schedule and a clause-by-clause landscape appendix.",sources:["采购简章.txt","含税限价清单.csv","技术商务条款.csv","澄清函01.txt"]},
  study:{title:"四站延时开放试点中期评估报告",scenario:"Scenario 1 · Project management · Prompt only",description:"A four-site evaluation with a before-and-after chart, a constrained staffing decision and a reusable field record.",sources:[]}
};
const names={deepseek:"DeepSeek Flash",kimi:"Kimi K3.1 Pro"};
const observations={
  bid:{
    deepseek:"The five-column appendix condenses each amended clause into a requirement, response, owner and evidence.",
    kimi:"The eight-column appendix preserves the original clause beside the amendment and records open questions separately."
  },
  study:{
    deepseek:"The staffing table allocates 35, 25, 30 and 30 hours. One rationale calls 青圩 the smallest site, although 石埠 had fewer visits in both periods.",
    kimi:"The staffing table allocates 40, 25, 20 and 35 hours, with a week-by-week schedule for all four sites."
  }
};
const id=new URLSearchParams(location.search).get("case")==="study"?"study":"bid";
const brief=briefs[id],root="longform/"+id+"/";
const $=s=>document.querySelector(s);
function el(tag,txt,cls){
  const node=document.createElement(tag);
  if(txt!==undefined)node.textContent=txt;
  if(cls)node.className=cls;
  return node;
}
function link(text,url,cls){
  const a=el("a",text,cls);a.href=url;return a;
}
function selectOption(node,value,text){node.add(new Option(text,String(value)));}
function book(provider,s){
  const dir=root+provider+"/",name=names[provider];
  const card=el("article",undefined,"book"), title=el("h3",name);
  card.append(title,el("p",s.pages+" pages · "+s.chapters.length+" chapters · "+s.tables+" editable tables · "+s.charts+" native chart"+(s.charts===1?"":"s"),"book-meta"));
  card.append(el("p",observations[id][provider],"book-note"));
  const toolbar=el("div",undefined,"book-pages"),select=el("select"),prev=el("button","←"),next=el("button","→"),counter=el("span",undefined,"book-page");
  prev.type=next.type="button";prev.setAttribute("aria-label","Previous page of "+name);next.setAttribute("aria-label","Next page of "+name);
  select.setAttribute("aria-label","Jump to a page of "+name);
  const marks={1:"Cover",2:"Contents"};
  for(const ch of s.chapters)marks[ch.page]=[marks[ch.page],ch.title].filter(Boolean).join(" / ");
  for(let p=1;p<=s.pages;p++)selectOption(select,p,p+(marks[p]?" · "+marks[p]:""));
  toolbar.append(prev,select,next,counter);card.append(toolbar);
  const sheet=link("",dir+"document.pdf","sheet");sheet.target="_blank";sheet.rel="noopener";
  const image=el("img");sheet.append(image);card.append(sheet);
  function show(value){
    const page=Math.max(1,Math.min(value,s.pages));
    select.value=String(page);counter.textContent=page+" / "+s.pages;
    prev.disabled=page===1;next.disabled=page===s.pages;
    image.src=dir+"page-"+page+".webp";image.alt=name+", page "+page+" of "+s.pages;
    sheet.href=dir+"document.pdf#page="+page;sheet.setAttribute("aria-label","Open "+name+" PDF at page "+page);
  }
  prev.onclick=()=>show(Number(select.value)-1);next.onclick=()=>show(Number(select.value)+1);
  select.onchange=()=>show(Number(select.value));show(1);
  const links=el("div",undefined,"book-links");
  const word=link("Download Word ↓",dir+"document.docx");word.download=id+"-"+provider+".docx";
  const pdf=link("Full PDF ↗",dir+"document.pdf");pdf.target="_blank";pdf.rel="noopener";
  links.append(word,pdf,link("Task parse",dir+"task-parse.json"),link("Teacher answers (.zip)",dir+"teacher-record.zip"));card.append(links);
  const qa=el("details");qa.append(el("summary","Document checks"));
  for(const check of s.checks)qa.append(el("p",(check.passed?"✓ ":"× ")+check.label));
  card.append(qa);return card;
}
async function get(url,type){
  const response=await fetch(url);
  if(!response.ok)throw Error(response.status);
  return response[type]();
}
async function start(){
  document.title=brief.title+" · Wordbench";
  $('[data-brief="'+id+'"]').setAttribute("aria-current","page");
  $("#title").textContent=brief.title;$("#scenario").textContent=brief.scenario;$("#description").textContent=brief.description;
  for(const f of ["query.txt",...brief.sources]){
    const a=link(f==="query.txt"?"Download prompt":f,root+"inputs/"+encodeURIComponent(f),"source");a.download=f;$("#files").append(a);
  }
  const [prompt,...summaries]=await Promise.all([get(root+"inputs/query.txt","text"),...Object.keys(names).map(n=>get(root+n+"/summary.json","json"))]);
  $("#brief").textContent=prompt.trim();$("#books").replaceChildren(...Object.keys(names).map((n,i)=>book(n,summaries[i])));
}
start().catch(()=>{$("#books").textContent="The document files could not be loaded. Reload this page to try again.";});
