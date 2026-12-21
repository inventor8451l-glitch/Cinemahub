const films=[
{id:'interstellar',title:'Interstellar',year:2014,rating:'8.7',genre:'Sci-Fi',runtime:'2h 49m',description:'When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot, Joseph Cooper, is tasked to pilot a spacecraft, along with a team of researchers, to find a new planet for humans.',poster:'https://image.tmdb.org/t/p/w500/xJHokMbljvjADYdit5fK5VQsXEG.jpg',trailer:'zSWdZVtXT7E',tag:'CINAM PICK'},
{id:'dune2',title:'Dune: Part Two',year:2024,rating:'8.5',genre:'Sci-Fi',runtime:'2h 47m',description:'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.',poster:'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',trailer:'Way9Dexny3w',tag:'FEATURED'},
{id:'oppenheimer',title:'Oppenheimer',year:2023,rating:'8.3',genre:'Drama',runtime:'3h 00m',description:'The story of J. Robert Oppenheimer and his role in the development of the atomic bomb.',poster:'https://image.tmdb.org/t/p/w500/ptpr0kGAckfQkJeJIt8st5dglvd.jpg',trailer:'uYPbbksJxIg',tag:'AWARD WINNER'},
{id:'batman',title:'The Batman',year:2022,rating:'7.8',genre:'Thriller',runtime:'2h 56m',description:'When a sadistic killer leaves behind a trail of cryptic clues, Batman must forge new relationships and uncover the corruption in Gotham City.',poster:'https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg',trailer:'mqqft2x_Aa4',tag:'DARK & GRITTY'},
{id:'spiderverse',title:'Across the Spider-Verse',year:2023,rating:'8.6',genre:'Animation',runtime:'2h 20m',description:'Miles Morales catapults across the multiverse, where he encounters a team of Spider-People charged with protecting its very existence.',poster:'https://image.tmdb.org/t/p/w500/8Vt6mWEReuyOf61Lnj5Xj.jpg',trailer:'cqGjhVJWtEg',tag:'ANIMATION'},
{id:'topgun',title:'Top Gun: Maverick',year:2022,rating:'8.2',genre:'Action',runtime:'2h 10m',description:'After more than thirty years of service, Pete Mitchell trains a new generation of pilots for a specialised mission.',poster:'https://image.tmdb.org/t/p/w500/62HCnUTziyWcpDaBO2i1DX17ljH.jpg',trailer:'giXco2jaZ_4',tag:'CROWD FAVOURITE'},
{id:'arrival',title:'Arrival',year:2016,rating:'7.9',genre:'Sci-Fi',runtime:'1h 56m',description:'A linguist works with the military to communicate with alien lifeforms after mysterious spacecraft appear around the world.',poster:'https://image.tmdb.org/t/p/w500/hZkgoQYus5vegHoetLkCJzb17zJ.jpg' ,trailer:'tFMo3UJ4B4g',tag:'THOUGHT-PROVOKING'},
{id:'whiplash',title:'Whiplash',year:2014,rating:'8.5',genre:'Drama',runtime:'1h 47m',description:'A promising young drummer enrolls at a cut-throat music conservatory where his dreams are mentored by an instructor who will stop at nothing to realise a student’s potential.',poster:'https://image.tmdb.org/t/p/w500/7fn624j5lj3xTme2SgiLCeuedo.jpg',trailer:'7d_jQycdQGo',tag:'MUST WATCH'},
{id:'johnwick',title:'John Wick: Chapter 4',year:2023,rating:'7.7',genre:'Action',runtime:'2h 49m',description:'John Wick uncovers a path to defeating the High Table, but before he can earn his freedom he must face a new enemy.',poster:'https://image.tmdb.org/t/p/w500/vZloFAK7NmvMGKE7VkF5UHaz0I.jpg',trailer:'qEVUtrk8_B4',tag:'HIGH OCTANE'},
{id:'gonegirl',title:'Gone Girl',year:2014,rating:'8.1',genre:'Thriller',runtime:'2h 29m',description:'With his wife missing, a man becomes the focus of an intense media circus and a police investigation.',poster:'https://image.tmdb.org/t/p/w500/lv5xShBIDPe7m4ufdlV0IAc7Avk.jpg',trailer:'2-_-1nJf8Vg',tag:'PSYCHOLOGICAL'}
];
const grid=document.getElementById('movieGrid'),input=document.getElementById('searchInput'),empty=document.getElementById('emptyState');let activeFilter='All',query='';
function render(){const list=films.filter(f=>(activeFilter==='All'||f.genre===activeFilter)&&(!query||[f.title,f.genre,String(f.year),f.description].join(' ').toLowerCase().includes(query.toLowerCase())));grid.innerHTML=list.map(f=>`<article class="movie-card" tabindex="0" role="button" data-open="${f.id}" aria-label="View ${f.title}"><div class="poster-wrap"><img src="${f.poster}" alt="${f.title} poster" loading="lazy" onerror="this.style.opacity='.12'"><span class="poster-badge">${f.tag}</span><div class="poster-overlay"><span class="poster-play">▶</span></div></div><div class="movie-info"><div class="movie-title">${f.title}</div><div class="movie-sub"><span>${f.year} · ${f.genre}</span><span>★ ${f.rating}</span></div></div></article>`).join('');empty.classList.toggle('hidden',list.length!==0);grid.classList.toggle('hidden',list.length===0);grid.querySelectorAll('[data-open]').forEach(el=>{el.addEventListener('click',()=>openFilm(el.dataset.open));el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openFilm(el.dataset.open)}})});}
function toast(message){const t=document.getElementById('toast');t.textContent=message;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2600)}
function openFilm(id){const f=films.find(x=>x.id===id);if(!f)return;document.getElementById('modalTitle').textContent=f.title;document.getElementById('modalGenre').textContent=f.genre.toUpperCase();document.getElementById('modalMeta').textContent=f.year+'  ·  '+f.runtime+'  ·  ★ '+f.rating;document.getElementById('modalDescription').textContent=f.description;document.getElementById('modalArt').style.backgroundImage='url("'+f.poster+'")';document.getElementById('modalTrailer').onclick=()=>openTrailer(f.trailer);document.getElementById('modalDownload').onclick=()=>openOmniSave(f.title);document.getElementById('movieModal').classList.remove('hidden');document.body.style.overflow='hidden'}
function closeModal(id){document.getElementById(id).classList.add('hidden');if(document.querySelectorAll('.modal-backdrop:not(.hidden)').length===0)document.body.style.overflow=''}
function openTrailer(video){const frame=document.getElementById('trailerFrame');frame.src='https://www.youtube.com/embed/'+video+'?autoplay=1&rel=0&playsinline=1&enablejsapi=1';document.getElementById('youtubeFallback').href='https://www.youtube.com/watch?v='+video;document.getElementById('trailerModal').classList.remove('hidden');document.body.style.overflow='hidden'}
document.querySelectorAll('.modal-close').forEach(b=>b.addEventListener('click',()=>{const modal=b.closest('.modal-backdrop');if(modal.id==='trailerModal')document.getElementById('trailerFrame').src='';closeModal(modal.id)}));
document.querySelectorAll('.modal-backdrop').forEach(m=>m.addEventListener('click',e=>{if(e.target===m){if(m.id==='trailerModal')document.getElementById('trailerFrame').src='';closeModal(m.id)}}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.getElementById('trailerFrame').src='';document.querySelectorAll('.modal-backdrop').forEach(m=>m.classList.add('hidden'));document.body.style.overflow=''}})
document.getElementById('searchForm').addEventListener('submit',e=>{e.preventDefault();query=input.value.trim();activeFilter='All';document.querySelectorAll('.filter-chip').forEach(c=>c.classList.toggle('selected',c.dataset.filter==='All'));render();document.getElementById('trending').scrollIntoView({behavior:'smooth'});if(query)toast('Showing matching titles in the current catalogue.')});
input.addEventListener('input',()=>{if(input.value.trim().length>1){query=input.value.trim();render()}else if(!input.value.trim()){query='';render()}});
document.querySelectorAll('.filter-chip,.genre-card').forEach(b=>b.addEventListener('click',()=>{activeFilter=b.dataset.filter;query='';input.value='';document.querySelectorAll('.filter-chip').forEach(c=>c.classList.toggle('selected',c.dataset.filter===activeFilter));render();document.getElementById('trending').scrollIntoView({behavior:'smooth'})}));
document.querySelectorAll('[data-trailer]').forEach(b=>b.addEventListener('click',()=>openTrailer(b.dataset.trailer)));
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openFilm(b.dataset.open)));
document.querySelector('.search-toggle').addEventListener('click',()=>{document.getElementById('search').scrollIntoView({behavior:'smooth'});setTimeout(()=>input.focus(),450)});
render();
// Subtle pointer-responsive lighting, without heavy cursor gimmicks.
if (window.matchMedia('(hover:hover)').matches) {
  window.addEventListener('pointermove', event => {
    document.documentElement.style.setProperty('--pointer-x', event.clientX + 'px');
    document.documentElement.style.setProperty('--pointer-y', event.clientY + 'px');
  }, {passive:true});
}
// Open the currently selected film from the keyboard and keep the trailer player clean on close.
document.querySelectorAll('.movie-card').forEach(card => {
  card.addEventListener('focus', () => card.classList.add('focused'));
  card.addEventListener('blur', () => card.classList.remove('focused'));
});

function openOmniSave(title){
  const url='https://videodownloader.site/';
  const opened=window.open(url,'_blank','noopener,noreferrer');
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(title).then(()=>toast('OmniSave opened. Paste “'+title+'” into its search field.')).catch(()=>toast('OmniSave opened. Search for “'+title+'” there.'));
  } else {
    toast('OmniSave opened. Search for “'+title+'” there.');
  }
}
