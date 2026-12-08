# U11 — Standardiser avant de passer à l'échelle

Source : unité 11, « Passer à l'échelle »
Mécanisme : `mecanismes/analyser-echelle.ps1` + `mecanismes/metriques-echelle.csv`
Statut : décision retenue, mécanisme testé le 2026-10-31

## Le diagnostic posé par le cours

Le goulot d'étranglement d'une agence d'automatisation n'est pas l'acquisition de clients. C'est la capacité à livrer de façon stable sans surcharger celui qui livre.

Le cours décrit exactement la situation d'un opérateur seul : l'information vit éparpillée entre formulaires, courriels, WhatsApp, documents et feuilles de calcul. Chaque projet exige de collecter des données, assigner des responsables, revoir les avancées, préparer des rapports. Quand tout cela repose sur du travail manuel, le système devient fragile.

Et la séquence correcte est contre-intuitive : standardiser d'abord, automatiser ensuite. Automatiser des processus non standardisés augmente le taux d'échec jusqu'à 40 %. L'image du cours est juste : on ne pose pas l'électricité avant la plomberie.

## Ce que cela change pour Neotech Lab

Un opérateur seul qui signe trois clients sans avoir standardisé ne fait pas croître son agence, il multiplie sa charge administrative. Le goulot est déjà connu et chiffré par l'unité 10 : la capacité maximale démontrée est de dix clients à douze heures par mois, et elle est atteinte avant l'objectif de revenu.

Conséquence que je retiens : le passage à l'échelle de Neotech Lab ne passe pas par plus de clients. Il passe par moins d'heures par client.

## Les quatre phases, transposées

| Phase du cours                | Application Neotech Lab                                                                                                                                               |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Préparation                   | décider ce qu'on standardise et ce qu'on garde artisanal. Ce qui reste artisanal : le cadrage, la relation client, la conception                                      |
| Facilitation et documentation | méthode du cours retenue telle quelle : faire exécuter la procédure par quelqu'un qui ne la connaît pas et noter chaque question posée, ce sont les étapes implicites |
| Standardisation               | formaliser les procédures retenues dans `mecanismes/` et `docs/`, avec un responsable nommé par flux                                                                  |
| Monitoring                    | rendue obligatoire par un mécanisme, parce que le cours la dit systématiquement sautée                                                                                |

La deuxième phase est la plus utile et la moins coûteuse. N'ayant pas de collègue, je ne peux pas la jouer en interne. Deux substituts : relire sa propre procédure une semaine après l'avoir écrite, à froid, ou la faire dérouler par un apprenti lors d'un stage.

## Ce qui se standardise en premier

Le cours vise l'onboarding client, la collecte de briefings, la création des tâches initiales, le suivi des livrables, le reporting périodique et les avis internes.

Croisé avec l'inventaire de l'unité 9, l'ordre de standardisation devient :

| Priorité | Élément                                 | Pourquoi                                                                         |
| -------- | --------------------------------------- | -------------------------------------------------------------------------------- |
| 1        | Onboarding client et collecte des accès | déjà formalisé par `verifier-phase-livraison.ps1` et la checklist des 5 domaines |
| 2        | Cadrage et audit                        | déjà formalisé par `plan-90-jours.ps1`                                           |
| 3        | Suivi des livrables                     | reste manuel, aucun mécanisme                                                    |
| 4        | Reporting client périodique             | boucle notée 6 sur 10 en unité 9, manual                                         |
| 5        | Avis internes et comptes rendus         | boucle notée 4 sur 10, le plus faible gain                                       |

Les deux premiers sont déjà couverts par les livrables des tranches précédentes. C'est le signe que la standardisation a commencé sans être nommée.

## Le principe MECE, transposé

Le cours applique MECE aux rôles : mutuellement exclusif, collectivement exhaustif. Exemple donné : RH et Finance sont séparées, Client Success et Support peuvent être groupés car ils ont les mêmes devoirs.

Chez Neotech Lab il n'y a qu'une personne, donc découper des rôles n'a pas de sens. Le principe s'applique aux tâches, pas aux personnes.

| Exigence MECE            | Test sur les tâches Neotech Lab                                    |
| ------------------------ | ------------------------------------------------------------------ |
| Mutuellement exclusif    | chaque tâche appartient à une seule catégorie, aucun chevauchement |
| Collectivement exhaustif | aucune tâche réelle ne tombe entre deux catégories                 |

Le test pratique : prendre une journée réelle, classer chaque activité. Si une activité ne rentre nulle part, la partition est incomplète. Si elle rentre dans deux cases, elle n'est pas exclusive.

Partition proposée pour un opérateur seul :

