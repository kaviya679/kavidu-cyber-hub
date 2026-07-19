// Downloader JS (With Auth Headers)

document.addEventListener('DOMContentLoaded', () => {
  initTikTokDownloader();
  initYouTubeDownloader();
});

function initTikTokDownloader() {
  const btn = document.getElementById('tt-download-btn');
  const input = document.getElementById('tt-url-input');
  const resultCard = document.getElementById('tt-result-card');
  const statusMsg = document.getElementById('tt-status');

  if (!btn || !input) return;

  btn.addEventListener('click', async () => {
    const url = input.value.trim();
    if (!url) {
      showStatus(statusMsg, 'Please paste a valid TikTok video URL.', 'error');
      return;
    }

    showStatus(statusMsg, '⚡ Parsing TikTok video (Removing Watermark)...', 'info');
    btn.disabled = true;
    resultCard.style.display = 'none';

    try {
      const token = localStorage.getItem('cyber_token');
      const response = await fetch('/api/download/tiktok', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ url })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        showStatus(statusMsg, '✅ Video Extracted Successfully!', 'success');
        
        document.getElementById('tt-cover').src = data.cover || '';
        document.getElementById('tt-title').innerText = data.title || 'TikTok Video';
        document.getElementById('tt-author').innerText = `@${data.author || 'tiktok_user'}`;
        document.getElementById('tt-stats').innerText = `👁️ ${data.views || 0} views • ❤️ ${data.likes || 0} likes`;

        const downloadLink = document.getElementById('tt-file-link');
        downloadLink.href = data.playUrl || data.hdUrl || '#';
        downloadLink.setAttribute('download', `tiktok_nowatermark_${Date.now()}.mp4`);
        downloadLink.setAttribute('target', '_blank');

        resultCard.style.display = 'block';
      } else {
        showStatus(statusMsg, `❌ ${data.error || 'Failed to parse TikTok video.'}`, 'error');
      }
    } catch (err) {
      showStatus(statusMsg, `❌ Network error: ${err.message}`, 'error');
    } finally {
      btn.disabled = false;
    }
  });
}

function initYouTubeDownloader() {
  const btn = document.getElementById('yt-download-btn');
  const input = document.getElementById('yt-url-input');
  const formatSelect = document.getElementById('yt-format');
  const resultCard = document.getElementById('yt-result-card');
  const statusMsg = document.getElementById('yt-status');

  if (!btn || !input) return;

  btn.addEventListener('click', async () => {
    const url = input.value.trim();
    const format = formatSelect ? formatSelect.value : 'mp4';

    if (!url) {
      showStatus(statusMsg, 'Please paste a valid YouTube video URL.', 'error');
      return;
    }

    showStatus(statusMsg, '🔍 Fetching YouTube Video Info via yt-dlp...', 'info');
    btn.disabled = true;
    resultCard.style.display = 'none';

    try {
      const token = localStorage.getItem('cyber_token');
      const infoRes = await fetch(`/api/download/youtube/info?url=${encodeURIComponent(url)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const infoData = await infoRes.json();

      if (infoRes.ok && infoData.success) {
        showStatus(statusMsg, '⚡ Info retrieved! Preparing video file stream...', 'info');

        document.getElementById('yt-thumb').src = infoData.thumbnail || '';
        document.getElementById('yt-title').innerText = infoData.title || 'YouTube Video';
        document.getElementById('yt-channel').innerText = `📺 Channel: ${infoData.uploader || 'YouTube'}`;
        document.getElementById('yt-duration').innerText = `⏱️ Duration: ${infoData.duration || 'N/A'}`;

        const processUrl = `/api/download/youtube/process?url=${encodeURIComponent(url)}&format=${format}&token=${encodeURIComponent(token)}`;
        const downloadBtn = document.getElementById('yt-process-btn');
        downloadBtn.onclick = () => {
          showStatus(statusMsg, '📥 Downloading file from server stream...', 'success');
          window.location.href = processUrl;
        };

        resultCard.style.display = 'block';
        showStatus(statusMsg, '✅ Ready for direct download!', 'success');
      } else {
        showStatus(statusMsg, `❌ ${infoData.error || 'yt-dlp could not parse the video link.'}`, 'error');
      }
    } catch (err) {
      showStatus(statusMsg, `❌ Error processing YouTube request: ${err.message}`, 'error');
    } finally {
      btn.disabled = false;
    }
  });
}

function showStatus(el, msg, type) {
  if (!el) return;
  el.innerText = msg;
  el.style.display = 'block';
  if (type === 'error') {
    el.style.color = 'var(--neon-red)';
  } else if (type === 'success') {
    el.style.color = 'var(--neon-green)';
  } else {
    el.style.color = 'var(--neon-cyan)';
  }
}
