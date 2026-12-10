// =====================================================
//  JavaScript commun à toutes les pages
//  1. Thème clair / sombre
//  2. Menu mobile
//  3. Barre de progression
//  4. Apparition au scroll + barres de compétences + compteurs
//  5. Texte qui s'écrit (accueil)
//  6. Onglets (page À propos)
//  7. Affichage du CV (page Contact)
// =====================================================

// ---------- 1. Thème ----------
const themeBtn = document.getElementById('themeBtn');
const html = document.documentElement;

const iconSun = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const iconMoon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

function afficherIconeTheme() {
  const sombre = html.getAttribute('data-theme') === 'dark';
  themeBtn.innerHTML = sombre ? iconSun : iconMoon;
  themeBtn.setAttribute('aria-label', sombre ? 'Passer en mode clair' : 'Passer en mode sombre');
}
afficherIconeTheme();

themeBtn.addEventListener('click', function () {
  const nouveau = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', nouveau);
  localStorage.setItem('theme', nouveau);
  afficherIconeTheme();
});


// ---------- 2. Menu mobile ----------
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');

if (burger) {
  burger.addEventListener('click', function () {
    const ouvert = mobileMenu.classList.toggle('open');
    burger.setAttribute('aria-expanded', ouvert);
    document.body.style.overflow = ouvert ? 'hidden' : '';
  });
}


// ---------- 3. Barre de progression ----------
const progress = document.getElementById('progress');
window.addEventListener('scroll', function () {
  const hauteur = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (window.scrollY / hauteur * 100) + '%';
}, { passive: true });


// ---------- 4. Apparition au scroll ----------
// Les éléments avec la classe "reveal" apparaissent quand on arrive dessus.
// On décale un peu chaque élément d'un même groupe (effet "cascade").
const elementsReveal = document.querySelectorAll('.reveal');
elementsReveal.forEach(function (el) {
  const freres = Array.from(el.parentElement.children).filter(function (c) { return c.classList.contains('reveal'); });
  const rang = Math.min(freres.indexOf(el), 5);
  el.style.setProperty('--delay', (rang * 60) + 'ms');
});

function animerBarres(zone) {
  zone.querySelectorAll('.bar-fill').forEach(function (barre) {
    barre.style.width = barre.dataset.width + '%';
  });
}

function animerCompteur(el) {
  const cible = parseInt(el.dataset.count, 10);
  const duree = 900;
  const debut = performance.now();
  function pas(maintenant) {
    const avancement = Math.min((maintenant - debut) / duree, 1);
    const adouci = 1 - Math.pow(1 - avancement, 3); // départ rapide, fin douce
    el.textContent = Math.round(cible * adouci);
    if (avancement < 1) requestAnimationFrame(pas);
  }
  requestAnimationFrame(pas);
}

const observateur = new IntersectionObserver(function (entrees) {
  entrees.forEach(function (entree) {
    if (!entree.isIntersecting) return;
    const el = entree.target;
    el.classList.add('visible');
    animerBarres(el);
    el.querySelectorAll('[data-count]').forEach(animerCompteur);
    observateur.unobserve(el);
  });
}, { threshold: 0.15 });

elementsReveal.forEach(function (el) { observateur.observe(el); });


// ---------- 5. Texte qui s'écrit ----------
const zoneTexte = document.getElementById('typewriter');
if (zoneTexte) {
  const mots = ['data & visualisation.', 'développement web.', 'nouvelles technologies.', 'science des données.'];
  let numMot = 0;
  let numLettre = 0;
  let efface = false;

  function ecrire() {
    const mot = mots[numMot];
    if (!efface) {
      numLettre++;
      if (numLettre === mot.length) { efface = true; zoneTexte.textContent = mot; return setTimeout(ecrire, 1800); }
    } else {
      numLettre--;
      if (numLettre === 0) { efface = false; numMot = (numMot + 1) % mots.length; }
    }
    zoneTexte.textContent = mot.slice(0, numLettre);
    setTimeout(ecrire, efface ? 35 : 70);
  }

  // si la personne préfère moins d'animations, on affiche juste le premier mot
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    zoneTexte.textContent = mots[0];
  } else {
    setTimeout(ecrire, 600);
  }
}


// ---------- 6. Onglets (À propos) ----------
function switchBilan(id, bouton) {
  document.querySelectorAll('.panel').forEach(function (p) { p.classList.remove('active'); });
  document.querySelectorAll('.tab').forEach(function (t) { t.classList.remove('active'); });
  document.getElementById('bilan-' + id).classList.add('active');
  bouton.classList.add('active');
}


// ---------- 7. CV (Contact) ----------
function toggleCV() {
  const viewer = document.getElementById('cvViewer');
  const ouvert = viewer.classList.toggle('open');
  document.getElementById('cvBtn').textContent = ouvert ? 'Fermer le CV' : 'Voir le CV';
}


// ---------- 8. Photo qui s'incline un peu avec la souris (accueil) ----------
const photoWrap = document.querySelector('.photo-wrap');
const sourisFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const moinsAnim = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (photoWrap && sourisFine && !moinsAnim) {
  const zoneSouris = photoWrap.parentElement;   // on mesure le parent, qui ne bouge pas
  zoneSouris.addEventListener('pointermove', function (e) {
    const zone = zoneSouris.getBoundingClientRect();
    const x = (e.clientX - zone.left) / zone.width - 0.5;   // de -0.5 à 0.5
    const y = (e.clientY - zone.top) / zone.height - 0.5;
    photoWrap.style.transform = 'perspective(900px) rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 8) + 'deg)';
  });
  zoneSouris.addEventListener('pointerleave', function () {
    photoWrap.style.transform = '';
  });
}
