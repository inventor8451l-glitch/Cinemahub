const grid=document.getElementById('movieGrid');
const input=document.getElementById('searchInput');
const empty=document.getElementById('emptyState');
const heroBackdrop=document.getElementById('heroBackdrop');
let films=[],activeFilter='All',searchTimer=null,requestId=0,searchTerm='';

function toast(message){
 const node=document.getElementById('toast');node.textContent=message;node.classList.add('show');
 clearTimeout(toast.timer);toast.timer=setTimeout(()=>node.classList.remove('show'),3000);
}
function safe(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function genreMatches(genre){
 if(activeFilter==='All')return true;
 const g=String(genre||'').toLowerCase(),f=activeFilter.toLowerCase();
 return g===f||(f==='science fiction'&&g==='sci-fi')||(f==='sci-fi'&&g==='science fiction');
}
function render(){
 const visible=films.filter(f=>genreMatches(f.genre));
 grid.innerHTML=visible.map((f,i)=>`<article class="movie-card" tabindex="0" role="button" data-id="${safe(f.id)}" aria-label="View ${safe(f.title)}">
 <div class="poster-wrap"><img src="${safe(f.poster)}" alt="${safe(f.title)} poster" loading="lazy" onerror="this.style.opacity='.15'"><span class="poster-badge">${safe(f.tag||'CINAM DISCOVERY')}</span><div class="poster-overlay"><span class="poster-play">▶</span></div></div>
 <div class="movie-info"><div class="movie-title">${safe(f.title)}</div><div class="movie-sub"><span>${safe(f.year||'—')} · ${safe(f.genre||'Film')}</span><span>★ ${safe(f.rating||'—')}</span></div></div></article>`).join('');
 empty.classList.toggle('hidden',visible.length>0);grid.classList.toggle('hidden',visible.length===0);
 document.getElementById('resultCount').textContent=visible.length+' FILMS TO DISCOVER';
 grid.querySelectorAll('[data-id]').forEach(card=>{
  card.addEventListener('click',()=>openFilm(card.dataset.id));
  card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openFilm(card.dataset.id);}});
 });
}
function setHero(f){
 if(!f)return;
 heroBackdrop.classList.remove('ready');
 heroBackdrop.style.backgroundImage='url("'+f.poster.replace('/w500/','/w780/')+'")';
 requestAnimationFrame(()=>heroBackdrop.classList.add('ready'));
 document.getElementById('heroGenre').textContent=(f.genre||'FEATURED FILM').toUpperCase()+(f.year?' · '+f.year:'');
 document.getElementById('heroTitle').textContent=f.title+'.';
 document.getElementById('heroDescription').textContent=f.description||'Discover the story behind this film.';
 document.getElementById('heroMeta').innerHTML='<span>★ '+safe(f.rating||'—')+' TMDB</span><span class="meta-dot"></span><span>'+safe(f.genre||'FILM')+'</span>';
 document.getElementById('heroExplore').disabled=false;
 document.getElementById('heroTrailer').disabled=!f.trailer;
 document.getElementById('heroExplore').onclick=()=>openFilm(f.id);
 document.getElementById('heroTrailer').onclick=()=>f.trailer?openTrailer(f.trailer):toast('No YouTube trailer is listed for this film.');
 document.getElementById('heroIndex').textContent='TODAY’S DISCOVERY';
}
async function loadMovies(term=''){
 const id=++requestId;grid.classList.add('loading');
 document.getElementById('catalogueTitle').innerHTML=term?'Results for <em>“'+safe(term)+'”</em>':'Trending <em>now.</em>';
 document.getElementById('catalogueEyebrow').textContent=term?'YOUR SEARCH RESULTS':'FRESH FROM THE BIG SCREEN';
 try{
  const response=await fetch('/api/search'+(term?'?q='+encodeURIComponent(term):''));
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||'Movie search is unavailable.');
  if(id!==requestId)return;
  films=data.results||[];
  render();
  if(!term&&films.length)setHero(films[0]);
  if(term&&!films.length)toast('No films found. Try another title.');
 }catch(error){
  if(id!==requestId)return;
  films=[];render();toast(error.message||'Could not load films. Please try again.');
 }finally{if(id===requestId)grid.classList.remove('loading');}
}
function openFilm(id){
 const f=films.find(x=>String(x.id)===String(id));if(!f)return;
 document.getElementById('modalTitle').textContent=f.title;
 document.getElementById('modalGenre').textContent=(f.genre||'FILM').toUpperCase();
 document.getElementById('modalMeta').textContent=[f.year,f.runtime,'★ '+(f.rating||'—')].filter(Boolean).join('  ·  ');
 document.getElementById('modalDescription').textContent=f.description||'No synopsis is available yet.';
 document.getElementById('modalArt').style.backgroundImage='url("'+f.poster+'")';
 const trailer=document.getElementById('modalTrailer');trailer.disabled=!f.trailer;
 trailer.textContent=f.trailer?'▷ Watch trailer':'Trailer unavailable';
 trailer.onclick=()=>f.trailer&&openTrailer(f.trailer);
 document.getElementById('modalDownload').onclick=()=>openOmniSave(f.title);
 document.getElementById('movieModal').classList.remove('hidden');document.body.style.overflow='hidden';
}
function closeModal(id){document.getElementById(id).classList.add('hidden');if(!document.querySelector('.modal-backdrop:not(.hidden)'))document.body.style.overflow='';}
function openTrailer(video){
 if(!video){toast('No YouTube trailer is listed for this film.');return;}
 const frame=document.getElementById('trailerFrame');
 frame.src='https://www.youtube.com/embed/'+encodeURIComponent(video)+'?autoplay=1&rel=0&playsinline=1';
 document.getElementById('youtubeFallback').href='https://www.youtube.com/watch?v='+encodeURIComponent(video);
 document.getElementById('trailerModal').classList.remove('hidden');document.body.style.overflow='hidden';
}
document.querySelectorAll('.modal-close').forEach(button=>button.addEventListener('click',()=>{
 const modal=button.closest('.modal-backdrop');if(modal.id==='trailerModal')document.getElementById('trailerFrame').src='';closeModal(modal.id);
}));
document.querySelectorAll('.modal-backdrop').forEach(modal=>modal.addEventListener('click',event=>{
 if(event.target===modal){if(modal.id==='trailerModal')document.getElementById('trailerFrame').src='';closeModal(modal.id);}
}));
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'){document.getElementById('trailerFrame').src='';document.querySelectorAll('.modal-backdrop').forEach(m=>m.classList.add('hidden'));document.body.style.overflow='';}
});
document.getElementById('searchForm').addEventListener('submit',event=>{
 event.preventDefault();searchTerm=input.value.trim();activeFilter='All';
 document.querySelectorAll('.filter-chip').forEach(chip=>chip.classList.toggle('selected',chip.dataset.filter==='All'));
 loadMovies(searchTerm);document.getElementById('trending').scrollIntoView({behavior:'smooth'});
});
input.addEventListener('input',()=>{
 clearTimeout(searchTimer);searchTerm=input.value.trim();activeFilter='All';
 document.querySelectorAll('.filter-chip').forEach(chip=>chip.classList.toggle('selected',chip.dataset.filter==='All'));
 if(!searchTerm)searchTimer=setTimeout(()=>loadMovies(''),250);
 else if(searchTerm.length>=2)searchTimer=setTimeout(()=>loadMovies(searchTerm),420);
});
document.querySelectorAll('.filter-chip').forEach(chip=>chip.addEventListener('click',()=>{
 activeFilter=chip.dataset.filter;document.querySelectorAll('.filter-chip').forEach(c=>c.classList.toggle('selected',c===chip));
 if(searchTerm){searchTerm='';input.value='';loadMovies('');}
 else render();
 document.getElementById('trending').scrollIntoView({behavior:'smooth'});
}));
document.querySelector('.search-toggle').addEventListener('click',()=>{document.getElementById('search').scrollIntoView({behavior:'smooth'});setTimeout(()=>input.focus(),400);});
function openOmniSave(title){
 window.open('https://videodownloader.site/','_blank','noopener,noreferrer');
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(title).then(()=>toast('OmniSave opened. Paste the film title into its search field.')).catch(()=>toast('OmniSave opened. Search for '+title+' there.'));
 else toast('OmniSave opened. Search for '+title+' there.');
}
loadMovies();
if(window.matchMedia('(hover:hover)').matches)window.addEventListener('pointermove',event=>{
 document.documentElement.style.setProperty('--pointer-x',event.clientX+'px');document.documentElement.style.setProperty('--pointer-y',event.clientY+'px');
},{passive:true});
