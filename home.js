'use strict';
const $ = s => document.querySelector(s);
const menu = $('#menu'), nav = $('#nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
}
menu.onclick = event => {
  const open = !nav.classList.contains('open');
  setMenu(open);
  if (open && event.detail === 0) nav.querySelector('a').focus();
};
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && nav.classList.contains('open')){setMenu(false);menu.focus()}});
nav.addEventListener('focusout',event=>{
  if (event.relatedTarget && !nav.contains(event.relatedTarget) && event.relatedTarget !== menu) setMenu(false);
});

const sections = Array.from(document.querySelectorAll('main > section'));
const scene = $('.scene');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width:900px)');
compact.addEventListener('change',()=>setMenu(false));
function positionUnderline(link) {
  if (compact.matches) return;
  link ??= nav.querySelector('a[aria-current]');
  nav.style.setProperty('--nav-x',link.offsetLeft+'px');
  nav.style.setProperty('--nav-width',link.offsetWidth+'px');
  nav.classList.add('sliding');
}
nav.addEventListener('pointerover',e=>positionUnderline(e.target.closest('a')));
nav.addEventListener('pointerleave',()=>positionUnderline());
nav.addEventListener('focusin',e=>positionUnderline(e.target.closest('a')));
nav.addEventListener('focusout',()=>positionUnderline());
document.fonts.ready.then(()=>positionUnderline());
window.addEventListener('resize',()=>positionUnderline());

let frame, currentSection;
function track() {
  frame = null;
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const active = bottom ? sections.at(-1) : sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.4).pop() || sections[0];
  if (active !== currentSection) {
    for (const link of nav.children) {
      if (link.hash === '#'+active.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    currentSection = active;
    positionUnderline();
  }
  if (reduced.matches || compact.matches) scene.style.removeProperty('--shift');
  else if (scrollY <= sections[0].offsetHeight) scene.style.setProperty('--shift',Math.max(0,scrollY * .025)+'px');
}
function queueFrame() {
  if (!frame) frame=requestAnimationFrame(track);
}
window.addEventListener('scroll',queueFrame,{passive:true});
window.addEventListener('resize',queueFrame);
reduced.addEventListener('change',queueFrame);
track();

// The tracking overlay follows input in SVG coordinates. The photograph stays fixed.
const stage = $('.stage'), sight = $('.sight'), position = $('#lockPosition'), scale = $('.rail span');
let pointerFrame, touchTimeout;
function resetSight() {
  cancelAnimationFrame(pointerFrame);
  clearTimeout(touchTimeout);
  sight.removeAttribute('style');
  scale.style.removeProperty('--cursor');
  position.textContent='SV / 01';
}
function trackPointer(event) {
  if (reduced.matches || event.pointerType==='touch' && event.type==='pointermove') return;
  if (event.target.closest('a')) {
    resetSight();
    return;
  }
  cancelAnimationFrame(pointerFrame);
  pointerFrame = requestAnimationFrame(()=>{
    const rect = scene.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width));
    const y = Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height));
    const dx = Math.round((x-.5)*38), dy = Math.round((y-.5)*30);
    sight.style.setProperty('--dx',dx+'px');
    sight.style.setProperty('--dy',dy+'px');
    sight.style.setProperty('--angle',(32+dx*4-dy*2)+'deg');
    scale.style.setProperty('--cursor',100*event.clientX/innerWidth+'%');
    position.textContent = 'X'+(1201+dx)+' Y'+String(195+dy).padStart(4,'0');
  });
  if (event.pointerType==='touch') {
    clearTimeout(touchTimeout);
    touchTimeout = setTimeout(resetSight,850);
  }
}
stage.addEventListener('pointermove',trackPointer,{passive:true});
stage.addEventListener('pointerdown',trackPointer,{passive:true});
stage.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch') resetSight()});
stage.addEventListener('pointercancel',resetSight);
reduced.addEventListener('change',resetSight);
if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries=>{
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.add('arrived');
      reveal.unobserve(target);
    }
  },{threshold:.1});
  sections.slice(1).forEach(section=>reveal.observe(section));
}

const dialog = $('#player'), video=$('video');
$('#trailer').onclick=()=>{
  if(!video.hasAttribute('src')){
    video.poster='./poster.jpg';
    video.src='./trailer.mp4';
  }
  dialog.showModal();
  video.play().catch(()=>{});
};
function stopTrailer(){
  video.pause();
  if(video.readyState)video.currentTime=0;
}
function dismiss(){stopTrailer();dialog.close()}
$('#closeBtn').onclick=dismiss;
dialog.onclick=e=>{if(e.target===dialog)dismiss()};
dialog.addEventListener('cancel',stopTrailer);
dialog.addEventListener('close',()=>{if(!dialog.open)stopTrailer()});
const feature=$('#feature');
const shots = document.querySelectorAll('[data-shot]');
shots.forEach((b,index)=>b.onclick=()=>{
  if(b.getAttribute('aria-expanded')==='true')return;
  const old=$('.features [aria-expanded=true]');
  old.setAttribute('aria-expanded','false');
  old.nextElementSibling.hidden=true;
  b.setAttribute('aria-expanded','true');
  b.nextElementSibling.hidden=false;
  feature.src='./'+b.dataset.shot+'.webp';
  feature.alt=b.dataset.alt;
  $('#shotIndex').textContent = [index+1,shots.length].map(n=>String(n).padStart(2,'0')).join(' / ');
  if(!reduced.matches){
    feature.animate([{clipPath:'inset(0 96% 0 0)'},{clipPath:'inset(0)'}],{duration:380,easing:'cubic-bezier(.23,.73,.14,1)'});
    $('#shotIndex').animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:300});
  }
});
let timer;
$('#shareBtn').onclick=async()=>{
  const url=location.href.split('#')[0];
  if(navigator.share && matchMedia('(pointer:coarse)').matches){
    try{await navigator.share({title:'冥火逆轨 · STYX VECTOR',url});return}
    catch(error){if(error.name==='AbortError')return}
  }
  try{
    await navigator.clipboard.writeText(url);
    const note=$('#note');
    note.textContent='游戏链接已复制';note.classList.add('visible');
    clearTimeout(timer);timer=setTimeout(()=>note.classList.remove('visible'),2200);
  }catch{window.prompt('复制游戏链接',url)}
};