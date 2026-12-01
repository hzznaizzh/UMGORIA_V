
const factorMeta = [
  ['sumber_daya', 'Sumber daya'],
  ['kepemimpinan', 'Kepemimpinan'],
  ['lingkungan_kerja', 'Lingkungan kerja'],
  ['nilai_organisasi', 'Nilai organisasi'],
  ['stabilitas', 'Stabilitas'],
  ['kinerja', 'Kinerja']
];

const statusLabel = {
  SANGAT_SEHAT: 'Sangat sehat',
  SEHAT: 'Sehat',
  CUKUP_SEHAT: 'Cukup sehat',
  KURANG_SEHAT: 'Kurang sehat'
};

const dateFmt = v =>
  v
    ? new Date(v + 'T00:00:00').toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    : '—';

async function initDashboard() {
  const $ = id => document.getElementById(id);

  try {
    // 1. Periksa sesi login terlebih dahulu
    const me = await fetch('api/me.php', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store'
    });

    // Jika belum login, arahkan ke halaman login
    if (me.status === 401) {
      location.replace('login.html');
      return;
    }

    if (!me.ok) {
      throw new Error('Gagal memeriksa sesi login.');
    }

    const userData = await me.json();

    if (!userData.success) {
      location.replace('login.html');
      return;
    }

    // 2. Tampilkan tanggal
    $('todayLabel').textContent = new Date().toLocaleDateString(
      'id-ID',
      {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }
    );

    // 3. Ambil data dashboard
    const response = await fetch('api/dashboard.php', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store'
    });

    if (response.status === 401) {
      location.replace('login.html');
      return;
    }

    const d = await response.json();

    if (!response.ok || !d.success) {
      throw new Error('Data dashboard tidak dapat dimuat.');
    }

    // 4. Tampilkan profil pengguna
    const u = d.user;

    $('profileName').textContent = u.nama_pengguna;
    $('profileBusiness').textContent = u.nama_umkm;
    $('avatar').textContent = (u.nama_umkm || 'U')
      .charAt(0)
      .toUpperCase();

    $('welcomeTitle').textContent = `Halo, ${u.nama_pengguna} ✦`;
    $('welcomeCopy').textContent =
      `Ringkasan kesehatan usaha ${u.nama_umkm}.`;

    // 5. Tampilkan ringkasan asesmen
    $('totalAssessments').textContent = d.summary.total || 0;

    $('averageScore').innerHTML =
      `${d.summary.rata ?? '—'}<small>/30</small>`;

    // 6. Tampilkan asesmen terbaru
    if (d.latest) {
      const s = d.latest;

      $('latestStatus').textContent =
        statusLabel[s.status_kesehatan] || s.status_kesehatan;

      $('statusCaption').textContent = 'Hasil asesmen terakhir';
      $('latestDate').textContent = dateFmt(s.tanggal);

      $('bigScore').innerHTML =
        `${s.total_skor}<span>/30</span>`;

      $('scorePill').textContent =
        statusLabel[s.status_kesehatan] || s.status_kesehatan;

      const pct = Math.round(Number(s.total_skor) / 30 * 100);

      $('scorePercent').textContent = pct + '%';

      $('scoreDescription').textContent =
        'Faktor dengan nilai terendah dapat menjadi prioritas evaluasi.';

      $('factorList').innerHTML = factorMeta
        .map(([k, n]) => `
          <div class="factor-line">
            <div>
              <span>${n}</span>
              <b>${Number(s[k]).toFixed(1)}</b>
            </div>
            <div class="factor-track">
              <i style="width:${Number(s[k]) * 20}%"></i>
            </div>
          </div>
        `)
        .join('');

    } else {
      $('noticeBox').hidden = false;
      $('noticeBox').textContent =
        'Belum ada asesmen tersimpan. Mulai asesmen pertamamu untuk melihat ringkasan kesehatan usaha.';
    }

    // 7. Tampilkan riwayat asesmen
    $('historyBody').innerHTML = d.history.length
      ? d.history.map(h => `
          <tr>
            <td>${dateFmt(h.tanggal)}</td>
            <td>${h.total_skor} / 30</td>
            <td>
              <span class="table-status">
                ${statusLabel[h.status_kesehatan] || h.status_kesehatan}
              </span>
            </td>
          </tr>
        `).join('')
      : '<tr><td colspan="3">Belum ada riwayat asesmen.</td></tr>';

  } catch (e) {
    const notice = document.getElementById('noticeBox');

    if (notice) {
      notice.hidden = false;
      notice.textContent = e.message ||
        'Terjadi kesalahan saat memuat dashboard.';
    }
  }
}

// 8. Tombol logout
document.getElementById('logoutButton')?.addEventListener(
  'click',
  async () => {
    try {
      await fetch('api/logout.php', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store'
      });
    } finally {
      location.replace('login.html');
    }
  }
);

// 9. Toggle sidebar
document.getElementById('sideToggle')?.addEventListener(
  'click',
  () => {
    document.getElementById('sidebar')
      ?.classList.toggle('sidebar-open');
  }
);

// Jalankan dashboard
initDashboard();
