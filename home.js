'use strict';
const $ = s => document.querySelector(s);
const menu = $('#menu'), nav = $('#nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && nav.classList.contains('open')){setMenu(false);menu.focus()}});
const sections = Array.from(document.querySelectorAll('main > section'));
function track() {
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const active = bottom ? sections.at(-1) : sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.4).pop() || sections[0];
  for(const link of nav.children){
    if(link.hash === '#'+active.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',track,{passive:true});window.addEventListener('resize',track);track();
for (let i=0;i<45;i++){
  const star = document.createElement('i');
  star.style.cssText='left:' + Math.random()*98 + '%;top:' + Math.random()*62+'%;animation-delay:-'+Math.random()*6+'s;animation-duration:'+(1+Math.random()*3)+'s';
  $('.stars').appendChild(star);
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
document.querySelectorAll('[data-shot]').forEach(b=>b.onclick=()=>{
  if(b.getAttribute('aria-expanded')==='true')return;
  const old=$('.features [aria-expanded=true]');
  old.setAttribute('aria-expanded','false');
  old.nextElementSibling.hidden=true;
  b.setAttribute('aria-expanded','true');
  b.nextElementSibling.hidden=false;
  feature.src='./'+b.dataset.shot+'.webp';
  feature.alt=b.dataset.alt;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)feature.animate([{opacity:.45},{opacity:1}],{duration:250});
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