1. Vendre : prospection, audit, devis, négociation.
2. Construire : conception, développement, tests.
3. Exploiter : surveillance, corrections, ajustements.
4. Administrer : facturation, relances, comptabilité, documentation.
5. Apprendre : veille, formation.

Ces cinq catégories sont exclusives et couvrent ce que l'inventaire de l'unité 9 a révélé. Toute activité qui n'y entre pas signale une catégorie manquante.

## Automatisation interne : les trois erreurs à éviter

Le cours en liste trois, et elles sont plus utiles que les bénéfices qu'il promet.

**Automatiser un flux sans désigner qui le maintient.** Pour un opérateur seul, cette phrase est une alerte directe : le mainteneur sera toujours moi. Donc chaque flux doit être documenté au moment où il est construit, pas après.

**Mesurer le succès au nombre d'outils branchés.** Le succès se mesure à la baisse des tâches manuelles et des retards. C'est exactement ce que mesure `analyser-echelle.ps1`.

**Automatiser la relation stratégique avec le client.** Le cadrage, la négociation de périmètre et le désaccord restent manuels. Les automatiser ferait perdre le seul avantage d'un opérateur unique : la relation directe.

## Les quatre stratégies de passage à l'échelle, filtrées

| Stratégie du cours     | Verdict Neotech Lab                                                                                                                                                                                                                                                                                 |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Freelances spécialisés | retenue, mais pas avant d'avoir standardisé. Un freelance sur un processus non standardisé reproduit le désordre                                                                                                                                                                                    |
| Produits standardisés  | retenue, c'est le levier principal. C'est aussi ce que la tranche 2 a commencé avec le catalogue à sept services                                                                                                                                                                                    |
| Matériaux formatifs    | retenue, sous forme de guides client qui réduisent le support. Les 4 documents de remise de l'unité 8 en sont déjà                                                                                                                                                                                  |
| Nouveaux verticaux     | **écartée pour l'instant.** Le cours la présente comme une croissance à partir d'un modèle validé. Neotech Lab n'a pas encore un seul modèle validé, et la décision du 2026-10-31 d'attaquer trois segments simultanément est déjà une extension. En ajouter serait l'erreur que cette unité décrit |

Ce dernier point mérite d'être dit clairement : la décision de viser trois segments contredit partiellement la logique de cette unité. Trois segments avec un seul produit reste tenable, parce que le socle technique est commun. Trois produits dans trois segments ne le serait pas.

## Le tableau de bord, rendu obligatoire

Le cours cite quatre chiffres de marché : 91 % des organisations prévoient d'augmenter leur investissement en automatisation, 30 % de productivité gagnée, 172,73 % de ROI rapporté, 40 % de taux d'échec supplémentaire quand on automatise sans standardiser.

Seul le dernier est utilisé comme règle interne, parce qu'il est le seul à produire une conséquence vérifiable. Les trois autres sont des arguments commerciaux non sourcés localement.

Le mécanisme `analyser-echelle.ps1` compare deux relevés sur six indicateurs et nomme les régressions.

**Testé sur trois cas :** fichier vide du dépôt, deux relevés en progression sur les six indicateurs, deux relevés en régression sur les six. Les deux verdicts sont corrects, le cas de régression nomme les six indicateurs et bloque l'augmentation du nombre de clients.

## Règles internes retenues

1. **Standardiser avant d'automatiser.** Aucun nouveau flux automatisé sur un processus non écrit.
2. **Un responsable nommé par flux.** Pour un opérateur seul, cela signifie un en-tête de fichier indiquant qui maintient, quand, et ce qui casse si personne ne le fait.
3. **Monitoring obligatoire.** Deux relevés minimum avant de déclarer une amélioration. Un seul relevé ne prouve rien.
4. **Pas de nouveau vertical sans modèle validé.** Trois segments avec un produit, oui. Un quatrième, non.
5. **Mesurer les tâches manuelles et les retards**, jamais le nombre d'outils branchés.
6. **Ne pas augmenter le nombre de clients quand un indicateur recule.**

## Limites

- Les quatre chiffres de marché du cours ne sont pas vérifiés et ne sont pas utilisés comme promesse.
- Le mécanisme compare les deux derniers relevés seulement, pas une tendance longue. Trois relevés ou plus donneraient une lecture plus fiable.
- Aucun relevé réel n'existe encore : les deux fichiers de test étaient synthétiques. Le premier relevé à saisir est celui d'aujourd'hui, avant tout changement.
- Le test MECE sur la partition en cinq catégories n'a pas été fait sur une journée réelle.

## Suite

Unité 12 : stratégies avancées et vision à long terme, dernière unité du parcours.
