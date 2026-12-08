# A7 — Traitement du langage naturel pour l'interaction métier

Source : unité 7 du cours « Automatisation des processus métier avec agents IA »
Statut : décision retenue, aucun mécanisme exécutable produit (voir la section sur le pipeline)

## Ce que l'unité apporte

Un vocabulaire et un découpage. Deux notions à ne pas confondre : la compréhension, NLU, qui extrait l'intention, les entités et le sentiment d'un texte ; la génération, NLG, qui produit du texte à partir de données structurées.

Plus six tâches concrètes, qui forment un menu de ce qu'un client peut demander : classification, extraction d'entités, analyse de sentiment, résumé, traduction, génération de réponses.

## NLU et NLG : deux risques distincts, deux plans de test

C'est l'apport le plus utile, et il est commercial autant que technique.

|                          | NLU, compréhension                     | NLG, génération                    |
| ------------------------ | -------------------------------------- | ---------------------------------- |
| Entrée                   | texte non structuré                    | données structurées                |
| Sortie                   | intention, entités, sentiment          | texte en langage naturel           |
| Risque principal         | mauvais routage, mauvaise priorité     | formulation fausse ou inappropriée |
| Ce qu'on teste           | un jeu de messages étiquetés à la main | une relecture humaine des sorties  |
| Conséquence d'une erreur | le dossier part au mauvais endroit     | le client lit une phrase blessante |

Un client qui demande « un agent qui répond aux emails » demande du NLG. Mais la valeur, dans presque tous les cas, est dans le NLU : trier, router, prioriser. Répondre mal est visible et coûteux ; trier juste est invisible et rentable.

C'est la reformulation à faire au premier rendez-vous : vous ne vendez pas un rédacteur, vous vendez un trieur qui évite les oublis.

## Le pipeline du cours ne se déploie pas tel quel

L'unité présente un enchaînement technique en cinq étapes avant le NLU : tokenisation, étiquetage morpho-syntaxique, désambiguïsation sémantique, puis analyse. Elle en fait des prérequis obligatoires, avec trois erreurs fréquentes associées.

Ce modèle est exact, et il décrit ce qui se passe à l'intérieur d'un modèle de langage. Mais il ne se déploie pas : avec un LLM branché dans n8n, la tokenisation, l'étiquetage et la désambiguïsation sont internes au modèle. On ne les configure pas, on ne les teste pas séparément, et les facturer comme des étapes serait une surpromesse.

Conséquence pratique : je ne reprends pas les trois premières étapes comme livrables. Ce qui reste déployable et testable, c'est le pipeline réduit.

| Étape du cours                | Statut chez Neotech Lab                                                  |
| ----------------------------- | ------------------------------------------------------------------------ |
| 1. Collecte et nettoyage      | retenu, c'est un vrai travail : signatures, fils de discussion, format   |
| 2. Prétraitement linguistique | non déployé, interne au modèle                                           |
| 3. Extraction des entités     | retenu, mais par le prompt et une validation de format                   |
| 4. Intention et sentiment     | retenu, sur une liste d'intentions fermée                                |
| 5. Routage et priorisation    | retenu, c'est le cœur de la valeur                                       |
| 6. Génération de réponse      | retenu, en brouillon soumis à validation                                 |
| 7. Envoi et journalisation    | retenu, avec la règle de l'unité 1 : tout effet externe a un responsable |

Sept étapes techniques deviennent cinq étapes utiles. Les deux supprimées étaient les plus « savantes » et les moins facturables.

## Les six tâches comme menu de vente

| Tâche                 | Ce que le client dit                | Risque principal                                     | Ce qu'on teste                                          |
| --------------------- | ----------------------------------- | ---------------------------------------------------- | ------------------------------------------------------- |
| Classification        | « je veux trier mes demandes »      | catégories non exclusives, tout tombe dans « autre » | 50 messages étiquetés à la main, taux de bon classement |
| Extraction d'entités  | « récupérez le montant et la date » | champ absent, format irrégulier                      | 30 documents réels, champs trouvés sur champs attendus  |
| Analyse de sentiment  | « repérez les clients mécontents »  | ironie, sarcasme, ton local                          | relecture humaine de 30 cas, dont des pièges            |
| Résumé                | « résumez les dossiers »            | perte d'une information décisive                     | comparaison à un résumé fait par le client              |
| Traduction            | « répondez en anglais »             | jargon métier mal traduit                            | 20 phrases techniques relues par un locuteur            |
| Génération de réponse | « répondez automatiquement »        | formulation inadaptée, engagement pris à tort        | relecture de 30 brouillons avant envoi                  |

La colonne « ce qu'on teste » est ce qui distingue une livraison d'une démonstration. Chaque ligne se chiffre en heures, pas en promesses.

