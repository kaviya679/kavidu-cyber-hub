// Cinema & TV Series Downloader JS

document.addEventListener('DOMContentLoaded', () => {
  initMovieSearch();
  // Perform default search on load
  searchMovies('Avatar');
});

function initMovieSearch() {
  const btn = document.getElementById('movie-search-btn');
  const input = document.getElementById('movie-search-input');

  if (!btn || !input) return;

  btn.addEventListener('click', () => {
    const q = input.value.trim();
    if (q) searchMovies(q);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = input.value.trim();
      if (q) searchMovies(q);
    }
  });
}

async function searchMovies(query) {
  const statusMsg = document.getElementById('movie-status');
  const grid = document.getElementById('movies-grid');

  if (statusMsg) {
    statusMsg.innerHTML = '<span class="text-cyan">⚡ Searching Cinema & TV Series Database...</span>';
  }

  try {
    const res = await fetch(`/api/movies/search?q=${encodeURIComponent(query)}`);
    const data = await res.json();

    if (res.ok && data.success && data.results.length > 0) {
      if (statusMsg) statusMsg.innerHTML = `<span style="color: var(--neon-green)">✅ Found ${data.results.length} titles matching "${escapeHtml(query)}"</span>`;

      grid.innerHTML = data.results.map(m => `
        <div class="cyber-card" style="padding: 1rem; display: flex; flex-direction: column;">
          <div style="position: relative; overflow: hidden; border-radius: var(--radius-sm); margin-bottom: 0.75rem;">
            <img src="${falsyPoster(m.poster)}" alt="${escapeHtml(m.title)}" style="width: 100%; height: 260px; object-fit: cover; border-radius: var(--radius-sm);">
            <span class="cyber-badge ${m.type === 'series' ? 'purple' : 'green'}" style="position: absolute; top: 8px; right: 8px; font-size: 0.7rem;">
              ${m.type.toUpperCase()}
            </span>
          </div>

          <h4 style="font-size: 0.95rem; color: #fff; margin-bottom: 0.25rem; flex-grow: 1;">${escapeHtml(m.title)}</h4>
          <p class="text-muted" style="font-size: 0.8rem; margin-bottom: 0.75rem;">📅 Year: ${m.year} • IMDb: ${m.imdbID}</p>

          <button onclick="playMovie('${m.imdbID}', '${escapeHtml(m.title)}', '${m.streamUrl}', '${encodeURIComponent(JSON.stringify(m.downloadServers))}')" class="cyber-btn" style="padding: 0.5rem 0.8rem; font-size: 0.8rem; width: 100%;">
            🎬 Stream & Download
          </button>
        </div>
      `).join('');
    } else {
      if (statusMsg) statusMsg.innerHTML = `<span style="color: var(--neon-red)">❌ ${data.error || 'No results found.'}</span>`;
      grid.innerHTML = '<div style="color: var(--text-dim); text-align: center; grid-column: 1 / -1; padding: 2rem;">No titles found. Try searching another movie name (e.g. Inception, Matrix, Spider-Man).</div>';
    }
  } catch (err) {
    if (statusMsg) statusMsg.innerHTML = `<span style="color: var(--neon-red)">❌ Error: ${err.message}</span>`;
  }
}

function playMovie(imdbID, title, streamUrl, serversJson) {
  const modal = document.getElementById('player-modal');
  const iframe = document.getElementById('video-iframe');
  const titleEl = document.getElementById('player-title');
  const serversDiv = document.getElementById('download-servers-list');

  if (!modal || !iframe) return;

  titleEl.innerText = `🎬 Now Playing: ${title}`;
  iframe.src = streamUrl;

  const servers = JSON.parse(decodeURIComponent(serversJson));
  serversDiv.innerHTML = servers.map(s => `
    <a href="${s.url}" target="_blank" class="cyber-btn cyber-btn-secondary" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
      📥 ${s.name}
    </a>
  `).join('');

  modal.style.display = 'block';
  modal.scrollIntoView({ behavior: 'smooth' });
}

function closePlayer() {
  const modal = document.getElementById('player-modal');
  const iframe = document.getElementById('video-iframe');
  if (modal) modal.style.display = 'none';
  if (iframe) iframe.src = '';
}

function falsyPoster(url) {
  if (!url || url === 'N/A') return 'https://via.placeholder.com/300x450?text=Cinema+Hub';
  return url;
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}
