# HubOS — hub de projets d'Ayoub Houraoui

Un hub de projets qui se présente comme un système d'exploitation : bureau, fenêtres déplaçables, dock ou barre des tâches, terminal, paramètres. Le site est statique (HTML, CSS et JavaScript, sans build) et fonctionne tel quel sur GitHub Pages.

## Ce que fait le site

- **Trois styles de bureau** : macOS (barre de menus + dock), Windows (barre des tâches + menu Démarrer) et Linux GNOME (barre du haut + dock à gauche + vue Activités). Par défaut, le style s'adapte à l'ordinateur du visiteur. Il se change dans *Paramètres* ou avec la commande `shell` du terminal.
- **Affichage mobile** : sous 760 px de large, le bureau devient un écran d'accueil et chaque fenêtre s'ouvre en plein écran.
- **Fenêtres** : déplacement, redimensionnement par les 8 bords, double-clic pour agrandir, aimantation aux bords de l'écran (plein écran, moitié gauche, moitié droite), réduction vers le dock.
- **Applications** : Projets (explorateur), À propos, Compétences, Contact, Terminal, Paramètres, plus un lien GitHub et un lien LinkedIn.
- **Fenêtre de projet** : onglet *Détails* et onglet *Aperçu en direct* (le site du projet dans un cadre). Si le site refuse d'être affiché dans un cadre, un lien « Ouvre le site dans un nouvel onglet » reste disponible.
- **Projet récent** : au démarrage, le site interroge l'API GitHub pour repérer le dépôt mis à jour le plus récemment et l'annonce sur l'écran de verrouillage. Si l'API est injoignable, c'est `recent` dans `js/data.js` qui est utilisé.
- **Terminal** : `help`, `ls`, `cd`, `cat`, `tree`, `open`, `projects`, `skills`, `contact`, `neofetch`, `theme`, `shell`, `wallpaper`, `lock`, `reboot`, `shutdown`… avec complétion par Tab et historique avec ↑ / ↓.
- **Paramètres** : thème clair ou sombre, couleur d'accent, fond d'écran, style du bureau, transparence, profondeur, sons et volume, animations, horloge 24 h, écran de démarrage, fenêtre de bienvenue. Les choix sont gardés dans le navigateur (`localStorage`, clé `hubos.prefs`).

## Raccourcis

| Raccourci | Action |
|---|---|
| `Ctrl` + `Espace` | Ouvrir ou fermer le lanceur (Démarrer / Launchpad / Activités) |
| `Alt` + `T` | Ouvrir le terminal |
| `Alt` + `W` | Fermer la fenêtre active |
| `Alt` + `M` | Réduire la fenêtre active |
| `Alt` + `F` | Agrandir / restaurer la fenêtre active |
| `Échap` | Fermer le menu ou le lanceur |

## Liens directs et options d'adresse

- `https://ayoubhry.github.io/hub/#ad-mairie` ouvre directement la fenêtre du projet (le nom est celui du dépôt). Les valeurs possibles sont `projets`, `apropos`, `competences`, `contact`, `terminal`, `parametres` ou le nom d'un dépôt.
- `?skip` passe l'écran de démarrage et l'écran de verrouillage.
- L'écran de démarrage n'est montré qu'une fois par session de navigateur.

## Modifier le contenu

Tout se règle dans **`js/data.js`** (il est commenté en français) :

- **Ajouter un projet** : copier une ligne de `projects`, changer `repo`, `name`, `desc`, `tags`, et déposer l'icône dans `assets/img/`. Renseigner `live` si le projet a un site en ligne.
- **Compétences** : modifier le tableau `skills`.
- **Contact et profil** : `name`, `role`, `city`, `email`, `linkedin`, `about`.
- **Style par défaut** : `defaultShell: 'auto'` (ou `'macos'`, `'windows'`, `'linux'`).
- **Sons** : remplacer les fichiers de `assets/audio/` (`home` = ouverture de session, `launch` = ouverture d'un projet). Un fichier manquant est remplacé par un petit bip.
- **Durée de l'écran de démarrage** : `bootMs`.

## Mettre en ligne sur GitHub Pages

1. Dans le dépôt `hub`, supprimer l'ancien contenu (garder `.git`).
2. Copier le contenu de ce dossier à la racine du dépôt (`index.html`, `css/`, `js/`, `assets/`, `LICENSE`).
3. Commit puis push sur la branche publiée par GitHub Pages. Le site est servi sur `https://ayoubhry.github.io/hub/`.

Pour tester en local, depuis ce dossier :

```
python3 -m http.server 8000
```

puis ouvrir `http://localhost:8000`. Il faut passer par un serveur : ouvrir `index.html` par double-clic bloquerait certaines ressources.

## Structure

```
index.html            page unique et structure du bureau
css/base.css          thèmes, couleurs d'accent, fonds d'écran, composants
css/shell.css         barres, docks, lanceurs, menus, notifications
css/windows.css       fenêtres et contenu de chaque application
css/boot.css          démarrage, verrouillage, extinction
js/data.js            contenu du site (à modifier)
js/prefs.js           préférences et détection du système
js/icons.js           icônes (sprite SVG)
js/sfx.js             sons
js/ui.js              menus, notifications, utilitaires
js/wm.js              gestionnaire de fenêtres
js/apps.js            applications
js/terminal.js        terminal
js/shell.js           barres, docks, lanceur, icônes du bureau
js/main.js            démarrage, verrouillage, alimentation
assets/               images, sons, polices (Inter, JetBrains Mono)
```

## Limites connues

- L'aperçu en direct dépend du site affiché : s'il interdit d'être intégré dans un cadre (en-tête `X-Frame-Options` ou `frame-ancestors`), le cadre reste vide et le lien « nouvel onglet » prend le relais. Les sites hébergés sur GitHub Pages sont normalement acceptés.
- Les sons ne démarrent qu'après une action du visiteur (règle des navigateurs) : le son d'ouverture de session joue donc au clic sur « Ouvrir la session ».
- Les polices sont hébergées avec le site, aucune ressource externe n'est chargée en dehors de l'avatar GitHub et de l'API GitHub.

Licence : voir `LICENSE`.
