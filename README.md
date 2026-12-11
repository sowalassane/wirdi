# Wirdî · وِرْدِي

Application gratuite pour les invocations du matin et du soir, la lecture et l'écoute du Coran, et l'apprentissage de la lecture de l'arabe.

**Conçue par Alatec.**

🔗 Application : https://sowalassane.github.io/wirdi/

## Fonctionnalités
- Invocations du matin et du soir (Hisn al-Muslim) : arabe vocalisé, translittération, traduction française, compteur et audio
- La Citadelle du musulman complète : 133 chapitres, 283 invocations, recherche, compteur pour les invocations répétées
- Coran : mushaf de Médine page par page (téléchargeable pour le hors connexion, signets des sourates), lecture du texte page par page ou verset par verset avec traduction, écoute avec plusieurs récitateurs
- Apprendre l'arabe : alphabet, voyelles, syllabes, vocabulaire, quiz et arabe courant
- Fonctionne hors connexion, sans compte, sans publicité, sans collecte de données

## Organisation du code
Site statique sans étape de compilation (Cloudflare Pages). Le code est en modules ES natifs dans `js/`, chargés par `<script type="module" src="js/app.js">` avec `modulepreload` :
- `js/app.js` : rendu des écrans, compteur, feuilles, raccourcis, démarrage
- `js/base.js` : état (`cur`, `idx`, modifiés par `setCur`/`setIdx`), réglages, progression, accueil
- `js/donnees.js` : charge `adhkar.json` (invocations du matin et du soir)
- `js/citadelle.js`, `js/audio.js`, `js/coran.js`, `js/coran-pages.js` (pages, mushaf, versets, écoute), `js/apprendre.js`, `js/priere.js`

Un module ne peut pas réaffecter une variable importée : passer par son setter (`setCur`, `setIdx`, `setAutoChain`, `setHapticTap`). Penser à incrémenter `CACHE` dans `sw.js` et à ajouter tout nouveau fichier à `ASSETS`.

## Sources
- Texte, translittération et traduction du Coran : Tanzil (tanzil.net)
- Pages du mushaf de Médine (dossier `mushaf/`) : Complexe du Roi Fahd pour l'impression du Saint Coran, images générées par quran.com-images et compressées par tarekeldeeb/madina_images
- Récitations du Coran : Islamic Network / Al Quran Cloud
- Audio des invocations : HisnMuslim.com
- La Citadelle du musulman (`citadelle.json`) : Sa'îd ibn 'Alî ibn Wahf Al-Qahtânî ; arabe, translittération et traduction de l'édition gratuite AR-FR de Badr B. (github.com/Kiwifu/la-citadelle-du-musulman, diffusion libre, vente interdite) ; titres arabes des chapitres : github.com/rn0x/hisn_almuslim_json

Politique de confidentialité : https://sowalassane.github.io/wirdi/politique-confidentialite.html

© 2026 Alatec. Tous droits réservés.
