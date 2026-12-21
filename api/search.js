module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  const token = process.env.TMDB_API_READ_ACCESS_TOKEN;
  if (!token) return res.status(500).json({ error: 'TMDB is not configured on the server.' });
  const query = String(req.query.q || '').trim();
  const page = Math.max(1, Math.min(500, Number.parseInt(req.query.page || '1', 10) || 1));
  const headers = { Authorization: 'Bearer ' + token, Accept: 'application/json' };
  const base = 'https://api.themoviedb.org/3';
  try {
    const endpoint = query
      ? base + '/search/movie?include_adult=false&language=en-US&page=' + page + '&query=' + encodeURIComponent(query)
      : base + '/trending/movie/week?language=en-US&page=' + page;
    const response = await fetch(endpoint, { headers });
    if (!response.ok) throw new Error('TMDB search returned ' + response.status);
    const data = await response.json();
    const results = (data.results || []).filter(m => m.poster_path).slice(0, 20);
    const movies = await Promise.all(results.map(async movie => {
      let details = {};
      try {
        const d = await fetch(base + '/movie/' + movie.id + '?append_to_response=videos&language=en-US', { headers });
        if (d.ok) details = await d.json();
      } catch (_) {}
      const videos = (details.videos && details.videos.results) || [];
      const trailer = videos.find(v => v.site === 'YouTube' && v.type === 'Trailer' && v.official) ||
        videos.find(v => v.site === 'YouTube' && v.type === 'Trailer') ||
        videos.find(v => v.site === 'YouTube' && v.type === 'Teaser');
      const genreNames = (details.genres || []).map(g => g.name);
      return {
        id: String(movie.id),
        title: movie.title || movie.original_title || 'Untitled',
        year: (movie.release_date || '').slice(0, 4),
        rating: Number(movie.vote_average || 0).toFixed(1),
        genre: genreNames[0] || 'Film',
        runtime: details.runtime ? Math.floor(details.runtime / 60) + 'h ' + (details.runtime % 60) + 'm' : '',
        description: movie.overview || 'No synopsis is available yet.',
        poster: movie.poster_path ? 'https://image.tmdb.org/t/p/w500' + movie.poster_path : '',
        trailer: trailer ? trailer.key : '',
        tag: query ? 'SEARCH RESULT' : 'TRENDING'
      };
    }));
    return res.status(200).json({ results: movies, total: data.total_results || movies.length, page: data.page || page, total_pages: data.total_pages || 1, has_more: (data.page || page) < (data.total_pages || 1) });
  } catch (error) {
    return res.status(502).json({ error: 'Movie search is temporarily unavailable. Please try again.' });
  }
};