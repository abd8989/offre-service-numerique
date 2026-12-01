# SWEET et offre de services — V9 FR/EN

## Installation
Extraire l'archive dans le dossier parent du projet existant (fusionner `12_sweet_web_project/`). Ne pas supprimer `assets/` ni `data/`. Ouvrir `index.html` ou `services.html` ; les drapeaux FR/EN renvoient à la page équivalente. Les anciennes URL françaises et les ancres `#demo`, `#foglab` sont conservées.

## Données
Les 25 WebP de la campagne V6, les trois WebP du comparateur principal et `assets/foglab-v6-data.js` sont inchangés. Le patch ne contient pas d'images, ni de registre HDR de remplacement. Les noms de fichiers et clés historiques PAVIN/SF79 ne changent pas ; seuls les libellés de présentation sont traduits. Les profils HDR sont chargés depuis `assets/foglab-hdr-data.js` s'il existe et si ses métadonnées sont compatibles. Le script de génération V8 est inclus pour les installations qui ne le possèdent pas encore.

Depuis la racine du site, avec l'environnement Python du notebook (NumPy, OpenCV avec support EXR) :

```sh
python tools/build_foglab_hdr.py --campaign ../10_SWEET_Urban_Demo/results/foglab_<RUN_ID> --stage-exr
```

Remplacer `<RUN_ID>` par la campagne réellement utilisée. Retirer `--stage-exr` pour éviter la duplication des EXR. Ne pas renommer les fichiers. Les EXR ne sont pas téléchargés par le navigateur ; seul le registre généré est utilisé. Ne pas publier les EXR si leur distribution n'est pas souhaitée.

## Identité visuelle
Palette chaude fondée sur l'orange du logo Cerema (#ef7757), avec contraste adapté au texte. Les codes exacts du CSS institutionnel n'ont pas été confirmés. Les deux URL d'images sur cerema.fr sont renseignées dans `brand-config.js` (repli sur les deux logos du projet RTE-DENSE si la paire échoue, puis texte). Le chargement distant réel des logos doit être vérifié dans le navigateur de publication.

## Vérification
Tests de syntaxe JavaScript, chemins locaux et interactions Chromium FR/EN sur 390, 768 et 1440 px, avec scripts et images de test intégrés pour contourner les restrictions réseau de l'environnement. Les sélecteurs des 25 configurations, comparateur, état temps clair, zooms, graphiques et données HDR absentes/synthétiques sont testés. Aucun résultat HDR synthétique n'est livré. La validation de l'analyse HDR réelle reste à effectuer après génération des données à partir des EXR de la campagne.
