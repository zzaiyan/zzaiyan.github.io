'use strict';
const root=document.documentElement;
const $=id=>document.getElementById(id);
const tr=(en,zh)=>root.lang==='en'?en:zh;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const asset=name=>name+'.webp?v=1';
const scenes=[
 ['Energy','能源','Energy & infrastructure','能源与工业设施','storage tanks','储罐'],
 ['Mining','开采','Resource extraction','资源开采','mine tailings storage areas','尾矿库'],
 ['Pollution','污染','Waste & pollution','废弃物与污染','industrial smoke plumes','工业烟羽'],
 ['Farming','农业','Agriculture & land','农业与土地管理','greenhouses','温室'],
 ['Ecology','生态','Ecosystems','生态系统与保护','clear-cut forest areas','皆伐林地'],
 ['Disaster','灾害','Disaster management','灾害管理','flooded roads','被淹道路']
];
const ious=[["50.78", "52.36", "17.47", "76.75", "38.55", "7.28"], ["91.66", "72.38", "76.70", "0.00", "87.03", "40.18"], ["79.98", "43.85", "87.10", "1.43", "44.34", "48.60"], ["55.72", "32.89", "28.01", "88.02", "77.85", "20.71"], ["75.84", "12.06", "5.12", "0.00", "0.30", "11.09"], ["69.17", "19.86", "55.94", "63.60", "19.57", "22.22"]];
let selected=5,pending=0;
const gt=document.querySelector('.gt'),pred=document.querySelector('.pred');
const panel=(row,col)=>asset('c1-'+String.fromCharCode(97+row)+col);
const targets=scenes.map((s,i)=>{
 const btn=document.createElement('button');
 btn.innerHTML='<img alt=""><span></span>';
 btn.firstChild.src=panel(i,0);
 btn.onclick=()=>{selected=i;updateScene()};
 $('targets').append(btn);
 return btn;
});
function animate(node){
 if(!reduced.matches) node.animate([{opacity:.55},{opacity:1}],{duration:190});
}
async function updateScene(){
 const revision=++pending, n=selected, m=$('model').selectedIndex+1;
 const pair=[panel(n,0),panel(n,m)];
 const temp=pair.map(url=>{const i=new Image();i.src=url;return i});
 await Promise.all(temp.map(i=>i.decode()));
 if(revision!==pending)return;
 targets.forEach((btn,i)=>{
  const s=scenes[i];
  btn.setAttribute('aria-pressed',i===n);
  btn.lastChild.textContent=tr(s[0],s[1]);
  btn.title=tr(s[4],s[5]);
  btn.setAttribute('aria-label',tr(s[2]+', '+s[4],s[3]+'，'+s[5]));
 });
 const s=scenes[n];
 $('domain').textContent='0'+(n+1)+' / '+tr(s[2],s[3]);
 $('query').textContent='“'+s[4]+'”'+tr('',' · '+s[5]);
 const credits=[
  tr('Storage tanks · Table A2','储罐 · 表 A2'),
  'TPSet · Zhang et al.',
  tr('Mommert et al. · Modified Copernicus Sentinel data 2019','Mommert 等 · 经修改的 2019 年 Copernicus Sentinel 数据'),
  'FLAIR #1 · Garioud et al.', 'FLAIR #1 · Garioud et al.', 'FloodNet · Rahnemoonfar et al.'
 ];
 $('credit').textContent=' · '+credits[n];
 $('source').textContent='Fig. C1 ('+'abcdef'[n]+')';
 [gt.src,pred.src]=pair;
 gt.alt=tr('Ground truth for '+s[4],s[5]+'真值边界');
 pred.alt=$('model').value+' · '+tr(s[4],s[5])+' · IoU '+ious[n][m-1]+'%';
 animate(gt.parentElement);
}
$('model').onchange=updateScene;
const dialog=document.querySelector('dialog'),zoom=$('zoom');
function openView(title,content){
 $('caption').textContent=title;
 zoom.className='';
 zoom.replaceChildren(...content);
 dialog.showModal();
 zoom.scrollTo(0,0);
}
function compare(){
 $('enlarge').focus({preventScroll:true});
 const imgs=document.createElement('div');
 imgs.className='zoomPair';
 imgs.append(gt.cloneNode(),pred.cloneNode());
 openView(pred.alt,[imgs,document.querySelector('.legend').cloneNode(true)]);
}
gt.onclick=pred.onclick=$('enlarge').onclick=compare;
for(const btn of document.querySelectorAll('.plate'))btn.onclick=()=>{
 btn.focus({preventScroll:true});
 const img=btn.querySelector('img');
 openView(img.alt,[img.cloneNode()]);
 if(img.classList.contains('overview-art') && matchMedia('(max-width:720px)').matches){
  zoom.classList.add('big');
  zoom.focus({preventScroll:true});
 }
};
zoom.onkeydown=e=>{if(e.key==='Enter')zoom.classList.toggle('big')};
zoom.onclick=e=>{if(e.target.tagName==='IMG')zoom.classList.toggle('big')};
$('close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};

let adapted=false,expanded=false;
function metrics(reset){
 $('metric').ariaLabel=adapted?tr('Base model','底座模型'):tr('Metric or domain','指标或领域');
 const current=$('metric').value;
 const list=adapted?
  [[4,tr('Mean mIoU','平均 mIoU')],[1,'Pi-Seg-L'],[2,'SkySense-O'],[3,'CAT-Seg-L']]:
  [[9,'mIoU ↑'],[10,'S@50 ↑'],[11,'FPR ↓'],...scenes.map((s,i)=>[i+3,tr(s[2],s[3])+' · IoU ↑'])];
 $('metric').replaceChildren(...list.map(([i,name])=>new Option(name,i)));
 if(!reset&&current)$('metric').value=current;
 showScores();
}
function showScores(){
 const k=Number($('metric').value);
 const data=(adapted?adaptScores:nativeScores).slice().sort((a,b)=>k===11?a[k]-b[k]:b[k]-a[k]);
 const top=data[0],value=top[k].toFixed(2)+'%';
 let finding;
 if(adapted){
  finding=k===4?
   tr('SciAdapt raises mean mIoU from 27.11% to 45.72% and lowers negative pixel FPR from 17.34% to 5.02% across three models.',
      '在三个模型上，SciAdapt 将平均 mIoU 从 27.11% 提至 45.72%，将负查询像素误报率从 17.34% 降至 5.02%。'):
   tr('On '+$('metric').selectedOptions[0].text+', SciAdapt gains '+(top[k]-adaptScores[0][k]).toFixed(2)+' percentage points in mIoU over the unadapted model.',
      $('metric').selectedOptions[0].text+' 使用 SciAdapt 后，mIoU 比未适配时提高 '+(top[k]-adaptScores[0][k]).toFixed(2)+' 个百分点。');
 }else if(k===9){
  finding=tr('Sa2VA-4B leads at 33.97% mIoU. SegEarth-OV ranks 18th overall and first in disaster management.',
             'Sa2VA-4B 以 33.97% mIoU 位居总榜第一。总榜第 18 名的 SegEarth-OV 在灾害管理领域排名第一。');
 }else if(k===10||k===11){
  finding=tr('Sa2VA-4B and UniPixel-7B nearly tie on S@50 (36.37% and 36.35%). On verified negatives, their pixel FPRs diverge to 22.68% and 42.99%.',
             'Sa2VA-4B 和 UniPixel-7B 的正查询成功率相近（36.37% 与 36.35%），负查询像素误报率却分别达到 22.68% 和 42.99%。');
 }else{
  const s=scenes[k-3];
  finding=tr(top[1]+' leads '+s[2].toLowerCase()+' with '+value+' domain IoU. Its overall mIoU rank is '+top[0]+' of 30.',
             top[1]+' 在'+s[3]+'领域以 '+value+' IoU 位居第一，在全部 30 个模型的 mIoU 总榜中排名第 '+top[0]+'。');
 }
 $('finding').textContent=finding;
 // Use the full ranking to keep the scale stable when the list expands.
 const ceiling=Math.ceil(Math.max(...data.map(row=>row[k]))/10)*10;
 const metric=adapted?'mIoU ↑':k<9?'IoU ↑':$('metric').selectedOptions[0].text;
 $('scale').innerHTML='<span>'+(adapted?tr('Method','方法'):tr('Model','模型'))+
  '</span><div class="ticks"><b>0</b><b>'+ceiling/2+'</b><b>'+ceiling+'%</b></div><span>'+metric+'</span>';
 $('chart').replaceChildren(...data.slice(0,expanded||adapted?data.length:8).map((r,i)=>{
  const row=document.createElement('div'),name=adapted?r[0]:r[1];
  row.className='score'+((adapted?r===adaptScores[0]:r[2])?' alt':'');
  row.innerHTML='<span><small>'+(i+1)+'</small>'+name+'</span><div class="track"><div style="width:'+(r[k]/ceiling*100)+'%"></div></div><b>'+r[k].toFixed(2)+'%</b>';
  row.title=adapted?name:name+' · '+(r[2]?tr('Remote sensing','遥感'):tr('General-purpose','通用'));
  return row;
 }));
 animate($('chart'));
 $('more').hidden=adapted;
 $('more').setAttribute('aria-expanded',expanded);
 $('more').textContent=expanded?tr('Show first 8','仅显示前 8 名'):tr('Show all 30 models','查看全部 30 个模型');
 $('scope').innerHTML=adapted?
  '<a href="https://arxiv.org/pdf/2612.03538#page=10">Table 4</a> · '+tr('Orange marks the zero-shot baseline. Each method uses the same five patches per task. The mean covers Pi-Seg-L, SkySense-O and CAT-Seg-L.',
  '橙色为零样本基线，各适配方法共享每项任务的五张标注图块。均值涵盖 Pi-Seg-L、SkySense-O 和 CAT-Seg-L。'):
  '<a href="https://arxiv.org/pdf/2612.03538#page=6">Table 2</a> · '+tr('Zero-shot with standard target names. Teal marks general-purpose models (18), orange marks remote sensing models (12).',
  '标准目标名下的零样本评测。青色为通用模型（18 个），橙色为遥感模型（12 个）。');
}
[$('zero'),$('five')].forEach((b,i)=>b.onclick=()=>{
 adapted=!!i;expanded=false;
 $('zero').setAttribute('aria-pressed',!adapted);
 $('five').setAttribute('aria-pressed',adapted);
 metrics(true);
});
$('metric').onchange=showScores;
$('more').onclick=()=>{
 expanded=!expanded;
 showScores();
 if(!expanded)$('results').scrollIntoView();
};
function localize(){

 $('model').ariaLabel=tr('Zero-shot model','零样本模型');
 $('metric').ariaLabel=adapted?tr('Base model','底座模型'):tr('Metric or domain','指标或领域');
 $('close').ariaLabel=tr('Close','关闭');
 $('enlarge').ariaLabel=tr('Enlarge comparison','放大对照');
 $('overview').querySelector('img').alt=tr('Fig. 1 · SciOVS overview','图 1 · SciOVS 总览');
 $('overview').querySelector('button').ariaLabel=tr('Enlarge the SciOVS overview','放大 SciOVS 总览图');
 document.querySelectorAll('.chapter .plate img').forEach((img,i)=>{
  img.alt=i===2?tr('Fig. D1 · SciAdapt','图 D1 · SciAdapt'):i?tr('Fig. 5 · From pixel scores to masks','图 5 · 从像素得分到掩膜'):tr('Fig. 2 · Building SciOVS','图 2 · 构建 SciOVS');
 });
 updateScene();metrics(false);
}
$('lang-toggle').addEventListener('click',localize);
let timer;
$('copy').onclick=async()=>{
 const code=$('bib');
 let success=true;
 try{await navigator.clipboard.writeText(code.textContent)}
 catch{
  getSelection().selectAllChildren(code);
  success=document.execCommand('copy');
 }
 $('status').textContent=success?tr('Copied','已复制'):tr('Select and copy the entry manually.','请选中并手动复制。');
 clearTimeout(timer);
 timer=setTimeout(()=>$('status').textContent='',2500);
};
localize();
(() => {
  const nav = document.querySelector("nav");
  const menu = document.getElementById("menu");
  const closeMenu = () => menu.setAttribute("aria-expanded", "false");
  menu.addEventListener("click", () => {
    menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
  });
  document.addEventListener("click", event => {
    if (!menu.contains(event.target)) closeMenu();
  });
  nav.addEventListener("focusout", event => {
    if (!nav.contains(event.relatedTarget)) closeMenu();
  });
  nav.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menu.focus();
    }
  });

  // Keep anchor navigation and the active section in sync after reflow.
  const links = [...nav.querySelectorAll("#chapters a")];
  const sections = links.map(link => document.querySelector(link.hash));
  let active;
  function markSection() {
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const index = bottom ? links.length - 1 :
      sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .3 + 20);
    const next = links[Math.max(0, index)];
    if (active === next) return;
    active?.removeAttribute("aria-current");
    next.setAttribute("aria-current", "location");
    active = next;
  }
  window.addEventListener("scroll", markSection, { passive: true });
  window.addEventListener("scrollend", markSection);
  window.addEventListener("resize", markSection);
  new ResizeObserver(markSection).observe(document.querySelector("main"));
  markSection();

  const mobile = matchMedia("(max-width: 720px)");
  const authors = document.querySelector(".authors");
  let shown;
  function hideUnit() {
    if (shown) shown.querySelector(".unit").hidden = true;
    shown = null;
  }
  for (const author of authors.children) {
    const button = author.querySelector("button");
    const unit = author.querySelector(".unit");
    function displayUnit() {
      hideUnit();
      shown = author;
      unit.hidden = false;
      if (mobile.matches) return;
      const box = button.getBoundingClientRect();
      const margin = unit.offsetWidth / 2 + 12;
      const center = Math.min(document.documentElement.clientWidth - margin,
        Math.max(margin, box.left + box.width / 2));
      unit.style.left = center - author.getBoundingClientRect().left + "px";
    }
    author.addEventListener("pointerenter", e => {
      if (e.pointerType === "mouse") displayUnit();
    });
    author.addEventListener("pointerleave", e => {
      if (e.pointerType === "mouse" && shown === author && !button.matches(":focus-visible")) hideUnit();
    });
    button.addEventListener("focus", displayUnit);
    button.addEventListener("click", displayUnit);
    button.addEventListener("blur", () => { if (shown === author) hideUnit(); });
  }
  document.addEventListener("pointerdown", e => { if (!authors.contains(e.target)) hideUnit(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") hideUnit(); });
  window.addEventListener("resize", hideUnit);

// A reload during native smooth scrolling can restore the old scroll position.
if (location.hash && performance.getEntriesByType('navigation')[0]?.type==='reload') {
 const section=sections.find(node=>'#'+node.id===location.hash);
 if(section) addEventListener('pageshow',()=>requestAnimationFrame(()=>{
  section.scrollIntoView({behavior:'instant'});
  markSection();
 }),{once:true});
}
})();
