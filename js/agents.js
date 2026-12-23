/**
 * Engine Multi-Agent AI Forum:
 * 1. CS / Konsultan Produk (Nadia): Menggali data pelanggan, merespon chat, & menyarankan fitur yang kurang.
 * 2. UI/UX Designer (Raka): Menyarankan tampilan, tema warna, tipografi, dan tata letak.
 * 3. System Analyst (Bima): Menganalisis data terkumpul & menyusun Flowchart sistem (Mermaid.js).
 */

window.MultiAgentEngine = (function () {
  const DOMAIN_PRESETS = {
    ecommerce: {
      label: 'E-Commerce / Toko Online',
      keywords: ['toko online', 'ecommerce', 'e-commerce', 'jualan', 'produk', 'keranjang', 'checkout', 'baju', 'marketplace', 'olshop'],
      essentialFeatures: ['Katalog Produk', 'Keranjang Belanja', 'Checkout & Pembayaran', 'Autentikasi Pelanggan', 'Pelacakan Pesanan', 'Dashboard Admin'],
      uiux: {
        themeName: 'Clean Modern Commerce',
        style: 'Minimalis High-Conversion dengan fokus foto produk tajam',
        palette: [
          { name: 'Primary', hex: '#0F172A', text: '#FFFFFF' },
          { name: 'Accent', hex: '#2563EB', text: '#FFFFFF' },
          { name: 'CTA', hex: '#10B981', text: '#FFFFFF' },
          { name: 'Surface', hex: '#F8FAFC', text: '#0F172A' }
        ],
        typography: 'Plus Jakarta Sans (Heading) + Inter (Body)',
        layoutNotes: [
          'Sticky navbar dengan pencarian instan & ikon keranjang',
          'Grid produk 4 kolom (desktop) / 2 kolom (mobile) dengan badge promo',
          'Checkout 1-halaman untuk menekan drop-off pembeli'
        ]
      },
      flowSteps: [
        'A[Pelanggan Buka Aplikasi] --> B[Jelajah & Cari Produk]',
        'B --> C[Lihat Detail & Tambah ke Keranjang]',
        'C --> D{Sudah Login?}',
        'D -- Belum --> E[Halaman Login / Daftar]',
        'E --> F[Pilih Alamat & Metode Pengiriman]',
        'D -- Sudah --> F',
        'F --> G[Pembayaran via Payment Gateway]',
        'G --> H{Pembayaran Berhasil?}',
        'H -- Gagal --> I[Notifikasi Retry Pembayaran]',
        'H -- Berhasil --> J[Pesanan Diproses Admin & Kirim Resi]',
        'J --> K[Selesai & Ulasan Produk]'
      ]
    },
    clinic: {
      label: 'Booking Klinik / Layanan Kesehatan',
      keywords: ['klinik', 'dokter', 'pasien', 'booking', 'janji temu', 'rumah sakit', 'gigi', 'rekam medis', 'reservasi'],
      essentialFeatures: ['Daftar Dokter & Jadwal', 'Formulir Booking Janji Temu', 'Notifikasi Pengingat WA/Email', 'Rekam Medis Singkat', 'Pembayaran / DP', 'Panel Resepsionis & Dokter'],
      uiux: {
        themeName: 'Calm Medical Trust',
        style: 'Bersih, menenangkan, dan ramah aksesibilitas (kontras tinggi)',
        palette: [
          { name: 'Primary', hex: '#0D9488', text: '#FFFFFF' },
          { name: 'Secondary', hex: '#0284C7', text: '#FFFFFF' },
          { name: 'Soft BG', hex: '#F0FDFA', text: '#134E4A' },
          { name: 'Dark Text', hex: '#1E293B', text: '#FFFFFF' }
        ],
        typography: 'Poppins (Heading) + Nunito Sans (Body)',
        layoutNotes: [
          'Hero section dengan tombol CTA menonjol: "Buat Janji Sekarang"',
          'Kartu profil dokter lengkap dengan spesialisasi & slot jam tersedia',
          'Kalender interaktif & tampilan nomor antrean real-time'
        ]
      },
      flowSteps: [
        'A[Pasien Buka Web Klinik] --> B[Pilih Layanan / Poli]',
        'B --> C[Pilih Dokter & Tanggal Kosong]',
        'C --> D[Isi Data Pasien & Keluhan]',
        'D --> E{Slot Masih Tersedia?}',
        'E -- Tidak --> C',
        'E -- Ya --> F[Konfirmasi Booking & Kode Antrean]',
        'F --> G[Kirim Pengingat Otomatis via WhatsApp]',
        'G --> H[Pasien Hadir & Pemeriksaan Dokter]',
        'H --> I[Catat Rekam Medis & Pembayaran Kasir]'
      ]
    },
    pos: {
      label: 'Sistem Kasir (POS) & Inventaris',
      keywords: ['kasir', 'pos', 'kafe', 'restoran', 'stok', 'bahan', 'struk', 'nota', 'warung', 'penjualan'],
      essentialFeatures: ['Transaksi Kasir Cepat', 'Manajemen Menu/Barang', 'Pemotongan Stok Otomatis', 'Pembayaran Tunai & QRIS', 'Cetak Struk Thermal', 'Laporan Laba Rugi Harian'],
      uiux: {
        themeName: 'High-Speed Touch POS',
        style: 'Dark/Light contrast tinggi dengan tombol sentuh besar untuk kecepatan kasir',
        palette: [
          { name: 'Primary', hex: '#78350F', text: '#FFFFFF' },
          { name: 'Accent', hex: '#D97706', text: '#FFFFFF' },
          { name: 'Success', hex: '#16A34A', text: '#FFFFFF' },
          { name: 'Canvas', hex: '#FAFaf9', text: '#1C1917' }
        ],
        typography: 'Inter (UI & Angka Tabular untuk Harga)',
        layoutNotes: [
          'Split-screen 65% katalog menu berkategori, 35% panel keranjang & tombol bayar',
          'Dukungan shortcut keyboard & mode tablet landscape',
          'Indikator warna merah otomatis untuk stok menipis'
        ]
      },
      flowSteps: [
        'A[Kasir Login Shift] --> B[Pilih Menu / Scan Barcode]',
        'B --> C[Hitung Subtotal, Pajak & Diskon]',
        'C --> D[Pilih Pembayaran: Tunai / QRIS]',
        'D --> E{Pembayaran Lunas?}',
        'E -- Belum --> D',
        'E -- Lunas --> F[Cetak Struk & Kurangi Stok Otomatis]',
        'F --> G{Stok Di Bawah Batas?}',
        'G -- Ya --> H[Kirim Peringatan Stok Menipis ke Owner]',
        'G -- Tidak --> I[Simpan ke Laporan Penjualan Harian]',
        'H --> I'
      ]
    },
    lms: {
      label: 'E-Learning / Kursus Online',
      keywords: ['kursus', 'belajar', 'sekolah', 'lms', 'kelas', 'materi', 'kuis', 'sertifikat', 'video', 'edukasi'],
      essentialFeatures: ['Katalog Kelas', 'Pemutar Video & Modul', 'Kuis & Tugas', 'Pelacakan Progres Siswa', 'Sertifikat Otomatis', 'Dashboard Pengajar'],
      uiux: {
        themeName: 'Focused Edu Studio',
        style: 'Fokus kenyamanan membaca & menonton dengan distraksi minimal',
        palette: [
          { name: 'Primary', hex: '#4F46E5', text: '#FFFFFF' },
          { name: 'Accent', hex: '#F59E0B', text: '#111827' },
          { name: 'Success', hex: '#10B981', text: '#FFFFFF' },
          { name: 'Light BG', hex: '#F8FAFC', text: '#0F172A' }
        ],
        typography: 'Outfit (Heading) + Source Sans 3 (Materi Bacaan)',
        layoutNotes: [
          'Sidebar kurikulum yang dapat dilipat di samping pemutar video',
          'Progress bar pencapaian belajar di header halaman kelas',
          'Gamifikasi ringan berupa lencana & sertifikat digital'
        ]
      },
      flowSteps: [
        'A[Siswa Daftar / Login] --> B[Pilih & Daftar Kelas]',
        'B --> C{Kelas Berbayar?}',
        'C -- Ya --> D[Proses Pembayaran & Aktivasi Akses]',
        'C -- Gratis --> E[Masuk Ruang Belajar]',
        'D --> E',
        'E --> F[Tonton Video & Baca Modul]',
        'F --> G[Kerjakan Kuis Evaluasi]',
        'G --> H{Nilai Lulus?}',
        'H -- Belum --> F',
        'H -- Lulus --> I[Terbitkan Sertifikat Digital]'
      ]
    },
    custom: {
      label: 'Aplikasi / Web Kustom',
      keywords: [],
      essentialFeatures: ['Autentikasi & Hak Akses Pengguna', 'Manajemen Data Utama (CRUD)', 'Pencarian & Filter', 'Notifikasi Real-time', 'Dashboard Analitik & Laporan', 'Keamanan & Backup Data'],
      uiux: {
        themeName: 'Modern SaaS Bento',
        style: 'Modular, bersih, menggunakan kartu Bento Grid & hierarki visual jelas',
        palette: [
          { name: 'Primary', hex: '#2563EB', text: '#FFFFFF' },
          { name: 'Secondary', hex: '#6366F1', text: '#FFFFFF' },
          { name: 'Neutral', hex: '#1E293B', text: '#FFFFFF' },
          { name: 'Surface', hex: '#F1F5F9', text: '#0F172A' }
        ],
        typography: 'Inter / Geist Sans untuk keterbacaan antarmuka tinggi',
        layoutNotes: [
          'Navigasi sidebar kiri yang konsisten + topbar pencarian cepat',
          'Kartu metrik ringkas di halaman utama dashboard',
          'Desain responsif mobile-first agar nyaman di HP maupun laptop'
        ]
      },
      flowSteps: [
        'A[Pengguna Mengakses Aplikasi] --> B[Autentikasi Login / Registrasi]',
        'B --> C{Cek Hak Akses Role}',
        'C -- Pengguna Biasa --> D[Halaman Utama & Fitur Operasional]',
        'C -- Admin --> E[Dashboard Manajemen & Pengaturan]',
        'D --> F[Input / Proses Data Bisnis]',
        'F --> G[Validasi & Simpan ke Database]',
        'G --> H[Kirim Notifikasi & Perbarui Laporan]',
        'E --> H'
      ]
    }
  };

  const FEATURE_PATTERNS = [
    { name: 'Autentikasi (Login/Register)', regex: /(login|daftar|registrasi|akun|user|role|auth|hak akses)/i },
    { name: 'Pembayaran / Payment Gateway', regex: /(bayar|pembayaran|qris|transfer|midtrans|xendit|checkout|dp|tunai|payment)/i },
    { name: 'Dashboard Admin & Laporan', regex: /(admin|dashboard|laporan|report|analitik|rekap|grafik|owner)/i },
    { name: 'Notifikasi (WA/Email/Push)', regex: /(notifikasi|whatsapp|wa|email|pengingat|reminder|alert)/i },
    { name: 'Pencarian & Filter Data', regex: /(cari|search|filter|kategori|sortir)/i },
    { name: 'Manajemen Stok / Jadwal / Konten', regex: /(stok|inventaris|jadwal|slot|katalog|menu|produk|materi|kuis)/i }
  ];

  function createInitialState() {
    return {
      projectName: null,
      domainKey: null,
      platform: null, // Web, Mobile, Web & Mobile
      targetUsers: null,
      budgetOrTimeline: null,
      mentionedFeatures: [],
      missingRecommendations: [],
      uiuxPlan: null,
      flowchartCode: ''
    };
  }

  function detectDomain(text) {
    const lower = text.toLowerCase();
    for (const [key, preset] of Object.entries(DOMAIN_PRESETS)) {
      if (key === 'custom') continue;
      if (preset.keywords.some((kw) => lower.includes(kw))) {
        return key;
      }
    }
    return null;
  }

  function extractDataFromMessage(text, state) {
    const lower = text.toLowerCase();
    const updatedFields = [];

    // 1. Domain
    const foundDomain = detectDomain(text);
    if (foundDomain && state.domainKey !== foundDomain) {
      state.domainKey = foundDomain;
      updatedFields.push('Jenis Aplikasi');
    } else if (!state.domainKey && text.length > 15 && !text.startsWith('@')) {
      state.domainKey = 'custom';
      updatedFields.push('Jenis Aplikasi');
    }

    // 2. Nama Proyek (heuristik sederhana)
    const nameMatch = text.match(/(?:nama(?:nya)?|proyek|aplikasi|web(?:site)?)\s+["']?([A-Z][\w\s-]{2,25})["']?/);
    if (nameMatch && !state.projectName) {
      state.projectName = nameMatch[1].trim();
      updatedFields.push('Nama Proyek');
    }

    // 3. Platform
    if (/(android|ios|mobile|play\s?store|hp)/i.test(lower) && /(web|website|browser|desktop)/i.test(lower)) {
      state.platform = 'Web & Aplikasi Mobile (Android/iOS)';
      updatedFields.push('Platform');
    } else if (/(android|ios|mobile|play\s?store|flutter|react native)/i.test(lower)) {
      state.platform = state.platform && state.platform.includes('Web') ? 'Web & Aplikasi Mobile' : 'Aplikasi Mobile (Android/iOS)';
      updatedFields.push('Platform');
    } else if (/(web|website|situs|saas|browser)/i.test(lower)) {
      state.platform = state.platform && state.platform.includes('Mobile') ? 'Web & Aplikasi Mobile' : 'Aplikasi Web Responsif';
      updatedFields.push('Platform');
    }

    // 4. Target Pengguna
    const userKeywords = ['pelanggan', 'pembeli', 'pasien', 'dokter', 'kasir', 'admin', 'siswa', 'guru', 'karyawan', 'umkm', 'mahasiswa', 'owner'];
    const foundUsers = userKeywords.filter((u) => lower.includes(u));
    if (foundUsers.length > 0) {
      const existing = state.targetUsers ? state.targetUsers.split(', ') : [];
      const merged = Array.from(new Set([...existing, ...foundUsers.map((u) => u.charAt(0).toUpperCase() + u.slice(1))]));
      state.targetUsers = merged.join(', ');
      updatedFields.push('Target Pengguna');
    }

    // 5. Budget atau Timeline
    if (/(minggu|bulan|hari|juta|rb|budget|anggaran|biaya|deadline|cepat)/i.test(lower)) {
      const snippet = text.match(/([^.,;]*(?:minggu|bulan|juta|budget|anggaran|deadline)[^.,;]*)/i);
      state.budgetOrTimeline = snippet ? snippet[1].trim() : 'Sudah didiskusikan';
      updatedFields.push('Target Waktu/Anggaran');
    }

    // 6. Fitur yang sudah disebutkan
    FEATURE_PATTERNS.forEach((fp) => {
      if (fp.regex.test(text) && !state.mentionedFeatures.includes(fp.name)) {
        state.mentionedFeatures.push(fp.name);
      }
    });

    // Hitung saran fitur yang masih kurang berdasarkan domain
    const preset = DOMAIN_PRESETS[state.domainKey || 'custom'];
    state.missingRecommendations = preset.essentialFeatures.filter((feat) => {
      const fLower = feat.toLowerCase();
      return !state.mentionedFeatures.some((m) =>
        m.toLowerCase().includes('autentikasi') && fLower.includes('autentikasi') ||
        m.toLowerCase().includes('pembayaran') && (fLower.includes('pembayaran') || fLower.includes('qris')) ||
        m.toLowerCase().includes('admin') && (fLower.includes('admin') || fLower.includes('dashboard') || fLower.includes('laporan')) ||
        m.toLowerCase().includes('notifikasi') && fLower.includes('notifikasi') ||
        lower.includes(fLower.split(' ')[0])
      );
    });

    return updatedFields;
  }

  function computeCompleteness(state) {
    const checks = [
      { key: 'domain', label: 'Konsep / Jenis Aplikasi', done: Boolean(state.domainKey) },
      { key: 'platform', label: 'Target Platform (Web/Mobile)', done: Boolean(state.platform) },
      { key: 'users', label: 'Target Pengguna / Role', done: Boolean(state.targetUsers) },
      { key: 'features', label: 'Fitur Utama (>= 2 fitur)', done: state.mentionedFeatures.length >= 2 },
      { key: 'timeline', label: 'Target Waktu / Anggaran', done: Boolean(state.budgetOrTimeline) }
    ];
    const doneCount = checks.filter((c) => c.done).length;
    return {
      percent: Math.round((doneCount / checks.length) * 100),
      checks
    };
  }

  function generateCSResponse(userText, state) {
    const preset = DOMAIN_PRESETS[state.domainKey || 'custom'];
    const comp = computeCompleteness(state);
    const missingQuestions = [];

    if (!state.platform) {
      missingQuestions.push('Apakah sistem ini ingin dibuat berbasis <strong>Website</strong>, <strong>Aplikasi Mobile (Android/iOS)</strong>, atau keduanya?');
    }
    if (!state.targetUsers) {
      missingQuestions.push('Siapa saja <strong>pengguna (role)</strong> yang akan mengakses sistem ini? (misal: Pelanggan, Kasir, Admin)');
    }
    if (!state.budgetOrTimeline) {
      missingQuestions.push('Apakah ada <strong>target waktu rilis</strong> atau estimasi anggaran tertentu agar kami bisa menyarankan prioritas fitur (MVP)?');
    }
    if (!state.projectName) {
      missingQuestions.push('Apakah sudah ada <strong>nama proyek / brand</strong> yang ingin digunakan?');
    }

    const suggestions = state.missingRecommendations.slice(0, 4);

    let html = `<p>Terima kasih! Saya sudah mencatat kebutuhan Anda untuk kategori <strong>${preset.label}</strong> (Kelengkapan data saat ini: <strong>${comp.percent}%</strong>).</p>`;

    if (suggestions.length > 0) {
      html += `<p>💡 <strong>Saran Fitur Tambahan (dari data yang belum disebutkan):</strong></p><ul>`;
      suggestions.forEach((s) => {
        html += `<li><strong>${s}</strong> — sangat disarankan agar alur aplikasi lebih aman dan siap pakai.</li>`;
      });
      html += `</ul>`;
    }

    if (missingQuestions.length > 0) {
      html += `<p>📋 <strong>Data yang masih kami perlukan dari Anda:</strong></p><ul>`;
      missingQuestions.forEach((q) => {
        html += `<li>${q}</li>`;
      });
      html += `</ul>`;
    } else {
      html += `<p>✅ Data utama proyek sudah lengkap! Anda bisa langsung meninjau desain tema dari <strong>@uiux</strong> dan flowchart dari <strong>@analyst</strong> di panel sebelah kanan.</p>`;
    }

    return html;
  }

  function generateUIUXResponse(state) {
    const preset = DOMAIN_PRESETS[state.domainKey || 'custom'];
    state.uiuxPlan = {
      domainLabel: preset.label,
      ...preset.uiux,
      platformNote: state.platform || 'Web Responsif & Mobile-friendly'
    };

    const p = state.uiuxPlan;
    let html = `<p>Halo! Untuk kebutuhan <strong>${p.domainLabel}</strong> (${p.platformNote}), saya merekomendasikan konsep visual <strong>"${p.themeName}"</strong>.</p>`;
    html += `<ul>`;
    html += `<li><strong>Gaya Desain:</strong> ${p.style}</li>`;
    html += `<li><strong>Tipografi:</strong> ${p.typography}</li>`;
    html += `<li><strong>Palet Warna:</strong> ${p.palette.map((c) => `${c.name} (<code>${c.hex}</code>)`).join(', ')}</li>`;
    html += `</ul>`;
    html += `<p><strong>Rekomendasi Tata Letak (UX):</strong></p><ul>`;
    p.layoutNotes.forEach((n) => {
      html += `<li>${n}</li>`;
    });
    html += `</ul><p><em>Detail swatch warna & preview sudah saya perbarui di tab <strong>🎨 UI/UX & Tema</strong>.</em></p>`;
    return html;
  }

  function generateAnalystResponse(state) {
    const preset = DOMAIN_PRESETS[state.domainKey || 'custom'];
    const lines = ['flowchart TD', ...preset.flowSteps];

    // Tambah cabang khusus jika pengguna menyebut admin/laporan atau notifikasi secara dinamis pada custom
    if (state.domainKey === 'custom' && state.mentionedFeatures.includes('Pembayaran / Payment Gateway')) {
      lines.push('F --> PAY[Proses Payment Gateway]');
      lines.push('PAY --> G');
    }

    state.flowchartCode = lines.join('\n');

    const roleText = state.targetUsers ? state.targetUsers : 'Pengguna & Admin';
    const featureCount = state.mentionedFeatures.length + state.missingRecommendations.length;

    let html = `<p>Saya telah menganalisis data proyek untuk <strong>${preset.label}</strong> dengan aktor utama: <strong>${roleText}</strong>.</p>`;
    html += `<p>Dari hasil pemetaan ${featureCount} kebutuhan modul (termasuk saran fitur pelengkap), berikut ringkasan arsitektur alur sistem:</p>`;
    html += `<ul>`;
    html += `<li><strong>Alur Masuk & Validasi:</strong> Autentikasi peran pengguna sebelum mengakses fitur inti.</li>`;
    html += `<li><strong>Proses Bisnis Utama:</strong> Siklus transaksi/operasional beserta percabangan kondisi (validasi ketersediaan & status).</li>`;
    html += `<li><strong>Output & Pelaporan:</strong> Penyimpanan database, notifikasi otomatis, serta pembaruan dashboard.</li>`;
    html += `</ul>`;
    html += `<p>📊 <strong>Flowchart visual</strong> sudah saya render di tab <strong>📊 Flowchart</strong> (sebelah kanan). Anda juga dapat mengunduhnya sebagai file SVG!</p>`;

    return html;
  }

  /**
   * Menentukan agent mana yang perlu merespon berdasarkan mention atau isi pesan
   */
  function decideResponders(text, state, isFirstMessage) {
    const lower = text.toLowerCase();
    const explicit = [];
    if (lower.includes('@cs') || lower.includes('@nadia')) explicit.push('cs');
    if (lower.includes('@uiux') || lower.includes('@raka') || /warna|tema|tampilan|desain|layout|preview|mockup|hasil ui|mana hasil|\bui\b|\bux\b|ui\/ux/.test(lower)) explicit.push('uiux');
    if (lower.includes('@analyst') || lower.includes('@bima') || /flowchart|diagram|analisis alur|alur sistem/.test(lower)) explicit.push('analyst');

    if (explicit.length > 0) {
      return Array.from(new Set(explicit));
    }

    // Mode Auto-Orchestrate: saat ide baru masuk, ketiga agent berkolaborasi!
    if (isFirstMessage || text.length > 25) {
      return ['cs', 'uiux', 'analyst'];
    }
    return ['cs'];
  }

  /**
   * Opsional: Panggil External OpenAI-Compatible API jika user mengonfigurasi API Key
   */
  async function callExternalLLM(agentRole, userText, state, settings) {
    const sysPrompts = {
      cs: `Kamu adalah Nadia, AI Konsultan Produk & Customer Service ramah dalam bahasa Indonesia. Tugasmu: meminta data yang belum lengkap dari pelanggan (platform, target user, nama proyek, timeline), merespon chat pelanggan, dan menyarankan fitur yang kurang untuk aplikasi/web mereka. Data saat ini: ${JSON.stringify(state)}. Jawab singkat & terstruktur dengan poin.`,
      uiux: `Kamu adalah Raka, UI/UX Designer profesional berbahasa Indonesia. Tugasmu menyarankan tema visual, palet warna (kode hex), tipografi, dan tata letak UX yang cocok untuk proyek ini: ${JSON.stringify(state)}. Jawab singkat & praktis.`,
      analyst: `Kamu adalah Bima, System Analyst berbahasa Indonesia. Tugasmu menganalisis kebutuhan data pelanggan dan menjelaskan alur sistemnya, lalu sertakan kode flowchart Mermaid yang valid di dalam blok \`\`\`mermaid ... \`\`\`. Gunakan label node sederhana tanpa karakter kurung/kutip ganda di dalam kurung siku. Data: ${JSON.stringify(state)}.`
    };

    const res = await fetch(settings.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey}`
      },
      body: JSON.stringify({
        model: settings.model || 'gpt-4o-mini',
        temperature: 0.6,
        messages: [
          { role: 'system', content: sysPrompts[agentRole] },
          { role: 'user', content: userText }
        ]
      })
    });

    if (!res.ok) {
      throw new Error('Gagal menghubungi API LLM: ' + res.status);
    }
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content || '';

    // Jika analyst menghasilkan blok mermaid, ekstrak ke state.flowchartCode
    if (agentRole === 'analyst') {
      const m = content.match(/```mermaid\s*([\s\S]*?)```/i);
      if (m && m[1]) {
        state.flowchartCode = m[1].trim();
      }
    }
    return content;
  }

  return {
    createInitialState,
    extractDataFromMessage,
    computeCompleteness,
    generateCSResponse,
    generateUIUXResponse,
    generateAnalystResponse,
    decideResponders,
    callExternalLLM
  };
})();