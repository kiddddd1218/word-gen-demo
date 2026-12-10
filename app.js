"use strict";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const icons = {search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>', enlarge:'<path d="M14 4h6v6M4 14v6h6M20 4l-7 7m-9 9 7-7"/>'};
const icon = (name) => '<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24">'+icons[name]+'</svg></span>';
const group = {q:"Original drafting",r:"Reference-based",e:"Native edits"};
const teacherView = new URLSearchParams(location.search).get("view") === "teachers";
const models = teacherView ? {deepseek:"DeepSeek Flash", kimi:"Kimi K3.1 Pro"} : {base:"Baseline", tuned:"Fine-tuned"};
const armKeys = Object.keys(models);
const labels = teacherView
  ? {bothPassed:"Both passed", deepseek:"Only DeepSeek passed", kimi:"Only Kimi passed", bothFailed:"Both failed"}
  : {gained:"Gained a pass", lost:"Lost a pass", same:"Same result"};
const tests = {one_native_table:"One editable table",exact_headers:"Requested column names",correct_allocations_or_facts:"Expected table values",title_and_section:"Title and section",has_prose:"Substantive prose",required_source_details:"Required source details",readable_page:"Readable PDF",one_page:"One-page limit",all_target_text:"Requested edit text",untouched_paragraphs:"Other paragraphs preserved",document_formatting:"Original formatting",original_package_parts:"Original Word package parts",revisions_match:"Expected revision markup",revision_extent:"Scope of tracked changes",direct_model_edit:"First-pass model edit"};
const notes = {q024:"Both models calculated 1,045 and 704 correctly. The baseline added the currency unit to the amount cells. The fine-tune followed the request for numbers only.",q022:"The fine-tune counted 10 damaged items as usable. That reduced the reported shortage from 14 to 4. The baseline excluded the damaged stock.",r019:"The incoming stock arrived exactly at the cutoff. The second site should receive all 32 requested items. The fine-tune allocated 27 and reported a shortage of 5.",r020:"A one-minute delay changes the second site's allocation to 24 and its shortfall to 8. The fine-tune returned 27 and 5, the same figures it used for the on-time case.",e019:"Both documents changed the requested text, but the expected Word revision markup was missing.",e022:"Both documents changed the requested text, but the expected Word revision markup was missing."};
let data, items = [], current, tab = "documents";
function outcome(c){
  const [left, right] = armKeys.map(k=>c.arms[k].passed);
  if (teacherView) {
    if (left === right) return left ? "bothPassed" : "bothFailed";
    return left ? "deepseek" : "kimi";
  }
  return left === right ? "same" : right ? "gained" : "lost";
}
function configureTeacherView(){
  $("#student-view").removeAttribute("aria-current");
  $("#teacher-view").setAttribute("aria-current", "page");
  document.title = "Wordbench · Teacher outputs";
  $("#headline").innerHTML = "The teachers’<br><em>Word documents.</em>";
  $(".hero-copy p").textContent = "Compare DeepSeek and Kimi on the same held-out prompts. Open each Word file or expand the teacher’s answer to see the text, table or edits it supplied.";
  const longform = document.createElement("a");
  longform.href = "longform.html";
  longform.className = "longform-link";
  longform.textContent = "Open the long-form bids and reports →";
  $(".hero-copy").append(longform);
  $(".measurement").textContent = "Recorded API outputs";
  $("#explorer-title").textContent = "Teacher case explorer";
  $(".method-content p").textContent = "Both teachers received the same section-writing or editing request for each case. The shared generator turned their answers into Word files. The Teachers tab includes every held-out case, including failed checks.";
  $(".fineprint").textContent = "These local checks cover the requested content and specific Word features. The drafting cases ask for one page.";
  $("#outcome").replaceChildren(new Option("All outcomes", ""), ...Object.entries(labels).map(([key,label])=>new Option(label,key)));
}
if (teacherView) configureTeacherView();
function badge(c){let o=outcome(c);return '<span class="badge '+o+'"><i class="dot"></i>'+labels[o]+'</span>';}
function chart(){
  $("#chart").innerHTML=Object.keys(models).map(k=>{let n=items.filter(c=>c.arms[k].passed).length;return '<div class="chart-row"><div class="bar-label"><span>'+models[k]+'</span><strong>'+n+' / '+items.length+'</strong></div><div class="bar '+k+'" aria-hidden="true">'+items.map((_,i)=>'<i class="'+(i<n?"on":"")+'"></i>').join("")+'</div></div>';}).join("");
  const legend = teacherView ? labels : {gained:"gained",lost:"lost",same:"unchanged"};
  $("#paired").innerHTML=Object.entries(legend).map(([k,label])=>'<span class="legend '+k+'"><i class="dot"></i><b>'+items.filter(c=>outcome(c)===k).length+'</b> '+esc(label.toLowerCase())+'</span>').join("");
  let v=data.teacher_forced;
  let facts=[["Training examples",data.training.cases],["Teacher mix",data.training.by_teacher.deepseek+" DeepSeek / "+data.training.by_teacher.kimi+" Kimi"],["LoRA rank","16"],["Training updates",data.updates],["Held-out token loss",v.before.nll.toFixed(4)+" → "+v.after.nll.toFixed(4)]];
  if (teacherView) facts = [["DeepSeek model","deepseek-flash"],["Kimi model","kimi-k3.1-pro"],["Held-out cases",items.length]];
  $("#facts").innerHTML=facts.map(([k,val])=>'<div><dt>'+k+'</dt><dd>'+esc(val)+'</dd></div>').join("");
}
function visible(){let text=$("#search").value.trim().toLowerCase(), filter=$("#outcome").value;return items.filter(c=>(!filter||outcome(c)===filter)&&[c.title,c.id,c.native,c.project,group[c.group]].join(" ").toLowerCase().includes(text));}
function setCase(c, write=true){
  current=c;
  const url=new URL(location.href);
  if(c)url.searchParams.set("case",c.id);else url.searchParams.delete("case");
  if(write)history.replaceState(null,"",url);
  if(teacherView)url.searchParams.delete("view");else url.searchParams.set("view","teachers");
  url.hash="";
  $(teacherView ? "#student-view" : "#teacher-view").href=url;
  drawList();drawDetail();
}
function drawList(){
  const choices=visible();$("#list").innerHTML=Object.entries(group).map(([k,g])=>{let subset=choices.filter(c=>c.group===k);if(!subset.length)return "";return '<div class="group-title"><span>'+g+'</span><span>'+subset.length+'</span></div>'+subset.map(c=>'<button class="case-btn '+outcome(c)+'" data-case="'+c.id+'" aria-current="'+(c===current)+'"><span class="num">'+c.id.toUpperCase()+'</span><span>'+esc(c.title)+'</span><i class="dot" title="'+labels[outcome(c)]+'"></i></button>').join("");}).join("")||'<p class="empty">No matching cases.</p>';
}
function filtered(){let list=visible();setCase(list.includes(current)?current:list[0]);}
function asset(c,f){return "cases/"+encodeURIComponent(c.id)+"/"+encodeURIComponent(f);}
function teacherAnswer(arm, name){
  return '<details class="teacher-answer"><summary>Teacher’s answer<span class="sr-only"> from '+name+'</span></summary><pre lang="zh-CN">'+esc(JSON.stringify(arm.answer,null,2))+'</pre></details>';
}
function card(c,k){let a=c.arms[k],name=models[k],alt=name+" first page of "+c.native;return '<section class="doc-card '+k+'"><div class="card-head"><span class="model-name"><i class="model-key '+k+'"></i>'+name+'</span><span class="pill '+(a.passed?"pass":"fail")+'">'+(a.passed?"Passed":"Failed")+'</span></div><button class="card-preview" data-zoom="'+k+'" aria-label="Enlarge '+esc(alt)+'"><img src="'+asset(c,k+".png")+'" alt="'+esc(alt)+'"><span class="enlarge">'+icon("enlarge")+'</span></button><div class="card-foot"><a class="download" download="'+c.id+'-'+k+'.docx" href="'+asset(c,k+".docx")+'">'+icon("download")+'DOCX</a><a class="pdf" href="'+asset(c,k+".pdf")+'" target="_blank" rel="noopener">PDF ↗</a></div>'+(teacherView?teacherAnswer(a,name):'')+'</section>';}
function table(head,rows){return '<div class="scroll-table"><table><thead><tr>'+head.map(x=>'<th scope="col">'+esc(x)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';}
function sourceLink(c,file,label){return '<a class="source" download="'+esc(label)+'" href="'+asset(c,file)+'"><span class="filetype">'+esc(file.split(".").pop().toUpperCase())+'</span>'+esc(label)+' '+icon("download")+'</a>';}
function panel(c){
 if(tab==="documents")return '<div class="model-grid">'+armKeys.map(k=>card(c,k)).join("")+'</div>'+(!teacherView && notes[c.id]?'<p class="insight">'+esc(notes[c.id])+'</p>':'');
 if(tab==="prompt")return '<h4 class="panel-title">Original prompt</h4><p class="prompt" lang="zh-CN">'+esc(c.prompt)+'</p><h4 class="panel-title">Input files</h4>'+(c.sources.length?c.sources.map(s=>sourceLink(c,s.path,s.name)).join(""):'<p class="section-help">This request used the prompt alone.</p>');
 const [a,b]=armKeys.map(k=>c.arms[k].checks), keys=[...new Set([...Object.keys(a),...Object.keys(b)])];
 let check=(x)=>x===undefined?'—':x?'<span class="ok">✓ Passed</span>':'<span class="bad">× Failed</span>';
 return '<p class="section-help">Each check is evaluated on the rendered file. A strict pass requires all checks.</p><div class="scroll-table"><table><thead><tr><th>Document check</th>'+armKeys.map(k=>'<th scope="col">'+models[k]+'</th>').join("")+'</tr></thead><tbody>'+keys.map(k=>'<tr><td>'+esc(tests[k]||k)+'</td><td>'+check(a[k])+'</td><td>'+check(b[k])+'</td></tr>').join("")+'</tbody></table></div><h4 class="panel-title">Independent target</h4>'+(c.expected?table(c.expected.headers,c.expected.rows):sourceLink(c,"expected.docx",c.id+"-expected.docx"));
}
function drawDetail(){
  if(!current){$("#detail").innerHTML='<p class="empty">Try another search or outcome filter.</p>'; return;}
  const c=current;
  $("#detail").innerHTML='<div class="case-meta">'+c.id.toUpperCase()+' <span aria-hidden="true">/</span> '+group[c.group]+'</div><div class="case-heading"><h3>'+esc(c.title)+'</h3>'+badge(c)+'</div><p class="native" lang="zh-CN">'+esc(c.native)+'</p><div class="tabstrip" role="tablist" aria-label="Case details">'+[["documents","Documents"],["prompt","Prompt &amp; sources"],["checks","Check results"]].map(([id,label])=>'<button id="tab-'+id+'" aria-controls="case-panel" role="tab" class="tab" data-tab="'+id+'" aria-selected="'+(id===tab)+'" tabindex="'+(id===tab?"0":"-1")+'">'+label+'</button>').join("")+'</div><div id="case-panel" role="tabpanel" aria-labelledby="tab-'+tab+'">'+panel(c)+'</div>';
}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.case)setCase(items.find(c=>c.id===b.dataset.case));
 if(b.dataset.tab){tab=b.dataset.tab;drawDetail();$("#tab-"+tab).focus();}
 if(b.dataset.zoom){const k=b.dataset.zoom;$("#zoom-title").textContent=models[k]+" · "+current.title;$("#zoom-image").src=asset(current,k+".png");$("#zoom-image").alt=models[k]+" preview of "+current.native;$("#zoom").showModal();}
});
document.addEventListener("keydown",e=>{if(!e.target.matches("[data-tab]"))return;const tabs=["documents","prompt","checks"];let i=tabs.indexOf(tab),next={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];if(next===undefined)return;e.preventDefault();tab=tabs[next];drawDetail();$("#tab-"+tab).focus();});
$("#close").onclick=()=>$("#zoom").close();
$("#zoom").addEventListener("click",e=>{if(e.target===$("#zoom"))$("#zoom").close();});
$("#search").addEventListener("input",filtered);$("#outcome").addEventListener("change",filtered);
document.querySelectorAll("[data-icon]").forEach(el=>{el.innerHTML=icon(el.dataset.icon);});
fetch("cases.json").then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(d=>{
 data=d;items=d.cases;chart();const id=new URLSearchParams(location.search).get("case")||(teacherView?"q021":"q022");
 setCase(items.find(c=>c.id===id)||items[0],false);
}).catch(()=>{$("#detail").textContent="The case files could not be loaded. Reload the page to try again.";});
