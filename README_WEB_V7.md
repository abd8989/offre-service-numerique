# SWEET — amélioration des pages web (V7)

## Installation
Extraire le patch dans le dossier parent de `12_sweet_web_project/` ou copier ses fichiers à la racine du projet existant. Ne pas supprimer `assets/`. Ouvrir `index.html` et `services.html`. Les 25 WebP et le registre `assets/foglab-v6-data.js` sont inchangés. Aucun calcul SWEET nécessaire. La section 1 conserve les trois images de référence.

## Fog Lab
- Sélection A/B indépendante à MOR commune, cadrage synchronisé (scène, phares, feux arrière/vert, rouge, lampadaire) ; images OptiX seulement.
- DSD sous forme de densité par classe, axe x log, y linéaire ; aire unité sur ln D.
- Phase polaire log et phase cartésienne avec zoom 5/30/180°, limites identiques entre A/B. 0° = avant. Les couleurs et styles de trait sont distincts.
- Fraction de diffusion simple dans un cône F(alpha) : 2π intégrale de P11 sur mu entre cos(alpha) et 1, divisée par l'intégrale sur [-1,1]. Trapèzes en mu, interpolation linéaire en mu pour une borne intermédiaire. Estimation basée sur la grille web 0,15°, pas sur la LUT native intégrale ; ne pas assimiler à l'énergie des halos après multidiffusion. Intégrales avant renormalisation : Big 1,002416 ; Small 1,002497 ; Radiation 4 1,000404 ; Radiation 3 1,001566 ; Advection 1 1,017604. La valeur de g dans le tableau provient du registre moteur et n'est pas recalculée sur le rééchantillonnage. P11(0°) est la valeur exportée, non renormalisée. Aucune extrapolation spectrale.
- Tous les rendus utilisent la phase de milieu à 550 nm, 2048 SPP d'après le registre. MOR = -ln(0,05)/beta. Les WebP ne sont pas des données radiométriques. Les intensités de feux sont illustratives.

## Identité visuelle
Palette bleu foncé/orange corail inspirée de l'identité documentée du Cerema, pas une extraction certifiée des CSS actuelles. Variables dans `style.css`.
Les deux logos proviennent par défaut des fichiers utilisés dans le site RTE-DENSE, dont les chemins sont confirmés par son code et son dépôt public. Lien cliquable vers cerema.fr. Le chargement direct des images distantes n'a pas pu être testé dans l'environnement de travail. En cas d'échec, repli textuel (pas de logo isolé ni de logo inventé). Le kit officiel prescrit un bloc complet sur fond blanc, sans déformation ; vérifier les tailles et autorisations avec la communication avant publication.
Pour remplacer les URL RTE-DENSE par celles du site Cerema, ouvrir la page officielle dans un navigateur, inspecter les images du bandeau et copier leurs URL directes, ou lancer :

```
python tools/configure_cerema_brand.py
python tools/configure_cerema_brand.py --combined 'URL_DIRECTE_DU_BLOC_MARQUE'
# ou : python tools/configure_cerema_brand.py --republic 'URL_RF' --cerema 'URL_CEREMA'
```

Le script vérifie domaine, réponse et type MIME image puis renseigne `brand-config.js`. Si les logos officiels sont des SVG inline ou intégrés en CSS et n'ont pas d'URL publique, demander au service communication le bloc-marque et son mode de mise à disposition. Ne pas inventer des chemins.

## Sources consultées
- Cerema : https://www.cerema.fr/fr/presse/kit-logo-cerema ; https://www.cerema.fr/fr/mentions-legales ; https://www.cerema.fr/fr/actualites/conference-presse-nouveau-cerema-monde-grande-mutation
- PAVIN : https://www.cerema.fr/fr/activites/services/plateforme-pavin-meteo-extreme-evaluer-developper-vos
- RTE-DENSE : https://abd8989.github.io/rte-dense/index.html#publications ; code https://raw.githubusercontent.com/abd8989/rte-dense/main/index.html ; assets https://github.com/abd8989/rte-dense/tree/main/assets
- SWEET : https://doi.org/10.3390/jimaging9020054 ; https://doi.org/10.3390/jimaging10120306 ; https://www.sciencedirect.com/science/article/abs/pii/S0021850226001631 (titre vérifié via index de recherche, accès intégral refusé).
- Shettle & Fenn (1979) : AFGL-TR-79-0214, section 2.7, tableau 7 (référence du registre existant) ; https://web.gps.caltech.edu/~vijay/Papers/Aerosol/SF79-Aerosol-Models-part2of4.PDF

## Contrôles
25 images présentes, 1920×1080 ; 25 métadonnées 2048 SPP ; écart absolu extinction cible < 10^-6 m^-1 ; sigma+kappa cohérent à 10^-7 m^-1 ; 5 DSD aire unité ; 5 phases avec intégrale web à moins de 2 % de 1. Contrôle syntaxe JS et Python, liens locaux, interactions Chromium avec assets de test intégrés (navigation file:// et localhost bloquée dans l'environnement), 390/768/1440 px. Les images du test navigateur sont des miniatures des fichiers originaux ; fichiers de production non modifiés. Les logos distants et l'intégration sur le domaine de publication restent à tester.

## À valider
Kakémono absent de l'archive et des pièces jointes accessibles : aucun contenu ni graphique repris. L'offre est consolidée à partir des deux pages et de l'offre PAVIN publiée ; périmètre commercial, délais, livrables et autorisation d'usage du bloc-marque à valider avant publication. Polarisation : recherche en cours. Multi-GPU : implémenté selon l'information du porteur. Aucun benchmark comparatif, gain de temps, garantie ou résultat expérimental inventé.
