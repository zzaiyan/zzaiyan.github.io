'use strict';
const root=document.documentElement;
const $=id=>document.getElementById(id);
const tr=(en,zh)=>root.lang==='en'?en:zh;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const asset=name=>name+'.webp?v=1';
function animate(node){
 if(!reduced.matches) node.animate([{opacity:.55},{opacity:1}],{duration:190});
}
const dialog=document.querySelector('dialog'),zoom=$('zoom');
function openView(title,content){
 $('caption').textContent=title;
 zoom.className='';
 zoom.replaceChildren(...content);
 dialog.showModal();
 zoom.scrollTo(0,0);
}

const cases=[...document.querySelectorAll('.cases button')];
const strip=[...$('strip').children];
const frames=[...$('frames').children];
const plates=[...document.querySelectorAll('.plate')];
const sequences=[
  {fig:7, first:2, dataset:'EarthNet2021', blank:[1,3,8]},
  {fig:8, first:4, dataset:'Landsat ETM+ · SLC-off', blank:[]},
  {fig:9, first:6, dataset:'EarthNet2021', blank:[3,9,10]}
];
let sequence=sequences[0], step=sequence.first, playback, revision=0;

function describe() {
  const all=sequence.blank.includes(step);
  if(sequence.fig===7) {
    return (all ? tr('The entire input is masked. ','这一帧被完全遮挡。') :
      tr('White areas simulate cloud cover. ','白色区域为模拟云遮。'))+
      tr('Follow the fields from green to tan. Compare the upper left with the ground truth, especially in frames 1–8.',
        '沿时间轴观察农田从深绿转为浅褐的过程。对照真值，留意前 8 帧左上角的偏差。');
  }
  const gap=sequence.fig===8 ?
    tr('Black stripes mark scan-line gaps. Trace the river through the missing bands. ',
       '黑色条带是扫描线缺失。沿河道观察两侧如何衔接。') :
    (all ? tr('Clouds obscure this entire frame. ','这一帧被云完全遮挡。') :
      tr('Thick clouds obscure parts of the sequence. Compare frames 5 and 6. ','厚云遮住了部分地表，对照第 5、6 帧观察云层变化。'));
  return gap+tr('No simultaneous ground truth is available.','真实缺失没有同期真值。');
}

async function showFrame() {
  const rev=++revision;
  const path=(row,col)=>asset('f'+sequence.fig+'-'+row+'-'+col);
  const sources=(sequence.fig===7 ? [0,1,2] : [0,1]).map(r=>path(r,step));
  // Decode one column before revealing it so quick changes never mix times.
  const images=sources.map(url=>{const img=new Image();img.src=url;return img});
  try { await Promise.all(images.map(img=>img.decode())); }
  catch {
    if(rev===revision){
      pause();
      $('guide').textContent=tr('Frame unavailable. Choose another frame.','此时相暂时无法加载，请切换时相。');
    }
    return;
  }
  if(rev!==revision)return;
  const frameName=n=>tr('Frame '+n,'第 '+n+' 帧');
  cases.forEach((button,i)=>button.setAttribute('aria-pressed',sequence===sequences[i]));
  $('scene').textContent=sequence.dataset;
  $('source').textContent=tr('Fig. ','图 ')+sequence.fig;
  $('source').hash=sequence.fig===9?'page=11':'page=10';
  frames[2].hidden=sequence.fig!==7;
  images.forEach((img,i)=>{
    const button=frames[i];
    img.alt=[tr('Input','缺失输入'),tr('MS²TAN reconstruction','MS²TAN 重建'),tr('Ground truth','同期真值')][i]+' · '+frameName(step);
    button.ariaLabel=tr('Enlarge ','放大')+img.alt;
    button.querySelector('img').replaceWith(img);
  });
  strip.forEach((button,i)=>{
    const file=path(1,i+1);
    if(button.firstChild.getAttribute('src')!==file)button.firstChild.src=file;
    button.ariaLabel=frameName(i+1)+tr(' · reconstruction',' · 重建');
    button.setAttribute('aria-pressed',i+1===step);
    button.tabIndex=i+1===step?0:-1;
  });
  $('count').textContent=String(step).padStart(2,'0')+' / 10';
  $('guide').textContent=describe();
  animate($('frames'));
}
function playState(){
  $('play').ariaLabel=playback?tr('Pause','暂停'):tr('Play time series','播放时序');
  $('play').title=$('play').ariaLabel;
  $('play').firstChild.className=playback?'fas fa-pause':'fas fa-play';
}
function pause(){
  clearInterval(playback);
  playback=null;
  playState();
}
function advance(){
  step=step%10+1;
  showFrame();
}
$('play').onclick=()=>{
  if(playback)return pause();
  playback=setInterval(advance,1500);
  playState();
  advance();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pause()}).observe($('explore'));
cases.forEach((button,i)=>button.onclick=()=>{
  pause();
  sequence=sequences[i];
  step=sequence.first;
  showFrame();
});
strip.forEach((button,i)=>{
  button.onclick=()=>{
    pause();
    step=i+1;
    showFrame();
  };
  button.onkeydown=e=>{
    const move={ArrowLeft:(i+9)%10,ArrowRight:(i+1)%10,Home:0,End:9};
    if(!(e.key in move))return;
    e.preventDefault();
    const next=strip[move[e.key]];
    next.focus({preventScroll:true});
    next.click();
  };
});

for(const button of [...frames,...plates])button.onclick=()=>{
  pause();
  button.focus({preventScroll:true});
  const image=button.querySelector('img').cloneNode();
  if(frames.includes(button))image.className='frame';
  openView(image.alt,[image]);
  zoom.focus({preventScroll:true});
};
zoom.onkeydown=e=>{if(e.key==='Enter')zoom.classList.toggle('big')};
zoom.onclick=e=>{if(e.target.tagName==='IMG')zoom.classList.toggle('big')};
$('close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};

function localize(){
  $('close').ariaLabel=tr('Close','关闭');
  zoom.ariaLabel=tr('Click or press Enter to zoom','点击或按回车缩放');
  for(const button of plates){
    const image=button.querySelector('img');
    image.dataset.en??=image.alt;
    image.alt=tr(image.dataset.en,image.dataset.zh);
    button.ariaLabel=tr('Enlarge ','放大')+image.alt;
  }
  playState();
  showFrame();
}

$('lang-toggle').addEventListener('click',localize);
localize();
