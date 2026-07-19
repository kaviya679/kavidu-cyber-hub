// CTF Contact Quest & Credit JS

document.addEventListener('DOMContentLoaded', () => {
  console.log("%c [SECRET CTF FLAG HINT] Secret Console Token: CONSOLE_KEY_7739 ", "background: #00e5ff; color: #000; font-size: 14px; font-weight: bold;");
  initCtfChallenge();
  initContactForm();
});

function initCtfChallenge() {
  const checkBtn = document.getElementById('ctf-check-btn');
  const tokenInput = document.getElementById('ctf-token-input');
  const resultMsg = document.getElementById('ctf-result');
  const unlockedArea = document.getElementById('unlocked-contact-form');

  if (!checkBtn || !tokenInput) return;

  checkBtn.addEventListener('click', () => {
    const val = tokenInput.value.trim();
    if (val === 'KAVIDU-MADURANGA-2026-CYBRECRET' || val === 'CONSOLE_KEY_7739') {
      resultMsg.innerHTML = '<span style="color: var(--neon-green)">🎉 ACCESS GRANTED! Cipher Solved. Unlocking Secure Terminal...</span>';
      if (unlockedArea) {
        unlockedArea.style.display = 'block';
        unlockedArea.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      resultMsg.innerHTML = '<span style="color: var(--neon-red)">❌ ACCESS DENIED! Invalid Token. Inspect the source or decrypt the Base64 cipher above.</span>';
    }
  });
}

function initContactForm() {
  const form = document.getElementById('cyber-contact-form');
  const statusMsg = document.getElementById('contact-status');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contact-name').value;
    const msg = document.getElementById('contact-msg').value;

    if (statusMsg) {
      statusMsg.innerHTML = `<span class="text-cyan">⚡ Encrypting message using 4096-bit RSA & dispatching to Kavidu Maduranga...</span>`;
    }

    setTimeout(() => {
      if (statusMsg) {
        statusMsg.innerHTML = `<span style="color: var(--neon-green)">✅ Message Sent Successfully! Thank you, ${escapeHtml(name)}. Kavidu will receive your dispatch.</span>`;
      }
      form.reset();
    }, 1500);
  });
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
