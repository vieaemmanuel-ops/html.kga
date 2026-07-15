/* =========================================================
   ONG KGA — content-data.js
   Source unique du contenu du site, partagée entre le site
   public (index.html) et l'espace d'administration (admin/).
   Stockage : localStorage du navigateur (aucun serveur requis).
   ========================================================= */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'kga_site_content_v1';

  var DEFAULT_CONTENT = {
    site: {
      logo: 'images/logo-1.jpg',
      orgName: "ONG KGA — Droit à la Vie",
      phone: '+32 485 605 866',
      addressShort: '36,9308 Gijzegem, Vereeckenstraat, Aalst-BELGIQUE',
      recepisse: 'N° Récépissé: 0944/MATDCC/30 Décembre 2024',
      slogan: 'Chaque vie compte,<br>chaque geste compte.',
      marquee: [
        "🎗️ Événement — Journée Mondiale du Droit à la Vie, le 15 Août 2026 à Lomé, ouverte à tous.",
        "📢 Grande campagne de vaccination gratuite dans la région Maritime — inscriptions ouvertes.",
        "🤝 Rejoignez le mouvement KGA : chaque geste compte pour sauver une vie."
      ]
    },

    hero: {
      slides: [
        { image: 'images/hero/accueil-1.jpg', eyebrow: 'Bienvenue', title: "Le droit à la vie n'est pas négociable.", text: "ONG KGA agit chaque jour aux côtés des communautés togolaises les plus vulnérables." },
        { image: 'images/hero/accueil-2.jpg', eyebrow: 'Notre combat', title: 'Santé, éducation et dignité pour tous.', text: 'Des actions concrètes sur le terrain, portées par des femmes et des hommes engagés.' },
        { image: 'images/hero/accueil-3.jpeg', eyebrow: 'Ensemble', title: 'Ensemble, construisons un avenir durable, solidaire et équitable.', text: 'Rejoignez-nous pour construire un avenir plus juste et plus humain.' }
      ]
    },

    historique: {
      name: 'Alexandre Gbéhossu Ketonu',
      role: 'Fondateur & Président',
      photos: ['images/historique/president-1.jpeg', 'images/historique/president-2.jpg', 'images/historique/president-3.jpg'],
      paragraphs: [
        "L'ONG KGA Droit à la vie a été fondée le 3 mai 2024 par Alexandre Gbéhossu Ketonu, originaire de Dékon, un quartier de Lomé (Togo). Ayant grandi dans la précarité, puis confronté aux inégalités touchant femmes et enfants lors d'un séjour au village de Keita Akoda auprès de sa mère, il se promet d'agir un jour pour améliorer le sort des populations vulnérables.",
        "Son parcours le mène ensuite en Europe, où il devient chef cuisinier. Malgré cette réussite professionnelle, il reste attaché à ses racines et à son désir de solidarité envers son pays natal, ce qui le pousse à créer une organisation portant ses valeurs de dignité, d'empathie et de partage.",
        "L'ONG qu'il fonde se consacre aujourd'hui à l'accompagnement, la protection et la valorisation des personnes vulnérables, avec l'appui d'une équipe de bénévoles. Le texte se conclut comme un témoignage inspirant, illustrant qu'avec cœur et persévérance, chacun peut devenir un vecteur de changement positif."
      ]
    },

    ongkga: {
      slides: [
        { title: 'Notre mission', text: "Protéger et promouvoir le droit à la vie en garantissant l'accès aux soins de santé essentiels, à l'éducation et à une protection sociale digne pour les populations les plus exposées." },
        { title: 'Notre vision', text: "Un Togo où chaque enfant, chaque femme et chaque homme peut grandir, se soigner et s'épanouir en sécurité, sans distinction d'origine ni de condition sociale." },
        { title: 'Nos valeurs', text: "Solidarité, intégrité, respect de la dignité humaine et engagement de proximité guident chacune de nos actions, sur le terrain comme au sein de notre organisation." }
      ],
      photos: ['images/ong-kga/ong-1.jpg', 'images/ong-kga/ong-2.jpg', 'images/ong-kga/ong-3.jpg']
    },

    domaines: [
      { image: 'images/domaines/domaine-1.jpg', icon: 'fa-heart-pulse', title: 'Santé et bien-être des enfants', text: 'Campagnes de vaccination, sensibilisation et accès aux soins primaires pour tous.' },
      { image: 'images/domaines/domaine-2.jpg', icon: 'fa-book-open', title: 'Éducation et accompagnement de la femme', text: 'Kits scolaires, alphabétisation et bourses pour les enfants issus de familles vulnérables.' },
      { image: 'images/domaines/domaine-3.jpg', icon: 'fa-scale-balanced', title: 'Autonomisation et épanouissement de la femme', text: "Plaidoyer, sensibilisation juridique et accompagnement des victimes d'injustice." },
      { image: 'images/domaines/domaine-4.jpg', icon: 'fa-people-group', title: "Protection de l'environnement", text: 'Protection, autonomisation économique et accompagnement psychosocial.' },
      { image: 'images/domaines/domaine-5.jpg', icon: 'fa-truck-medical', title: 'Échanges culturels et solidarité internationale', text: "Réponse rapide aux catastrophes naturelles et distribution de vivres d'urgence." }
    ],

    activites: [
      { date: '22 Août 2026', activite: 'Distribution de kits scolaire 9h00 à 12h00', lieu: 'Orphelinat les Vignerons de Kpomé', statut: 'En cours', classe: 'done' },
      { date: '29 Août 2026', activite: 'Distribution de kits scolaire 13h00 à 17h00', lieu: 'Commune du Golfe 5 de Lomé', statut: 'En cours', classe: 'done' },
      { date: '05 Septembre 2026', activite: 'Distribution de kits scolaire 9h00 à 12h00', lieu: 'École primaire et Collège Kéita Akoda, Préfecture de Vo', statut: 'En cours', classe: 'done' },
      { date: '20 Décembre 2026', activite: 'Noël des Enfants 10h00 à 12h00', lieu: '500 enfants — Golfe 5, Maison des Jeunes', statut: 'Prévu', classe: 'progress' },
      { date: '22 Décembre 2026', activite: 'Noël des Enfants 09h00 à 12h00', lieu: '100 enfants — Orphelinat les Vignerons de Kpomé', statut: 'Prévu', classe: 'progress' },
      { date: '24 Décembre 2026', activite: 'Noël des Enfants 13h00 à 16h00', lieu: '400 enfants — Kéita Akoda, Préfecture de Vo', statut: 'Prévu', classe: 'progress' }
    ],

    bureau: {
      president: { image: 'images/bureau/membre-00.jpeg', name: 'Alexandre Gbéhossu Ketonu', role: 'Président Fondateur' },
      tier2: [
        { image: 'images/bureau/membre-02.jpg', name: 'IBADAN NONO', role: 'Conseiller et porte-parole Belgique' },
        { image: 'images/bureau/membre-03.jpg', name: 'Hericus Josephus Eric COOLS', role: "Membre d'honneur et conseiller" },
        { image: 'images/bureau/membre-04.jpg', name: 'Royal Gloria', role: 'Chargée de la communication et de la comptabilité en Belgique' },
        { image: 'images/bureau/membre-05.jpg', name: 'Poovi Nadège Agbognito', role: "Représentante KGA Togo, présidente de l'association Un Monde Un Sourire" },
        { image: 'images/bureau/membre-06.jpg', name: 'Geraldina Hendrika Maria Kneepkens', role: "Membre d'honneur et conseillère" }
      ],
      tier3: [
        { image: 'images/bureau/membre-07.jpeg', name: 'Djonou Kossi Jeannot', role: 'Animateur' },
        { image: 'images/bureau/membre-08.jpg', name: 'Rummens Manu', role: 'Sage du Bureau exécutif Belgique' },
        { image: 'images/bureau/membre-09.jpg', name: 'Togbé Kokouvi Messan', role: 'Technicien en informatique, animateur et conseiller du Bureau exécutif' },
        { image: 'images/bureau/membre-10.jpeg', name: 'Fabrice Hounlekpo', role: 'Reporteur' },
        { image: 'images/bureau/membre-11.jpeg', name: 'Mme Gbossou née Aké Afi Joséphine Delali', role: 'Conseillère animatrice' },
        { image: 'images/bureau/membre-12.jpg', name: 'Hounlekpo Déhouégnon Kossi', role: 'Sage et conseiller' },
        { image: 'images/bureau/membre-13.jpeg', name: 'Léonie Sidémého Ketonou', role: 'Caissière' },
        { image: 'images/bureau/membre-14.jpg', name: 'Me Omar Oumarou', role: 'Conseiller juridique' }
      ],
      tier4: [
        { image: 'images/bureau/membre-15.jpg', name: 'Mme Kangni Kanko', role: 'Animatrice — Lomé, Togo' },
        { image: 'images/avatar-placeholder.svg', name: 'Poste à pourvoir', role: 'Coordinateur région Plateaux' },
        { image: 'images/avatar-placeholder.svg', name: 'Poste à pourvoir', role: 'Coordinateur région Centrale' },
        { image: 'images/avatar-placeholder.svg', name: 'Poste à pourvoir', role: 'Coordinateur région Kara' },
        { image: 'images/avatar-placeholder.svg', name: 'Poste à pourvoir', role: 'Coordinateur région Savanes' }
      ]
    },

    partenaires: [
      'images/partenaires/partenaire-1.png', 'images/partenaires/partenaire-2.png', 'images/partenaires/partenaire-3.png',
      'images/partenaires/partenaire-4.png', 'images/partenaires/partenaire-5.png', 'images/partenaires/partenaire-6.png'
    ],

    temoignages: [
      { image: 'images/temoignages/temoin-1.jpg', text: "Grâce à la campagne de vaccination de KGA, mes enfants ont pu être protégés sans que je dépense un seul franc. Je suis infiniment reconnaissante.", name: 'Afiwa D. — Bénéficiaire, Lomé' },
      { image: 'images/temoignages/temoin-2.jpg', text: "Les kits scolaires distribués par l'ONG KGA ont permis à ma fille de retourner à l'école cette année. C'est un vrai espoir pour notre famille.", name: "Kossivi A. — Parent d'élève, Kéita Akoda" },
      { image: 'images/temoignages/temoin-3.jpg', text: "L'équipe de KGA nous a accompagnés après l'inondation avec des vivres et des soins. Leur réactivité a sauvé des vies dans notre village.", name: 'Essohanam K. — Chef de village' },
      { image: 'images/temoignages/temoin-4.jpg', text: 'En tant que volontaire, je vois chaque jour l\'impact concret de nos actions. KGA transforme des vies avec humilité et rigueur.', name: 'Yawovi S. — Bénévole' }
    ],

    gallery: {
      2024: {
        photos: Array.from({ length: 8 }, function (_, i) { return 'images/galerie/2024/photo-' + [1,2,3,4,5,6,7,8][i] + '.jpg'; }),
        captions: ['Distribution de kits — Lomé', 'Campagne de vaccination — Kara', 'Journée de la Femme — Lomé', 'Kits scolaires — Sokodé', 'Sensibilisation VIH — Kpalimé', 'Caravane médicale — Dapaong', "Journée de l'Enfant — Lomé", 'Collecte de dons — Atakpamé'],
        videos: ['Bilan des actions 2024', 'Campagne de vaccination', 'Rentrée scolaire solidaire', 'Portrait de bénévole', 'Journée droits humains', 'Caravane médicale', 'Distribution de vivres', 'Message du Président']
      },
      2025: {
        photos: Array.from({ length: 8 }, function (_, i) { return 'images/galerie/2025/photo-' + [1,2,3,4,5,6,7,8][i] + '.jpg'; }),
        captions: ['Formation des jeunes leaders', "Journée mondiale de l'alimentation", 'Distribution médicale — Kara', 'Sensibilisation aux droits humains', "Fête de fin d'année", 'Atelier autonomisation des femmes', "Réhabilitation d'un centre de santé", 'Don de matériel scolaire'],
        videos: ['Bilan des actions 2025', "Interview d'une bénéficiaire", 'Atelier de sensibilisation', 'Reportage terrain — Savanes', 'Formation des bénévoles', "Campagne d'urgence", 'Cérémonie de clôture', "Portrait d'un partenaire"]
      },
      2026: {
        photos: Array.from({ length: 8 }, function (_, i) { return 'images/galerie/2026/photo-' + [1,2,3,4,5,6,7,8][i] + '.jpg'; }),
        captions: ['Journée mondiale du Droit à la Vie', 'Campagne de vaccination — Maritime', 'Distribution de vivres — Lomé', 'Formation des coordinateurs régionaux', 'Sensibilisation scolaire', "Action d'urgence inondations", 'Rencontre des partenaires', 'Collecte de fonds annuelle'],
        videos: ['Lancement des activités 2026', 'Campagne de vaccination', 'Reportage — région Kara', 'Interview du Président', 'Journée du Droit à la Vie', "Action humanitaire d'urgence", 'Rencontre des partenaires', 'Merci à nos donateurs']
      }
    },

    contact: {
      address: 'Quartier Bè, Lomé — Togo',
      phones: ['+32 485 60 58 66', '+228 99 18 11 33'],
      email: 'contact@ong-kga.org',
      hours: 'Lun. – Ven. : 8h00 – 17h00'
    },

    don: {
      mobileTitle: 'Mobile Money — Flooz / T-Money',
      mobileDetail: '+228 99 18 11 33 / 93 59 06 98 — Nom : ONG KGA Droit à la Vie',
      ribTitle: 'Virement bancaire',
      ribDetail: 'RIB : TG000 00000 0000000000 00 — Banque de Lomé',
      natureTitle: 'Don en nature',
      natureDetail: 'Vivres, matériel scolaire ou médical — contactez-nous pour organiser la collecte.'
    }
  };

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function getContent() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var seed = clone(DEFAULT_CONTENT);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      return JSON.parse(raw);
    } catch (e) {
      console.error('KGAContent: lecture impossible, retour au contenu par défaut.', e);
      return clone(DEFAULT_CONTENT);
    }
  }

  function saveContent(content) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
  }

  function resetContent() {
    var seed = clone(DEFAULT_CONTENT);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  global.KGAContent = {
    DEFAULT_CONTENT: DEFAULT_CONTENT,
    getContent: getContent,
    saveContent: saveContent,
    resetContent: resetContent
  };

})(window);
