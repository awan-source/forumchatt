(function () {
  const Engine = window.MultiAgentEngine;

  // State Aplikasi
  let projectState = Engine.createInitialState();
  let messageCount = 0;
  let aiSettings = loadSettings();
  let uiuxOverrides = {}; // revisi dari kolom chat UI/UX: warna, gelap/terang, mobile
  let uiuxBusy = false;

  // Elemen DOM
  const chatMessages = document.getElementById('chat-messages');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const typingIndicator = document.getElementById('typing-indicator');
  const typingText = document.getElementById('typing-text');

  const completenessPercent = document.getElementById('completeness-percent');
  const completenessFill = document.getElementById('completeness-fill');
  const checklistItems = document.getElementById('checklist-items');

  const flowchartContainer = document.getElementById('flowchart-container');
  const mermaidCodePreview = document.getElementById('mermaid-code-preview');
  const uiuxPreview = document.getElementById('uiux-preview');
  const briefContainer = document.getElementById('brief-container');
  const uiuxChatLog = document.getElementById('uiux-chat-log');
  const uiuxChatForm = document.getElementById('uiux-chat-form');
  const uiuxChatInput = document.getElementById('uiux-chat-input');
  const uiuxStatus = document.getElementById('uiux-status');

  // Modal Settings
  const settingsModal = document.getElementById('settings-modal');
  const settingMode = document.getElementById('setting-mode');
  const settingEndpoint = document.getElementById('setting-endpoint');
  const settingModel = document.getElementById('setting-model');
  const settingApiKey = document.getElementById('setting-apikey');

  const AGENT_META = {
    user: { name: 'Anda (Pelanggan)', badge: 'Klien', avatar: 'U', rowClass: 'user', badgeClass: 'badge-user', avatarClass: 'avatar-user' },
    cs: { name: 'Nadia — AI Konsultan & CS', badge: 'CS & Produk', avatar: 'CS', rowClass: 'cs', badgeClass: 'badge-cs', avatarClass: 'avatar-cs' },
    uiux: { name: 'Raka — UI/UX Designer', badge: 'UI/UX', avatar: 'UX', rowClass: 'uiux', badgeClass: 'badge-uiux', avatarClass: 'avatar-uiux' },
    analyst: { name: 'Bima — System Analyst', badge: 'Analyst', avatar: 'SA', rowClass: 'analyst', badgeClass: 'badge-analyst', avatarClass: 'avatar-analyst' }
  };

  // Inisialisasi Mermaid secara lazy: script CDN dimuat dengan defer agar
  // chat/agent tetap berjalan walau CDN lambat atau tidak ada internet.
  let mermaidReady = false;
  function ensureMermaid() {
    if (window.mermaid && !mermaidReady) {
      window.mermaid.initialize({ startOnLoad: false, theme: 'default', securityLevel: 'loose' });
      mermaidReady = true;
    }
    return Boolean(window.mermaid);
  }

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem('devforum_ai_settings') || '{}');
      return {
        mode: saved.mode || 'local',
        endpoint: saved.endpoint || 'https://api.openai.com/v1/chat/completions',
        model: saved.model || 'gpt-4o-mini',
        apiKey: saved.apiKey || ''
      };
    } catch {
      return { mode: 'local', endpoint: 'https://api.openai.com/v1/chat/completions', model: 'gpt-4o-mini', apiKey: '' };
    }
  }

  function escapeHTML(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Konversi sederhana markdown-lite ke HTML untuk output LLM eksternal atau teks user
  function formatSimpleMarkdown(text) {
    const escaped = escapeHTML(text);
    return escaped
      .replace(/```mermaid[\s\S]*?```/gi, '<p><em>[Diagram Flowchart diperbarui di panel kanan]</em></p>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');
  }

  function getTimeNow() {
    return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  }

  function appendMessage(role, htmlContent, isRawText = false) {
    const meta = AGENT_META[role];
    const row = document.createElement('div');
    row.className = `message-row ${meta.rowClass}`;

    const bodyHtml = isRawText ? `<p>${formatSimpleMarkdown(htmlContent)}</p>` : htmlContent;

    row.innerHTML = `
      <div class="avatar ${meta.avatarClass}">${meta.avatar}</div>
      <div class="message-bubble">
        <div class="message-header">
          <span class="sender-name">${meta.name}</span>
          <span class="sender-badge ${meta.badgeClass}">${meta.badge}</span>
          <span class="timestamp">${getTimeNow()}</span>
        </div>
        <div class="message-content">${bodyHtml}</div>
      </div>
    `;

    chatMessages.appendChild(row);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function showTyping(label) {
    typingText.textContent = label;
    typingIndicator.classList.remove('hidden');
  }

  function hideTyping() {
    typingIndicator.classList.add('hidden');
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function updateSidebarProgress() {
    const comp = Engine.computeCompleteness(projectState);
    completenessPercent.textContent = `${comp.percent}%`;
    completenessFill.style.width = `${comp.percent}%`;

    checklistItems.innerHTML = comp.checks
      .map(
        (c) =>
          `<li class="${c.done ? 'done' : ''}">${c.done ? '✅' : '⬜'} <span>${c.label}</span></li>`
      )
      .join('');
  }

  function renderBriefPanel() {
    const s = projectState;
    briefContainer.innerHTML = `
      <div class="card">
        <h4>Informasi Proyek Terkumpul</h4>
        <p class="muted"><strong>Nama Proyek:</strong> ${escapeHTML(s.projectName || 'Belum ditentukan')}</p>
        <p class="muted"><strong>Kategori:</strong> ${escapeHTML(s.domainKey || 'Belum diidentifikasi')}</p>
        <p class="muted"><strong>Platform:</strong> ${escapeHTML(s.platform || 'Belum disebutkan')}</p>
        <p class="muted"><strong>Target Pengguna:</strong> ${escapeHTML(s.targetUsers || 'Belum disebutkan')}</p>
        <p class="muted"><strong>Waktu / Anggaran:</strong> ${escapeHTML(s.budgetOrTimeline || 'Belum disebutkan')}</p>
      </div>

      <div class="card">
        <h4>Fitur yang Sudah Disebutkan</h4>
        <div class="tag-list">
          ${
            s.mentionedFeatures.length
              ? s.mentionedFeatures.map((f) => `<span class="tag ok">✓ ${escapeHTML(f)}</span>`).join('')
              : '<span class="muted">Belum ada fitur spesifik terdeteksi.</span>'
          }
        </div>
      </div>

      <div class="card">
        <h4>Saran Fitur Tambahan (Kekurangan)</h4>
        <div class="tag-list">
          ${
            s.missingRecommendations.length
              ? s.missingRecommendations.map((f) => `<span class="tag missing">+ ${escapeHTML(f)}</span>`).join('')
              : '<span class="muted">Semua fitur esensial sudah tercakup atau menunggu deskripsi Anda.</span>'
          }
        </div>
      </div>
    `;
  }

  function renderUIUXPanel() {
    const p = projectState.uiuxPlan;
    if (!p) {
      uiuxPreview.innerHTML = `
        <div class="empty-state">
          Belum ada rekomendasi tema. Sebutkan jenis aplikasi Anda atau klik <strong>@uiux Saran Tema</strong>.
        </div>`;
      return;
    }

    uiuxPreview.innerHTML = `
      <div class="card">
        <h4>Tema: ${escapeHTML(p.themeName)}</h4>
        <p class="muted">${escapeHTML(p.style)}</p>
        <p class="muted" style="margin-top:6px;"><strong>Target Platform:</strong> ${escapeHTML(p.platformNote)}</p>
      </div>

      <div class="card">
        <h4>Palet Warna Rekomendasi</h4>
        <div class="palette-row">
          ${p.palette
            .map(
              (c) => `
            <div class="swatch" style="background:${c.hex}; color:${c.text};">
              <div>${escapeHTML(c.name)}</div>
              <div>${escapeHTML(c.hex)}</div>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="card">
        <h4>Preview Hasil UI/UX ${uiuxOverrides.mobile ? '(Versi Mobile)' : ''}</h4>
        ${renderUiuxMockup(p)}
        <p class="muted" style="margin-top:8px;">Belum cocok? Tagih / minta revisi lewat kolom chat di bawah, misalnya “ganti warna hijau” atau “buat versi mobile”.</p>
      </div>

      <div class="card">
        <h4>Tipografi & Tata Letak</h4>
        <p class="muted" style="margin-bottom:8px;"><strong>Font:</strong> ${escapeHTML(p.typography)}</p>
        <ul style="margin-left:16px; font-size:12px; color:#cbd5e1; line-height:1.6;">
          ${p.layoutNotes.map((n) => `<li>${escapeHTML(n)}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  function renderUiuxMockup(p) {
    const primary = (p.palette[0] && p.palette[0].hex) || '#2563EB';
    const accent = (p.palette[1] && p.palette[1].hex) || primary;
    const surface = (p.palette[3] && p.palette[3].hex) || '#F8FAFC';
    const surfaceText = (p.palette[3] && p.palette[3].text) || '#0F172A';
    const title = projectState.projectName || p.domainLabel;
    const tiles = [...projectState.mentionedFeatures, ...projectState.missingRecommendations].slice(0, 3);
    const tileHtml = (tiles.length ? tiles : p.layoutNotes.slice(0, 3))
      .map((t) => `<div class="mockup-tile" style="background:${surface};color:${surfaceText};border:1px solid ${accent}33;"><strong>${escapeHTML(t)}</strong><span>Bagian utama tampilan</span></div>`)
      .join('');
    return `
      <div class="mockup-frame">
        <div class="mockup-bar" style="background:${primary};color:#fff;">
          <span class="mockup-dot"></span><span class="mockup-dot"></span><span class="mockup-dot"></span>
          <span>${escapeHTML(title)}</span>
        </div>
        <div class="mockup-body" style="background:${surface};color:${surfaceText};">
          <div class="mockup-hero" style="background:${primary};color:#fff;">
            <strong>${escapeHTML(title)}</strong>
            <span>${escapeHTML(p.style)}</span><br>
            <span class="mockup-cta" style="background:${accent};color:#fff;">Mulai Sekarang</span>
          </div>
          <div class="mockup-grid ${uiuxOverrides.mobile ? 'mobile' : ''}">${tileHtml}</div>
        </div>
      </div>`;
  }

  function setUiuxStatus(text, cls) {
    uiuxStatus.textContent = text;
    uiuxStatus.className = `uiux-status ${cls}`;
  }

  function appendUiuxChat(role, html) {
    const div = document.createElement('div');
    div.className = `uiux-msg ${role}`;
    div.innerHTML = role === 'agent' ? `<strong>Raka — UI/UX Designer</strong>${html}` : `<strong>Anda</strong>${html}`;
    uiuxChatLog.appendChild(div);
    uiuxChatLog.scrollTop = uiuxChatLog.scrollHeight;
  }

  const UIUX_COLORS = {
    biru: '#2563EB', hijau: '#059669', ungu: '#7C3AED', merah: '#DC2626',
    pink: '#DB2777', 'merah muda': '#DB2777', oranye: '#EA580C', orange: '#EA580C',
    kuning: '#D97706', cokelat: '#78350F', coklat: '#78350F', hitam: '#0F172A', tosca: '#0D9488'
  };

  function parseUiuxRevision(text) {
    const lower = text.toLowerCase();
    const notes = [];
    for (const [name, hex] of Object.entries(UIUX_COLORS)) {
      if (lower.includes(name)) { uiuxOverrides.primary = hex; notes.push(`warna utama jadi ${name} (${hex})`); break; }
    }
    if (/gelap|dark/.test(lower)) { uiuxOverrides.dark = true; notes.push('tema lebih gelap'); }
    if (/terang|light|minimalis|minimalist|bersih/.test(lower)) { uiuxOverrides.dark = false; uiuxOverrides.minimal = true; notes.push('tema terang & minimalis'); }
    if (/mobile|\bhp\b|android|ios|ponsel/.test(lower)) { uiuxOverrides.mobile = true; notes.push('tata letak versi mobile'); }
    if (/desktop|laptop|versi web/.test(lower)) { uiuxOverrides.mobile = false; notes.push('tata letak versi desktop/web'); }
    return notes;
  }

  function applyUiuxOverrides() {
    const plan = projectState.uiuxPlan;
    if (!plan) return;
    if (uiuxOverrides.primary && plan.palette[0]) {
      plan.palette[0] = { ...plan.palette[0], hex: uiuxOverrides.primary, text: '#FFFFFF' };
    }
    if (uiuxOverrides.dark) {
      plan.palette[3] = { name: 'Surface', hex: '#0F172A', text: '#F1F5F9' };
      if (!plan.style.includes('gelap')) plan.style += ' — versi gelap (dark mode)';
    }
    if (uiuxOverrides.minimal && !plan.style.includes('minimalis')) {
      plan.style += ' — disederhanakan jadi minimalis & terang';
    }
    if (uiuxOverrides.mobile) plan.platformNote = 'Aplikasi Mobile (Android/iOS) — tata letak 1 kolom';
  }

  function isRevisionOnly(text) {
    const lower = text.toLowerCase();
    const hasConcept = /aplikasi|web|toko|klinik|kasir|kursus|sistem|booking|jualan|sekolah|kafe|restoran/.test(lower);
    const hasRevision = /warna|gelap|terang|minimalis|mobile|biru|hijau|ungu|merah|pink|oranye/.test(lower);
    return hasRevision && !hasConcept;
  }

  // Inti perbaikan: menagih hasil UI/UX dari kolom chat khusus.
  async function demandUiuxResult(customText) {
    if (uiuxBusy) return;
    const text = (customText || '').trim();
    switchTab('tab-uiux');
    appendUiuxChat('user', `<p>${escapeHTML(text || 'Raka, mana hasil UI/UX-nya? Tolong serahkan sekarang.')}</p>`);

    let revisionNotes = [];
    if (text) {
      revisionNotes = parseUiuxRevision(text);
      if (!isRevisionOnly(text)) Engine.extractDataFromMessage(text, projectState);
    }

    if (!projectState.domainKey) {
      setUiuxStatus('Menunggu konsep', 'waiting');
      appendUiuxChat('agent', `<p>Saya siap, tapi konsep proyeknya belum saya terima, jadi hasilnya belum bisa saya buat yang sesuai. Tulis konsepnya di kolom ini saja, contoh: <em>“toko online baju dengan keranjang dan pembayaran”</em> atau <em>“website booking klinik gigi”</em> — langsung saya serahkan preview UI/UX-nya di sini.</p>`);
      uiuxChatInput.focus();
      refreshWorkspace();
      return;
    }

    uiuxBusy = true;
    setUiuxStatus('Sedang dibuat…', 'working');
    showTyping('Raka (UI/UX Designer) sedang menyiapkan hasil UI/UX...');
    await delay(550);

    const responseHtml = Engine.generateUIUXResponse(projectState);
    applyUiuxOverrides();
    hideTyping();
    uiuxBusy = false;
    setUiuxStatus('Hasil siap ✓', 'ready');

    const revisionText = revisionNotes.length ? `<p>Revisi diterapkan: <strong>${escapeHTML(revisionNotes.join(', '))}</strong>.</p>` : '';
    appendUiuxChat('agent', `<p>Selesai! Hasil UI/UX untuk <strong>${escapeHTML(projectState.uiuxPlan.domainLabel)}</strong> sudah saya serahkan — preview tampilannya ada di kartu <strong>Preview Hasil UI/UX</strong> di atas, lengkap dengan tema “${escapeHTML(projectState.uiuxPlan.themeName)}”, palet warna, dan tata letaknya.</p>${revisionText}<p>Kalau mau diubah, tulis saja di kolom ini, misalnya “ganti warna ungu” atau “buat versi mobile”.</p>`);
    appendMessage('uiux', responseHtml + revisionText, false);
    refreshWorkspace();
    uiuxPreview.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function renderFlowchartPanel() {
    const code = projectState.flowchartCode;
    mermaidCodePreview.textContent = code || '// Belum ada kode flowchart';

    if (!code) {
      flowchartContainer.innerHTML = `
        <div class="empty-state">
          Kirim deskripsi ide aplikasi Anda terlebih dahulu. Agent System Analyst akan menganalisis alur dan menggambar flowchart di sini.
        </div>`;
      return;
    }

    if (ensureMermaid()) {
      try {
        const id = 'mermaid-svg-' + Date.now();
        const { svg } = await window.mermaid.render(id, code);
        flowchartContainer.innerHTML = svg;
      } catch (err) {
        flowchartContainer.innerHTML = `<div class="empty-state" style="color:#b91c1c;">Gagal merender diagram visual (${escapeHTML(err.message)}). Silakan lihat kode Mermaid di bawah.</div>`;
      }
    } else {
      flowchartContainer.innerHTML = `<pre style="text-align:left; font-size:12px;">${escapeHTML(code)}</pre>`;
    }
  }

  function refreshWorkspace() {
    updateSidebarProgress();
    renderBriefPanel();
    renderUIUXPanel();
    renderFlowchartPanel();
  }

  async function handleUserMessage(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    const isFirst = messageCount === 0;
    messageCount++;

    appendMessage('user', trimmed, true);
    Engine.extractDataFromMessage(trimmed, projectState);
    refreshWorkspace();

    const responders = Engine.decideResponders(trimmed, projectState, isFirst);

    for (const agentKey of responders) {
      const labelMap = {
        cs: 'Nadia (CS & Produk) sedang menganalisis kebutuhan...',
        uiux: 'Raka (UI/UX Designer) sedang merancang saran tema...',
        analyst: 'Bima (System Analyst) sedang menyusun flowchart...'
      };
      showTyping(labelMap[agentKey]);
      await delay(550);

      let responseHtml = '';
      const useExternal = aiSettings.mode === 'openai' && aiSettings.apiKey.trim().length > 5;

      if (useExternal) {
        try {
          const raw = await Engine.callExternalLLM(agentKey, trimmed, projectState, aiSettings);
          responseHtml = `<p>${formatSimpleMarkdown(raw)}</p>`;
          if (agentKey === 'uiux' && !projectState.uiuxPlan) {
            Engine.generateUIUXResponse(projectState);
          }
        } catch (err) {
          // Fallback ke engine lokal jika API error
          responseHtml = getLocalAgentResponse(agentKey, trimmed) +
            `<p style="color:#fbbf24; font-size:11px;">(Catatan: Mode API gagal [${escapeHTML(err.message)}], beralih ke analisis lokal)</p>`;
        }
      } else {
        responseHtml = getLocalAgentResponse(agentKey, trimmed);
      }

      hideTyping();
      appendMessage(agentKey, responseHtml, false);
      refreshWorkspace();
    }
  }

  function getLocalAgentResponse(agentKey, userText) {
    if (agentKey === 'cs') return Engine.generateCSResponse(userText, projectState);
    if (agentKey === 'uiux') {
      if (!projectState.domainKey) {
        setUiuxStatus('Menunggu konsep', 'waiting');
        return '<p>Saya siap membuatkan hasil UI/UX, tapi konsep proyeknya belum saya terima. Ceritakan dulu idenya di forum ini, atau tulis di <strong>kolom Chat Tagih Hasil UI/UX</strong> di tab 🎨 UI/UX &amp; Tema — setelah itu tekan <strong>Tagih Hasil UI/UX</strong> dan preview-nya langsung saya serahkan.</p>';
      }
      const html = Engine.generateUIUXResponse(projectState);
      applyUiuxOverrides();
      setUiuxStatus('Hasil siap ✓', 'ready');
      appendUiuxChat('agent', '<p>Hasil UI/UX terbaru sudah saya serahkan di kartu <strong>Preview Hasil UI/UX</strong> di atas. Mau revisi warna/tampilan? Tulis di kolom ini.</p>');
      return html;
    }
    if (agentKey === 'analyst') return Engine.generateAnalystResponse(projectState);
    return '';
  }

  function sendWelcomeMessages() {
    chatMessages.innerHTML = '';
    appendMessage(
      'cs',
      `<p>Selamat datang di <strong>DevForum AI</strong>! Saya <strong>Nadia (AI Konsultan & CS)</strong>. Silakan ceritakan ide aplikasi atau website yang ingin Anda buat. Saya akan membantu mengumpulkan data kebutuhan serta menyarankan fitur yang mungkin masih terlewat.</p>`
    );
    appendMessage(
      'uiux',
      `<p>Hai, saya <strong>Raka (UI/UX Designer)</strong>. Setelah Anda menjelaskan konsepnya, saya akan merekomendasikan tema warna, tipografi, dan tata letak terbaik!</p>`
    );
    appendMessage(
      'analyst',
      `<p>Salam! Saya <strong>Bima (System Analyst)</strong>. Saya bertugas memetakan data kebutuhan Anda menjadi <strong>Flowchart sistem</strong> otomatis di panel sebelah kanan.</p>`
    );
  }

  // Event Listeners
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = chatInput.value;
    chatInput.value = '';
    handleUserMessage(val);
  });

  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      chatForm.dispatchEvent(new Event('submit'));
    }
  });

  document.querySelectorAll('.quick-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      handleUserMessage(btn.dataset.prompt);
    });
  });

  document.querySelectorAll('.agent-item').forEach((item) => {
    item.addEventListener('click', () => {
      const mention = item.dataset.mention;
      chatInput.value = `${mention} ${chatInput.value}`.trimStart();
      chatInput.focus();
    });
  });

  document.getElementById('btn-ask-cs').addEventListener('click', () => {
    handleUserMessage('@cs Tolong cek data proyek saya dan sarankan fitur apa yang masih kurang.');
  });

  document.getElementById('btn-ask-uiux').addEventListener('click', () => {
    demandUiuxResult('');
  });

  // Kolom chat tagih hasil UI/UX
  document.getElementById('btn-tagih-uiux').addEventListener('click', () => demandUiuxResult(''));
  document.querySelectorAll('.uiux-quick').forEach((btn) => {
    btn.addEventListener('click', () => demandUiuxResult(btn.dataset.uiuxPrompt));
  });
  uiuxChatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = uiuxChatInput.value;
    uiuxChatInput.value = '';
    demandUiuxResult(val);
  });
  uiuxChatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      uiuxChatForm.dispatchEvent(new Event('submit'));
    }
  });

  document.getElementById('btn-ask-analyst').addEventListener('click', () => {
    switchTab('tab-flowchart');
    handleUserMessage('@analyst Tolong analisis data saat ini dan buatkan flowchart sistemnya.');
  });

  // Tab switcher
  function switchTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabId);
    });
    document.querySelectorAll('.tab-content').forEach((c) => {
      c.classList.toggle('active', c.id === tabId);
    });
  }

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Download SVG Flowchart
  document.getElementById('btn-download-svg').addEventListener('click', () => {
    const svgEl = flowchartContainer.querySelector('svg');
    if (!svgEl) {
      alert('Belum ada flowchart untuk diunduh.');
      return;
    }
    const blob = new Blob([svgEl.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flowchart-${projectState.domainKey || 'sistem'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // Salin kode Mermaid
  document.getElementById('btn-copy-mermaid').addEventListener('click', async () => {
    if (!projectState.flowchartCode) return;
    await navigator.clipboard.writeText(projectState.flowchartCode);
    alert('Kode Mermaid berhasil disalin!');
  });

  // Export Markdown Brief
  document.getElementById('btn-export-md').addEventListener('click', () => {
    const s = projectState;
    const md = `# Ringkasan Analisis Proyek\n\n` +
      `- **Nama Proyek:** ${s.projectName || '-'}\n` +
      `- **Kategori:** ${s.domainKey || '-'}\n` +
      `- **Platform:** ${s.platform || '-'}\n` +
      `- **Target Pengguna:** ${s.targetUsers || '-'}\n` +
      `- **Waktu / Anggaran:** ${s.budgetOrTimeline || '-'}\n\n` +
      `## Fitur Terdeteksi\n${s.mentionedFeatures.map((f) => `- ${f}`).join('\n') || '- Belum ada'}\n\n` +
      `## Saran Fitur Tambahan (Kekurangan)\n${s.missingRecommendations.map((f) => `- ${f}`).join('\n') || '- Tidak ada'}\n\n` +
      `## Rekomendasi UI/UX\n` +
      (s.uiuxPlan ? `- Tema: ${s.uiuxPlan.themeName}\n- Tipografi: ${s.uiuxPlan.typography}\n- Warna: ${s.uiuxPlan.palette.map((c) => `${c.name} (${c.hex})`).join(', ')}\n` : '- Belum dibuat\n') +
      `\n## Flowchart (Mermaid)\n\`\`\`mermaid\n${s.flowchartCode || ''}\n\`\`\`\n`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `brief-proyek-${s.domainKey || 'custom'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // Reset proyek
  document.getElementById('btn-reset-chat').addEventListener('click', () => {
    projectState = Engine.createInitialState();
    messageCount = 0;
    uiuxOverrides = {};
    setUiuxStatus('Belum ditagih', 'waiting');
    uiuxChatLog.innerHTML = '';
    appendUiuxChat('agent', '<p>Proyek baru dimulai. Ceritakan konsepnya di forum atau di kolom ini, lalu tekan <b>Tagih Hasil UI/UX</b> untuk menerima preview hasilnya.</p>');
    sendWelcomeMessages();
    refreshWorkspace();
  });

  // Modal Pengaturan AI
  document.getElementById('btn-open-settings').addEventListener('click', () => {
    settingMode.value = aiSettings.mode;
    settingEndpoint.value = aiSettings.endpoint;
    settingModel.value = aiSettings.model;
    settingApiKey.value = aiSettings.apiKey;
    settingsModal.classList.remove('hidden');
  });

  document.getElementById('btn-close-modal').addEventListener('click', () => {
    settingsModal.classList.add('hidden');
  });

  document.getElementById('btn-save-settings').addEventListener('click', () => {
    aiSettings = {
      mode: settingMode.value,
      endpoint: settingEndpoint.value.trim(),
      model: settingModel.value.trim(),
      apiKey: settingApiKey.value.trim()
    };
    try { localStorage.setItem('devforum_ai_settings', JSON.stringify(aiSettings)); } catch (e) { /* tetap jalan tanpa penyimpanan */ }
    settingsModal.classList.add('hidden');
    alert('Pengaturan AI disimpan!');
  });

  // ===== Mode tampilan: Otomatis / HP / Desktop =====
  // Otomatis = Mode HP di layar <= 768px, desktop di layar lebar.
  // Di Mode HP semua panel ditumpuk satu kolom + navigasi bawah,
  // jadi forum, UI/UX, flowchart, data, dan daftar agent tetap kelihatan.
  const viewModeBtn = document.getElementById('btn-view-mode');
  let viewMode = 'auto';
  try {
    const savedMode = localStorage.getItem('devforum_view_mode');
    if (['auto', 'mobile', 'desktop'].includes(savedMode)) viewMode = savedMode;
  } catch (e) { /* abaikan, pakai otomatis */ }
  const mobileQuery = window.matchMedia ? window.matchMedia('(max-width: 768px)') : null;

  function applyViewMode() {
    const isMobile = viewMode === 'mobile' || (viewMode === 'auto' && mobileQuery && mobileQuery.matches);
    document.body.classList.toggle('mobile-mode', isMobile);
    document.body.classList.toggle('desktop-mode', viewMode === 'desktop');
    const label = viewMode === 'mobile' ? '📱 Tampilan: HP'
      : viewMode === 'desktop' ? '🖥️ Tampilan: Desktop'
      : `🔄 Tampilan: Otomatis (${isMobile ? 'HP' : 'Desktop'})`;
    viewModeBtn.textContent = label;
  }

  viewModeBtn.addEventListener('click', () => {
    viewMode = viewMode === 'auto' ? 'mobile' : viewMode === 'mobile' ? 'desktop' : 'auto';
    try { localStorage.setItem('devforum_view_mode', viewMode); } catch (e) { /* tetap jalan */ }
    applyViewMode();
  });
  if (mobileQuery && mobileQuery.addEventListener) {
    mobileQuery.addEventListener('change', applyViewMode);
  }
  applyViewMode();

  // Navigasi bawah Mode HP
  document.querySelectorAll('.mobile-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mobile-nav-btn').forEach((b) => b.classList.toggle('active', b === btn));
      const target = btn.dataset.mobileTarget;
      if (target === 'forum') {
        document.getElementById('panel-forum').scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (target === 'agent') {
        document.getElementById('panel-agent').scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        switchTab(target === 'uiux' ? 'tab-uiux' : target === 'flowchart' ? 'tab-flowchart' : 'tab-brief');
        document.getElementById('panel-workspace').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Start
  sendWelcomeMessages();
  refreshWorkspace();
})();