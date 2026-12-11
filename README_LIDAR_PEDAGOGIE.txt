SWEET LiDAR — restitution pédagogique FR/EN

Installation : copier lidar-demo.js et lidar-demo.css à la racine du projet
12_sweet_web_project, en remplaçant les versions du patch Optical Design.
Les deux pages SWEET existantes chargent déjà ces fichiers. Aucun HTML,
aucun notebook, aucune donnée LiDAR ni cache de calcul ne sont remplacés.
Actualiser le navigateur (Ctrl+F5) pour contourner le cache HTTP.

Les deux démonstrations restent : fidélité physique et conception optique.
Palette : orange #ef7757, charbon #342a26 et blanc cassé #fcf9f7,
repris des dernières variables de style.css du projet fourni. Des couleurs
scientifiques distinctes restent utilisées pour les cartes différentielles.
Les schémas sont des illustrations de principe, pas des résultats calculés.

Publication : dans les notebooks, conserver PUBLISH=False durant les calculs.
Après examen des résultats et réussite des contrôles, remplir REVIEW_NOTE,
puis activer PUBLISH=True. Les exports utilisent assets/lidar/transport-index.js
et assets/lidar/geometry-index.js ; le visualiseur lit ces données sans modification.

Validation locale : syntaxe JavaScript (node --check), tests FR et EN en
Chromium par injection locale du DOM et des cinq véritables cas pilote à 50 m
fournis dans f96841798e4a6875.zip. Le cas optique sans données est traité sans
nuage inventé. La navigation directe locale est bloquée dans cet environnement.
Les résultats de production et le déploiement GitHub Pages restent à vérifier.
