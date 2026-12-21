const grid=document.getElementById('movieGrid');
const input=document.getElementById('searchInput');
const empty=document.getElementById('emptyState');
let films=[],activeFilter='All',query='',searchTimer=null,requestId=0,selectedFilm=null;

function toast(message){
  const t=document.getElementById('toast');
  t.textContent=message;t.classList.add('show');
  clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),3000);
}
function escapeHtml(value){
  return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function render(){
  const list=films.filter(f=>activeFilter==='All'||f.genre.toLowerCase()===activeFilter.toLowerCase()||
    (activeFilter==='Sci-Fi'&&f.genre.toLowerCase()==='science fiction'));
  grid.innerHTML=list.map(f=>`<article class="movie-card" tabindex="0" role="button" data-id="${escapeHtml(f.id)}" aria-label="View ${escapeHtml(f.title)}">
    <div class="poster-wrap"><img src="${escapeHtml(f.poster)}" alt="${escapeHtml(f.title)} poster" loading="lazy" onerror="this.style.opacity='.12'">
    <span class="poster-badge">${escapeHtml(f.tag||'CINAM DISCOVERY')}</span><div class="poster-overlay"><span class="poster-play">▶</span></div></div>
    <div class="movie-info"><div class="movie-title">${escapeHtml(f.title)}</div>
    <div class="movie-sub"><span>${escapeHtml(f.year||'')} · ${escapeHtml(f.genre||'Film')}</span><span>★ ${escapeHtml(f.rating||'—')}</span></div></div></article>`).join('');
  empty.classList.toggle('hidden',list.length!==0);grid.classList.toggle('hidden',list.length===0);
  grid.querySelectorAll('[data-id]').forEach(el=>{
    el.addEventListener('click',()=>openFilm(el.dataset.id));
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openFilm(el.dataset.id)}});
  });
}
async function loadMovies(term=''){
  const id=++requestId;
  grid.classList.add('loading');
  try{
    const response=await fetch('/api/search'+(term?'?q='+encodeURIComponent(term):''));
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||'Search failed');
    if(id!==requestId)return;
    films=data.results||[];
    render();
    if(term&&!films.length)toast('No films found. Try another title.');
  }catch(error){
    if(id!==requestId)return;
    films=[];render();
    toast(error.message||'Could not load films. Please try again.');
  }finally{if(id===requestId)grid.classList.remove('loading');}
}
function openFilm(id){
  const f=films.find(x=>String(x.id)===String(id));
  if(!f){toast('Search for this film to open its details.');return;}
  selectedFilm=f;
  document.getElementById('modalTitle').textContent=f.title;
  document.getElementById('modalGenre').textContent=(f.genre||'FILM').toUpperCase();
  document.getElementById('modalMeta').textContent=[f.year,f.runtime,'★ '+(f.rating||'—')].filter(Boolean).join('  ·  ');
  document.getElementById('modalDescription').textContent=f.description||'No synopsis is available yet.';
  document.getElementById('modalArt').style.backgroundImage='url("'+f.poster+'")';
  const trailerButton=document.getElementById('modalTrailer');
  trailerButton.disabled=!f.trailer;
  trailerButton.textContent=f.trailer?'▶ Watch trailer':'Trailer unavailable';
  trailerButton.onclick=()=>{if(f.trailer)openTrailer(f.trailer);};
  document.getElementById('modalDownload').onclick=()=>openOmniSave(f.title);
  document.getElementById('movieModal').classList.remove('hidden');
  document.body.style.overflow='hidden';
}
function closeModal(id){
  document.getElementById(id).classList.add('hidden');
  if(document.querySelectorAll('.modal-backdrop:not(.hidden)').length===0)document.body.style.overflow='';
}
function openTrailer(video){
  if(!video){toast('No YouTube trailer is listed for this film yet.');return;}
  const frame=document.getElementById('trailerFrame');
  frame.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(video)+'?autoplay=1&rel=0&playsinline=1';
  document.getElementById('youtubeFallback').href='https://www.youtube.com/watch?v='+encodeURIComponent(video);
  document.getElementById('trailerModal').classList.remove('hidden');
  document.body.style.overflow='hidden';
}
document.querySelectorAll('.modal-close').forEach(b=>b.addEventListener('click',()=>{
  const modal=b.closest('.modal-backdrop');
  if(modal.id==='trailerModal')document.getElementById('trailerFrame').src='';
  closeModal(modal.id);
}));
document.querySelectorAll('.modal-backdrop').forEach(m=>m.addEventListener('click',e=>{
  if(e.target===m){if(m.id==='trailerModal')document.getElementById('trailerFrame').src='';closeModal(m.id);}
}));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){document.getElementById('trailerFrame').src='';document.querySelectorAll('.modal-backdrop').forEach(m=>m.classList.add('hidden'));document.body.style.overflow='';}
});
document.getElementById('searchForm').addEventListener('submit',e=>{
  e.preventDefault();query=input.value.trim();activeFilter='All';
  document.querySelectorAll('.filter-chip').forEach(c=>c.classList.toggle('selected',c.dataset.filter==='All'));
  loadMovies(query);document.getElementById('trending').scrollIntoView({behavior:'smooth'});
});
input.addEventListener('input',()=>{
  clearTimeout(searchTimer);query=input.value.trim();activeFilter='All';
  document.querySelectorAll('.filter-chip').forEach(c=>c.classList.toggle('selected',c.dataset.filter==='All'));
  if(query.length===0){searchTimer=setTimeout(()=>loadMovies(''),180);}
  else if(query.length>=2){searchTimer=setTimeout(()=>loadMovies(query),350);}
});
document.querySelectorAll('.filter-chip,.genre-card').forEach(b=>b.addEventListener('click',()=>{
  activeFilter=b.dataset.filter;input.value='';query='';
  document.querySelectorAll('.filter-chip').forEach(c=>c.classList.toggle('selected',c.dataset.filter===activeFilter));
  loadMovies('');document.getElementById('trending').scrollIntoView({behavior:'smooth'});
}));
document.querySelectorAll('[data-trailer]').forEach(b=>b.addEventListener('click',()=>openTrailer(b.dataset.trailer)));
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>{
  const id=b.dataset.open;
  if(films.some(f=>String(f.id)===String(id)))openFilm(id);
  else{input.value='Interstellar';query='Interstellar';loadMovies(query).then(()=>openFilm(films[0]?.id));document.getElementById('search').scrollIntoView({behavior:'smooth'});}
}));
document.querySelector('.search-toggle').addEventListener('click',()=>{
  document.getElementById('search').scrollIntoView({behavior:'smooth'});setTimeout(()=>input.focus(),450);
});
function openOmniSave(title){
  window.open('https://videodownloader.site/','_blank','noopener,noreferrer');
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(title).then(()=>toast('OmniSave opened. Paste the title into its search field.')).catch(()=>toast('OmniSave opened. Search for '+title+' there.'));
  }else toast('OmniSave opened. Search for '+title+' there.');
}
loadMovies();
if(window.matchMedia('(hover:hover)').matches){
  window.addEventListener('pointermove',event=>{
    document.documentElement.style.setProperty('--pointer-x',event.clientX+'px');
    document.documentElement.style.setProperty('--pointer-y',event.clientY+'px');
  },{passive:true});
}