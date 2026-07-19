const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { exec, spawn } = require('child_process');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS & Body Parsing
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Public Static Files
const PUBLIC_DIR = path.join(__dirname, 'public');
app.use(express.static(PUBLIC_DIR));

// API 1: Health check
app.get('/api/health', (req, res) => {
  const slTime = new Date().toLocaleString("en-US", { timeZone: "Asia/Colombo" });
  res.json({
    status: "online",
    owner: "Kavidu Maduranga",
    country: "Sri Lanka 🇱🇰",
    age: 17,
    interest: "Cybersecurity",
    sriLankaTime: slTime,
    uptimeSeconds: Math.floor(process.uptime())
  });
});

// API 2: TikTok Downloader Proxy (No Watermark)
app.post('/api/download/tiktok', async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ error: 'TikTok video URL is required' });
  }

  try {
    const formData = new URLSearchParams();
    formData.append('url', url);
    formData.append('hd', '1');

    const tikResponse = await fetch('https://www.tikwm.com/api/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString()
    });

    const data = await tikResponse.json();

    if (data.code === 0 && data.data) {
      const v = data.data;
      res.json({
        success: true,
        title: v.title || 'TikTok Video',
        author: v.author ? v.author.nickname || v.author.unique_id : 'TikTok User',
        cover: v.cover,
        playUrl: v.play ? `https://www.tikwm.com${v.play}` : null,
        hdUrl: v.hdplay ? `https://www.tikwm.com${v.hdplay}` : null,
        duration: v.duration,
        views: v.play_count,
        likes: v.digg_count
      });
    } else {
      res.status(400).json({ error: data.msg || 'Unable to parse TikTok video.' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Server error processing TikTok request: ' + err.message });
  }
});

// API 3: YouTube Downloader via yt-dlp
app.get('/api/download/youtube/info', (req, res) => {
  const videoUrl = req.query.url;
  if (!videoUrl) {
    return res.status(400).json({ error: 'YouTube URL parameter is required' });
  }

  exec(`yt-dlp --dump-json --no-warnings "${videoUrl.replace(/"/g, '')}"`, { timeout: 20000 }, (error, stdout, stderr) => {
    if (error) {
      return res.status(500).json({ error: 'Failed to fetch YouTube info using yt-dlp.' });
    }
    try {
      const info = JSON.parse(stdout);
      res.json({
        success: true,
        title: info.title,
        uploader: info.uploader || info.channel,
        duration: info.duration_string || `${Math.floor(info.duration / 60)}m ${info.duration % 60}s`,
        thumbnail: info.thumbnail
      });
    } catch (parseErr) {
      res.status(500).json({ error: 'Failed to parse YouTube output.' });
    }
  });
});

app.get('/api/download/youtube/process', (req, res) => {
  const videoUrl = req.query.url;
  const format = req.query.format || 'mp4';

  if (!videoUrl) {
    return res.status(400).send('YouTube URL is required');
  }

  const safeUrl = videoUrl.replace(/"/g, '');
  const tempFileName = `yt_${Date.now()}.${format === 'mp3' ? 'mp3' : 'mp4'}`;
  const tempFilePath = path.join(__dirname, tempFileName);

  const args = format === 'mp3' 
    ? ['-x', '--audio-format', 'mp3', '-o', tempFilePath, safeUrl]
    : ['-f', 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best', '-o', tempFilePath, safeUrl];

  const ytdlpProc = spawn('yt-dlp', args);

  ytdlpProc.on('close', (code) => {
    if (code === 0 && fs.existsSync(tempFilePath)) {
      res.download(tempFilePath, `video_${Date.now()}.${format === 'mp3' ? 'mp3' : 'mp4'}`, (err) => {
        if (fs.existsSync(tempFilePath)) {
          fs.unlinkSync(tempFilePath);
        }
      });
    } else {
      res.status(500).send('Downloading failed.');
      if (fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath);
      }
    }
  });
});

// API 4: Movies & TV Series Search & Download Engine
app.get('/api/movies/search', async (req, res) => {
  const query = req.query.q;
  if (!query) {
    return res.status(400).json({ error: 'Search query is required' });
  }

  try {
    // Search OMDB API for movie & TV metadata
    const omdbRes = await fetch(`https://www.omdbapi.com/?s=${encodeURIComponent(query)}&apikey=trilogy`);
    const omdbData = await omdbRes.json();

    if (omdbData.Response === "True" && omdbData.Search) {
      const results = omdbData.Search.slice(0, 10).map(item => ({
        imdbID: item.imdbID,
        title: item.Title,
        year: item.Year,
        type: item.Type, // 'movie' or 'series'
        poster: item.Poster !== "N/A" ? item.Poster : 'https://via.placeholder.com/300x450?text=No+Poster',
        streamUrl: `https://vidsrc.cc/v2/embed/${item.Type === 'series' ? 'tv' : 'movie'}/${item.imdbID}`,
        downloadServers: [
          { name: "Server 1 (Full HD 1080p)", url: `https://vidsrc.me/embed/${item.imdbID}` },
          { name: "Server 2 (Fast Stream)", url: `https://autoembed.cc/embed/${item.Type === 'series' ? 'tv' : 'movie'}/${item.imdbID}` },
          { name: "Server 3 (Direct Torrent Magnet)", url: `https://torrentgalaxy.to/torrents.php?search=${encodeURIComponent(item.Title)}` }
        ]
      }));

      res.json({ success: true, results });
    } else {
      res.json({ success: false, results: [], error: omdbData.Error || 'No movies or TV shows found.' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to search movie database: ' + err.message });
  }
});

// API 5: Password Hash Cracker Simulator
app.post('/api/tools/hash-crack', (req, res) => {
  const { hash, hashType } = req.body;
  if (!hash) return res.status(400).json({ error: 'Hash string required' });

  const type = (hashType || 'md5').toLowerCase();
  const cleanHash = hash.trim().toLowerCase();

  const wordlist = [
    'admin', '123456', '123456789', 'password', 'kavidu', 'cybersecurity',
    'srilanka', 'root', 'toor', 'hacker', 'kmisthebest', 'apples6490', 'shadow'
  ];

  let cracked = null;
  for (const word of wordlist) {
    const computedHash = crypto.createHash(type === 'sha256' ? 'sha256' : type === 'sha1' ? 'sha1' : 'md5').update(word).digest('hex');
    if (computedHash.toLowerCase() === cleanHash) {
      cracked = word;
      break;
    }
  }

  res.json({
    hash: cleanHash,
    status: cracked ? 'CRACKED' : 'NOT_FOUND_IN_DICTIONARY',
    plaintext: cracked,
    dictionarySize: wordlist.length
  });
});

// API 6: IP Geolocation Lookup
app.get('/api/tools/ip-lookup', async (req, res) => {
  try {
    const ipRes = await fetch('http://ip-api.com/json/');
    const ipData = await ipRes.json();
    res.json(ipData);
  } catch (err) {
    res.status(500).json({ error: 'IP lookup failed' });
  }
});

// Fallback to index.html for SPA routing
app.get('*', (req, res) => {
  const file = path.join(PUBLIC_DIR, req.path);
  if (fs.existsSync(file) && fs.lstatSync(file).isFile()) {
    res.sendFile(file);
  } else {
    res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 Kavidu Cyber Hub running on http://localhost:${PORT}`);
  console.log(`=======================================================`);
});
