# Kilomètre · Groupe A · Livrable 2

Un outil qui produit, pour un loueur de véhicules, une vidéo façon Loom faite pour lui seul.
L'entrée est une agence trouvée par la prospection du CRM : son site et un avis Google sur un litige.
Le seul passage humain est la dictée du script. La sortie est une vidéo de 50 à 60 secondes.

## Les trois contenus

| Prospect | Vidéo | Planche de contrôle |
|---|---|---|
| IonyKar, Bastille, Paris | [videos/ionykar.webm](videos/ionykar.webm) | [controles/ionykar.png](controles/ionykar.png) |
| ADA Toulon Gare | [videos/ada-toulon.webm](videos/ada-toulon.webm) | [controles/ada-toulon.png](controles/ada-toulon.png) |
| Leo&Go, Lyon | [videos/leoandgo.webm](videos/leoandgo.webm) | [controles/leoandgo.png](controles/leoandgo.png) |

Le process complet, un script découpé en AIDA, le temps et le coût, les limites et les traces sont dans [livrable2.md](livrable2.md).

## Lancer l'outil

Il faut seulement Node.js et Microsoft Edge, sans aucune dépendance à installer.

```
node outil/serveur.js
```

1. Ouvrir http://localhost:8765/ : la page de dictée affiche le script de chaque prospect.
2. Enregistrer la dictée (ou envoyer un fichier audio), puis cliquer sur « Garder cette prise ».
3. Le montage démarre tout seul. La vidéo arrive dans `videos/`, la vignette à côté.
4. Contrôle : `node outil/controler.js <slug>` écrit la durée, le son et une planche de 6 images dans `controles/`.

| Fichier | Rôle |
|---|---|
| `outil/prospects.json` | Entrée et analyse : faits, sources, script AIDA, réglages du défilement et du curseur |
| `outil/dictee.html` | Page de dictée qui affiche le script et enregistre la voix |
| `outil/serveur.js` | Serveur local : reçoit les dictées et lance les montages un par un |
| `outil/generer.js` | Ouvre la page de montage dans Edge sans fenêtre et récupère la vidéo |
| `outil/montage.html` | Moteur de montage : site, curseur, avis, état des lieux, question, sous-titres calés sur la voix |
| `outil/controler.js`, `outil/verifier.html` | Contrôle automatique des vidéos |

Ce dépôt ne contient aucune clé d'API. Les dictées brutes ne sont pas versionnées.
