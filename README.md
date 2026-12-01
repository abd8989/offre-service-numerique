# SWEET — projet des deux pages web
Ouvrir `index.html` ou `services.html` dans un navigateur. Aucun serveur ni dépendance externe nécessaire pour les démonstrations. Les liens de publication/PAVIN requièrent Internet. Les deux pages sont reliées entre elles.

## Fog Lab V5
Les images existantes sont conservées. Les comparateurs publics n'affichent que les WebP OptiX ; les fichiers bruts historiques ne sont pas supprimés. La section 2 affiche les cinq distributions normalisées à gauche des axes log diamètre / linéaire densité, et les fonctions de phase polaires à droite de l'image. Le fichier `assets/foglab-v5-data.js` initial contient uniquement les DSD calculées depuis les CSV PAVIN 40 m et les lois SF79, pas de phase fabriquée. Les courbes de phase apparaissent après exécution du préflight SWEET. Copier le contenu du dossier `web/foglab_<empreinte>/assets/` du projet de démo dans `assets/` ici. Ne pas effacer `assets/foglab-data.js` ni les WebP existants. Ne pas réappliquer le JS initial du patch sur un registre V5 déjà généré.

## Campagnes prioritaires
- Fog Lab : 5 distributions × MOR 20, 50, 100, 200, 500 m. La campagne utilise un seul modèle de milieu à 550 nm ; le pilote RGB est séparé. Les courbes SF79 sont des formes de référence recalibrées à chaque MOR, non les concentrations originales du rapport. Les phases réexportées des configurations historiques ne prouvent pas à elles seules la provenance exacte des images historiques.
- Cas éclairage : 2 distributions IES × air clair, 50 et 20 m = 6 configurations, à flux comparable, même géométrie et exposition. Comparer contrastes, profils et luminance de voile. Fournir les intensités/flux réellement utilisés.
- Cas visibilité : cibles de réflectance caractérisée à 5/10/20/30/40 m dans une même scène, 1 air clair + 3 MOR (20/50/100 m), 4 simulations pour une granulométrie. Comparer contraste local et incertitude. Le seuil de détection dépend du capteur et de l'algorithme.
- Validation PAVIN : réutiliser un cas expérimental documenté (SIMPA) et comparer les grandeurs HDR/mesures avec barres d'incertitude. Ajouter mesures de référence, conditions aux limites, profils et erreur. Aucun résultat expérimental inclus dans l'archive.
- Extension spectrale : 550/850/1550 nm avec sources, matériaux, indice de l'eau et capteurs caractérisés. Ne pas présenter les résultats monochromatiques comme des acquisitions de caméra sans modèle de réponse.

## Précautions scientifiques
MOR à 5 % : β_ext(550 nm) = −ln(0,05)/V. Convention vérifiée dans le notebook source. Pour chaque DSD mesurée (non normalisée), appliquer un facteur de concentration unique à tous les bins, calculé à partir de β_ext brut et cible. Conserver la forme et utiliser les unités de diamètre appropriées. Calculer le spectre des coefficients avec la même concentration physique. Comparer quantitativement les résultats sur EXR bruts, pas sur WebP/OptiX. Koschmieder du rendu fourni utilise un L∞ RGB ajusté sur le rendu SWEET brut (non indépendant). Le comparateur est illustratif, pas une validation.

## Avant publication
Valider droits d'usage des assets, identité visuelle Cerema, textes et périmètre commercial, contact, maturité des fonctionnalités, cohérence du MOR, licences et crédits, statistiques/mesures. Les pages sont des maquettes FR non officielles, sans backend, sans formulaire de collecte ni traduction EN. Les fonctions de phase sont intégrées par le registre généré ; les données réelles restent nécessaires.
