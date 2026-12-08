# A2 — Choisir quel processus automatiser d'abord

Source : unité 2 du cours « Automatisation des processus métier avec agents IA »
Mécanisme : `mecanismes/agents-ia/evaluer-processus.ps1` + `processus-candidats.csv`
Statut : décision retenue, mécanisme testé le 2026-11-01

## Le manque que cette unité comble

Le projet savait déjà qualifier un cas donné : `qualification.ps1` prend un processus et rend un niveau technique avec un prix indicatif. Il savait aussi prioriser les boucles internes de l'agence : `prioriser-boucles.ps1`.

Il ne savait pas répondre à la question qui précède tout devis client : parmi les cinq processus qu'un prospect me montre, lequel automatiser d'abord, et pourquoi refuser les autres.

L'unité 2 répond à cette question. Elle apporte un filtre éliminatoire et une méthode de classement.

## La règle de départ

Automatiser un mauvais processus ne produit pas de mauvais résultats, il produit les mêmes, plus vite. La phrase du cours est plus utile qu'elle n'en a l'air : elle justifie de refuser du travail.

Conséquence commerciale directe : un audit qui conclut « ne pas automatiser ceci » est un audit réussi, pas un audit raté. C'est exactement ce que vend le niveau 1 du catalogue.

## Les quatre piliers, filtre éliminatoire

| Pilier            | Seuil du cours                              | Ce que le mécanisme en fait                |
| ----------------- | ------------------------------------------- | ------------------------------------------ |
| Répétitivité      | au moins hebdomadaire, idéalement quotidien | disqualification en dessous                |
| Volume            | masse traitée                               | rapporté, et utilisé pour la clause de lot |
| Règles explicites | logique documentée et comprise              | disqualification si implicite              |
| Stabilité         | moins de 20 % d'exceptions                  | disqualification à 20 % et au-delà         |

Le troisième pilier est le plus discriminant en pratique. Un processus dont personne ne sait écrire les règles n'est pas automatisable, quel que soit son volume.

## La cartographie, et ses trois pièges

Le cours insiste sur un point qui recoupe l'unité 8 de la première formation : cartographier l'état réel, jamais l'idéal théorique. Un processus bien documenté sur le papier cache souvent des pratiques de terrain différentes.

Trois erreurs listées, toutes fréquentes :

- cartographier le processus idéal au lieu du réel ;
- interroger uniquement les dirigeants sans aller voir les opérateurs ;
- ignorer les exceptions et les cas particuliers, qui sont précisément ce qui coûte.

Le cours nomme deux documents : le PDD pour l'état actuel, le SDD pour les exigences techniques de la cible. Je ne les reprends pas comme livrables séparés : la section 8 de `08-livraison.md` couvre déjà la découverte et le cadrage, et empiler deux nomenclatures documentaires serait une charge pour rien.

## La méthode PPA, cinq étapes

| Étape                        | Contenu                                           | Notation |
| ---------------------------- | ------------------------------------------------- | -------- |
| 1. Cartographier             | état actuel, acteurs, systèmes, volumes           | aucune   |
| 2. Facteurs critiques (CSF)  | contribution aux objectifs du client              | 0 à 5    |
| 3. Facteurs techniques (TSF) | données structurées, API, exceptions maîtrisables | 0 à 5    |
| 4. Facteurs doux (SF)        | acceptation, compétences, culture                 | 0 à 5    |
| 5. Retour sur investissement | investissement contre bénéfices projetés          | calcul   |

Score PPA sur 15. Le cours ne fixe pas de seuil global : c'est un choix que j'assume, 11 pour prioritaire et 8 pour envisageable, à revoir après deux ou trois projets réels.

L'étape 4 est celle que tout le monde saute. Le cours le dit explicitement et préconise un atelier avec les équipes. Une automatisation techniquement bonne mais rejetée par ceux qui l'utilisent ne vaut rien.

## RPA ou agents : le critère de partage

| Critère     | RPA                           | Agents                            |
| ----------- | ----------------------------- | --------------------------------- |
| Données     | structurées                   | structurées et non structurées    |
| Exceptions  | moins de 15 à 20 %            | prévisibles et gérables           |
| Tâches      | mécaniques, règles explicites | langage naturel, raisonnement     |
| Interaction | interface ou API simples      | API, documents, sources multiples |

Le cours donne l'exemple qui rend la complémentarité évidente : 80 % des factures standardisées vont à la RPA, les 20 % non standardisées aux agents. Cela recoupe la table de l'unité 1 qui traduit le score de `qualification.ps1` en type d'agent.

## Résultat sur huit processus candidats réels

Table produite par le mécanisme, sur les trois segments retenus plus un cas transverse :

| Processus                            | Segment     | Fréquence    | Volume | Exceptions | CSF | TSF | SF  | PPA/15 | ROI   | Verdict      |
| ------------------------------------ | ----------- | ------------ | ------ | ---------- | --- | --- | --- | ------ | ----- | ------------ |
| Génération des quittances            | immobilier  | mensuelle    | 300    | 5 %        | 4   | 5   | 5   | 14     | 332 % | prioritaire  |
| Qualification des demandes entrantes | recrutement | quotidienne  | 120    | 10 %       | 5   | 4   | 4   | 13     | 233 % | prioritaire  |
| Suivi des loyers impayés             | immobilier  | hebdomadaire | 60     | 15 %       | 5   | 4   | 4   | 13     | 269 % | prioritaire  |
| Rédaction des contrats et promesses  | recrutement | hebdomadaire | 30     | 12 %       | 4   | 3   | 3   | 10     | 140 % | envisageable |

