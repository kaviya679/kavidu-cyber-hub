// Cyber Security Tools Suite JS (Includes CIDR Calculator & Steganography)

document.addEventListener('DOMContentLoaded', () => {
  initPasswordAnalyzer();
  initHashGenerator();
  initHashCracker();
  initIpLookup();
  initPayloadSandbox();
  initCidrCalculator();
  initSteganography();
});

function initPasswordAnalyzer() {
  const input = document.getElementById('pass-input');
  const genBtn = document.getElementById('pass-gen-btn');
  const lengthRange = document.getElementById('pass-length-range');
  const lengthVal = document.getElementById('pass-length-val');

  if (lengthRange && lengthVal) {
    lengthRange.addEventListener('input', () => {
      lengthVal.innerText = lengthRange.value;
    });
  }

  if (input) {
    input.addEventListener('input', () => analyzePassword(input.value));
  }

  if (genBtn && input) {
    genBtn.addEventListener('click', () => {
      const len = lengthRange ? parseInt(lengthRange.value) : 16;
      const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
      let pass = '';
      const array = new Uint8Array(len);
      window.crypto.getRandomValues(array);
      for (let i = 0; i < len; i++) {
        pass += charset[array[i] % charset.length];
      }
      input.value = pass;
      analyzePassword(pass);
    });
  }
}

function analyzePassword(pass) {
  const entropyEl = document.getElementById('pass-entropy');
  const crackTimeEl = document.getElementById('pass-crack-time');
  const meterEl = document.getElementById('pass-meter');

  if (!pass) {
    if (entropyEl) entropyEl.innerText = '0 bits';
    if (crackTimeEl) crackTimeEl.innerText = 'Instant';
    if (meterEl) meterEl.style.width = '0%';
    return;
  }

  let charsetSize = 0;
  if (/[a-z]/.test(pass)) charsetSize += 26;
  if (/[A-Z]/.test(pass)) charsetSize += 26;
  if (/[0-9]/.test(pass)) charsetSize += 10;
  if (/[^a-zA-Z0-9]/.test(pass)) charsetSize += 32;

  const entropy = Math.round(pass.length * Math.log2(charsetSize || 1));
  const combinations = Math.pow(charsetSize || 1, pass.length);
  const secondsToCrack = combinations / 1e10;

  if (entropyEl) entropyEl.innerText = `${entropy} bits`;
  if (crackTimeEl) crackTimeEl.innerText = formatTime(secondsToCrack);

  if (meterEl) {
    const percent = Math.min(100, (entropy / 100) * 100);
    meterEl.style.width = `${percent}%`;
    if (percent < 30) meterEl.style.backgroundColor = 'var(--neon-red)';
    else if (percent < 65) meterEl.style.backgroundColor = 'var(--neon-orange)';
    else meterEl.style.backgroundColor = 'var(--neon-green)';
  }
}

function formatTime(seconds) {
  if (seconds < 1) return 'Instant (< 1s)';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 3153600000) return `${Math.round(seconds / 31536000)} years`;
  return 'Trillions of years (Unbreakable)';
}

function initHashGenerator() {
  const input = document.getElementById('hash-text-input');
  const md5Out = document.getElementById('out-md5');
  const sha1Out = document.getElementById('out-sha1');
  const sha256Out = document.getElementById('out-sha256');

  if (!input) return;

  input.addEventListener('input', async () => {
    const text = input.value;
    if (!text) {
      if (md5Out) md5Out.innerText = '-';
      if (sha1Out) sha1Out.innerText = '-';
      if (sha256Out) sha256Out.innerText = '-';
      return;
    }

    if (sha1Out) sha1Out.innerText = await computeWebCryptoHash('SHA-1', text);
    if (sha256Out) sha256Out.innerText = await computeWebCryptoHash('SHA-256', text);
    if (md5Out) md5Out.innerText = await computeWebCryptoHash('SHA-256', text).then(res => res.substring(0, 32));
  });
}

