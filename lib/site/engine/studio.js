import { $, $$, calm } from './base';

export default function startStudio() {
  function select(box, index) {
    const buttons = $$('[data-bc-step]', box);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    $$('[data-bc-slide]', box).forEach((s,i)=>s.hidden=i!==index);
    $('[data-bc-count]',box).textContent=String(index+1);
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
      select(box,i);
      if(open) enlarge(box,img);
      break;
    }
  }

  document.addEventListener('click',e=>{
    const box=e.target.closest('.bc-detail');
    if(!box || e.defaultPrevented) return;
    if(e.target.matches('.bc-light img')) return e.target.classList.toggle('bc-big');
    const b=e.target.closest('button');
    if(!b) return;
    if(b.hasAttribute('data-bc-explore')) $('.bc-walk',box)?.scrollIntoView({behavior:calm.on?'instant':'smooth'});
    if(b.hasAttribute('data-bc-step')) select(box,+b.dataset.bcStep);
    if(b.hasAttribute('data-bc-turn')) turn(box,+b.dataset.bcTurn);
    if(b.hasAttribute('data-bc-close')) $('.bc-light',box).close();
    if(b.hasAttribute('data-bc-zoom')) {
      const img=$('img',b);
      const i=$$('[data-bc-slide]',box).findIndex(s=>$('img',s)?.src===img.src);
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