Quatre processus disqualifiés, avec leur motif nommé :

| Processus                          | Motif                                                              |
| ---------------------------------- | ------------------------------------------------------------------ |
| Planification des entretiens       | exceptions 20 %, à la borne                                        |
| Relance des pièces manquantes      | exceptions 25 %                                                    |
| Rapprochement bancaire             | fréquence mensuelle avec volume insuffisant, règles non explicites |
| Synthèse de veille concurrentielle | exceptions 30 %, règles non explicites                             |

## Ce que ce résultat m'apprend, et qu'il faut dire au client

**Le cœur de métier comptable est disqualifié.** La relance des pièces manquantes est le processus que tout cabinet reconnaîtrait comme sa douleur principale. À 25 % d'exceptions, il ne franchit pas le filtre comme processus complet.

La réponse n'est pas de forcer. C'est celle que le cours donne lui-même : l'automatisation n'a pas besoin de couvrir le processus de bout en bout. Il faut découper, isoler l'étape stable, et laisser le reste à l'humain. Pour la comptabilité, cela signifie automatiser la détection et la première relance, pas le traitement complet du dossier.

C'est une conclusion inconfortable mais utile : sur ce segment, l'offre doit être reformulée en étape, pas en processus.

**L'immobilier sort premier**, sur les quittances, avec un SF de 5. C'est cohérent avec ce qui était déjà écrit en tranche 1 : docgen existe, le processus est stable, et les utilisateurs n'ont aucune raison de s'y opposer puisque le travail est purement mécanique.

## Divergences assumées avec le cours

**Le cours disqualifie tout processus mensuel.** Appliqué à la lettre, il aurait exclu la génération des quittances, meilleur score du lot, au motif qu'elle est mensuelle. Or il s'agit d'un lot de 300 documents. J'ai ajouté une clause : un processus mensuel reste recevable si son volume dépasse 200 occurrences, avec un avertissement affiché. Cette clause est de moi, pas du cours.

**Le Centre d'Excellence et le volant d'automatisation sont inapplicables.** Le cours décrit une gouvernance centralisée qui pilote la stratégie, alimentée par les remontées du terrain. Cela suppose une organisation avec des équipes. Chez Neotech Lab, le CoE et le terrain sont la même personne : moi. Je remplace l'atelier participatif par une relecture écrite à froid une semaine après l'audit, comme déjà fait pour l'unité 9 de la première formation.

**Les facteurs doux restent notés, mais sans atelier.** Trois questions au contact opérationnel suffisent : qui utilise ce processus, qu'est-ce qui changerait pour lui, qui pourrait s'y opposer.

## Articulation des trois mécanismes

Trois grilles coexistent désormais. Elles ne se concurrencent pas, elles s'enchaînent.

| Étape        | Mécanisme                              | Question posée                             |
| ------------ | -------------------------------------- | ------------------------------------------ |
| 1. Filtrer   | `evaluer-processus.ps1`, les 4 piliers | ce processus est-il automatisable ?        |
| 2. Classer   | `evaluer-processus.ps1`, le score PPA  | lequel traiter d'abord ?                   |
| 3. Qualifier | `qualification.ps1`                    | de quel niveau technique, et à quel prix ? |
| 4. Chiffrer  | `chiffrer-offre.ps1`                   | combien facturer pour rester rentable ?    |

L'ordre compte. Un processus disqualifié à l'étape 1 ne doit jamais arriver à l'étape 3, sinon on chiffre une prestation qui échouera.

## Règles internes

1. Aucun devis sans avoir nommé les quatre piliers du processus visé.
2. Un processus disqualifié se refuse, avec son motif écrit. C'est un audit réussi.
3. Le processus se découpe plutôt que de forcer : automatiser l'étape stable, laisser le reste.
4. Les facteurs doux se notent toujours, même sans atelier. Un SF à 2 ou moins est signalé.
5. La cartographie de l'état réel précède toute conception. Jamais l'idéal.
6. Stabiliser avant automatiser : un processus instable se répare d'abord.
7. L'ordre des mécanismes est fixe : filtrer, classer, qualifier, chiffrer.

## Limites

- Les notes CSF, TSF et SF des huit processus sont les miennes, pas celles d'un client. Elles démontrent le mécanisme, elles ne constituent pas une évaluation réelle.
- Les seuils de verdict, 11 et 8 sur 15, sont un choix non éprouvé.
- La clause de lot à fort volume est une extension personnelle, à valider sur un vrai cas mensuel.
- Les gains et investissements en FCFA sont des ordres de grandeur inventés pour le test.
- Le cas d'usage de l'offboarding cité par le cours concerne une entreprise de 500 personnes avec 30 applications SaaS. Aucun équivalent n'existe chez les structures visées.

## Suite

Unité 3 : concevoir les workflows d'automatisation, c'est-à-dire passer du processus choisi à l'enchaînement concret des étapes.
