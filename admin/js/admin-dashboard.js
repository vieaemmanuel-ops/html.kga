/* =========================================================
   ONG KGA — admin-dashboard.js
   ========================================================= */
(async function () {

  /* ---------- garde d'authentification ---------- */
  const session = KGASession.get();
  if (!session) { window.location.href = 'login.html'; return; }
  await KGAUsers.ensureSeeded();
  const me = KGAUsers.getAll().find(u => u.id === session.id);
  if (!me) { KGASession.clear(); window.location.href = 'login.html'; return; }

  const isAdmin = me.role === 'administrateur';
  const isReadOnly = me.role === 'utilisateur';

  document.getElementById('sideUserName').textContent = me.name;
  document.getElementById('sideUserRole').textContent = KGAUsers.ROLES[me.role].label;
  if (!isAdmin) document.querySelector('[data-tab="utilisateurs"]').style.display = 'none';
  if (isReadOnly) document.getElementById('readonlyBanner').style.display = 'flex';

  document.getElementById('logoutBtn').addEventListener('click', () => {
    KGASession.clear();
    window.location.href = 'login.html';
  });

  /* ---------- contenu du site (copie de travail) ---------- */
  let content = KGAContent.getContent();

  /* ---------- utilitaires ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => (s == null ? '' : String(s));

  function toast(msg) {
    const t = document.getElementById('toast');
    document.getElementById('toastMsg').textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 3200);
  }

  function fileToDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function saveSection(section) {
    KGAContent.saveContent(content);
    toast('Modifications enregistrées ✓');
  }

  /* ---------- navigation entre onglets ---------- */
  const tabButtons = $$('#sideNav button');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      $$('.tab-panel').forEach(p => p.classList.remove('active'));
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
      if (btn.dataset.tab === 'apercu') renderStats();
      if (btn.dataset.tab === 'utilisateurs') renderUsers();
      if (btn.dataset.tab === 'messages') renderMessages();
    });
  });

  /* =========================================================
     TABLEAU DE BORD — statistiques
     ========================================================= */
  function renderStats() {
    const users = KGAUsers.getAll();
    const messages = KGAMessages.getAll();
    const grid = document.getElementById('statsGrid');
    grid.innerHTML = `
      <div class="stat-card"><i class="fa-solid fa-users"></i><div class="num">${users.length}</div><div class="label">Comptes utilisateurs</div></div>
      <div class="stat-card"><i class="fa-solid fa-envelope"></i><div class="num">${messages.length}</div><div class="label">Messages reçus</div></div>
      <div class="stat-card"><i class="fa-solid fa-layer-group"></i><div class="num">${content.domaines.length}</div><div class="label">Domaines d'activités</div></div>
      <div class="stat-card"><i class="fa-solid fa-sitemap"></i><div class="num">${1 + content.bureau.tier2.length + content.bureau.tier3.length + content.bureau.tier4.length}</div><div class="label">Membres du bureau</div></div>`;
  }
  renderStats();

  /* =========================================================
     UTILISATEURS
     ========================================================= */
  function renderUsers() {
    if (!isAdmin) return;
    const users = KGAUsers.getAll();
    document.getElementById('usersTableBody').innerHTML = users.map(u => `
      <tr>
        <td>${esc(u.name)}</td>
        <td>${esc(u.username)}</td>
        <td><span class="role-badge ${u.role}">${KGAUsers.ROLES[u.role].label}</span></td>
        <td>${new Date(u.createdAt).toLocaleDateString('fr-FR')}</td>
        <td class="row-actions">
          <select class="role-select" data-id="${u.id}" ${u.id === me.id ? 'disabled title="Vous ne pouvez pas changer votre propre rôle"' : ''}>
            ${Object.entries(KGAUsers.ROLES).map(([k, v]) => `<option value="${k}" ${k === u.role ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
          <button class="icon-btn danger delete-user" data-id="${u.id}" ${u.id === me.id ? 'disabled title="Vous ne pouvez pas supprimer votre propre compte"' : ''}><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr>`).join('');

    $$('.role-select').forEach(sel => sel.addEventListener('change', async () => {
      await KGAUsers.updateUser(sel.dataset.id, { role: sel.value });
      toast('Rôle mis à jour ✓');
      renderUsers();
    }));
    $$('.delete-user').forEach(btn => btn.addEventListener('click', () => {
      if (btn.disabled) return;
      if (confirm('Supprimer définitivement ce compte utilisateur ?')) {
        KGAUsers.deleteUser(btn.dataset.id);
        toast('Utilisateur supprimé');
        renderUsers();
      }
    }));
  }
  renderUsers();

  const addUserForm = document.getElementById('addUserForm');
  if (addUserForm) addUserForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('addUserError');
    errorEl.style.display = 'none';
    const name = $('#nu-name').value.trim();
    const username = $('#nu-username').value.trim();
    const email = $('#nu-email').value.trim();
    const role = $('#nu-role').value;
    const password = $('#nu-password').value;
    const password2 = $('#nu-password2').value;
    if (password !== password2) {
      errorEl.textContent = 'Les deux mots de passe ne correspondent pas.';
      errorEl.style.display = 'block';
      return;
    }
    try {
      await KGAUsers.addUser({ name, username, email, role, password });
      addUserForm.reset();
      toast('Utilisateur créé ✓');
      renderUsers();
      renderStats();
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.style.display = 'block';
    }
  });

  /* =========================================================
     INFORMATIONS GÉNÉRALES
     ========================================================= */
  function renderGeneral() {
    const s = content.site;
    const el = document.getElementById('panel-general');
    el.innerHTML = `
      <div class="thumb-row">
        <img id="gen-logo-preview" src="${s.logo}" alt="Logo">
        <div><label style="font-size:.82rem;font-weight:700">Logo de l'ONG</label><br>
        <input type="file" id="gen-logo-file" accept="image/*"></div>
      </div>
      <div class="grid-2">
        <div class="form-field"><label>Nom de l'organisation</label><input type="text" id="gen-orgName" value="${esc(s.orgName)}"></div>
        <div class="form-field"><label>Téléphone (topbar)</label><input type="text" id="gen-phone" value="${esc(s.phone)}"></div>
        <div class="form-field"><label>Adresse courte</label><input type="text" id="gen-address" value="${esc(s.addressShort)}"></div>
        <div class="form-field"><label>N° Récépissé</label><input type="text" id="gen-recepisse" value="${esc(s.recepisse)}"></div>
      </div>
      <div class="form-field"><label>Slogan (badge flottant)</label><input type="text" id="gen-slogan" value="${esc(s.slogan)}"></div>
      <h3 style="margin-top:20px">Bandeau d'annonces défilant</h3>
      <div id="gen-marquee"></div>
      <button class="btn btn-ghost btn-sm" id="gen-add-marquee" type="button"><i class="fa-solid fa-plus"></i> Ajouter une annonce</button>
    `;
    function renderMarquee() {
      $('#gen-marquee').innerHTML = s.marquee.map((m, i) => `
        <div class="thumb-row"><input type="text" data-i="${i}" class="marquee-input" value="${esc(m)}" style="flex:1;padding:9px 12px;border:1px solid #E1DCCE;border-radius:8px">
        <button type="button" class="icon-btn danger marquee-remove" data-i="${i}"><i class="fa-solid fa-xmark"></i></button></div>`).join('');
      $$('.marquee-input').forEach(inp => inp.addEventListener('input', () => s.marquee[+inp.dataset.i] = inp.value));
      $$('.marquee-remove').forEach(btn => btn.addEventListener('click', () => { s.marquee.splice(+btn.dataset.i, 1); renderMarquee(); }));
    }
    renderMarquee();
    $('#gen-add-marquee').addEventListener('click', () => { s.marquee.push('Nouvelle annonce...'); renderMarquee(); });
    $('#gen-orgName').addEventListener('input', e => s.orgName = e.target.value);
    $('#gen-phone').addEventListener('input', e => s.phone = e.target.value);
    $('#gen-address').addEventListener('input', e => s.addressShort = e.target.value);
    $('#gen-recepisse').addEventListener('input', e => s.recepisse = e.target.value);
    $('#gen-slogan').addEventListener('input', e => s.slogan = e.target.value);
    $('#gen-logo-file').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      const url = await fileToDataURL(f);
      s.logo = url;
      $('#gen-logo-preview').src = url;
    });
  }
  renderGeneral();

  /* =========================================================
     PAGE D'ACCUEIL (hero)
     ========================================================= */
  function renderAccueil() {
    const el = document.getElementById('panel-accueil');
    el.innerHTML = content.hero.slides.map((slide, i) => `
      <div class="card">
        <h3>Diapositive ${i + 1}</h3>
        <div class="thumb-row">
          <img src="${slide.image}" id="hero-preview-${i}" alt="">
          <input type="file" accept="image/*" class="hero-file" data-i="${i}">
        </div>
        <div class="form-field"><label>Accroche (eyebrow)</label><input type="text" class="hero-eyebrow" data-i="${i}" value="${esc(slide.eyebrow)}"></div>
        <div class="form-field"><label>Titre</label><input type="text" class="hero-title" data-i="${i}" value="${esc(slide.title)}"></div>
        <div class="form-field"><label>Texte</label><textarea rows="2" class="hero-text" data-i="${i}">${esc(slide.text)}</textarea></div>
      </div>`).join('');
    $$('.hero-file').forEach(inp => inp.addEventListener('change', async () => {
      const f = inp.files[0]; if (!f) return;
      const url = await fileToDataURL(f);
      content.hero.slides[+inp.dataset.i].image = url;
      $('#hero-preview-' + inp.dataset.i).src = url;
    }));
    $$('.hero-eyebrow').forEach(i => i.addEventListener('input', () => content.hero.slides[+i.dataset.i].eyebrow = i.value));
    $$('.hero-title').forEach(i => i.addEventListener('input', () => content.hero.slides[+i.dataset.i].title = i.value));
    $$('.hero-text').forEach(i => i.addEventListener('input', () => content.hero.slides[+i.dataset.i].text = i.value));
  }
  renderAccueil();

  /* =========================================================
     HISTORIQUE
     ========================================================= */
  function renderHistorique() {
    const h = content.historique;
    const el = document.getElementById('panel-historique');
    el.innerHTML = `
      <div class="grid-2">
        <div class="form-field"><label>Nom</label><input type="text" id="hist-name" value="${esc(h.name)}"></div>
        <div class="form-field"><label>Rôle</label><input type="text" id="hist-role" value="${esc(h.role)}"></div>
      </div>
      <h3 style="margin-top:10px">Photos (3)</h3>
      <div class="thumb-row" style="flex-wrap:wrap">
        ${h.photos.map((p, i) => `<div style="text-align:center"><img src="${p}" id="hist-preview-${i}" style="width:64px;height:80px;object-fit:cover;border-radius:8px"><br><input type="file" accept="image/*" class="hist-file" data-i="${i}" style="width:64px"></div>`).join('')}
      </div>
      <h3 style="margin-top:16px">Paragraphes</h3>
      ${h.paragraphs.map((p, i) => `<div class="form-field"><label>Paragraphe ${i + 1}</label><textarea rows="3" class="hist-para" data-i="${i}">${esc(p)}</textarea></div>`).join('')}
    `;
    $('#hist-name').addEventListener('input', e => h.name = e.target.value);
    $('#hist-role').addEventListener('input', e => h.role = e.target.value);
    $$('.hist-file').forEach(inp => inp.addEventListener('change', async () => {
      const f = inp.files[0]; if (!f) return;
      const url = await fileToDataURL(f);
      h.photos[+inp.dataset.i] = url;
      $('#hist-preview-' + inp.dataset.i).src = url;
    }));
    $$('.hist-para').forEach(t => t.addEventListener('input', () => h.paragraphs[+t.dataset.i] = t.value));
  }
  renderHistorique();

  /* =========================================================
     MISSION / VISION / VALEURS
     ========================================================= */
  function renderOngkga() {
    const o = content.ongkga;
    const el = document.getElementById('panel-ongkga');
    el.innerHTML = `
      <div class="card">
        <h3>Textes</h3>
        ${o.slides.map((s, i) => `
          <div class="form-field"><label>Titre ${i + 1}</label><input type="text" class="ong-title" data-i="${i}" value="${esc(s.title)}"></div>
          <div class="form-field"><label>Texte ${i + 1}</label><textarea rows="2" class="ong-text" data-i="${i}">${esc(s.text)}</textarea></div>
        `).join('<hr style="border:none;border-top:1px solid #eee;margin:14px 0">')}
      </div>
      <div class="card">
        <h3>Photos (3)</h3>
        <div class="thumb-row" style="flex-wrap:wrap">
          ${o.photos.map((p, i) => `<div style="text-align:center"><img src="${p}" id="ong-preview-${i}" style="width:72px;height:88px;object-fit:cover;border-radius:8px"><br><input type="file" accept="image/*" class="ong-file" data-i="${i}" style="width:72px"></div>`).join('')}
        </div>
      </div>`;
    $$('.ong-title').forEach(i => i.addEventListener('input', () => o.slides[+i.dataset.i].title = i.value));
    $$('.ong-text').forEach(i => i.addEventListener('input', () => o.slides[+i.dataset.i].text = i.value));
    $$('.ong-file').forEach(inp => inp.addEventListener('change', async () => {
      const f = inp.files[0]; if (!f) return;
      const url = await fileToDataURL(f);
      o.photos[+inp.dataset.i] = url;
      $('#ong-preview-' + inp.dataset.i).src = url;
    }));
  }
  renderOngkga();

  /* =========================================================
     DOMAINES D'ACTIVITÉS
     ========================================================= */
  function renderDomaines() {
    const el = document.getElementById('panel-domaines');
    el.innerHTML = content.domaines.map((d, i) => `
      <div class="card repeat-item">
        <button type="button" class="icon-btn danger remove-item" data-i="${i}"><i class="fa-solid fa-trash"></i></button>
        <div class="thumb-row"><img src="${d.image}" id="dom-preview-${i}"><input type="file" accept="image/*" class="dom-file" data-i="${i}"></div>
        <div class="grid-2">
          <div class="form-field"><label>Titre</label><input type="text" class="dom-title" data-i="${i}" value="${esc(d.title)}"></div>
          <div class="form-field"><label>Icône (classe Font Awesome, ex. fa-heart-pulse)</label><input type="text" class="dom-icon" data-i="${i}" value="${esc(d.icon)}"></div>
        </div>
        <div class="form-field"><label>Description</label><textarea rows="2" class="dom-text" data-i="${i}">${esc(d.text)}</textarea></div>
      </div>`).join('') || `<div class="empty-state"><i class="fa-solid fa-inbox"></i>Aucun domaine pour le moment.</div>`;
    bindDomaineEvents();
  }
  function bindDomaineEvents() {
    $$('.dom-title').forEach(i => i.addEventListener('input', () => content.domaines[+i.dataset.i].title = i.value));
    $$('.dom-icon').forEach(i => i.addEventListener('input', () => content.domaines[+i.dataset.i].icon = i.value));
    $$('.dom-text').forEach(i => i.addEventListener('input', () => content.domaines[+i.dataset.i].text = i.value));
    $$('.dom-file').forEach(inp => inp.addEventListener('change', async () => {
      const f = inp.files[0]; if (!f) return;
      const url = await fileToDataURL(f);
      content.domaines[+inp.dataset.i].image = url;
      $('#dom-preview-' + inp.dataset.i).src = url;
    }));
    $$('#panel-domaines .remove-item').forEach(btn => btn.addEventListener('click', () => {
      content.domaines.splice(+btn.dataset.i, 1);
      renderDomaines();
    }));
  }
  renderDomaines();
  document.getElementById('addDomaine').addEventListener('click', () => {
    content.domaines.push({ image: 'https://picsum.photos/seed/kga-domaine-new-' + Date.now() + '/600/380', icon: 'fa-star', title: 'Nouveau domaine', text: 'Description à compléter.' });
    renderDomaines();
  });

  /* =========================================================
     CALENDRIER DES ACTIVITÉS
     ========================================================= */
  function renderActivites() {
    const tbody = document.getElementById('activitesTableBody');
    tbody.innerHTML = content.activites.map((a, i) => `
      <tr>
        <td><input type="text" class="act-date" data-i="${i}" value="${esc(a.date)}" style="width:120px"></td>
        <td><input type="text" class="act-activite" data-i="${i}" value="${esc(a.activite)}" style="width:220px"></td>
        <td><input type="text" class="act-lieu" data-i="${i}" value="${esc(a.lieu)}" style="width:200px"></td>
        <td>
          <select class="act-classe" data-i="${i}">
            <option value="done" ${a.classe === 'done' ? 'selected' : ''}>En cours</option>
            <option value="progress" ${a.classe === 'progress' ? 'selected' : ''}>Prévu</option>
          </select>
        </td>
        <td><button type="button" class="icon-btn danger act-remove" data-i="${i}"><i class="fa-solid fa-trash"></i></button></td>
      </tr>`).join('');
    $$('.act-date').forEach(i => i.addEventListener('input', () => content.activites[+i.dataset.i].date = i.value));
    $$('.act-activite').forEach(i => i.addEventListener('input', () => content.activites[+i.dataset.i].activite = i.value));
    $$('.act-lieu').forEach(i => i.addEventListener('input', () => content.activites[+i.dataset.i].lieu = i.value));
    $$('.act-classe').forEach(sel => sel.addEventListener('change', () => {
      const idx = +sel.dataset.i;
      content.activites[idx].classe = sel.value;
      content.activites[idx].statut = sel.value === 'done' ? 'En cours' : 'Prévu';
    }));
    $$('.act-remove').forEach(btn => btn.addEventListener('click', () => { content.activites.splice(+btn.dataset.i, 1); renderActivites(); }));
  }
  renderActivites();
  document.getElementById('addActivite').addEventListener('click', () => {
    content.activites.push({ date: 'JJ Mois AAAA', activite: 'Nouvelle activité', lieu: 'Lieu à préciser', statut: 'Prévu', classe: 'progress' });
    renderActivites();
  });

  /* =========================================================
     BUREAU EXÉCUTIF
     ========================================================= */
  function memberCardHTML(m, tier, i) {
    const key = `${tier}-${i}`;
    return `
      <div class="card repeat-item" style="width:180px;display:inline-block;vertical-align:top;margin-right:14px">
        ${tier !== 'president' ? `<button type="button" class="icon-btn danger remove-item" data-tier="${tier}" data-i="${i}"><i class="fa-solid fa-trash"></i></button>` : ''}
        <div style="text-align:center">
          <img src="${m.image}" id="mem-preview-${key}" style="width:64px;height:64px;border-radius:50%;object-fit:cover;margin-bottom:8px">
          <br><input type="file" accept="image/*" class="mem-file" data-tier="${tier}" data-i="${i}" style="width:150px;font-size:.72rem">
        </div>
        <div class="form-field"><label>Nom</label><input type="text" class="mem-name" data-tier="${tier}" data-i="${i}" value="${esc(m.name)}"></div>
        <div class="form-field"><label>Fonction</label><input type="text" class="mem-role" data-tier="${tier}" data-i="${i}" value="${esc(m.role)}"></div>
      </div>`;
  }
  function renderBureau() {
    const b = content.bureau;
    const el = document.getElementById('panel-bureau');
    el.innerHTML = `
      <div class="card"><h3>Président</h3><div style="overflow-x:auto;white-space:nowrap">${memberCardHTML(b.president, 'president', 0)}</div></div>
      <div class="card"><h3>Niveau 2</h3><div style="overflow-x:auto;white-space:nowrap">${b.tier2.map((m, i) => memberCardHTML(m, 'tier2', i)).join('')}</div>
        <button type="button" class="btn btn-ghost btn-sm add-item-btn" data-add-tier="tier2"><i class="fa-solid fa-plus"></i> Ajouter</button></div>
      <div class="card"><h3>Niveau 3</h3><div style="overflow-x:auto;white-space:nowrap">${b.tier3.map((m, i) => memberCardHTML(m, 'tier3', i)).join('')}</div>
        <button type="button" class="btn btn-ghost btn-sm add-item-btn" data-add-tier="tier3"><i class="fa-solid fa-plus"></i> Ajouter</button></div>
      <div class="card"><h3>Niveau 4 — coordinateurs régionaux</h3><div style="overflow-x:auto;white-space:nowrap">${b.tier4.map((m, i) => memberCardHTML(m, 'tier4', i)).join('')}</div>
        <button type="button" class="btn btn-ghost btn-sm add-item-btn" data-add-tier="tier4"><i class="fa-solid fa-plus"></i> Ajouter</button></div>
    `;
    function memberOf(tier, i) { return tier === 'president' ? b.president : b[tier][i]; }
    $$('.mem-name').forEach(inp => inp.addEventListener('input', () => memberOf(inp.dataset.tier, +inp.dataset.i).name = inp.value));
    $$('.mem-role').forEach(inp => inp.addEventListener('input', () => memberOf(inp.dataset.tier, +inp.dataset.i).role = inp.value));
    $$('.mem-file').forEach(inp => inp.addEventListener('change', async () => {
      const f = inp.files[0]; if (!f) return;
      const url = await fileToDataURL(f);
      memberOf(inp.dataset.tier, +inp.dataset.i).image = url;
      $('#mem-preview-' + inp.dataset.tier + '-' + inp.dataset.i).src = url;
    }));
    $$('#panel-bureau .remove-item').forEach(btn => btn.addEventListener('click', () => {
      b[btn.dataset.tier].splice(+btn.dataset.i, 1);
      renderBureau();
    }));
    $$('[data-add-tier]').forEach(btn => btn.addEventListener('click', () => {
      b[btn.dataset.addTier].push({ image: 'https://picsum.photos/seed/kga-membre-new-' + Date.now() + '/300/300', name: 'Nouveau membre', role: 'Fonction à préciser' });
      renderBureau();
    }));
  }
  renderBureau();

  /* =========================================================
     PARTENAIRES
     ========================================================= */
  function renderPartenaires() {
    const grid = document.getElementById('partenairesGrid');
    grid.innerHTML = content.partenaires.map((p, i) => `
      <div class="g-item"><img src="${p}"><button type="button" class="g-remove" data-i="${i}"><i class="fa-solid fa-xmark"></i></button></div>`).join('')
      || `<div class="empty-state"><i class="fa-solid fa-image"></i>Aucun partenaire pour le moment.</div>`;
    $$('#partenairesGrid .g-remove').forEach(btn => btn.addEventListener('click', () => {
      content.partenaires.splice(+btn.dataset.i, 1); renderPartenaires();
    }));
  }
  renderPartenaires();
  document.getElementById('addPartenaire').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    content.partenaires.push(await fileToDataURL(f));
    renderPartenaires();
    e.target.value = '';
  });

  /* =========================================================
     TÉMOIGNAGES
     ========================================================= */
  function renderTemoignages() {
    const el = document.getElementById('panel-temoignages');
    el.innerHTML = content.temoignages.map((t, i) => `
      <div class="card repeat-item">
        <button type="button" class="icon-btn danger remove-item" data-i="${i}"><i class="fa-solid fa-trash"></i></button>
        <div class="thumb-row"><img src="${t.image}" id="tem-preview-${i}"><input type="file" accept="image/*" class="tem-file" data-i="${i}"></div>
        <div class="form-field"><label>Nom / provenance</label><input type="text" class="tem-name" data-i="${i}" value="${esc(t.name)}"></div>
        <div class="form-field"><label>Témoignage</label><textarea rows="2" class="tem-text" data-i="${i}">${esc(t.text)}</textarea></div>
      </div>`).join('') || `<div class="empty-state"><i class="fa-solid fa-comment"></i>Aucun témoignage.</div>`;
    $$('.tem-name').forEach(i => i.addEventListener('input', () => content.temoignages[+i.dataset.i].name = i.value));
    $$('.tem-text').forEach(i => i.addEventListener('input', () => content.temoignages[+i.dataset.i].text = i.value));
    $$('.tem-file').forEach(inp => inp.addEventListener('change', async () => {
      const f = inp.files[0]; if (!f) return;
      const url = await fileToDataURL(f);
      content.temoignages[+inp.dataset.i].image = url;
      $('#tem-preview-' + inp.dataset.i).src = url;
    }));
    $$('#panel-temoignages .remove-item').forEach(btn => btn.addEventListener('click', () => { content.temoignages.splice(+btn.dataset.i, 1); renderTemoignages(); }));
  }
  renderTemoignages();
  document.getElementById('addTemoignage').addEventListener('click', () => {
    content.temoignages.push({ image: 'https://picsum.photos/seed/kga-temoin-new-' + Date.now() + '/300/300', text: 'Nouveau témoignage à compléter.', name: 'Nom — Provenance' });
    renderTemoignages();
  });

  /* =========================================================
     GALERIE
     ========================================================= */
  let galleryYear = '2024';
  function renderGalerie() {
    const yearData = content.gallery[galleryYear];
    const grid = document.getElementById('galleryAdminGrid');
    grid.innerHTML = yearData.photos.map((p, i) => `
      <div class="g-item"><img src="${p}"><button type="button" class="g-remove" data-i="${i}"><i class="fa-solid fa-xmark"></i></button></div>`).join('')
      || `<div class="empty-state"><i class="fa-solid fa-image"></i>Aucune photo pour ${galleryYear}.</div>`;
    $$('#galleryAdminGrid .g-remove').forEach(btn => btn.addEventListener('click', () => {
      yearData.photos.splice(+btn.dataset.i, 1); renderGalerie();
    }));
    const videosList = document.getElementById('galleryVideosList');
    videosList.innerHTML = yearData.videos.map((v, i) => `
      <div class="thumb-row"><input type="text" class="vid-title" data-i="${i}" value="${esc(v)}" style="flex:1;padding:9px 12px;border:1px solid #E1DCCE;border-radius:8px">
      <button type="button" class="icon-btn danger vid-remove" data-i="${i}"><i class="fa-solid fa-xmark"></i></button></div>`).join('');
    $$('.vid-title').forEach(inp => inp.addEventListener('input', () => yearData.videos[+inp.dataset.i] = inp.value));
    $$('.vid-remove').forEach(btn => btn.addEventListener('click', () => { yearData.videos.splice(+btn.dataset.i, 1); renderGalerie(); }));
  }
  $$('#galleryYearTabs button').forEach(btn => btn.addEventListener('click', () => {
    $$('#galleryYearTabs button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    galleryYear = btn.dataset.year;
    renderGalerie();
  }));
  renderGalerie();
  document.getElementById('addGalleryPhoto').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    content.gallery[galleryYear].photos.push(await fileToDataURL(f));
    renderGalerie();
    e.target.value = '';
  });
  document.getElementById('addGalleryVideo').addEventListener('click', () => {
    content.gallery[galleryYear].videos.push('Nouvelle vidéo à titrer');
    renderGalerie();
  });

  /* =========================================================
     CONTACT & DON
     ========================================================= */
  function renderContactDon() {
    const c = content.contact, d = content.don;
    document.getElementById('panel-contact').innerHTML = `
      <h3>Contact</h3>
      <div class="form-field"><label>Adresse</label><input type="text" id="ct-address" value="${esc(c.address)}"></div>
      <div class="grid-2">
        <div class="form-field"><label>Téléphone 1</label><input type="text" id="ct-phone1" value="${esc(c.phones[0] || '')}"></div>
        <div class="form-field"><label>Téléphone 2</label><input type="text" id="ct-phone2" value="${esc(c.phones[1] || '')}"></div>
      </div>
      <div class="grid-2">
        <div class="form-field"><label>E-mail</label><input type="email" id="ct-email" value="${esc(c.email)}"></div>
        <div class="form-field"><label>Horaires</label><input type="text" id="ct-hours" value="${esc(c.hours)}"></div>
      </div>`;
    document.getElementById('panel-don').innerHTML = `
      <h3>Moyens de don</h3>
      <div class="form-field"><label>Mobile Money — titre</label><input type="text" id="dn-mobileTitle" value="${esc(d.mobileTitle)}"></div>
      <div class="form-field"><label>Mobile Money — détail</label><input type="text" id="dn-mobileDetail" value="${esc(d.mobileDetail)}"></div>
      <div class="form-field"><label>Virement — titre</label><input type="text" id="dn-ribTitle" value="${esc(d.ribTitle)}"></div>
      <div class="form-field"><label>Virement — détail</label><input type="text" id="dn-ribDetail" value="${esc(d.ribDetail)}"></div>
      <div class="form-field"><label>Don en nature — titre</label><input type="text" id="dn-natureTitle" value="${esc(d.natureTitle)}"></div>
      <div class="form-field"><label>Don en nature — détail</label><input type="text" id="dn-natureDetail" value="${esc(d.natureDetail)}"></div>`;

    $('#ct-address').addEventListener('input', e => c.address = e.target.value);
    $('#ct-phone1').addEventListener('input', e => c.phones[0] = e.target.value);
    $('#ct-phone2').addEventListener('input', e => c.phones[1] = e.target.value);
    $('#ct-email').addEventListener('input', e => c.email = e.target.value);
    $('#ct-hours').addEventListener('input', e => c.hours = e.target.value);
    $('#dn-mobileTitle').addEventListener('input', e => d.mobileTitle = e.target.value);
    $('#dn-mobileDetail').addEventListener('input', e => d.mobileDetail = e.target.value);
    $('#dn-ribTitle').addEventListener('input', e => d.ribTitle = e.target.value);
    $('#dn-ribDetail').addEventListener('input', e => d.ribDetail = e.target.value);
    $('#dn-natureTitle').addEventListener('input', e => d.natureTitle = e.target.value);
    $('#dn-natureDetail').addEventListener('input', e => d.natureDetail = e.target.value);
  }
  renderContactDon();

  /* =========================================================
     MESSAGES
     ========================================================= */
  function renderMessages() {
    const list = KGAMessages.getAll();
    const el = document.getElementById('messagesList');
    if (!list.length) { el.innerHTML = `<div class="empty-state"><i class="fa-solid fa-envelope-open"></i>Aucun message reçu pour le moment.</div>`; return; }
    el.innerHTML = list.map(m => `
      <div class="msg-item ${m.read ? '' : 'unread'}">
        <div style="flex:1">
          <p class="msg-meta">${new Date(m.createdAt).toLocaleString('fr-FR')} — ${esc(m.name)} (${esc(m.email)}${m.phone ? ', ' + esc(m.phone) : ''})</p>
          <p class="msg-subject">${esc(m.subject)}</p>
          <p style="font-size:.88rem;color:var(--gris);margin:4px 0 0">${esc(m.message)}</p>
        </div>
        <div class="row-actions">
          ${isReadOnly ? '' : (!m.read ? `<button type="button" class="icon-btn mark-read" data-id="${m.id}" title="Marquer comme lu"><i class="fa-solid fa-check"></i></button>` : '')}
          ${isReadOnly ? '' : `<button type="button" class="icon-btn danger msg-delete" data-id="${m.id}"><i class="fa-solid fa-trash"></i></button>`}
        </div>
      </div>`).join('');
    $$('.mark-read').forEach(btn => btn.addEventListener('click', () => { KGAMessages.markRead(btn.dataset.id); renderMessages(); }));
    $$('.msg-delete').forEach(btn => btn.addEventListener('click', () => { KGAMessages.delete(btn.dataset.id); renderMessages(); }));
  }

  /* =========================================================
     MON COMPTE
     ========================================================= */
  $('#acc-name').value = me.name;
  $('#acc-email').value = me.email || '';
  document.getElementById('accountForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const updates = { name: $('#acc-name').value.trim(), email: $('#acc-email').value.trim() };
    const pwd = $('#acc-password').value;
    if (pwd) { if (pwd.length < 6) { toast('Le mot de passe doit contenir au moins 6 caractères.'); return; } updates.password = pwd; }
    await KGAUsers.updateUser(me.id, updates);
    KGASession.set({ ...me, ...updates });
    document.getElementById('sideUserName').textContent = updates.name;
    $('#acc-password').value = '';
    toast('Compte mis à jour ✓');
  });

  /* =========================================================
     BOUTONS « ENREGISTRER »
     ========================================================= */
  $$('.save-btn').forEach(btn => btn.addEventListener('click', () => saveSection(btn.dataset.save)));

  /* =========================================================
     RESTRICTION LECTURE SEULE (rôle « utilisateur »)
     ========================================================= */
  if (isReadOnly) {
    $$('.content input, .content textarea, .content select, .content .icon-btn, .content .add-item-btn, .content .save-btn')
      .forEach(elm => {
        if (elm.closest('#tab-compte')) return; // chacun garde la main sur son propre compte
        elm.disabled = true; elm.style.pointerEvents = 'none'; elm.style.opacity = .6;
      });
  }

})();
