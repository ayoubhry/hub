/* ---- À MODIFIER : tout le contenu du site se règle ici ----
   Projets
     img   : visuel de l'icône (dossier assets/img)
     bg    : dégradé derrière l'icône
     light : true si le dégradé est clair
     live  : adresse du site en ligne (facultatif). Si elle existe, la fenêtre du projet propose un « Aperçu en direct ».
     open  : où mène « Ouvrir » dans le terminal et les menus. Par défaut le dépôt GitHub ; 'live' = le site du projet.
     state : petite mention affichée sous le nom (stage, formation…)
   Style du bureau (defaultShell) : 'auto' (celui de l'ordinateur du visiteur), 'macos', 'windows' ou 'linux'. */
window.SITE = {
  gh: 'ayoubhry',
  name: 'Ayoub Houraoui',
  role: 'Étudiant en BTS SIO option SISR',
  city: 'Caen',
  avatar: 'https://avatars.githubusercontent.com/u/189090772',
  email: 'ayoub.houraoui.contact@gmail.com',
  linkedin: 'https://fr.linkedin.com/in/ayoub-houraoui',
  about: "Cette page réunit mes projets : un portfolio, un dépôt de documentation, un outil qui cartographie les menus des McDonald's de Caen, le projet d'infrastructure d'une mairie réalisé en BTS SIO, un logiciel de machines virtuelles et un lecteur de musique.",

  defaultShell: 'auto',

  /* Sons : dépose tes fichiers dans assets/audio/ (.m4a ou .mp3 ; si un fichier manque, un petit bip est joué à la place).
     home = ouverture de session · launch = ouverture d'un projet */
  sounds: {
    home: ['assets/audio/home.m4a', 'assets/audio/home.mp3'],
    launch: ['assets/audio/launch.m4a', 'assets/audio/launch.mp3'],
    debug: false             // true : affiche un message si un son est introuvable ou refusé
  },
  bootMs: 3000,              // durée de l'écran de démarrage (ms)
  recent: 'kernos',          // projet « récent » par défaut (remplacé automatiquement par le dépôt mis à jour le plus récemment)

  projects: [
    { repo: 'portfolio', name: 'Portfolio', img: 'assets/img/portfolio.png', fit: 'icon', bg: ['#0f3057', '#2a8fd6'],
      live: 'https://ayoubhry.github.io/portfolio/', open: 'live',
      desc: 'Mon portfolio personnel en une seule page : animation canvas, effet machine à écrire, animations au scroll et affichage adapté au mobile.',
      tags: ['HTML', 'CSS', 'JavaScript'] },
    { repo: 'docs', name: 'Docs', img: 'assets/img/docs.svg', fit: 'icon', bg: ['#eef2fb', '#b9cbf2'], light: true,
      live: 'https://ayoubhry.github.io/docs/', open: 'live',
      desc: 'Site de documentation en HTML, CSS et JavaScript.',
      tags: ['HTML', 'CSS', 'JavaScript'] },
    { repo: 'mcdo-tracker', name: 'Mcdo Tracker', img: 'assets/img/mcdo-tracker.png', fit: 'icon', bg: ['#070d24', '#1a2d66'], state: 'Stage - Hérouville St-Clair',
      desc: "Interface web locale qui récupère les menus UberEats des McDonald's de Caen et les affiche sur une carte interactive, avec recherche d'un produit dans tous les restaurants.",
      tags: ['Python', 'Flask', 'Playwright', 'Leaflet'] },
    { repo: 'ad-mairie', name: 'AD Mairie', img: 'assets/img/ad-mairie.svg', fit: 'icon', bg: ['#10264f', '#3b6fd8'], state: 'BTS SIO',
      live: 'https://ayoubhry.github.io/ad-mairie/', open: 'live',
      desc: "Système d'information d'une mairie fictive (Condé en Normandie) réalisé en BTS SIO SISR : Active Directory, VLAN, DHCP/DNS, intranet, DMZ web et partages SMB.",
      tags: ['Windows Server', 'PowerShell', 'Cisco Packet Tracer'] },
    { repo: 'kernos', name: 'Kernos', img: 'assets/img/kernos.png', fit: 'icon', bg: ['#05070c', '#12244a'],
      live: 'https://ayoubhry.github.io/kernos/', open: 'live',
      desc: "Logiciel de machines virtuelles pour Windows, gratuit, open source et en français : il fait tourner Linux ou Windows dans une fenêtre, avec instantanés, dossiers partagés et labo réseau.",
      tags: ['Rust', 'Virtualisation', 'Réseau'] },
    { repo: 'soundstream', name: 'Soundstream', img: 'assets/img/soundstream.png', fit: 'full', bg: ['#1c1236', '#4a2450'],
      live: 'https://ayoubhry.github.io/soundstream/', open: 'live',
      desc: "Lecteur de musique de bureau pour Windows, basé sur le projet open source Pear Desktop : sans publicités, paroles synchronisées, import Spotify et mini-lecteur flottant.",
      tags: ['Electron', 'TypeScript', 'SolidJS'] }
  ],

  /* Compétences : une ligne = un bloc. */
  skills: [
    { t: 'Applications de bureau', n: 'Kernos et Soundstream', items: ['Rust', 'TypeScript', 'Electron', 'SolidJS'] },
    { t: 'Développement web', n: 'Portfolio, Docs et interface de Mcdo Tracker', items: ['HTML 5', 'CSS 3', 'JavaScript', 'GitHub Pages'] },
    { t: 'Python', n: 'Serveur, scraping et carte dans Mcdo Tracker', items: ['Flask', 'Playwright', 'API REST', 'Leaflet'] },
    { t: 'BTS SIO option SISR', n: 'Les 3 blocs de compétences du diplôme', items: ['Support et services informatiques', 'Administration systèmes et réseaux', 'Cybersécurité'] }
  ]
};
