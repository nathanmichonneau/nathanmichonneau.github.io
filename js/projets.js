// =====================================================
//  Affichage des projets (accueil + page Projets)
//  Les données sont dans projects.js (liste PROJECTS).
// =====================================================

const MOIS_COURTS = ['Jan.', 'Fév.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sep.', 'Oct.', 'Nov.', 'Déc.'];
const MOIS_LONGS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

// Les projets les plus récents en premier
const PROJETS = PROJECTS.slice().sort(function (a, b) {
  return (b.date || '').localeCompare(a.date || '');
});

// Technos qui ont un logo (nom → fichier dans assets/logos)
const LOGOS = { 'Python': 'python', 'MySQL': 'mysql', 'R': 'r', 'Excel': 'excel', 'SQL': 'sql', 'Streamlit': 'streamlit',
  'Plotly': 'plotly', 'GitHub': 'github', 'Sphinx': 'sphinx', 'PHP': 'php', 'JavaScript': 'javascript', 'HTML': 'html5', 'CSS': 'css3', 'JSON': null };

// Fabrique une étiquette de techno (avec son logo si on en a un)
function etiquette(t, classe) {
  const fichier = LOGOS[t];
  const img = fichier ? '<img class="chip-logo" src="assets/logos/' + fichier + '.svg" alt="" loading="lazy"/>' : '';
  return '<span class="' + classe + (fichier ? ' has-logo' : '') + '">' + img + t + '</span>';
}

// Fabrique le HTML d'une carte projet
function creerCarte(p) {
  const couverture = p.cover
    ? '<img src="' + p.cover + '" alt="Couverture du projet ' + p.title + '" loading="lazy"/>'
    : '<div class="no-cover">Pas de couverture</div>';

  // on affiche 4 technos maximum sur la carte
  const technos = p.techs.slice(0, 4).map(function (t) { return etiquette(t, 'chip'); }).join('');
  const reste = p.techs.length > 4 ? '<span class="chip">+' + (p.techs.length - 4) + '</span>' : '';

  let date = '';
  if (p.date) {
    const morceaux = p.date.split('-');
    date = MOIS_COURTS[parseInt(morceaux[1], 10) - 1] + ' ' + morceaux[0];
  }

  const carte = document.createElement('a');
  carte.className = 'project reveal';
  carte.href = 'projets.html?id=' + p.id;
  carte.dataset.id = p.id;
  carte.innerHTML =
    '<div class="project-cover">' + couverture + '</div>' +
    '<div class="project-body">' +
      '<div class="project-num">N° ' + p.num + '</div>' +
      '<div class="project-title">' + p.title + '</div>' +
      '<div class="project-sub">' + (p.resume || p.subtitle) + '</div>' +
      '<div class="chips">' + technos + reste + '</div>' +
      '<div class="project-foot"><span>' + date + (p.semestre ? ' · Semestre ' + p.semestre : '') + '</span><b>Voir →</b></div>' +
    '</div>';
  return carte;
}

// Les cartes ajoutées par JavaScript doivent apparaître tout de suite avec une petite cascade
function afficherCartes(conteneur, liste) {
  conteneur.innerHTML = '';
  liste.forEach(function (p, i) {
    const carte = creerCarte(p);
    carte.style.setProperty('--delay', Math.min(i, 5) * 50 + 'ms');
    conteneur.appendChild(carte);
    requestAnimationFrame(function () { requestAnimationFrame(function () { carte.classList.add('visible'); }); });
  });
}


// ---------- ACCUEIL : 3 derniers projets ----------
const grilleAccueil = document.getElementById('homeProjects');
if (grilleAccueil) {
  afficherCartes(grilleAccueil, PROJETS.slice(0, 3));
}

// Chiffre "projets réalisés" de l'accueil
const compteurProjets = document.getElementById('countProjects');
if (compteurProjets) compteurProjets.dataset.count = PROJECTS.length;


