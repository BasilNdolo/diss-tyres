'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
$('#year').textContent = new Date().getFullYear(); // ponytail: 2026 in the HTML is the no-JS fallback
const menu = $('button.menu'), nav = $('#nav'), call = $('.call'), phones = $('#phones');
function expand(which) {
  menu.setAttribute('aria-expanded', which === menu);
  nav.classList.toggle('open', which === menu);
  call.setAttribute('aria-expanded', which === call);
  phones.hidden = which !== call;
}
document.addEventListener('click', e => {
  const button = e.target.closest('button.menu, .call');
  expand(button && button.getAttribute('aria-expanded') !== 'true' ? button : null);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const btn = $('header button[aria-expanded=true]');
    expand(null);
    if (btn) btn.focus();
  }
});
document.addEventListener('focusin', e => { if (!e.target.closest('header')) expand(null); });
const sections = all('main section[id]');
function scrollUpdate() {
  $('header').classList.toggle('solid', window.scrollY > 45);
  if (!$('#film')) return;
  const current = sections.filter(s => s.getBoundingClientRect().top < innerHeight * .4).pop();
  all('nav a').forEach(a => a.classList.toggle('active', a.hash === '#' + (current?.id || 'home')));
}
window.addEventListener('scroll', scrollUpdate, {passive:true});
scrollUpdate();
const film = $('#film');
if (film) {
  const play = $('#play'), seek = $('#seek');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const state = () => {
    const s = film.ended ? 'replay' : film.paused ? 'play' : 'pause';
    play.dataset.state = s;
    play.setAttribute('aria-label', s[0].toUpperCase()+s.slice(1)+' animation');
  };
  const update = () => {
    seek.value = film.currentTime;
    seek.style.setProperty('--at', (100*film.currentTime/20)+'%');
    seek.setAttribute('aria-valuetext',Math.floor(film.currentTime)+' of 20 seconds');
  };
  film.muted = true;
  const start = () => film.play().catch(state);
  ['play','pause','ended'].forEach(event => film.addEventListener(event, state));
  film.addEventListener('timeupdate', update);
  play.onclick = () => film.paused ? start() : film.pause();
  seek.oninput = () => {
    const t = +seek.value;
    if (film.readyState) film.currentTime = t;
    else {
      film.addEventListener('loadedmetadata', () => film.currentTime=t,{once:true});
      film.load();
    }
  };
  let resume = false;
  const visibility = () => {
    if (document.hidden || film.getBoundingClientRect().bottom < 0) {
      if (!film.paused) { resume=true; film.pause(); }
    } else if (resume) { resume=false; start(); }
  };
  document.addEventListener('visibilitychange',visibility);
  new IntersectionObserver(visibility).observe(film);
  reduce.onchange = () => { if (reduce.matches) {resume=false;film.pause();} };
  if (!reduce.matches && !navigator.connection?.saveData && !location.hash.slice(1).match(/^(quote|contact|services|brands|about)$/)) start();
  const form=$('#quote');
  all('.brand').forEach(el => el.onclick=()=>{$('#brand').value=el.dataset.name;});
  const id = new URLSearchParams(location.search).get('service');
  const index = all('article a').findIndex(a=>a.getAttribute('href')===id+'.html');
  if(index>=0) $('#service').selectedIndex=index+1;
  form.onsubmit = e => {
    e.preventDefault();
    const values = [...new FormData(form)].filter(([,v])=>v.trim()).map(([k,v])=>k+' — '+v.trim());
    const message=['Hello Diss Tyres, please send me a quote.',...values].join('\n');
    location.assign('https://wa.me/254722885197?text='+encodeURIComponent(message));
  };
}
