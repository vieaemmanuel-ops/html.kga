/* =========================================================
   ONG KGA — site-content.js
   Injecte dans le HTML public le contenu géré depuis l'espace
   d'administration (js/content-data.js + localStorage).
   Ce script doit être chargé AVANT js/script.js.
   ========================================================= */
document.addEventListener('DOMContentLoaded', function () {
  if (!window.KGAContent) return;
  var content = KGAContent.getContent();
  var esc = function (s) { return (s == null ? '' : String(s)); };

  /* ---------- Informations générales ---------- */
  (function renderGeneral() {
    var s = content.site;
    document.querySelectorAll('.brand-logo img, .footer-brand img').forEach(function (img) { img.src = s.logo; });
    var line1 = document.querySelector('.brand-text .line-1');
    var line2 = document.querySelector('.brand-text .line-2');
    var line3 = document.querySelector('.brand-text .line-3');
    if (line1) line1.textContent = s.orgName;
    if (line2) line2.textContent = s.addressShort;
    if (line3) line3.textContent = s.recepisse;
    var phoneLink = document.querySelector('.topbar-phone');
    if (phoneLink) { phoneLink.href = 'tel:' + s.phone.replace(/\s+/g, ''); phoneLink.innerHTML = '<i class="fa-solid fa-phone"></i>' + esc(s.phone); }
    var slogan = document.querySelector('.badge-slogan');
    if (slogan) slogan.innerHTML = s.slogan;
    document.title = s.orgName + ' — Droit à la Vie';

    var track = document.querySelector('.marquee-track');
    if (track && s.marquee && s.marquee.length) {
      var items = s.marquee.concat(s.marquee); // doublé pour un défilement continu
      track.innerHTML = items.map(function (m) { return '<span>' + m + '</span>'; }).join('\n');
    }
  })();

  /* ---------- Accueil / Hero ---------- */
  (function renderHero() {
    var slides = document.querySelectorAll('.hero-slider .slide');
    content.hero.slides.forEach(function (data, i) {
      var slide = slides[i];
      if (!slide) return;
      slide.style.backgroundImage = "url('" + data.image + "')";
      var eyebrow = slide.querySelector('.eyebrow');
      var title = slide.querySelector('h1');
      var text = slide.querySelector('p');
      if (eyebrow) eyebrow.textContent = data.eyebrow;
      if (title) title.textContent = data.title;
      if (text) text.textContent = data.text;
    });
  })();

  /* ---------- Historique ---------- */
  (function renderHistorique() {
    var h = content.historique;
    var photos = document.querySelectorAll('.historique-photo');
    h.photos.forEach(function (src, i) { if (photos[i]) photos[i].src = src; });
    var name = document.querySelector('.historique-name');
    var role = document.querySelector('.historique-role');
    if (name) name.textContent = h.name;
    if (role) role.textContent = h.role;
    var paras = document.querySelectorAll('#historique .split-text p');
    h.paragraphs.forEach(function (txt, i) { if (paras[i]) paras[i].textContent = txt; });
  })();

  /* ---------- ONG KGA (mission / vision / valeurs) ---------- */
  (function renderOngkga() {
    var o = content.ongkga;
    var slideEls = document.querySelectorAll('.ongkga-slide');
    o.slides.forEach(function (data, i) {
      var el = slideEls[i]; if (!el) return;
      var h2 = el.querySelector('h2'); var p = el.querySelector('p');
      if (h2) h2.textContent = data.title;
      if (p) p.textContent = data.text;
    });
    var photos = document.querySelectorAll('.ongkga-photo');
    o.photos.forEach(function (src, i) { if (photos[i]) photos[i].src = src; });
  })();

  /* ---------- Domaines d'activités ---------- */
  (function renderDomaines() {
    var grid = document.querySelector('.domaines-grid');
    if (!grid) return;
    grid.innerHTML = content.domaines.map(function (d) {
      return '<div class="domaine-card reveal">' +
        '<div class="domaine-img"><img src="' + d.image + '" alt="' + esc(d.title) + '"></div>' +
        '<div class="domaine-body"><i class="fa-solid ' + esc(d.icon) + '"></i><h3>' + esc(d.title) + '</h3><p>' + esc(d.text) + '</p></div>' +
        '</div>';
    }).join('');
  })();

  /* ---------- Calendrier des activités ---------- */
  (function renderActivites() {
    var tbody = document.querySelector('.calendar-table tbody');
    if (!tbody) return;
    tbody.innerHTML = content.activites.map(function (a) {
      return '<tr><td>' + esc(a.date) + '</td><td>' + esc(a.activite) + '</td><td>' + esc(a.lieu) +
        '</td><td><span class="status ' + esc(a.classe) + '">' + esc(a.statut) + '</span></td></tr>';
    }).join('');
  })();

  /* ---------- Bureau exécutif ---------- */
  (function renderBureau() {
    var orgchart = document.querySelector('.orgchart');
    if (!orgchart) return;
    var b = content.bureau;
    function card(m) {
      return '<div class="org-card reveal"><img src="' + m.image + '" alt="' + esc(m.name) +
        '" onerror="this.src=\'images/avatar-placeholder.svg\'"><p class="org-name">' + esc(m.name) + '</p><p class="org-role">' + esc(m.role) + '</p></div>';
    }
    orgchart.innerHTML =
      '<div class="org-tier tier-1">' + card(b.president) + '</div>' +
      '<div class="org-tier tier-2">' + b.tier2.map(card).join('') + '</div>' +
      '<div class="org-tier tier-3">' + b.tier3.map(card).join('') + '</div>' +
      '<div class="org-tier tier-4">' + b.tier4.map(card).join('') + '</div>';
  })();

  /* ---------- Partenaires ---------- */
  (function renderPartenaires() {
    var track = document.querySelector('.partners-track');
    if (!track) return;
    var doubled = content.partenaires.concat(content.partenaires);
    track.innerHTML = doubled.map(function (src, i) { return '<img src="' + src + '" alt="Partenaire ' + ((i % content.partenaires.length) + 1) + '">'; }).join('');
  })();

  /* ---------- Témoignages ---------- */
  (function renderTemoignages() {
    var grid = document.querySelector('.temoignages-grid');
    if (!grid) return;
    grid.innerHTML = content.temoignages.map(function (t) {
      return '<div class="temoignage-card reveal"><img src="' + t.image + '" alt="Témoignage">' +
        '<div class="temoignage-text"><i class="fa-solid fa-quote-left quote-icon"></i><p>' + esc(t.text) +
        '</p><p class="temoignage-name">' + esc(t.name) + '</p></div></div>';
    }).join('');
  })();

  /* ---------- Contact ---------- */
  (function renderContact() {
    var c = content.contact;
    var list = document.querySelector('.contact-list');
    if (!list) return;
    list.innerHTML =
      '<li><i class="fa-solid fa-location-dot"></i> ' + esc(c.address) + '</li>' +
      '<li><i class="fa-solid fa-phone"></i> ' + c.phones.filter(Boolean).join(' / ') + '</li>' +
      '<li><i class="fa-solid fa-envelope"></i> ' + esc(c.email) + '</li>' +
      '<li><i class="fa-solid fa-clock"></i> ' + esc(c.hours) + '</li>';
  })();

  /* ---------- Faire un don — moyens alternatifs ---------- */
  (function renderDon() {
    var d = content.don;
    var cards = document.querySelectorAll('.don-methods .method-card');
    var data = [
      { icon: 'fa-mobile-screen-button', title: d.mobileTitle, detail: d.mobileDetail },
      { icon: 'fa-building-columns', title: d.ribTitle, detail: d.ribDetail },
      { icon: 'fa-box-open', title: d.natureTitle, detail: d.natureDetail }
    ];
    cards.forEach(function (card, i) {
      if (!data[i]) return;
      var title = card.querySelector('.method-title');
      var detail = card.querySelector('.method-detail');
      if (title) title.textContent = data[i].title;
      if (detail) detail.textContent = data[i].detail;
    });
  })();

  /* Rend la galerie et le formulaire de contact disponibles pour script.js */
  window.KGAGalleryData = content.gallery;
});
