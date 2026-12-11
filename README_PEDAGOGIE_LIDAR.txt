SWEET — Complément pédagogique LiDAR FR/EN (Cerema)
=================================================

Objectif : expliquer les deux démonstrations sans changer les simulations.
Ce patch ajoute un panneau pédagogique et interactif dans la section LiDAR
existante. Il ne remplace ni le moteur, ni les notebooks, ni le module Python
commun, ni les démonstrations caméra, ni le visualiseur 3D original.

INSTALLATION
1. Extraire cette archive à la racine de 12_sweet_web_project, par-dessus
   les fichiers de l'éventuel ancien complément Probe Explorer.
2. Dans cette racine, exécuter :
       python tools/install_lidar_probe_explorer.py
   Le script ajoute les références JS/CSS aux deux pages sweet.html et
   sweet-en.html ; il retire les références exactes à l'ancien complément
   lidar-pedagogy.js/.css si elles existent. Les copies de sauvegarde sont
   placées à côté du projet (hors racine publiée). Installation idempotente.
3. Tester le site localement :
       python -m http.server 8000
   puis ouvrir http://localhost:8000/sweet.html et sweet-en.html.
4. Ne publier que les fichiers utiles du site et les exports validés.
   Contrôle de taille : python tools/check_lidar_site_size.py

PREREQUIS
La section id="lidar" et le visualiseur LiDAR des patches optiques précédents
sont déjà installés. Les exports L11.4-optics utilisent assets/lidar/
transport-index.js et geometry-index.js, ainsi que les fichiers de cas JS.
L'aperçu transport historique est accepté et identifié comme tel. Aucune
nouvelle donnée de simulation n'est fournie dans cette archive. Les index
manquants affichent un état explicite.

CONTENU
- Explication différente pour les deux expériences : fidélité physique et
  conception optique, même brouillard PAVIN BIG à 905 nm.
- Schémas vectoriels de synthèse (trajets sans diffusion, diffusion simple et
  multiple ; recouvrement des cônes Tx/Rx). Ce sont des schémas de principe,
  pas des résultats de simulation.
- Chaîne de calcul en quatre étapes : émission, transport, réception,
  détection. Explications courtes près des graphiques ; équations, notions
  de Monte Carlo et glossaire dans des sections fermées par défaut.
- Quatre sondes déjà calculées, avec leurs noms et angles, dans des projections
  synchronisées du nuage (vue capteur / dessus). Un clic sur un point utilise
  son beam_id ; il n'y a pas de substitution par une direction voisine.
  Ce panneau est indépendant du visualiseur 3D original, dont le surlignage
  n'est pas modifié. Les sondes à 0,25 degré coïncident avec la grille de
  production. Dans le pilote à 2 degrés fourni, elles sont hors grille.
- Courbes issues des exports réels : somme des énergies impulsionnelles
  H_n[k] (fJ/bin), tension moyenne (mV), fraction multidiffusée (%), détail
  dépliable des contributions n=0, n=1, n>=2. Pas de reconstitution inventée
  du score temporel, du bruit ou de la réponse intermédiaire après convolution.
- Repère gris discontinu : surface géométrique du rayon central. Repère orange
  pointillé : écho accepté dans la première réalisation de la sonde choisie.
  Les courbes utilisent ct/2 ; les nuages la distance reconstruite (bistatique
  si nécessaire). Les sondes sont calculées séparément du raster et leurs
  échos ne coïncident donc pas nécessairement avec ceux du nuage.
- Charte : orange Cerema --cerema-orange (#ef7757), orange foncé #ad3b1f,
  gris chaud et bleu de contraste. Aucun changement de style des autres sections.

PRODUCTION
Conserver les notebooks actuels et les caches. Passer PROFILE='production',
RUN=True, CHECK_CONVERGENCE=True et PUBLISH=False. Pour commencer à MOR 50 m
seulement, définir VISIBILITY_LIST=(50,) dans chacun. Après convergence et
inspection, renseigner REVIEW_NOTE et activer PUBLISH selon le workflow existant.
Les quatre sondes suffisent à cette version. Pas de nouveaux calculs imposés.

VERIFICATIONS ET LIMITES
Syntaxe JS/Python ; installateur répété ; tests Chromium FR/EN sur les vrais
résultats du pilote transport, sélecteurs, sondes hors grille, détail des
ordres, changement de MOR et état des données absentes. Test de la branche
optique avec les vraies données coaxiales seules, et mise en page 390/1280 px.
Les résultats détaillés des configurations 2 et 5 cm et les pages exactes après
les derniers patches n'étaient pas disponibles ; aucun test de production GPU
ni d'intégration complète dans ces pages n'est revendiqué. Pas de données
fictives livrées. Le patch ne change pas la physique ni les empreintes des caches.
