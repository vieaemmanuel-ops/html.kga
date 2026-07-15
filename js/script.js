/* =====================================================
   ONG KGA — DROIT À LA VIE
   Script principal (vanilla JS, sans dépendance)
   ===================================================== */
document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Année dynamique du footer ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Menu mobile ---------- */
  var navToggle = document.getElementById('navToggle');
  var navList = document.getElementById('navList');
  if (navToggle && navList) {
    navToggle.addEventListener('click', function () {
      var isOpen = navList.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    navList.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        navList.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Scrollspy (lien actif du menu) ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  function updateActiveLink() {
    var scrollPos = window.scrollY + 140;
    var current = sections[0];
    sections.forEach(function (sec) {
      if (sec.offsetTop <= scrollPos) current = sec;
    });
    navLinks.forEach(function (link) {
      link.classList.remove('active');
      if (current && link.getAttribute('href') === '#' + current.id) {
        link.classList.add('active');
      }
    });
  }
  window.addEventListener('scroll', throttle(updateActiveLink, 120));
  updateActiveLink();

  /* ---------- Bouton retour en haut ---------- */
  var backToTop = document.getElementById('backToTop');
  function toggleBackToTop() {
    if (window.scrollY > 500) backToTop.classList.add('show');
    else backToTop.classList.remove('show');
  }
  window.addEventListener('scroll', throttle(toggleBackToTop, 150));
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Utilitaire throttle ---------- */
  function throttle(fn, wait) {
    var last = 0;
    return function () {
      var now = Date.now();
      if (now - last >= wait) { last = now; fn(); }
    };
  }

  /* ---------- Reveal au scroll (IntersectionObserver) ---------- */
  var revealTargets = document.querySelectorAll('.reveal, .pulse-divider');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18 });
    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* =====================================================
     CHIFFRES CLÉS — compteurs animés
     ===================================================== */
  var statNumbers = document.querySelectorAll('.stat-number');
  function animateCount(el) {
    var target = parseInt(el.dataset.count, 10) || 0;
    var duration = 1600;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString('fr-FR');
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString('fr-FR');
    }
    requestAnimationFrame(step);
  }
  if (statNumbers.length) {
    if ('IntersectionObserver' in window) {
      var statsIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { animateCount(entry.target); statsIO.unobserve(entry.target); }
        });
      }, { threshold: 0.6 });
      statNumbers.forEach(function (el) { statsIO.observe(el); });
    } else {
      statNumbers.forEach(animateCount);
    }
  }

  /* =====================================================
     SLIDER ACCUEIL (3 photos + phrases successives)
     ===================================================== */
  var heroSlides = document.querySelectorAll('.hero-slider .slide');
  var heroDotsWrap = document.getElementById('heroDots');
  var heroIndex = 0;

  heroSlides.forEach(function (_, i) {
    var dot = document.createElement('button');
    if (i === 0) dot.classList.add('active');
    dot.setAttribute('aria-label', 'Aller à la diapositive ' + (i + 1));
    dot.addEventListener('click', function () { goToHero(i); });
    heroDotsWrap.appendChild(dot);
  });

  function goToHero(i) {
    heroSlides.forEach(function (s) { s.classList.remove('active'); });
    heroDotsWrap.querySelectorAll('button').forEach(function (d) { d.classList.remove('active'); });
    heroSlides[i].classList.add('active');
    heroDotsWrap.querySelectorAll('button')[i].classList.add('active');
    heroIndex = i;
  }

  var heroTimer = setInterval(function () {
    goToHero((heroIndex + 1) % heroSlides.length);
  }, 5500);

  /* =====================================================
     SLIDER "ONG KGA" — texte + photo synchronisés
     ===================================================== */
  var ongSlidesText = document.querySelectorAll('.ongkga-slide');
  var ongPhotos = document.querySelectorAll('.ongkga-photo');
  var ongDotsWrap = document.getElementById('ongkgaDots');
  var ongIndex = 0;

  ongSlidesText.forEach(function (_, i) {
    var dot = document.createElement('button');
    if (i === 0) dot.classList.add('active');
    dot.setAttribute('aria-label', 'Section ' + (i + 1));
    dot.addEventListener('click', function () { goToOng(i); });
    ongDotsWrap.appendChild(dot);
  });

  function goToOng(i) {
    ongSlidesText.forEach(function (s) { s.classList.remove('active'); });
    ongPhotos.forEach(function (p) { p.classList.remove('active'); });
    ongDotsWrap.querySelectorAll('button').forEach(function (d) { d.classList.remove('active'); });
    ongSlidesText[i].classList.add('active');
    ongPhotos[i].classList.add('active');
    ongDotsWrap.querySelectorAll('button')[i].classList.add('active');
    ongIndex = i;
  }

  var ongTimer = setInterval(function () {
    goToOng((ongIndex + 1) % ongSlidesText.length);
  }, 4500);

  /* =====================================================
     SLIDER HISTORIQUE — photos du président défilant seules
     ===================================================== */
  var presidentPhotos = document.querySelectorAll('.historique-photo');
  if (presidentPhotos.length) {
    var presIndex = 0;
    setInterval(function () {
      presidentPhotos[presIndex].classList.remove('active');
      presIndex = (presIndex + 1) % presidentPhotos.length;
      presidentPhotos[presIndex].classList.add('active');
    }, 4000);
  }

  /* =====================================================
     GALERIE — onglets par année + génération dynamique
     ===================================================== */
  // Les légendes/vidéos par année viennent du contenu géré en admin (js/content-data.js)
  // si disponible ; sinon, on retombe sur un jeu de données par défaut.
  var galleryData = window.KGAGalleryData || {
    2024: {
      captions: [
        'Distribution de kits — Lomé', 'Campagne de vaccination — Kara', 'Journée de la Femme — Lomé',
        'Kits scolaires — Sokodé', 'Sensibilisation VIH — Kpalimé', 'Caravane médicale — Dapaong',
        'Journée de l\'Enfant — Lomé', 'Collecte de dons — Atakpamé'
      ],
      videos: [
        'Bilan des actions 2024', 'Campagne de vaccination', 'Rentrée scolaire solidaire', 'Portrait de bénévole',
        'Journée droits humains', 'Caravane médicale', 'Distribution de vivres', 'Message du Président'
      ]
    },
    2025: {
      captions: [
        'Formation des jeunes leaders', 'Journée mondiale de l\'alimentation', 'Distribution médicale — Kara',
        'Sensibilisation aux droits humains', 'Fête de fin d\'année', 'Atelier autonomisation des femmes',
        'Réhabilitation d\'un centre de santé', 'Don de matériel scolaire'
      ],
      videos: [
        'Bilan des actions 2025', 'Interview d\'une bénéficiaire', 'Atelier de sensibilisation', 'Reportage terrain — Savanes',
        'Formation des bénévoles', 'Campagne d\'urgence', 'Cérémonie de clôture', 'Portrait d\'un partenaire'
      ]
    },
    2026: {
      captions: [
        'Journée mondiale du Droit à la Vie', 'Campagne de vaccination — Maritime', 'Distribution de vivres — Lomé',
        'Formation des coordinateurs régionaux', 'Sensibilisation scolaire', 'Action d\'urgence inondations',
        'Rencontre des partenaires', 'Collecte de fonds annuelle'
      ],
      videos: [
        'Lancement des activités 2026', 'Campagne de vaccination', 'Reportage — région Kara', 'Interview du Président',
        'Journée du Droit à la Vie', 'Action humanitaire d\'urgence', 'Rencontre des partenaires', 'Merci à nos donateurs'
      ]
    }
  };

  var galleryPhotosWrap = document.getElementById('galleryPhotos');
  var galleryVideosWrap = document.getElementById('galleryVideos');
  var galleryTabs = document.querySelectorAll('.gallery-tab');

  function renderGallery(year) {
    var data = galleryData[year];
    if (!data) return;
    var captions = data.captions || [];
    var photoSrcs = data.photos || [];

    galleryPhotosWrap.innerHTML = '';
    (photoSrcs.length ? photoSrcs : captions).forEach(function (_, i) {
      var n = i + 1;
      var src = photoSrcs[i] || ('images/galerie/' + year + '/photo-' + n + '.jpg');
      var caption = captions[i] || ('Photo ' + n + ' — ' + year);
      var item = document.createElement('div');
      item.className = 'gallery-item reveal in-view';
      item.innerHTML =
        '<img src="' + src + '" alt="' + caption + '" loading="lazy">' +
        '<p class="gallery-item-caption">' + caption + '</p>';
      galleryPhotosWrap.appendChild(item);
    });

    var videosHtml = '';
    // dupliqué une fois pour un défilement continu et fluide
    for (var loop = 0; loop < 2; loop++) {
      data.videos.forEach(function (caption, i) {
        var n = i + 1;
        videosHtml +=
          '<div class="video-item">' +
            '<img src="images/galerie/' + year + '/video-' + n + '.jpg" alt="' + caption + '" loading="lazy">' +
            '<span class="play-icon"><i class="fa-solid fa-play"></i></span>' +
            '<p class="video-item-caption">' + caption + '</p>' +
          '</div>';
      });
    }
    galleryVideosWrap.innerHTML = videosHtml;
  }

  galleryTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      galleryTabs.forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      renderGallery(tab.dataset.year);
    });
  });

  renderGallery('2024');

  /* =====================================================
     FORMULAIRE DE CONTACT — validation simple
     ===================================================== */
  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;
      ['cf-name', 'cf-email', 'cf-subject', 'cf-message'].forEach(function (id) {
        var field = document.getElementById(id);
        var group = field.closest('.form-group');
        var ok = field.value.trim() !== '';
        if (id === 'cf-email' && ok) {
          ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
        }
        group.classList.toggle('invalid', !ok);
        if (!ok) valid = false;
      });

      var successEl = document.getElementById('formSuccess');
      if (valid) {
        if (window.KGAMessages) {
          KGAMessages.add({
            name: document.getElementById('cf-name').value.trim(),
            email: document.getElementById('cf-email').value.trim(),
            phone: document.getElementById('cf-phone').value.trim(),
            subject: document.getElementById('cf-subject').value.trim(),
            message: document.getElementById('cf-message').value.trim()
          });
        }
        successEl.classList.add('show');
        contactForm.reset();
        setTimeout(function () { successEl.classList.remove('show'); }, 6000);
      } else {
        successEl.classList.remove('show');
      }
    });
  }

  /* =====================================================
     FORMULAIRE DE DON
     ===================================================== */
  var donAmountButtons = document.querySelectorAll('.don-amount');
  var donCustomInput = document.getElementById('don-custom');
  var donSelected = document.getElementById('donSelected');
  var currentDonAmount = 0;

  donAmountButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      donAmountButtons.forEach(function (b) { b.classList.remove('selected'); });
      btn.classList.add('selected');
      currentDonAmount = parseInt(btn.dataset.amount, 10);
      donCustomInput.value = '';
      donSelected.textContent = currentDonAmount.toLocaleString('fr-FR');
    });
  });

  if (donCustomInput) {
    donCustomInput.addEventListener('input', function () {
      donAmountButtons.forEach(function (b) { b.classList.remove('selected'); });
      currentDonAmount = parseInt(donCustomInput.value, 10) || 0;
      donSelected.textContent = currentDonAmount.toLocaleString('fr-FR');
    });
  }

  var donForm = document.getElementById('donForm');
  if (donForm) {
    donForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var donSuccess = document.getElementById('donSuccess');
      if (currentDonAmount > 0) {
        donSuccess.classList.add('show');
        setTimeout(function () { donSuccess.classList.remove('show'); }, 6000);
      } else {
        alert('Veuillez sélectionner ou saisir un montant avant de confirmer votre don.');
      }
    });
  }

});
