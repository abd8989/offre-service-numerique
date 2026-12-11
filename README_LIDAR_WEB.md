# SWEET — visualiseur LiDAR V2 (FR/EN)

Extraire à la racine du projet web existant, en conservant la hiérarchie. Les deux pages SWEET, le CSS et le JS LiDAR sont remplacés ; les images RGB/NIR, les pages d'offre de services et leurs scripts ne sont pas modifiés.

## Aperçu dense réel

Le manifeste `assets/lidar/transport-preview-index.js` et les quatre fichiers `transport_dense_7c363e0f9800b99c_*.js` proviennent de l'archive de résultats du même identifiant : 11 041 tirs par cas, 64 580 retours au total, 0,5°, PAVIN BIG à MOR 50 m et temps clair. Les coordonnées, scores, énergies, ordres, incertitudes, références et sondes sont conservés sans arrondi supplémentaire. Seules les métadonnées internes des tuiles ont été retirées. Les 72 contrôles de convergence intégrés des sondes passent ; le statut original `reviewed=false` est conservé. Ce n'est pas une campagne de production validée pour publication finale.

L'index de production `transport-index.js` reste prioritaire s'il existe. L'aperçu dense n'est chargé qu'en son absence. Le manifeste `microphysics-index.js` est toujours attendu depuis le notebook de granulométrie ; aucun résultat fictif n'est inclus. Pour publier uniquement les données approuvées, retirer l'index d'aperçu et les quatre scripts `transport_dense_*` après validation et export officiel. Le patch ne modifie aucun notebook ni le moteur SWEET.

## Essai local

Depuis la racine du projet : `python3 -m http.server 8000`, puis ouvrir `http://localhost:8000/sweet.html` (ou `sweet-en.html`). Les données sont chargées par scripts classiques locaux, sans CDN nécessaire au visualiseur LiDAR.

- Dernier retour par défaut, premier/plus fort/multi et associés disponibles. Le diagnostic associé nécessite la scène de référence ; ne pas le présenter comme une sortie autonome du capteur.
- Taille des points, masquage visuel des retours proches et rejeu des lignes de balayage : opérations d'affichage, aucun calcul physique modifié. Les cartes scientifiques et leurs statistiques restent indépendantes du rejeu et du masquage visuel.
- Vue capteur, oblique, dessus, orbite et zoom synchronisés ; mode plein écran. Couleur score logarithmique : 0,1–100 mV ; distance : 0–60 m ; fraction multidiffusée : 0–10 %. Les extrêmes sont saturés et les échelles sont communes aux deux cas.
- Cartes de distance B−A : seuls les retours associés à une même référence (même tir, différence des distances de référence ≤ 0,1 mm) sont appariés. En cas de plusieurs couples admissibles, priorité au couple maximisant le plus faible des deux scores. Un écart par tir. Cartes de détection : présence d'au moins un retour associé ; carte énergétique : 10 log10(E_B/E_A), si les deux énergies sont strictement positives. Aucun de ces diagnostics ne constitue à lui seul une attribution causale à la multidiffusion.
- Clic : diagnostics du tir. Si les coordonnées angulaires correspondent exactement à une sonde, la sonde est sélectionnée. Les courbes correspondent toujours aux quatre sondes indépendantes à haute statistique, non à chaque tir du raster. Zoom temporel autour de la première surface de référence (si disponible), ou 0–5 m ; affichage logarithmique du signal moyen exporté. Les traits pointillés identifient les distances géométriques de référence, non des échos nécessairement détectables.

Les images NIR restent des références passives distinctes ; aucune superposition géométrique approximative n'a été appliquée. Les réglages instrumentaux et hypothèses (matériaux NIR estimés, bruit non échantillonné, ordre de diffusion et rebonds limités) sont affichés.

## Vérification

Intégrité JSON, dimensions, indices de tirs, coordonnées finies et nombre de retours contrôlés ; syntaxe JavaScript vérifiée avec Node. Les deux sections LiDAR ont été testées dans Chromium par injection locale du HTML/CSS/JS et des scripts de données réels (navigation locale directe bloquée dans l'environnement de test). Les tests ne couvrent pas la page web complète ni les performances du profil de production. Vérifier localement les deux pages avant publication GitHub Pages.
