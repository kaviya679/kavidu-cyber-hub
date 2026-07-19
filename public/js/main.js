// Main JS: Open Access Header, Matrix canvas, clock, mobile drawer, and terminal emulator

document.addEventListener('DOMContentLoaded', () => {
  initMatrixCanvas();
  initSriLankaClock();
  initMobileNav();
  initTerminal();
});

// Matrix Rain Effect
function initMatrixCanvas() {
  const canvas = document.getElementById('matrix-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンKAVIDUCYBER1010101';
  const fontSize = 14;
  const columns = Math.floor(width / fontSize);
  const drops = Array(columns).fill(1);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  function draw() {
    ctx.fillStyle = 'rgba(7, 10, 18, 0.08)';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#00e5ff';
    ctx.font = `${fontSize}px 'JetBrains Mono', monospace`;

    for (let i = 0; i < drops.length; i++) {
      const text = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(text, i * fontSize, drops[i] * fontSize);

      if (drops[i] * fontSize > height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    }
  }

  setInterval(draw, 45);
}

// Sri Lanka Live Clock
function initSriLankaClock() {
  const clockEl = document.getElementById('sl-clock');
  if (!clockEl) return;

  function updateClock() {
    const options = {
      timeZone: 'Asia/Colombo',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    };
    const timeStr = new Intl.DateTimeFormat('en-US', options).format(new Date());
    clockEl.innerText = `${timeStr} (SLT)`;
  }

  updateClock();
  setInterval(updateClock, 1000);
}

// Mobile Nav Toggle
function initMobileNav() {
  const toggleBtn = document.getElementById('mobile-toggle-btn');
  const navDrawer = document.getElementById('mobile-drawer');

  if (toggleBtn && navDrawer) {
    toggleBtn.addEventListener('click', () => {
      navDrawer.classList.toggle('open');
    });
  }
}

// Terminal Emulator Logic
function initTerminal() {
  const body = document.getElementById('terminal-body');
  const input = document.getElementById('terminal-input');
  if (!body || !input) return;

  const commands = {
    help: `Available commands:
  - <span class="text-cyan">about</span>     : Display Kavidu's profile & interests
  - <span class="text-cyan">skills</span>    : List cybersecurity competencies & tools
  - <span class="text-cyan">tools</span>     : View available website security utilities
  - <span class="text-cyan">whoami</span>    : Display visitor session details
  - <span class="text-cyan">time</span>      : Get current Sri Lanka local time
  - <span class="text-cyan">clear</span>     : Clear the terminal screen`,
    
    about: `<span class="text-green">[PROFILE]</span> Kavidu Maduranga
  Age: 17 Years Old
  Location: Sri Lanka 🇱🇰
  Focus: Cybersecurity, Ethical Hacking, Network Security & Web Dev`,

    skills: `<span class="text-cyan">[SECURITY SKILLS]</span>
  - Web Vulnerability Analysis (XSS, SQLi, CSRF)
  - Cryptography & Hashing (MD5, SHA-256, Base64)
  - Python & Node.js Security Scripting
  - Linux Command Line & System Hardening`,

    tools: `<span class="text-green">[HUB UTILITIES]</span>
  1. TikTok Video Downloader (No Watermark)
  2. YouTube Video & Audio Extractor (yt-dlp)
  3. Cinema & TV Series HD Streamer / Downloader
  4. Password Entropy & Crack Time Analyzer
  5. CIDR Subnet Calculator & Steganography Encoder
  6. CTF Cipher Challenge Contact Page`,

    whoami: `<span class="text-cyan">guest@kavidu-cyber-hub:~$</span> Open Visitor Access (Unrestricted)`,
    
    time: () => {
      const slTime = new Date().toLocaleString("en-US", { timeZone: "Asia/Colombo" });
      return `<span class="text-green">Sri Lanka Time (Asia/Colombo):</span> ${slTime}`;
    }
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = input.value.trim().toLowerCase();
      if (!val) return;

      const userLine = document.createElement('div');
      userLine.className = 'terminal-line';
      userLine.innerHTML = `<span class="terminal-prompt">kavidu@cyber-hub:~$</span> ${escapeHtml(val)}`;
      body.appendChild(userLine);

      if (val === 'clear') {
        body.innerHTML = '';
      } else if (commands[val]) {
        const outLine = document.createElement('div');
        outLine.className = 'terminal-line';
        outLine.innerHTML = typeof commands[val] === 'function' ? commands[val]() : commands[val];
        body.appendChild(outLine);
      } else {
        const errLine = document.createElement('div');
        errLine.className = 'terminal-line';
        errLine.innerHTML = `<span style="color: var(--neon-red)">Command not found: '${escapeHtml(val)}'. Type <span class="text-cyan">'help'</span>.</span>`;
        body.appendChild(errLine);
      }

      input.value = '';
      body.scrollTop = body.scrollHeight;
    }
  });
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
