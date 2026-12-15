# Livrable 2 · Une vidéo façon Loom faite pour un seul loueur

**Ce que reçoit le prospect** : une vidéo de 50 à 60 secondes, avec la voix d'Alexandre. Elle montre le vrai site de l'agence qui défile, puis l'avis Google 1★ laissé sur cette agence, cité mot pour mot avec sa date et qui se surligne pendant qu'Alexandre en parle. Elle montre ensuite l'état des lieux photo de Kilomètre et se termine sur une seule question.

**Pourquoi ce prospect répondrait, en une phrase** : il découvre en 10 secondes un avis qui lui coûte des clients, et la solution concrète qui aurait évité ce litige.

## Les trois contenus

| Prospect | Fait vérifiable utilisé | Source | Vidéo |
|---|---|---|---|
| IonyKar, Bastille, Paris 12e | Avis 1★ du 29/08/2026 : « 350€ sur ma caution pour 3 micro rayures INVISIBLE ». Le site promet « Sans frais cachés ». | Avis Google Maps de l'agence ; www.ionykar.fr (capture du 15/12) | [videos/ionykar.mp4](https://github.com/Alex-spec-ops/kilometre-groupe-a-livrable2/blob/main/videos/ionykar.mp4) (51,5 s, MP4 joint au message LinkedIn) |
| ADA Toulon Gare | Avis 1★ du 18/08/2026 : le pack Zen devait plafonner la franchise à 350 €, le client dit avoir payé jusqu'aux 500 € de caution. 4,9★ sur 326 avis. | Avis Google Maps ; page de l'agence sur ada.fr (capture du 15/12) | [videos/ada-toulon.mp4](https://github.com/Alex-spec-ops/kilometre-groupe-a-livrable2/blob/main/videos/ada-toulon.mp4) (60,1 s, MP4 joint au message LinkedIn) |
| Leo&Go, autopartage à Lyon | Avis 1★ du 24/10/2026 : 900 € demandés pour un très léger accrochage, facture du garage jamais reçue. | Avis Google Maps ; leoandgo.com (capture du 15/12) | [videos/leoandgo.mp4](https://github.com/Alex-spec-ops/kilometre-groupe-a-livrable2/blob/main/videos/leoandgo.mp4) (47,6 s, MP4 joint au message LinkedIn) |

Les trois agences viennent de la prospection du CRM : la collecte Apify des fiches Google Maps qui ont un avis récent sur un litige de caution ou de dommage.

![Planche de contrôle de la vidéo IonyKar](livrable2/controles/ionykar.png)

![Planche de contrôle de la vidéo ADA Toulon Gare](livrable2/controles/ada-toulon.png)

![Planche de contrôle de la vidéo Leo&Go](livrable2/controles/leoandgo.png)

## Le process de l'outil

| Étape | Qui | Comment | Fichier |
|---|---|---|---|
| 1. Entrée | Automatique | Une agence issue de la prospection du CRM : nom, ville, site, avis sur un litige avec sa date et sa note. | `outil/prospects.json` |
| 2. Analyse | IA (Claude) | Choix de l'avis le plus parlant et d'un détail du site que seul ce loueur reconnaît. Chaque fait est relié à sa source. Capture automatique du site par Edge sans fenêtre. | `prospects.json` (champ `sources`), `captures/` |
| 3. Script | IA (Claude) | Script en 4 parties (Attention, Intérêt, Désir, Action), en tutoiement, 40 à 60 secondes. | `prospects.json` (champ `script`) |
| 4. Dictée | **Humain, la seule intervention** | Alexandre ouvre la page de dictée, lit le script affiché, réécoute, puis garde la prise. Il peut aussi envoyer un fichier audio enregistré sur son téléphone. | `outil/dictee.html` |
| 5. Montage | Automatique | Dès qu'une prise est gardée, le serveur local lance le montage. Edge, sans fenêtre, dessine la vidéo en 1280×720 et enregistre le son. Les pauses de la voix servent à caler les sous-titres et les changements de scène. | `outil/serveur.js`, `generer.js`, `montage.html` |
| 6. Contrôle | Automatique | Pour chaque vidéo : durée, présence du son et planche de 6 images. | `outil/controler.js`, `verifier.html`, `controles/` |
| 7. CRM | Automatique | La vidéo MP4 est jointe au message 1 de la séquence, juste après l'acceptation de l'invitation. Le prospect la reçoit et la lit directement dans LinkedIn, sans lien à ouvrir. Le moteur l'envoie à Unipile en multipart, une branche à part des autres envois. | séquence de la campagne |

**Dépôt GitHub privé (code, vidéos, captures)** : [github.com/Alex-spec-ops/kilometre-groupe-a-livrable2](https://github.com/Alex-spec-ops/kilometre-groupe-a-livrable2). Accès à demander au groupe.

L'outil n'a aucune dépendance : Node.js et Microsoft Edge, déjà présents sur le poste. Pour le lancer : `node livrable2/outil/serveur.js`, puis ouvrir http://localhost:8765/.
La vidéo montée en WebM est convertie en MP4 960×540 par `outil/webm2mp4.ps1` (transcodeur intégré à Windows), au format accepté par LinkedIn.

## Preuve du branchement sur le CRM

Test du 15/12 sur un contact du groupe (Maeen), en envoi réel. La campagne « Livrable 2 · vidéo IonyKar jointe (test Maeen, envoi final) » a deux étapes : l'invitation, sautée parce que Maeen est déjà en relation, puis le message 1 avec la vidéo en pièce jointe.

| Heure | Journal du CRM |
|---|---|
| 14:38:07 | Campagne démarrée avec 1 contact |
| 14:38:42 | Invitation acceptée (déjà en relation, invitation sautée) |
| 14:40:52 | « message envoyé(e) sur LinkedIn via Unipile, avec la vidéo en pièce jointe » |

Contrôle côté LinkedIn, lu sur Unipile dans la conversation de Maeen : le message de 14:40:52 contient une pièce jointe de type vidéo (`video/mp4`, 5 114 194 octets, 960×540, 53 s), livrée (`is_delivered: true`). Maeen confirme qu’elle se lit directement dans LinkedIn. Le CRM est ensuite revenu en mode simulation. Journal complet : `livrable2/log-crm-maeen-video5.txt`.

![La vidéo reçue par Maeen dans LinkedIn, en pièce jointe du message de 14:40, lisible directement dans la conversation](captures/maeen-video-linkedin.png)

Pour y arriver, trois réglages ont été nécessaires, tous testés sur Maeen :

| Essai | Résultat | Correction |
|---|---|---|
| Vidéo refusée par le CRM | « type de pièce jointe inconnu » : seuls PDF, image et audio étaient acceptés, 1 Mo maximum. | Le CRM accepte une vidéo **MP4 seulement**, jusqu'à 8 Mo. Les autres pièces jointes restent à 1 Mo, et une vidéo WebM ou un .exe restent refusés (test 18 rejoué). |
| Vidéo de 5,1 Mo puis de 1,5 Mo envoyée en JSON | Unipile renvoie HTTP 413 « Content Too Large » et demande un envoi multipart. | Nouvelle branche du moteur : « Fichier lourd ? », « Joindre le fichier », « Envoyer la vidéo via Unipile » en multipart. |
| Multipart avec le champ `attachments` | HTTP 400 « body/attachments : Expected array ». | Champ renommé `attachments[0]`, la notation de la documentation Unipile v2. |

Une première version du test, à 14:10:43, envoyait seulement un lien vers la vidéo sur le dépôt GitHub. Elle a été abandonnée : le prospect doit recevoir la vidéo elle-même.

## Un script découpé en AIDA : IonyKar

| Partie | Texte dicté | À l'écran |
|---|---|---|
| **Attention** | « Salut, c'est Alexandre, de Kilomètre. Je suis sur le site d'IonyKar, ton agence de Bastille. Tu promets : sans frais cachés. » | Son vrai site qui défile, le curseur sur sa promesse, le bandeau « Pour IonyKar » |
| **Intérêt** | « Tu as 4,8 étoiles sur Google. Mais le 29 août, une cliente t'a mis une étoile : 350 euros retenus sur sa caution pour trois micro-rayures qu'elle dit invisibles. » | La carte de l'avis : 1★, sa date, la citation mot pour mot qui se surligne, la source |
| **Désir** | « Cet avis te coûte plus cher que la rayure : il reste sur ta fiche et casse ta promesse. Avec Kilomètre, ton client photographie lui-même la voiture au départ et au retour, photos horodatées. Une rayure déjà là, tu ne la factures plus. Une vraie, tu la prouves en une photo. » | Les photos de départ et de retour horodatées, et les 3 bénéfices |
| **Action** | « Quinze minutes cette semaine pour t'en parler ? » | Une seule question, et « Réponds simplement oui à mon message LinkedIn » |

## L'étape et la forme choisies

- **L'étape** : le premier message, juste après l'acceptation de l'invitation LinkedIn. Le gérant vient d'accepter, il ouvre le message, et la vidéo lui montre tout de suite qu'elle parle de lui et non d'un loueur en général.
- **La forme** : une vidéo façon Loom. Le problème de ces loueurs se voit, c'est un avis public sur leur propre fiche : le montrer à l'écran est plus fort que de le décrire. Leur site prouve qu'on a regardé leur agence. Ta voix, et non une voix de synthèse, prouve qu'une vraie personne s'adresse à eux.
- **Pourquoi ces trois-là** : leur site s'affiche, leur avis parle explicitement d'un litige de caution ou de dommage, et ce litige est exactement ce que l'état des lieux photo de Kilomètre évite.

## Temps et coût par contenu

| Mesure | IonyKar | ADA Toulon Gare | Leo&Go |
|---|---|---|---|
| Durée de la vidéo | 51,5 s | 60,1 s | 47,6 s |
| Temps humain (lecture du script, dictée, réécoute) | environ 2 min | environ 2 min | environ 2 min |
| Montage automatique | 54 s | 63 s | 51 s |
| Taille du fichier | 6,0 Mo | 6,7 Mo | 5,9 Mo |
| Coût supplémentaire | 0 € | 0 € | 0 € |

Le seul coût est la collecte Apify faite pour la prospection du livrable 1, répartie sur tous les prospects collectés. Le montage tourne sur le poste, sans service payant. Dix vidéos par semaine demandent donc environ 20 minutes de dictée.

## Ce qui reste fait à la main

- La dictée. C'est voulu : la voix est celle d'Alexandre, jamais une voix clonée ni celle d'un autre.
- La relecture du script avant de le dicter, pour vérifier les faits et le ton.

## La limite de l'outil

- **Certains sites refusent la capture automatique** : UCAR Angers renvoie « 403 Forbidden » et Carrefour Location Nîmes affiche une vérification anti-robots. Pour ces agences, il faudrait une capture faite à la main, ou un montage sans site, seulement sur l'avis et la fiche Google.
- **Les sous-titres sont calés sur les pauses de la voix, pas sur les mots** : sans reconnaissance vocale, un sous-titre peut décaler d'une demi-phrase si la lecture s'éloigne du script.
- **La vidéo se joint par l'API du CRM, pas encore par son écran** : le sélecteur de fichier de l'interface n'accepte toujours que PDF, image et audio.
- **La vidéo doit rester sous 8 Mo en MP4** : le montage produit un WebM, converti en MP4 960×540 avant d'être joint à l'étape (5 à 6 Mo pour une minute).
- **Le gérant n'est pas toujours identifiable** sur LinkedIn : la vidéo est prête, mais il faut encore trouver à qui l'envoyer.

## Les traces : ce qui sonnait faux, ce que nous avons corrigé

| Version | Ce qui n'allait pas | Correction |
|---|---|---|
| Note vocale de la recette (test 17) | Voix de femme de synthèse : ça ne faisait pas humain, et le fichier WAV ne se lisait pas sur LinkedIn. | Passage à la vidéo façon Loom, dictée par Alexandre. |
| V1 de la vidéo, voix de synthèse de test (`videos/essais/`) | 2 min 18 : beaucoup trop long, ton de plaquette commerciale. | Scripts raccourcis à 40-60 secondes. |
| Scripts v1, vouvoiement | Trop formels pour un premier message LinkedIn à un gérant d'agence. | Scripts v2 en tutoiement, plus directs, mêmes faits sourcés. |
| Écran de fin v1 | La signature passait sous les sous-titres. | Signature remontée. |
| Bandeau d'ouverture v1 | Il cachait le menu du site. | Bandeau déplacé sous le menu. |
| Choix des prospects | UCAR Angers et Carrefour Nîmes bloquent la capture du site. | Remplacés par ADA Toulon Gare et Leo&Go. |
| Envoi v1 | Le prospect recevait un lien GitHub vers la vidéo, et non la vidéo. | Vidéo MP4 jointe au message, envoyée en multipart par le moteur. |
| Serveur v1 | Deux prises envoyées coup sur coup lançaient deux montages en même temps. | File d'attente : un montage à la fois. |