## La boucle de rétroaction, transformée en jeu d'évaluation

La procédure du cours est la suivante : collecter les cas où l'agent a mal répondu, les faire annoter par un expert métier, réentraîner, tester sur un échantillon, répéter.

Le réentraînement ne s'applique pas : on n'entraîne pas un LLM pour un client. Mais la collecte et l'annotation s'appliquent intégralement, et changent de nom : cela devient un **jeu d'évaluation**.

Concrètement, pour chaque livraison :

1. Constituer 30 à 50 cas réels, choisis par le client comme représentatifs, y compris des cas difficiles.
2. Faire écrire la bonne réponse par le client, pas par moi. C'est sa vérité métier.
3. Mesurer le taux d'accord avant mise en production.
4. Conserver le jeu : il servira à chaque évolution, et il protège des régressions.

Ce jeu d'évaluation est aussi un argument commercial. Un prestataire qui livre un agent sans jeu de test ne peut pas prouver qu'il fonctionne. Un prestataire qui en fournit un laisse au client un moyen de contrôler.

## Le vrai enjeu local : la langue

L'unité cite les défis du cours : ambiguïté, sarcasme, fautes de frappe, jargon métier, conversations multi-tours, évaluation de la qualité.

Un défi n'est pas cité et compte davantage ici : le mélange de langues. Une demande client au Mali peut arriver en français avec des expressions locales, des abréviations métier, parfois un mélange avec le bambara. Un modèle entraîné sur du français standard classera mal ces messages sans adaptation.

Ce que cela impose, et qui doit figurer dans le devis :

- un lexique client, écrit avec lui, des expressions qu'il utilise réellement ;
- un jeu d'évaluation qui contient ces tournures, pas seulement du français propre ;
- un test explicite en début de mission : faire classer vingt messages réels, regarder ce qui casse.

Sans cela, la démonstration sera bonne et la production décevante.

## Chiffres écartés

Le marché NLP à 53,42 milliards de dollars en 2025 et la croissance de 24,76 % sont des chiffres d'études de marché, datés, sans usage dans un devis client.

Les économies de 8 milliards attribuées aux chatbots, la hausse de 10,9 % des ventes eBay, les 25 % de sentiment positif gagnés par Apple en 48 heures, les 30 % d'avis négatifs évités par Marriott et les 40 % de coûts de support économisés par EmailTree sont des chiffres d'éditeurs ou de cas isolés. Le dernier est d'ailleurs explicitement attribué à l'éditeur.

Règle : aucune de ces valeurs n'entre dans une proposition commerciale. La seule référence acceptable est le relevé fait chez le client.

## Ce qui n'est pas retenu

**L'approche par règles contre l'approche par apprentissage.** La comparaison est juste, mais le choix ne se pose plus ainsi : avec un LLM, on écrit des instructions en langage naturel et on fournit des exemples. Les règles survivent là où elles sont meilleures, c'est-à-dire pour valider un format de sortie et bloquer un cas interdit.

**Le réentraînement.** Remplacé par la constitution d'un jeu d'évaluation et l'ajustement du prompt.

**Le scénario à 10 000 emails par jour.** Aucune structure visée n'a ce volume. Le raisonnement reste juste, mais la bonne réponse au scénario est un choix de priorité, pas une architecture.

## Règles internes

1. Distinguer NLU et NLG dans le devis, avec deux plans de test séparés.
2. Ne jamais facturer la tokenisation, l'étiquetage ou la désambiguïsation comme étapes : elles sont internes au modèle.
3. Toute livraison comporte un jeu d'évaluation de 30 à 50 cas, annoté par le client.
4. Le lexique métier du client s'écrit avec lui, en début de mission, pas à la recette.
5. Le jeu de test contient des cas difficiles et des tournures locales, pas seulement des cas propres.
6. Une génération de réponse reste un brouillon soumis à validation tant que le taux d'accord mesuré n'est pas écrit.
7. Aucun chiffre d'éditeur ou d'étude de marché dans une proposition. Le relevé client est la seule référence.

## Limites

- Aucun mécanisme exécutable n'est produit pour cette unité : le contrôle utile est un jeu d'évaluation, qui se constitue chez le client et ne se scénarise pas ici.
- Le pipeline réduit à cinq étapes est un raisonnement, pas un relevé : aucun projet réel ne l'a encore emprunté.
- L'affirmation sur le mélange de langues au Mali est une hypothèse de terrain, non mesurée.
- Les six tâches sont décrites avec un risque et un test, mais leurs seuils d'acceptation restent à fixer avec le client au cas par cas.

## Suite

Unité 8 : agents décisionnels et logique métier, c'est-à-dire le passage du tri à la décision.
