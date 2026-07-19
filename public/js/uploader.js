// File Uploader & Threat Inspector JS (Updated for Personal Vault folder & Auth)

document.addEventListener('DOMContentLoaded', () => {
  initUploader();
  loadUploadedFilesList();
});

function initUploader() {
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('file-input');

  if (!dropzone || !fileInput) return;

  dropzone.addEventListener('click', () => fileInput.click());

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.style.borderColor = 'var(--neon-cyan)';
    dropzone.style.background = 'rgba(0, 229, 255, 0.08)';
  });

  dropzone.addEventListener('dragleave', () => {
    dropzone.style.borderColor = 'var(--border-cyber)';
    dropzone.style.background = 'transparent';
  });

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.style.borderColor = 'var(--border-cyber)';
    dropzone.style.background = 'transparent';
    if (e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files.length > 0) {
      handleFileUpload(fileInput.files[0]);
    }
  });
}

async function handleFileUpload(file) {
  const statusMsg = document.getElementById('upload-status');
  const progressMeter = document.getElementById('upload-progress');
  const inspectCard = document.getElementById('inspect-result-card');

  if (statusMsg) {
    statusMsg.innerText = `⚡ Uploading "${file.name}" into Personal Vault...`;
    statusMsg.style.color = 'var(--neon-cyan)';
  }

  if (progressMeter) progressMeter.style.width = '50%';

  const formData = new FormData();
  formData.append('file', file);

  try {
    const token = localStorage.getItem('cyber_token');
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });

    const data = await res.json();

    if (progressMeter) progressMeter.style.width = '100%';

    if (res.ok && data.file) {
      if (statusMsg) {
        statusMsg.innerText = '✅ File Stored in "personal vault" Folder!';
        statusMsg.style.color = 'var(--neon-green)';
      }

      if (inspectCard) {
        document.getElementById('insp-filename').innerText = data.file.originalName;
        document.getElementById('insp-size').innerText = formatBytes(data.file.size);
        document.getElementById('insp-type').innerText = data.file.mimeType || 'Unknown Binary';
        document.getElementById('insp-md5').innerText = data.file.hashes.md5;
        document.getElementById('insp-sha256').innerText = data.file.hashes.sha256;
        document.getElementById('insp-status').innerText = data.file.threatStatus;

        inspectCard.style.display = 'block';
      }

      loadUploadedFilesList();
    } else {
      if (statusMsg) {
        statusMsg.innerText = `❌ ${data.error || 'Upload failed.'}`;
        statusMsg.style.color = 'var(--neon-red)';
      }
    }
  } catch (err) {
    if (statusMsg) {
      statusMsg.innerText = `❌ Network Error: ${err.message}`;
      statusMsg.style.color = 'var(--neon-red)';
    }
  } finally {
    setTimeout(() => {
      if (progressMeter) progressMeter.style.width = '0%';
    }, 2000);
  }
}

async function loadUploadedFilesList() {
  const container = document.getElementById('files-catalog-list');
  if (!container) return;

  try {
    const token = localStorage.getItem('cyber_token');
    const res = await fetch('/api/files', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const files = await res.json();

    if (files.length === 0) {
      container.innerHTML = '<div style="color: var(--text-dim); text-align: center; padding: 2rem;">No files uploaded yet. "personal vault" folder is empty.</div>';
      return;
    }

    container.innerHTML = files.map(f => `
      <div class="cyber-card" style="margin-bottom: 1rem; padding: 1.25rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h4 style="color: #fff; font-size: 1.05rem; margin-bottom: 0.25rem;">📄 ${escapeHtml(f.originalName)}</h4>
            <div style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted);">
              Size: ${formatBytes(f.size)} • Type: ${f.mimeType} • Uploaded By: <span class="text-green">${f.uploadedBy || 'User'}</span>
            </div>
            <div style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--neon-cyan); margin-top: 0.3rem;">
              MD5: ${f.hashes.md5}
            </div>
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <a href="/personal-vault/${encodeURIComponent(f.filename)}?token=${encodeURIComponent(token)}" download="${escapeHtml(f.originalName)}" class="cyber-btn" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
              📥 Download
            </a>
            <button onclick="deleteVaultFile('${f.id}')" class="cyber-btn cyber-btn-secondary" style="padding: 0.5rem 1rem; font-size: 0.8rem; border-color: var(--neon-red); color: var(--neon-red);">
              🗑️ Delete
            </button>
          </div>
        </div>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = '<div style="color: var(--neon-red);">Failed to load vault files list.</div>';
  }
}

async function deleteVaultFile(id) {
  if (!confirm('Are you sure you want to delete this file from personal vault?')) return;
  try {
    const token = localStorage.getItem('cyber_token');
    const res = await fetch(`/api/files/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      loadUploadedFilesList();
    }
  } catch (err) {
    alert('Failed to delete file.');
  }
}

function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