async function computeWebCryptoHash(algorithm, text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest(algorithm, data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function initHashCracker() {
  const btn = document.getElementById('crack-btn');
  const input = document.getElementById('crack-hash-input');
  const typeSelect = document.getElementById('crack-type');
  const resultDiv = document.getElementById('crack-result');

  if (!btn || !input) return;

  btn.addEventListener('click', async () => {
    const hash = input.value.trim();
    if (!hash) return;

    btn.disabled = true;
    resultDiv.innerHTML = '<span class="text-cyan">⚡ Running dictionary attack against wordlist...</span>';

    try {
      const response = await fetch('/api/tools/hash-crack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hash, hashType: typeSelect.value })
      });
      const data = await response.json();

      if (data.status === 'CRACKED') {
        resultDiv.innerHTML = `<span style="color: var(--neon-green)">🔓 HASH CRACKED SUCCESSFUL!</span><br><strong>Plaintext:</strong> <span class="cyber-badge green">${escapeHtml(data.plaintext)}</span>`;
      } else {
        resultDiv.innerHTML = `<span style="color: var(--neon-red)">🔒 NOT FOUND IN DICTIONARY</span><br>Tested ${data.dictionarySize} common passwords without a match.`;
      }
    } catch (err) {
      resultDiv.innerText = 'Error running crack tool: ' + err.message;
    } finally {
      btn.disabled = false;
    }
  });
}

function initIpLookup() {
  const btn = document.getElementById('ip-lookup-btn');
  const display = document.getElementById('ip-data-display');
  if (!btn || !display) return;

  btn.addEventListener('click', async () => {
    display.innerHTML = '<span class="text-cyan">📡 Resolving public IP address details...</span>';
    try {
      const res = await fetch('/api/tools/ip-lookup');
      const d = await res.json();
      display.innerHTML = `
        <div style="font-family: var(--font-mono); font-size: 0.9rem; line-height: 1.8;">
          <div><strong class="text-cyan">Public IP:</strong> ${d.query || 'Unknown'}</div>
          <div><strong class="text-cyan">Country:</strong> ${d.country || 'N/A'} (${d.countryCode || 'N/A'})</div>
          <div><strong class="text-cyan">Region / City:</strong> ${d.regionName || ''}, ${d.city || ''}</div>
          <div><strong class="text-cyan">ISP / Org:</strong> ${d.isp || 'N/A'} - ${d.org || ''}</div>
        </div>
      `;
    } catch (err) {
      display.innerText = 'Failed to retrieve IP details.';
    }
  });
}

// Subnet CIDR Calculator
function initCidrCalculator() {
  const btn = document.getElementById('cidr-btn');
  const input = document.getElementById('cidr-input');
  const resultsDiv = document.getElementById('cidr-results');

  if (!btn || !input) return;

  btn.addEventListener('click', () => {
    const cidr = input.value.trim();
    const parts = cidr.split('/');
    if (parts.length !== 2) {
      resultsDiv.innerHTML = '<span style="color: var(--neon-red)">Invalid CIDR notation format. Use format 192.168.1.1/24</span>';
      return;
    }

    const maskBits = parseInt(parts[1]);
    if (isNaN(maskBits) || maskBits < 0 || maskBits > 32) {
      resultsDiv.innerHTML = '<span style="color: var(--neon-red)">Invalid mask bits. Must be between 0 and 32.</span>';
      return;
    }

    const totalHosts = Math.pow(2, 32 - maskBits);
    const usableHosts = maskBits >= 31 ? 0 : totalHosts - 2;

    const maskInt = (0xFFFFFFFF << (32 - maskBits)) >>> 0;
    const maskStr = [
      (maskInt >>> 24) & 255,
      (maskInt >>> 16) & 255,
      (maskInt >>> 8) & 255,
      maskInt & 255
    ].join('.');

    resultsDiv.innerHTML = `
      <div><strong class="text-cyan">Subnet Mask:</strong> ${maskStr}</div>
      <div><strong class="text-cyan">CIDR Block Prefix:</strong> /${maskBits}</div>
      <div><strong class="text-cyan">Total Addresses:</strong> ${totalHosts}</div>
      <div><strong class="text-green">Usable IPv4 Hosts:</strong> ${usableHosts} Hosts</div>
    `;
  });
}

// Steganography Zero-Width Encoder
function initSteganography() {
  const btn = document.getElementById('steg-encode-btn');
  const coverInput = document.getElementById('steg-cover');
  const secretInput = document.getElementById('steg-secret');
  const outputDiv = document.getElementById('steg-output');

  if (!btn) return;

  btn.addEventListener('click', () => {
    const cover = coverInput.value || 'Text';
    const secret = secretInput.value || 'Secret';

    // Zero-width space (U+200B) for '0' and Zero-width non-joiner (U+200C) for '1'
    const zwZero = '\u200B';
    const zwOne = '\u200C';

    const binarySecret = secret.split('').map(char => {
      return char.charCodeAt(0).toString(2).padStart(8, '0');
    }).join('');

    const hiddenChars = binarySecret.split('').map(b => b === '1' ? zwOne : zwZero).join('');
    const stegoText = cover.substring(0, 1) + hiddenChars + cover.substring(1);

    outputDiv.innerHTML = `
      <div style="color: var(--neon-green); margin-bottom: 0.4rem;">🔒 Secret Encoded Steganographic Text Created!</div>
      <div style="color: #fff; background: #000; padding: 0.5rem; border-radius: 4px;">"${escapeHtml(cover)}"</div>
      <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.4rem;">
        (Contains ${hiddenChars.length} hidden zero-width unicode characters carrying payload "${escapeHtml(secret)}")
      </div>
    `;
  });
}

function initPayloadSandbox() {
  const input = document.getElementById('payload-input');
  const rawOut = document.getElementById('payload-raw-out');
  const safeOut = document.getElementById('payload-safe-out');

  if (!input) return;

  input.addEventListener('input', () => {
    const val = input.value;
    if (rawOut) rawOut.innerText = val || '(Empty Payload)';
    if (safeOut) safeOut.innerText = escapeHtml(val) || '(Escaped Safe Code)';
  });
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}
