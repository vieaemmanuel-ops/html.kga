/* =========================================================
   ONG KGA — kga-store.js
   Comptes utilisateurs, session et messages du formulaire
   de contact. Stockage 100% local au navigateur (localStorage).

   NB IMPORTANT : ce site étant statique (sans serveur), l'espace
   d'administration fonctionne entièrement côté navigateur. Les
   comptes/mots de passe et messages sont stockés dans le
   localStorage de CE navigateur. Pour une utilisation en
   production avec plusieurs administrateurs sur des appareils
   différents, il faudra brancher un vrai backend (base de
   données + API). La structure ci-dessous a été pensée pour
   être facilement remplaçable par des appels API.
   ========================================================= */
(function (global) {
  'use strict';

  var USERS_KEY = 'kga_users_v1';
  var SESSION_KEY = 'kga_session_v1';
  var MESSAGES_KEY = 'kga_messages_v1';

  var ROLES = {
    administrateur: { label: 'Administrateur', level: 3 },
    moderateur: { label: 'Modérateur', level: 2 },
    utilisateur: { label: 'Utilisateur simple', level: 1 }
  };

  /* ---------- utilitaires ---------- */
  function uid() { return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9); }

  /* Hash simple et 100% synchrone (indépendant de Web Crypto), pour que
     l'authentification fonctionne de façon identique quel que soit le
     navigateur ou la façon dont le site est ouvert (serveur local, file://, etc.) */
  async function hashPassword(password) {
    var str = 'kga-salt::' + String(password);
    var h1 = 0xdeadbeef ^ str.length, h2 = 0x41c6ce57 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }

  function isStorageAvailable() {
    try {
      var testKey = '__kga_test__';
      localStorage.setItem(testKey, '1');
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  function readUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
    catch (e) { return []; }
  }
  function writeUsers(list) { localStorage.setItem(USERS_KEY, JSON.stringify(list)); }

  /* =========================================================
     KGAUsers
     ========================================================= */
  var KGAUsers = {
    ROLES: ROLES,

    async ensureSeeded() {
      var users = readUsers();
      if (users.length === 0) {
        var passwordHash = await hashPassword('Admin@2026');
        users.push({
          id: uid(),
          name: 'Administrateur KGA',
          username: 'admin',
          email: 'admin@ong-kga.org',
          role: 'administrateur',
          passwordHash: passwordHash,
          createdAt: Date.now()
        });
        writeUsers(users);
      }
      return users;
    },

    getAll() {
      return readUsers().map(function (u) {
        var copy = {}; for (var k in u) { if (k !== 'passwordHash') copy[k] = u[k]; }
        return copy;
      });
    },

    async authenticate(username, password) {
      var users = readUsers();
      var found = users.find(function (u) { return u.username.toLowerCase() === String(username).trim().toLowerCase(); });
      if (!found) return null;
      var hash = await hashPassword(password);
      if (hash !== found.passwordHash) return null;
      var copy = {}; for (var k in found) { if (k !== 'passwordHash') copy[k] = found[k]; }
      return copy;
    },

    async addUser(data) {
      var users = readUsers();
      var usernameLower = String(data.username).trim().toLowerCase();
      if (users.some(function (u) { return u.username.toLowerCase() === usernameLower; })) {
        throw new Error("Ce nom d'utilisateur est déjà utilisé.");
      }
      var passwordHash = await hashPassword(data.password);
      var user = {
        id: uid(),
        name: data.name,
        username: data.username.trim(),
        email: data.email || '',
        role: data.role || 'utilisateur',
        passwordHash: passwordHash,
        createdAt: Date.now()
      };
      users.push(user);
      writeUsers(users);
      return user;
    },

    async updateUser(id, updates) {
      var users = readUsers();
      var idx = users.findIndex(function (u) { return u.id === id; });
      if (idx === -1) throw new Error('Utilisateur introuvable.');
      var updated = Object.assign({}, users[idx]);
      if (updates.name != null) updated.name = updates.name;
      if (updates.email != null) updated.email = updates.email;
      if (updates.role != null) updated.role = updates.role;
      if (updates.password) updated.passwordHash = await hashPassword(updates.password);
      users[idx] = updated;
      writeUsers(users);
      var copy = {}; for (var k in updated) { if (k !== 'passwordHash') copy[k] = updated[k]; }
      return copy;
    },

    deleteUser(id) {
      var users = readUsers().filter(function (u) { return u.id !== id; });
      writeUsers(users);
    }
  };

  /* =========================================================
     KGASession
     ========================================================= */
  var KGASession = {
    get() {
      try { return JSON.parse(localStorage.getItem(SESSION_KEY)); }
      catch (e) { return null; }
    },
    set(user) {
      var safe = {}; for (var k in user) { if (k !== 'passwordHash') safe[k] = user[k]; }
      localStorage.setItem(SESSION_KEY, JSON.stringify(safe));
    },
    clear() { localStorage.removeItem(SESSION_KEY); }
  };

  /* =========================================================
     KGAMessages — messages du formulaire de contact public
     ========================================================= */
  function readMessages() {
    try { return JSON.parse(localStorage.getItem(MESSAGES_KEY)) || []; }
    catch (e) { return []; }
  }
  function writeMessages(list) { localStorage.setItem(MESSAGES_KEY, JSON.stringify(list)); }

  var KGAMessages = {
    getAll() {
      return readMessages().sort(function (a, b) { return b.createdAt - a.createdAt; });
    },
    add(msg) {
      var list = readMessages();
      var entry = Object.assign({ id: uid(), createdAt: Date.now(), read: false }, msg);
      list.push(entry);
      writeMessages(list);
      return entry;
    },
    markRead(id) {
      var list = readMessages();
      var found = list.find(function (m) { return m.id === id; });
      if (found) { found.read = true; writeMessages(list); }
    },
    delete(id) {
      writeMessages(readMessages().filter(function (m) { return m.id !== id; }));
    }
  };

  global.KGAUsers = KGAUsers;
  global.KGASession = KGASession;
  global.KGAMessages = KGAMessages;
  global.KGAStorageAvailable = isStorageAvailable;

})(window);
