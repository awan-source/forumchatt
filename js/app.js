(function () {
  const Engine = window.MultiAgentEngine;

  // State Aplikasi
  let projectState = Engine.createInitialState();
  let messageCount = 0;
  let aiSettings = loadSettings();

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

  // Inisialisasi Mermaid
  if (window.mermaid) {
    window.mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose'
    });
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
        <h4>Tipografi & Tata Letak</h4>
        <p class="muted" style="margin-bottom:8px;"><strong>Font:</strong> ${escapeHTML(p.typography)}</p>
        <ul style="margin-left:16px; font-size:12px; color:#cbd5e1; line-height:1.6;">
          ${p.layoutNotes.map((n) => `<li>${escapeHTML(n)}</li>`).join('')}
        </ul>
      </div>
    `;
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

    if (window.mermaid) {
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
    if (agentKey === 'uiux') return Engine.generateUIUXResponse(projectState);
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
    switchTab('tab-uiux');
    handleUserMessage('@uiux Tolong buatkan saran tampilan, tema warna, dan layout.');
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
    localStorage.setItem('devforum_ai_settings', JSON.stringify(aiSettings));
    settingsModal.classList.add('hidden');
    alert('Pengaturan AI disimpan!');
  });

  // Start
  sendWelcomeMessages();
  refreshWorkspace();
})();