// ---------- PAGE PROJETS ----------
const liste = document.getElementById('projectsList');
if (liste) {
  const filtreTech = document.getElementById('filterTech');
  const filtreDate = document.getElementById('filterDate');
  const filtreSem = document.getElementById('filterSem');
  const compteur = document.getElementById('filterCount');

  // Remplit les listes déroulantes avec les valeurs qui existent vraiment
  const toutesTechs = [];
  PROJETS.forEach(function (p) {
    p.techs.forEach(function (t) { if (toutesTechs.indexOf(t) === -1) toutesTechs.push(t); });
  });
  toutesTechs.sort().forEach(function (t) { filtreTech.add(new Option(t, t)); });

  const toutesDates = [];
  PROJETS.forEach(function (p) { if (p.date && toutesDates.indexOf(p.date) === -1) toutesDates.push(p.date); });
  toutesDates.forEach(function (d) {
    const m = d.split('-');
    filtreDate.add(new Option(MOIS_LONGS[parseInt(m[1], 10) - 1] + ' ' + m[0], d));
  });

  function filtrer() {
    const resultat = PROJETS.filter(function (p) {
      if (filtreTech.value && p.techs.indexOf(filtreTech.value) === -1) return false;
      if (filtreDate.value && p.date !== filtreDate.value) return false;
      if (filtreSem.value && String(p.semestre) !== filtreSem.value) return false;
      return true;
    });

    if (resultat.length === 0) {
      liste.innerHTML = '<div class="empty">Aucun projet ne correspond à ces filtres.</div>';
    } else {
      afficherCartes(liste, resultat);
    }
    compteur.textContent = resultat.length + ' projet' + (resultat.length > 1 ? 's' : '');
  }

  [filtreTech, filtreDate, filtreSem].forEach(function (f) { f.addEventListener('change', filtrer); });
  document.getElementById('filterReset').addEventListener('click', function () {
    filtreTech.value = ''; filtreDate.value = ''; filtreSem.value = '';
    filtrer();
  });
  filtrer();


  // ---------- Fenêtre de détail ----------
  const overlay = document.getElementById('modalOverlay');
  const corps = document.getElementById('modalBody');

  function ouvrirProjet(id, changerUrl) {
    const p = PROJECTS.find(function (x) { return x.id === id; });
    if (!p) return;

    // captures d'écran
    let galerie = '';
    if (p.photos && p.photos.length > 0) {
      galerie = '<h4>Captures d\'écran</h4><div class="gallery">' +
        p.photos.map(function (ph) {
          return '<button type="button" data-src="' + ph.src + '" data-caption="' + (ph.caption || '') + '">' +
            '<img src="' + ph.src + '" alt="' + (ph.caption ? '' : p.title) + '" loading="lazy"/>' +
            (ph.caption ? '<span>' + ph.caption + '</span>' : '') + '</button>';
        }).join('') + '</div>';
    }

    // boutons d'action
    let actions = '';
    if (p.liveUrl) actions += '<a class="btn btn-primary" href="' + p.liveUrl + '" target="_blank" rel="noopener">Voir l\'application ↗</a>';
    if (p.videoUrl) actions += '<a class="btn btn-ghost" href="' + p.videoUrl + '" target="_blank" rel="noopener">Vidéo de démo ↗</a>';
    if (p.download) actions += '<a class="btn ' + (p.liveUrl ? 'btn-ghost' : 'btn-primary') + '" href="' + encodeURI(p.download) + '" download>' + (p.downloadLabel || 'Télécharger') + '</a>';
    if (p.github) actions += '<a class="btn ' + (actions ? 'btn-ghost' : 'btn-primary') + '" href="' + p.github + '" target="_blank" rel="noopener">GitHub ↗</a>';

    corps.innerHTML =
      '<div class="eyebrow">N° ' + p.num + ' — ' + p.year + '</div>' +
      '<h2>' + p.title + '</h2>' +
      '<div class="modal-sub">' + p.subtitle + '</div>' +
      '<div class="chips">' + p.techs.map(function (t) { return etiquette(t, 'chip chip-accent'); }).join('') + '</div>' +
      '<div class="modal-text">' + p.description + '</div>' +
      galerie +
      '<div class="modal-actions">' + actions + '</div>';

    corps.querySelectorAll('.gallery button').forEach(function (b) {
      b.addEventListener('click', function () { ouvrirImage(b.dataset.src, b.dataset.caption); });
    });

    overlay.classList.add('open');
    document.getElementById('modalClose').focus();
    document.body.style.overflow = 'hidden';
    if (changerUrl) history.pushState({ id: id }, '', '?id=' + id);
  }

  function fermerProjet() {
    if (!overlay.classList.contains('open')) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    if (location.search) history.replaceState({}, '', location.pathname);
  }

  // clic sur une carte = ouvre la fenêtre (au lieu de changer de page)
  liste.addEventListener('click', function (e) {
    const carte = e.target.closest('.project');
    if (!carte) return;
    e.preventDefault();
    ouvrirProjet(carte.dataset.id, true);
  });

  document.getElementById('modalClose').addEventListener('click', fermerProjet);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) fermerProjet(); });

  // lien direct : projets.html?id=...
  const idUrl = new URLSearchParams(location.search).get('id');
  if (idUrl) ouvrirProjet(idUrl, false);

  window.addEventListener('popstate', function () {
    const id = new URLSearchParams(location.search).get('id');
    if (id) ouvrirProjet(id, false); else { overlay.classList.remove('open'); document.body.style.overflow = ''; }
  });


  // ---------- Image en grand ----------
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');

  function ouvrirImage(src, legende) {
    lbImg.src = src;
    lbImg.alt = legende || 'Capture d\'écran';
    lbCaption.textContent = legende || '';
    lightbox.classList.add('open');
  }
  function fermerImage() { lightbox.classList.remove('open'); }

  lightbox.addEventListener('click', fermerImage);

  // touche Échap : ferme l'image, sinon la fenêtre
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (lightbox.classList.contains('open')) fermerImage(); else fermerProjet();
  });
}
