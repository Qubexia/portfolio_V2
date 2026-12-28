import { $, $$, calm } from './base';

export default function startStudio() {
  function previewService(e) {
    const link=e.target.closest?.('[data-link8]');
    if(!link || link.contains(e.relatedTarget)) return;
    for(const item of $$('[data-art8]',link.closest('.directory8'))) item.hidden=item.dataset.art8!==link.dataset.link8;
  }
  document.addEventListener('pointerover',previewService);
  document.addEventListener('focusin',previewService);
  function select(box, index) {
    const buttons = $$('[data-bc-step]', box);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    $$('[data-bc-slide]', box).forEach((s,i)=>s.hidden=i!==index);
    $$('[data-jump]',box).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  }

  function position(box) {
    const walk=$('.bc-walk',box);
    if(!walk || !walk.offsetHeight) return;
    const top=parseFloat(getComputedStyle($('.bc-stick',walk)).top);
    const start=walk.getBoundingClientRect().top-top;
    const last=$$('[data-bc-slide]',walk).length-1;
    const distance=(walk.offsetHeight+top-innerHeight)/Math.max(last,1);
    return {start,last,distance};
  }

  function jump(box,index) {
    const p=position(box);
    if(!p) return;
    select(box,index);
    scrollTo({top:scrollY+p.start+index*p.distance,behavior:'instant'});
  }

  let frame=0;
  function sync() {
    frame=0;
    for(const box of $$('.bc-detail')) {
      if($('.bc-light',box)?.open) continue;
      const p=position(box);
      if(!p || p.distance<=0) continue;
      const i=Math.max(0,Math.min(p.last,Math.round(-p.start/p.distance)));
      if($$('[data-bc-slide]',box)[i]?.hidden) select(box,i);
    }
  }
  function schedule() {
    if(!frame) frame=requestAnimationFrame(sync);
  }
  for(const event of ['scroll','resize','pageshow','bc:lang']) addEventListener(event,schedule,{passive:true});
  document.addEventListener('close',schedule,true);
  schedule();
  function onStep(box,b) {
    jump(box,Number(b.dataset.bcStep ?? b.dataset.jump));
  }

  function enlarge(box,image) {
    const dialog = $('.bc-light',box), target=$('img',dialog);
    target.src=image.currentSrc || image.src;
    target.alt=image.alt;
    target.classList.remove('bc-big');
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
  }

  function turn(box,delta) {
    const slides=$$('[data-bc-slide]',box);
    if(!slides.length) return;
    let i=slides.findIndex(s=>!s.hidden);
    const open=$('.bc-light',box).open;
    for(let n=0;n<slides.length;n++) {
      i=(i+delta+slides.length)%slides.length;
      const img=$('img',slides[i]);
      if(open&&!img) continue;
      if(!open) return jump(box,i);
      select(box,i);
      if(open) enlarge(box,img);
      break;
    }
  }

  document.addEventListener('click',e=>{
    const pick=e.target.closest('[data-pick7]');
    if(pick){
      const scene=pick.closest('.scenes7');
      $$('[data-view7]',scene).forEach(view=>view.hidden=view.dataset.view7!==pick.dataset.pick7);
      $$('[data-pick7]',scene).forEach(button=>button.setAttribute('aria-pressed',String(button===pick)));
      return;
    }
    const box=e.target.closest('.bc-detail');
    if(!box || e.defaultPrevented) return;
    if(e.target.matches('.bc-light img')) return e.target.classList.toggle('bc-big');
    const b=e.target.closest('button');
    if(!b) return;
    if(b.hasAttribute('data-bc-explore')) $('.bc-walk',box)?.scrollIntoView({behavior:calm.on?'instant':'smooth'});
    if(b.matches('[data-bc-step],[data-jump]')) onStep(box,b);
    if(b.hasAttribute('data-bc-turn')) turn(box,+b.dataset.bcTurn);
    if(b.hasAttribute('data-bc-close')) $('.bc-light',box).close();
    if(b.hasAttribute('data-bc-zoom')) {
      const img=$('#hero-shot',b) || $('img',b);
      const i=$$('[data-bc-slide]',box).findIndex(s=>{
        const item=$('img',s);
        return item && new URL(item.src).searchParams.get('url')===new URL(img.src).searchParams.get('url');
      });
      if(i>=0) select(box,i);
      enlarge(box,img);
    }
  });
  document.addEventListener('keydown',e=>{
    const box=e.target.closest?.('.bc-detail');
    if(!box||!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey) return;
    e.preventDefault();
    turn(box,(document.dir==='rtl')===(e.key==='ArrowLeft')?1:-1);
  });
}
