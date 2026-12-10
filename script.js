(function(){
  "use strict";

  /* ============================================================
     0. PENGATURAN UMUM (animasi, partikel, parallax)
  ============================================================ */
  // Pengunjung yang mengaktifkan "kurangi animasi" di perangkatnya:
  // semua animasi & autoplay dinonaktifkan.
  var REDUCED_MOTION = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var PARALLAX  = { enabled: true, rate: 0.12, tileHeight: 1286 };      // rate 0.12 = background tertinggal 12% dari kecepatan scroll

  // Pecah teks nama jadi <span class="word"> supaya bisa muncul kata per kata
  function splitWords(el){
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function(w, i){
      var safe = w.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      return '<span class="word" style="--i:' + i + '">' + safe + '</span>';
    }).join(' ');
    el.classList.add('is-split');
  }
  document.querySelectorAll('.reveal-words').forEach(splitWords);

  /* ============================================================
     1. GUEST NAME FROM URL PARAM (?to=Nama)
  ============================================================ */
  var params = new URLSearchParams(window.location.search);
  // params.get() sudah otomatis mengubah "+" dan "%20" jadi spasi,
  // jadi tidak perlu decodeURIComponent lagi (itu bisa error kalau ada tanda %)
  var guestName = (params.get('to') || '').trim();
  if (guestName) {
    document.getElementById('guestName').textContent = guestName.slice(0, 80);
  }

  /* ============================================================
     2. MUSIC PLAYER
  ============================================================ */
  var music = document.getElementById('bgMusic');
  var musicBtn = document.getElementById('musicBtn');
  var iconPlay = document.getElementById('musicIconPlay');
  var iconPause = document.getElementById('musicIconPause');
  var isPlaying = false;

  function playMusic(){
    music.play().then(function(){
      isPlaying = true;
      musicBtn.classList.add('spin');
      iconPlay.style.display = 'none';
      iconPause.style.display = 'block';
    }).catch(function(){
      /* autoplay diblokir browser, tetap tampilkan tombol manual */
    });
  }
  function pauseMusic(){
    music.pause();
    isPlaying = false;
    musicBtn.classList.remove('spin');
    iconPlay.style.display = 'block';
    iconPause.style.display = 'none';
  }
  musicBtn.addEventListener('click', function(){
    if (isPlaying) { pauseMusic(); } else { playMusic(); }
  });

  /* ============================================================
     3. TOMBOL BUKA UNDANGAN
  ============================================================ */
  var opening = false;
  document.getElementById('openBtn').addEventListener('click', function(){
    if (opening) return;
    opening = true;
    playMusic();                                   // harus di dalam klik agar musik boleh autoplay

    var cover = document.getElementById('cover');
    function showInvitation(){
      document.body.classList.add('opened');
      window.scrollTo({ top: 0, behavior: 'instant' });
      cover.classList.remove('is-leaving');
      // Memberi tahu modul autoplay (bagian 13) bahwa undangan sudah terbuka
      document.dispatchEvent(new CustomEvent('invitation:opened'));
    }
    if (REDUCED_MOTION) { showInvitation(); return; }
    cover.classList.add('is-leaving');             // cover: fade out + scale 1.05 (700ms)
    setTimeout(showInvitation, 700);               // lalu undangan fade in
  });

  /* ============================================================
     4. COUNTDOWN -> 19 Desember 2026, 07:00:00 WIB (UTC+7)
  ============================================================ */
  var targetDate = new Date("2026-12-19T07:00:00+07:00").getTime();

  function updateCountdown(){
    var now = new Date().getTime();
    var distance = targetDate - now;

    if (distance < 0) {
      document.getElementById('cd-days').textContent = '00';
      document.getElementById('cd-hours').textContent = '00';
      document.getElementById('cd-mins').textContent = '00';
      document.getElementById('cd-secs').textContent = '00';
      return;
    }
    var days = Math.floor(distance / (1000*60*60*24));
    var hours = Math.floor((distance % (1000*60*60*24)) / (1000*60*60));
    var mins = Math.floor((distance % (1000*60*60)) / (1000*60));
    var secs = Math.floor((distance % (1000*60)) / 1000);

    document.getElementById('cd-days').textContent = String(days).padStart(2,'0');
    document.getElementById('cd-hours').textContent = String(hours).padStart(2,'0');
    document.getElementById('cd-mins').textContent = String(mins).padStart(2,'0');
    document.getElementById('cd-secs').textContent = String(secs).padStart(2,'0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ============================================================
     5. GALERI FOTO (grid) + LIGHTBOX dengan slide/swipe
  ============================================================ */
  var galleryScroll = document.getElementById('galleryScroll');
  var totalPhotos = 10;
  var photoSrcs = [];

  for (var i = 1; i <= totalPhotos; i++) {
    // Taruh 10 foto di folder images/galeri/ dengan nama foto1.jpg s/d foto10.jpg
    photoSrcs.push('images/galeri/foto' + i + '.jpg');
  }

  // 6 posisi bento: 1 foto utama (besar) + 2 di samping + 2 di bawah + 1 di pojok.
  // Sisa foto (ke-7 s/d ke-10) tidak tampil sebagai thumbnail, tapi tetap bisa
  // dilihat dengan menggeser (swipe) di dalam lightbox setelah foto ke-6.
  var bentoPositions = ['g-main', 'g-side1', 'g-side2', 'g-bottom1', 'g-bottom2', 'g-corner'];

  bentoPositions.forEach(function(posClass, idx){
    var src = photoSrcs[idx];
    var item = document.createElement('div');
    item.className = 'gallery-item reveal reveal-scale ' + posClass;
    item.style.transitionDelay = (idx * 100) + 'ms';   // muncul berurutan
    item.setAttribute('data-index', idx);

    var img = document.createElement('img');
    img.src = src;
    img.alt = 'Foto Prewedding ' + (idx + 1);
    img.loading = 'lazy';

    var overlay = document.createElement('div');
    overlay.className = 'g-overlay';
    overlay.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/><path d="M11 8v6M8 11h6"/></svg>';

    item.appendChild(img);
    item.appendChild(overlay);
    galleryScroll.appendChild(item);
  });

  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lbCounter = document.getElementById('lbCounter');
  var currentIndex = 0;
  var isAnimating = false;

  function updateCounter(){
    lbCounter.textContent = (currentIndex + 1) + ' / ' + photoSrcs.length;
  }

  function openLightbox(index){
    currentIndex = index;
    lightboxImg.style.transition = 'none';
    lightboxImg.style.transform = 'translateX(0)';
    lightboxImg.style.opacity = '1';
    lightboxImg.src = photoSrcs[currentIndex];
    updateCounter();
    lightbox.classList.add('show');
  }

  // dir: 1 = maju ke kanan (foto berikutnya), -1 = mundur (foto sebelumnya)
  function goToPhoto(dir){
    if (isAnimating || photoSrcs.length < 2) return;
    isAnimating = true;

    var exitX = dir === 1 ? -50 : 50;
    var enterX = dir === 1 ? 50 : -50;

    lightboxImg.style.transition = 'transform .25s ease, opacity .25s ease';
    lightboxImg.style.transform = 'translateX(' + exitX + 'px)';
    lightboxImg.style.opacity = '0';

    setTimeout(function(){
      currentIndex = (currentIndex + dir + photoSrcs.length) % photoSrcs.length;
      lightboxImg.src = photoSrcs[currentIndex];
      updateCounter();

      lightboxImg.style.transition = 'none';
      lightboxImg.style.transform = 'translateX(' + enterX + 'px)';
      lightboxImg.style.opacity = '0';

      void lightboxImg.offsetWidth; // paksa reflow

      lightboxImg.style.transition = 'transform .25s ease, opacity .25s ease';
      lightboxImg.style.transform = 'translateX(0)';
      lightboxImg.style.opacity = '1';

      isAnimating = false;
    }, 250);
  }

  galleryScroll.addEventListener('click', function(e){
    var item = e.target.closest('.gallery-item');
    if (!item) return;
    openLightbox(parseInt(item.getAttribute('data-index'), 10));
  });

  document.getElementById('lightboxClose').addEventListener('click', function(){
    lightbox.classList.remove('show');
  });
  document.getElementById('lbNext').addEventListener('click', function(){ goToPhoto(1); });
  document.getElementById('lbPrev').addEventListener('click', function(){ goToPhoto(-1); });
  lightbox.addEventListener('click', function(e){
    if (e.target === lightbox) lightbox.classList.remove('show');
  });

  // Navigasi keyboard (panah kiri/kanan, Esc)
  document.addEventListener('keydown', function(e){
    if (!lightbox.classList.contains('show')) return;
    if (e.key === 'ArrowRight') goToPhoto(1);
    if (e.key === 'ArrowLeft') goToPhoto(-1);
    if (e.key === 'Escape') lightbox.classList.remove('show');
  });

  // Swipe layar sentuh (geser foto seperti slide)
  var touchStartX = 0;
  var touchStartY = 0;
  lightboxImg.addEventListener('touchstart', function(e){
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  lightboxImg.addEventListener('touchend', function(e){
    var deltaX = e.changedTouches[0].clientX - touchStartX;
    var deltaY = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      goToPhoto(deltaX < 0 ? 1 : -1);
    }
  }, { passive: true });

  /* ============================================================
     6. RSVP FORM -> GOOGLE APPS SCRIPT (GOOGLE SHEETS)
  ============================================================ */
  // GANTI URL DI BAWAH INI DENGAN URL WEB APP GOOGLE APPS SCRIPT KAMU
  const scriptURL = 'https://script.google.com/macros/s/AKfycbxkI08fxFhxeeBrYOB3PZKtOQkq9GFjr5xDljtlzHa_U1kLNjETC_WCewl4siLy9ZWc/exec';

  var rsvpForm = document.getElementById('rsvpForm');
  var formStatus = document.getElementById('formStatus');
  var submitBtn = document.getElementById('rsvpSubmitBtn');

  // ---- JEDA ANTI-SPAM ----
  // Setelah mengirim, tombol dikunci sementara dan menampilkan hitung mundur.
  // Waktu terakhir kirim disimpan di perangkat, jadi me-refresh halaman tidak
  // melewati jeda. (Ini pembatas dari sisi pengunjung; untuk perlindungan
  // penuh dari bot, tambahkan juga pembatasan di Google Apps Script.)
  var RSVP_COOLDOWN_MS       = 60000;   // jeda setelah berhasil terkirim (60 detik)
  var RSVP_ERROR_COOLDOWN_MS = 5000;    // jeda singkat setelah gagal (5 detik)
  var RSVP_STORAGE_KEY       = 'rsvpCooldownUntil';
  var rsvpCooldownUntil = 0;
  var rsvpSending = false;
  var rsvpTimer = null;

  try { rsvpCooldownUntil = parseInt(localStorage.getItem(RSVP_STORAGE_KEY), 10) || 0; } catch (err) {}

  function setRsvpCooldown(ms, persist){
    rsvpCooldownUntil = Date.now() + ms;
    if (persist) { try { localStorage.setItem(RSVP_STORAGE_KEY, String(rsvpCooldownUntil)); } catch (err) {} }
    renderRsvpButton();
  }

  // Menampilkan status tombol: "Mengirim..." / "Tunggu N detik" / "Kirim Konfirmasi"
  function renderRsvpButton(){
    clearTimeout(rsvpTimer);
    if (rsvpSending) { submitBtn.disabled = true; submitBtn.textContent = 'Mengirim...'; return; }
    var remaining = rsvpCooldownUntil - Date.now();
    if (remaining > 0) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Tunggu ' + Math.ceil(remaining / 1000) + ' detik';
      rsvpTimer = setTimeout(renderRsvpButton, 250);
    } else {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Kirim Konfirmasi';
    }
  }
  renderRsvpButton();   // jika halaman dibuka ulang saat jeda masih berjalan

  // ---- BATAS & FILTER ISI FORM ----
  var RSVP_LIMITS   = { nameMax: 60, messageMax: 300 };   // jumlah karakter (samakan dengan maxlength di index.html)
  var BLOCK_LINKS   = true;                                // true = tolak pesan yang berisi tautan/link
  var BLOCKED_WORDS = [];                                  // isi sendiri kata yang ingin ditolak, contoh: ['kata1', 'kata2']
  var LINK_PATTERN  = /(https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(com|net|org|id|xyz|info|site|online|link)\b)/i;

  // Mengembalikan teks error, atau '' jika isi form aman
  function checkRsvp(name, message){
    if (!name || !message) return 'Nama dan ucapan tidak boleh kosong.';
    if (name.length > RSVP_LIMITS.nameMax) return 'Nama maksimal ' + RSVP_LIMITS.nameMax + ' karakter.';
    if (message.length > RSVP_LIMITS.messageMax) return 'Ucapan maksimal ' + RSVP_LIMITS.messageMax + ' karakter.';
    var all = (name + ' ' + message).toLowerCase();
    if (BLOCK_LINKS && LINK_PATTERN.test(all)) return 'Mohon tidak menyertakan tautan (link) pada nama atau ucapan.';
    for (var i = 0; i < BLOCKED_WORDS.length; i++) {
      if (BLOCKED_WORDS[i] && all.indexOf(String(BLOCKED_WORDS[i]).toLowerCase()) !== -1) {
        return 'Ucapan mengandung kata yang tidak diperbolehkan.';
      }
    }
    return '';
  }

  // Penghitung karakter di bawah kolom ucapan
  var msgInput = document.getElementById('rsvpMessage');
  var msgCount = document.getElementById('msgCount');
  function updateMsgCount(){ msgCount.textContent = msgInput.value.length + ' / ' + RSVP_LIMITS.messageMax; }
  msgInput.addEventListener('input', updateMsgCount);
  rsvpForm.addEventListener('reset', function(){ setTimeout(updateMsgCount, 0); });

  rsvpForm.addEventListener('submit', function(e){
    e.preventDefault();
    if (rsvpSending || Date.now() < rsvpCooldownUntil) return;   // cegah klik ganda / kirim beruntun

    // Rapikan spasi lalu periksa batas & filter (gagal di sini = tidak ada jeda, tidak dikirim)
    var formData = new FormData(rsvpForm);
    formData.set('nama', String(formData.get('nama') || '').trim());
    formData.set('pesan', String(formData.get('pesan') || '').trim());
    var problem = checkRsvp(formData.get('nama'), formData.get('pesan'));
    if (problem) {
      formStatus.textContent = problem;
      formStatus.className = 'error';
      formStatus.style.display = 'block';
      return;
    }

    rsvpSending = true;
    renderRsvpButton();
    formStatus.style.display = 'none';
    formStatus.className = '';

    fetch(scriptURL, { method: 'POST', body: formData })
      .then(function(response){ return response.json(); })
      .then(function(data){
        if (!data || data.result !== 'success') throw new Error('Ditolak server');   // Apps Script bisa menolak isi yang tidak valid
        formStatus.textContent = 'Terima kasih, konfirmasi Anda telah berhasil terkirim!';
        formStatus.className = 'success';

        // Tambahkan ucapan langsung ke Buku Tamu (tampilan lokal)
        addWishToLocalList(
          formData.get('nama'),
          formData.get('status'),
          formData.get('pesan')
        );

        rsvpForm.reset();
        setRsvpCooldown(RSVP_COOLDOWN_MS, true);        // berhasil: jeda penuh
      })
      .catch(function(error){
        formStatus.textContent = 'Maaf, terjadi kesalahan. Silakan coba lagi.';
        formStatus.className = 'error';
        console.error('RSVP submit error:', error);
        setRsvpCooldown(RSVP_ERROR_COOLDOWN_MS, false); // gagal: jeda singkat saja
      })
      .finally(function(){
        rsvpSending = false;
        renderRsvpButton();
        formStatus.style.display = 'block';
      });
  });

  /* ============================================================
     7. BUKU TAMU
     - renderWish(): menambahkan satu kartu ucapan ke daftar
     - addWishToLocalList(): dipanggil setelah RSVP berhasil dikirim
       supaya ucapan langsung muncul tanpa perlu reload
     - loadWishesFromSheet(): mengambil SELURUH ucapan dari semua
       tamu lewat endpoint GET (doGet) di Apps Script, dipanggil
       sekali saat halaman dimuat
  ============================================================ */
  var wishList = document.getElementById('wishList');
  var loadedWishesOnce = false;

  function clearEmptyState(){
    var empty = wishList.querySelector('.wish-empty');
    if (empty) empty.remove();
  }

  function renderWish(name, status, message, prepend){
    clearEmptyState();
    var item = document.createElement('div');
    item.className = 'wish-item';
    item.innerHTML =
      '<div class="wish-name">' + escapeHTML(name) + '</div>' +
      '<div class="wish-status">' + escapeHTML(status) + '</div>' +
      '<div class="wish-msg">' + escapeHTML(message) + '</div>';
    if (prepend) {
      wishList.insertBefore(item, wishList.firstChild);
    } else {
      wishList.appendChild(item);
    }
  }

  // Dipanggil setelah form RSVP berhasil terkirim (tampil instan, tanpa reload)
  function addWishToLocalList(name, status, message){
    renderWish(name, status, message, true);
  }

  function escapeHTML(str){
    var div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  // Ambil seluruh ucapan dari Google Sheet (via doGet pada Apps Script)
  function loadWishesFromSheet(){
    if (loadedWishesOnce) return;
    if (!scriptURL || scriptURL.indexOf('https://script.google.com') !=== -1) {
      // scriptURL belum diisi, lewati pemanggilan fetch
      return;
    }
    loadedWishesOnce = true;

    fetch(scriptURL, { method: 'GET' })
      .then(function(response){ return response.json(); })
      .then(function(wishes){
        if (!Array.isArray(wishes) || wishes.length === 0) return;
        wishList.innerHTML = ''; // kosongkan placeholder "belum ada ucapan"
        wishes.forEach(function(w){
          renderWish(w.nama, w.status, w.pesan, false);
        });
      })
      .catch(function(error){
        console.error('Gagal memuat buku tamu:', error);
        // Placeholder "belum ada ucapan" tetap tampil jika fetch gagal
      });
  }

  /* ============================================================
     8. SALIN NOMOR REKENING
  ============================================================ */
  document.querySelectorAll('.btn-copy').forEach(function(btn){
    btn.addEventListener('click', function(){
      var card = btn.closest('.gift-card');
      var numberEl = card ? card.querySelector('.gift-number') : null;
      var number = numberEl ? numberEl.textContent.replace(/\s/g,'') : '';
      var originalHTML = btn.innerHTML;

      function done(){
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 13l4 4L19 7"/></svg> Tersalin!';
        setTimeout(function(){ btn.innerHTML = originalHTML; }, 1800);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(number).then(done).catch(function(){
          fallbackCopy(number); done();
        });
      } else {
        fallbackCopy(number); done();
      }
    });
  });
  function fallbackCopy(text){
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch(err){}
    document.body.removeChild(ta);
  }

  /* ============================================================
     9. INIT: muat semua ucapan buku tamu saat halaman dibuka
  ============================================================ */
  loadWishesFromSheet()if (loadedWishesOnce) return;
  if (!scriptURL || !scriptURL.startsWith('https://script.google.com')) {
    console.warn('scriptURL belum valid, skip load wishes');
    return;
  }
  loadedWishesOnce = true;
  ...

  /* ============================================================
     10. REVEAL — IntersectionObserver
     Elemen ber-class .reveal / .reveal-words / .reveal-divider
     mendapat class .is-visible saat masuk layar (animasi ada di CSS).
  ============================================================ */
  var revealTargets = document.querySelectorAll('.reveal, .reveal-words, .reveal-divider');

  if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
    revealTargets.forEach(function(el){ el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach(function(el){ revealObserver.observe(el); });
  }

  /* ============================================================
     11. IKON INSTAGRAM — muncul saat foto disentuh (HP)
     Di desktop cukup :hover (diatur lewat CSS). Di HP, sentuhan
     pertama pada foto akan menampilkan ikon; sentuh ikon untuk
     membuka Instagram, atau sentuh di luar foto untuk menyembunyikannya.
  ============================================================ */
  document.querySelectorAll('.profile-photo').forEach(function(box){
    box.addEventListener('click', function(e){
      if (e.target.closest('.ig-badge')) return; // biarkan link IG bekerja normal
      box.classList.toggle('show-ig');
    });
  });
  document.addEventListener('click', function(e){
    document.querySelectorAll('.profile-photo.show-ig').forEach(function(box){
      if (!box.contains(e.target)) box.classList.remove('show-ig');
    });
  });

  /* ============================================================
     12. POPUP RAMAH TAMAH — muncul saat disentuh (HP)
     Di desktop cukup :hover (diatur lewat CSS). Di HP, sentuhan
     pertama pada kolom Pihak Pria/Wanita akan menampilkan popup
     waktu & tempat; sentuh di luar untuk menyembunyikannya lagi.
  ============================================================ */
  document.querySelectorAll('.rt-item').forEach(function(item){
    item.addEventListener('click', function(e){
      e.stopPropagation();
      var wasOpen = item.classList.contains('show-popup');
      document.querySelectorAll('.rt-item.show-popup').forEach(function(el){
        el.classList.remove('show-popup');
      });
      if (!wasOpen) item.classList.add('show-popup');
    });
  });
  document.addEventListener('click', function(e){
    if (!e.target.closest('.rt-item')) {
      document.querySelectorAll('.rt-item.show-popup').forEach(function(el){
        el.classList.remove('show-popup');
      });
    }
  });

  /* ============================================================
     13. AUTOPLAY (SCROLL OTOMATIS)
     - Mulai HANYA setelah "Buka Undangan" diklik (cover tidak ikut).
     - Berjalan section demi section sesuai AUTOPLAY_TIMELINE.
     - Setelah galeri, berhenti di awal section RSVP.
     - Jeda otomatis saat pengunjung scroll/sentuh sendiri.
     - Kontrol: Play / Pause / Stop + progress bar tipis di atas layar.
     Fungsi publik: startAutoScroll(), pauseAutoScroll(),
                    resumeAutoScroll(), stopAutoScroll()
  ============================================================ */

  // ---- KONFIGURASI (ubah angka di sini; satuan milidetik) ----
  // target  = elemen tujuan gulir (default: '#' + id)
  // extent  = elemen yang harus terlihat sampai bawah. Kalau lebih tinggi dari
  //           layar, halaman bergeser pelan selama durasi tampil (mis. profil 2 mempelai)
  var AUTOPLAY_TIMELINE = [
    { id: 'mempelai',    duration: 8000,  target: '#invitation', extent: '#mempelai' },
    { id: 'ramah-tamah', duration: 8000,  target: '#acara',      extent: '#ramah-tamah' },
    { id: 'akad',        duration: 9000 },
    { id: 'resepsi',     duration: 9000 },
    { id: 'lokasi',      duration: 8000 },
    { id: 'galeri',      duration: 12000 }
  ];
  var AUTOPLAY_END_TARGET = '#rsvp';   // autoplay berhenti di sini
  var AUTOPLAY_SCROLL_MS  = 1400;      // lama gulir halus antar section
  var AUTOPLAY_TOP_OFFSET = 12;        // jarak section dari tepi atas layar (px)

  var ap = { state: 'idle', idx: 0, phase: 'scroll', elapsed: 0,
             fromY: 0, toY: 0, driftBase: 0, drift: 0, lastTs: 0, raf: 0 };
  var apEl = {
    progress: document.getElementById('autoProgress'),
    bar:      document.querySelector('#autoProgress .ap-bar'),
    controls: document.getElementById('autoControls'),
    play:     document.getElementById('apPlay'),
    pause:    document.getElementById('apPause'),
    stop:     document.getElementById('apStop')
  };

  // ---- Utilitas posisi ----
  function apMaxY(){ return Math.max(0, document.documentElement.scrollHeight - window.innerHeight); }
  function apClamp(y){ return Math.max(0, Math.min(y, apMaxY())); }
  function apTopOf(sel){
    var el = document.querySelector(sel);
    if (!el) return null;
    return apClamp(el.getBoundingClientRect().top + window.scrollY - AUTOPLAY_TOP_OFFSET);
  }
  function apEase(p){ return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }  // ease in-out cubic

  // Posisi awal section k, dan posisi akhir "geseran pelan" selama durasi tampil
  function apLayout(k){
    var s = AUTOPLAY_TIMELINE[k];
    var targetSel = s.target || ('#' + s.id);
    var top = apTopOf(targetSel);
    var ext = document.querySelector(s.extent || targetSel);
    var driftEnd = top;
    if (top !== null && ext) {
      var bottom = ext.getBoundingClientRect().bottom + window.scrollY;
      driftEnd = apClamp(Math.max(top, bottom + 16 - window.innerHeight));
      if (driftEnd - top < 8) driftEnd = top;
    }
    return { top: top, driftEnd: driftEnd };
  }

  // ---- Fase: scroll -> dwell (tampil) -> scroll ... -> final (ke RSVP) ----
  function apBeginScroll(k){
    var lay = apLayout(k);
    if (lay.top === null) { apAdvance(k); return; }       // elemen tidak ada: lewati
    ap.idx = k; ap.phase = 'scroll'; ap.elapsed = 0;
    ap.fromY = window.scrollY; ap.toY = lay.top;
    if (Math.abs(ap.toY - ap.fromY) < 4) apBeginDwell(k); // sudah di posisi: langsung tampil
  }
  function apBeginDwell(k){
    var lay = apLayout(k);
    ap.idx = k; ap.phase = 'dwell'; ap.elapsed = 0;
    ap.driftBase = window.scrollY;
    ap.drift = Math.max(0, (lay.driftEnd || 0) - ap.driftBase);
    if (ap.drift < 8) ap.drift = 0;
  }
  function apAdvance(k){
    if (k + 1 < AUTOPLAY_TIMELINE.length) apBeginScroll(k + 1);
    else apBeginFinal();
  }
  function apBeginFinal(){
    var top = apTopOf(AUTOPLAY_END_TARGET);
    ap.idx = AUTOPLAY_TIMELINE.length; ap.phase = 'final'; ap.elapsed = 0;
    ap.fromY = window.scrollY; ap.toY = (top === null) ? window.scrollY : top;
    if (Math.abs(ap.toY - ap.fromY) < 4) apFinish();
  }
  function apFinish(){
    apSetState('finished');
    apUpdateProgress();
    setTimeout(function(){ if (ap.state === 'finished') apEl.progress.classList.remove('on'); }, 2500);
  }

  // ---- Loop animasi (satu jam internal, bisa di-pause tanpa "loncat") ----
  function apTick(ts){
    if (ap.state !== 'running') return;
    var dt = Math.min(ts - ap.lastTs, 100);   // dibatasi agar tidak loncat setelah tab tidak aktif
    ap.lastTs = ts;
    ap.elapsed += dt;

    if (ap.phase === 'scroll' || ap.phase === 'final') {
      var p = Math.min(ap.elapsed / AUTOPLAY_SCROLL_MS, 1);
      window.scrollTo({ top: ap.fromY + (ap.toY - ap.fromY) * apEase(p), behavior: 'instant' });
      if (p >= 1) {
        if (ap.phase === 'final') apFinish(); else apBeginDwell(ap.idx);
      }
    } else if (ap.phase === 'dwell') {
      var dur = AUTOPLAY_TIMELINE[ap.idx].duration;
      if (ap.drift) {
        // geser pelan, dengan jeda singkat di awal & akhir agar nyaman dibaca
        var q = Math.min(Math.max((ap.elapsed / dur - 0.12) / 0.76, 0), 1);
        window.scrollTo({ top: ap.driftBase + ap.drift * q, behavior: 'instant' });
      }
      if (ap.elapsed >= dur) apAdvance(ap.idx);
    }

    apUpdateProgress();
    if (ap.state === 'running') ap.raf = requestAnimationFrame(apTick);
  }

  // ---- Progress bar (scaleX = GPU-friendly) ----
  function apStepScrollMs(k){ return k === 0 ? 0 : AUTOPLAY_SCROLL_MS; }
  function apTotalMs(){
    var t = AUTOPLAY_SCROLL_MS;   // gulir terakhir ke RSVP
    AUTOPLAY_TIMELINE.forEach(function(s, k){ t += apStepScrollMs(k) + s.duration; });
    return t;
  }
  function apElapsedMs(){
    var t = 0, n = AUTOPLAY_TIMELINE.length;
    for (var k = 0; k < ap.idx && k < n; k++) t += apStepScrollMs(k) + AUTOPLAY_TIMELINE[k].duration;
    if (ap.phase === 'scroll') t += Math.min(ap.elapsed, apStepScrollMs(ap.idx));
    else if (ap.phase === 'dwell') t += apStepScrollMs(ap.idx) + Math.min(ap.elapsed, AUTOPLAY_TIMELINE[ap.idx].duration);
    else if (ap.phase === 'final') t += Math.min(ap.elapsed, AUTOPLAY_SCROLL_MS);
    return t;
  }
  function apUpdateProgress(){
    var p = (ap.state === 'finished') ? 1 : Math.min(apElapsedMs() / apTotalMs(), 1);
    apEl.bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }

  // ---- Status & tampilan tombol ----
  function apSetState(s){
    ap.state = s;
    apEl.controls.setAttribute('data-state', s);
    apEl.play.hidden  = (s === 'running');
    apEl.pause.hidden = (s !== 'running');
    apEl.stop.hidden  = (s === 'idle' || s === 'finished');
    apEl.play.setAttribute('aria-label', s === 'paused' ? 'Lanjutkan scroll otomatis' : 'Putar scroll otomatis');
    apEl.progress.classList.toggle('on', s === 'running' || s === 'paused' || s === 'finished');
  }

  // Saat dilanjutkan: tentukan posisi terbaik dari tempat pengunjung berada sekarang
  function apResync(){
    var y = window.scrollY, n = AUTOPLAY_TIMELINE.length, inside = -1, next = -1;
    for (var k = 0; k < n; k++) {
      var lay = apLayout(k);
      if (lay.top === null) continue;
      if (y >= lay.top - 4 && y <= lay.driftEnd + 4) inside = k;   // sedang di dalam section k
      if (next === -1 && lay.top > y + 4) next = k;                // section berikutnya di depan
    }
    if (inside !== -1) { apBeginDwell(inside); return; }
    if (next !== -1)   { apBeginScroll(next); return; }
    var end = apTopOf(AUTOPLAY_END_TARGET);
    if (end !== null && y >= end - window.innerHeight * 0.3) apBeginScroll(0);   // sudah lewat RSVP: ulang dari awal
    else apBeginFinal();
  }

  // ---- Fungsi publik ----
  function startAutoScroll(){
    if (REDUCED_MOTION || !document.body.classList.contains('opened')) return;
    cancelAnimationFrame(ap.raf);
    apSetState('running');
    ap.lastTs = performance.now();
    apBeginScroll(0);
    apUpdateProgress();
    ap.raf = requestAnimationFrame(apTick);
  }
  function pauseAutoScroll(){
    if (ap.state !== 'running') return;
    cancelAnimationFrame(ap.raf);
    apSetState('paused');
  }
  function resumeAutoScroll(){
    if (REDUCED_MOTION) return;
    if (ap.state === 'idle' || ap.state === 'finished') { startAutoScroll(); return; }
    if (ap.state !== 'paused') return;
    apResync();
    apSetState('running');
    ap.lastTs = performance.now();
    ap.raf = requestAnimationFrame(apTick);
  }
  function stopAutoScroll(){
    cancelAnimationFrame(ap.raf);
    ap.idx = 0; ap.phase = 'scroll'; ap.elapsed = 0;
    apEl.bar.style.transform = 'scaleX(0)';
    apSetState('idle');
  }
  window.startAutoScroll = startAutoScroll;
  window.pauseAutoScroll = pauseAutoScroll;
  window.resumeAutoScroll = resumeAutoScroll;
  window.stopAutoScroll = stopAutoScroll;

  // ---- Tombol kontrol ----
  apEl.play.addEventListener('click', resumeAutoScroll);
  apEl.pause.addEventListener('click', pauseAutoScroll);
  apEl.stop.addEventListener('click', stopAutoScroll);

  // ---- Jeda otomatis saat pengunjung scroll / sentuh / klik / tekan tombol sendiri ----
  ['wheel', 'touchstart', 'mousedown', 'keydown'].forEach(function(ev){
    window.addEventListener(ev, function(e){
      if (ap.state !== 'running') return;
      if (e.target.closest && e.target.closest('#autoControls, #musicBtn')) return;   // tombol kontrol tidak ikut memicu jeda
      pauseAutoScroll();
    }, { passive: true });
  });

  // ---- Mulai otomatis setelah "Buka Undangan" ----
  apSetState('idle');
  //document.addEventListener('invitation:opened', startAutoScroll);

  /* ============================================================
     14. PARALLAX BACKGROUND
     Lapisan tekstur kertas bergerak sedikit lebih lambat dari konten
     (selisih = PARALLAX.rate). Hanya memakai transform.
  ============================================================ */
  (function(){
    var inner = document.querySelector('.bg-layer-inner');
    if (!inner) return;
    var rate = (REDUCED_MOTION || !PARALLAX.enabled) ? 0 : PARALLAX.rate;   // rate 0 = ikut scroll biasa
    var ticking = false;
    function update(){
      ticking = false;
      var y = -((window.scrollY * (1 - rate)) % PARALLAX.tileHeight);
      inner.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
    }
    window.addEventListener('scroll', function(){
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();

})();
