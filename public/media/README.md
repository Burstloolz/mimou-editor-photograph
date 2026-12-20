# Médias — Mimou Editor Photograph

Le portfolio utilise une architecture automatique à **deux dossiers** :

1. **`public/media/montage/`** — Déposez ici vos vidéos montées (`.mp4`, `.mov`, `.webm`, `.m4v`).
2. **`public/media/photographe/`** — Déposez ici vos photographies retouchées (`.jpg`, `.jpeg`, `.png`, `.webp`).

## Synchronisation automatique (sans modifier le code)
À chaque lancement de `npm run dev`, `npm run build` ou `npm run sync-media`, le script `scripts/sync-media.mjs` :
- Copie automatiquement les nouveaux fichiers trouvés dans `public media montage/` ou `public media photographe/` (sans jamais supprimer vos originaux).
- Encode proprement les noms de fichiers contenant des espaces ou accents.
- Détecte le format naturel (`9:16`, `4:5`, `3:4`, `16:9`) et génère `src/data/mediaManifest.json`.
- Met instantanément à jour les galeries **Showcase**, **Montage** et **Photographe**.
