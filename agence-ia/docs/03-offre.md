# U3 — Catalogue de services à trois niveaux

Source : unité 3, « Concevoir son offre de services »
Niche retenue : écoles et centres de formation privés (unité 2)
Statut : décision retenue, prix locaux à valider

## Le principe de départ

Dans une agence d'automatisation IA, la technique ne pèse que 30 % du travail. Les 70 % restants sont du conseil en transformation de processus, de la gestion du changement et de l'intégration. C'est dans cet écart que se trouve la marge.

Conséquence directe pour Neotech Lab : vendre « un workflow n8n » place la prestation dans les 30 %. Vendre « plus aucun dossier d'inscription perdu » place la prestation dans les 70 %, et légitime un tarif supérieur.

## Architecture à trois niveaux

| Niveau            | Nature                                    | Rôle commercial                | Référence du cours           |
| ----------------- | ----------------------------------------- | ------------------------------ | ---------------------------- |
| 1. Audit          | analyse des flux et plan d'action chiffré | porte d'entrée à faible risque | 500 à 1 500 €                |
| 2. Implémentation | construction et déploiement des workflows | cœur de la valeur              | 1 500 à 5 000 € par workflow |
| 3. Maintenance    | surveillance, ajustement, amélioration    | revenus récurrents             | 300 à 1 000 € par mois       |

Le troisième niveau est ce qui distingue une agence d'automatisation d'une agence web. Sans lui, chaque mission terminée remet le compteur à zéro.

## Double grille tarifaire

Décision de cadrage du 2026-10-31 : deux marchés, deux grilles. La parité euro-franc CFA est fixe, 1 EUR = 655,957 FCFA. La conversion donne donc une référence exacte, mais pas un prix : le pouvoir d'achat local impose un positionnement distinct.

| Niveau                   | Marché européen | Équivalent converti      | Positionnement local proposé |
| ------------------------ | --------------- | ------------------------ | ---------------------------- |
| 1. Audit                 | 500 à 1 500 €   | 328 000 à 984 000 FCFA   | 150 000 à 400 000 FCFA       |
| 2. Implémentation        | 1 500 à 5 000 € | 984 000 à 3 280 000 FCFA | 500 000 à 1 800 000 FCFA     |
| 3. Maintenance mensuelle | 300 à 1 000 €   | 197 000 à 656 000 FCFA   | 75 000 à 250 000 FCFA        |

**Statut des prix locaux : hypothèse non validée.** Aucun entretien client n'a encore confirmé ces niveaux. Ils servent de point de départ à confronter au marché, pas de grille tarifaire publiable.

Point d'attention : la conversion exacte du niveau 1 européen donne 328 000 FCFA minimum, soit plus du double du haut de la fourchette locale proposée. Cet écart est assumé, il traduit la différence de pouvoir d'achat. Il faut cependant le dire clairement au client local : le même audit coûte plus cher à un client européen, parce que la valeur du problème n'est pas la même.

## Les sept services au catalogue

Décision du 2026-10-31 : les six services du cours entrent au catalogue, plus un septième ajouté localement pour le canal WhatsApp. Ils ne sont pas tous au même niveau de maturité, et cette distinction est écrite noir sur blanc plutôt que masquée par un catalogue uniforme.

**Une précision qui évite la confusion.** Les six services ne sont pas six marchés. Ce sont six contenus possibles, vendus aux trois segments retenus. La discipline de l'unité 2 porte sur l'étendue du marché, pas sur la profondeur du catalogue. Un catalogue profond dans un marché étroit est sain ; un catalogue étroit dans tous les marchés ne l'est pas.

**Articulation avec les trois niveaux.** Les trois niveaux de service sont le parcours d'engagement : audit, implémentation, maintenance. Les six services sont le contenu technique de l'implémentation. Un même client peut commencer par un audit, puis acheter deux services en implémentation, puis les deux en maintenance.

| Service                              | Rôle                                               | Actif existant                   | Maturité                          |
| ------------------------------------ | -------------------------------------------------- | -------------------------------- | --------------------------------- |
| 1. Emails et CRM                     | tri, catégorisation, brouillons, création de tâche | Twenty CRM, email-automation n8n | **disponible**                    |
| 2. Chatbots support en RAG           | réponses appuyées sur les documents du client      | aucun, à construire              | après un pilote                   |
| 3. Génération de contenu             | annonces, courriers, documents récurrents          | docgen construit                 | **disponible**                    |
| 4. Qualification et routage de leads | scoring, affectation, priorisation                 | Twenty CRM                       | **disponible, scoring à adapter** |
| 5. Agents vocaux                     | prise d'appel, qualification, prise de rendez-vous | aucun                            | à construire, sous conditions     |
| 6. Processus internes                | facturation, rapprochement, onboarding, reporting  | n8n, scripts                     | après audit                       |
| 7. Réponse WhatsApp et messagerie    | réponse garantie aux demandes entrantes            | wa-akg v1.6.4, Baileys           | **disponible**                    |

## Grille tarifaire des sept services

Le cours ne donne un prix explicite que pour le service 1. Les services 2 à 6 se partagent une fourchette globale de 1 500 à 25 000 € en mise en place. Les valeurs ci-dessous répartissent cette fourchette par complexité réelle, et elles sont des **propositions, pas des prix du cours**.

Ratios de positionnement local appliqués, en hypothèse : 45 % de l'équivalent converti sur la mise en place, 38 % sur l'abonnement. Parité fixe 1 EUR = 655,957 FCFA.

| Service                   | Mise en place EUR | Équivalent FCFA        | Proposition locale    | Abonnement EUR | Équivalent FCFA   | Proposition locale |
| ------------------------- | ----------------- | ---------------------- | --------------------- | -------------- | ----------------- | ------------------ |
| 1. Emails et CRM          | 1 500 à 3 000     | 984 000 à 1 968 000    | 440 000 à 880 000     | 300 à 500      | 197 000 à 328 000 | 75 000 à 125 000   |
| 2. Chatbots RAG           | 3 500 à 7 000     | 2 296 000 à 4 592 000  | 1 030 000 à 2 060 000 | 450 à 700      | 295 000 à 459 000 | 112 000 à 174 000  |
| 3. Génération de contenu  | 2 500 à 5 000     | 1 640 000 à 3 280 000  | 740 000 à 1 480 000   | 350 à 550      | 230 000 à 361 000 | 87 000 à 137 000   |
| 4. Qualification de leads | 5 000 à 9 000     | 3 280 000 à 5 904 000  | 1 480 000 à 2 660 000 | 550 à 850      | 361 000 à 558 000 | 137 000 à 212 000  |
| 5. Agents vocaux          | 8 000 à 15 000    | 5 248 000 à 9 839 000  | 2 360 000 à 4 430 000 | 700 à 1 000    | 459 000 à 656 000 | 174 000 à 249 000  |
| 6. Processus internes     | 12 000 à 25 000   | 7 871 000 à 16 399 000 | 3 540 000 à 7 380 000 | 700 à 1 000    | 459 000 à 656 000 | 174 000 à 249 000  |
| 7. Réponse WhatsApp       | 1 200 à 2 800     | 787 000 à 1 837 000    | 354 000 à 826 000     | 250 à 450      | 164 000 à 295 000 | 62 000 à 112 000   |

**Articulation avec le mécanisme de chiffrage.** Les bandes ci-dessus sont une référence de catalogue, pas un calcul. Pour un client précis, le prix se calcule avec `mecanismes/chiffrer-offre.ps1`, qui part de l'économie mensuelle réelle et applique un taux de capture de 20 %. Quand les deux divergent, le calcul client prime : la bande sert à vérifier que la proposition reste dans un ordre de grandeur acceptable.

**Divergence assumée avec l'ordre du cours.** Le cours classe la génération de contenu (niveau 3) au-dessus des chatbots (niveau 2). Dans la pratique, un pipeline RAG demande une ingestion documentaire, un stockage vectoriel et une évaluation de pertinence, alors qu'une génération de contenu repose sur des gabarits et un modèle. Le contenu est donc moins cher que le chatbot dans la grille ci-dessus. Le classement du cours suit la valeur commerciale perçue, pas la difficulté technique.

## Les sept services par segment

| Service                   | Recrutement et RH                        | Comptabilité                      | Immobilier                                       |
| ------------------------- | ---------------------------------------- | --------------------------------- | ------------------------------------------------ |
| 1. Emails et CRM          | priorité : relances candidats            | priorité : collecte de pièces     | priorité : relances prospects                    |
| 2. Chatbots RAG           | utile : FAQ candidats                    | utile : FAQ clients               | utile : FAQ acquéreurs et locataires             |
| 3. Génération de contenu  | priorité : annonces, contrats, promesses | priorité : documents récurrents   | priorité : annonces, quittances                  |
| 4. Qualification de leads | priorité : tri des candidatures          | faible : peu de leads             | priorité : qualification des prospects           |
| 5. Agents vocaux          | faible : peu d'appels entrants           | faible : peu d'appels entrants    | priorité : appels entrants, prise de rendez-vous |
| 6. Processus internes     | moyen : onboarding                       | priorité : clôture, rapprochement | moyen : états des lieux, reporting               |
| 7. Réponse WhatsApp       | priorité : réponse aux candidats         | priorité : réception des pièces   | priorité : réponse aux prospects                 |

Lecture de la table : chaque segment a trois priorités et deux services secondaires. Aucun segment n'appelle les six services au même niveau. C'est ce qui évite de vendre la même chose à tout le monde.

## Conditions et réserves avant vente

**Service 2, chatbots en RAG.** Vente possible après un premier pilote réussi, sur un client acceptant de fournir une base documentaire propre. Sans base documentaire structurée, le service ne fonctionne pas. Un devis sans cette condition est un engagement impossible à tenir.

**Service 4, qualification de leads.** Le cours cite les API Clearbit et Apollo pour l'enrichissement. Ces services sont des annuaires d'entreprises centrés sur les États-Unis et l'Europe, inutilisables pour un prospect malien. Le scoring se fera sur les données déclarées par le prospect et sur l'historique client, avec un modèle de langage. Le service reste au catalogue, la brique d'enrichissement change.

**Service 5, agents vocaux téléphoniques.** Trois conditions avant toute vente : un test de qualité en français local validé par le client avant engagement, un usage limité à la prise d'appel et à la prise de rendez-vous, et un prix qui reste au-dessus du seuil d'abonnement de 150 000 FCFA d'économie mensuelle. Ce service vise l'immobilier en priorité, conformément au cours.

**Service 7, réponse WhatsApp et messagerie.** Ce service n'est pas dans le cours. Il est ajouté parce que le canal dominant au Mali n'est pas le téléphone mais la messagerie. La passerelle `wa-akg` existe déjà, en version 1.6.4 : elle reçoit les messages, les route et peut déclencher un traitement. L'actif est réel et la maturité technique dépasse celle du vocal.

Précaution à lever : le volume de demandes entrantes par WhatsApp chez les trois segments n'a pas été mesuré. C'est une hypothèse à confirmer par les entretiens terrain, pas un fait établi.

## Le cas d'usage qui traverse les trois segments

Le constat posé par le fondateur le 2026-10-31 mérite d'être isolé, parce qu'il ne décrit pas un quatrième segment : beaucoup de structures sont injoignables ou ne répondent pas à leurs demandes entrantes.

Ce défaut traverse les trois segments retenus.

| Segment | Demande entrante non traitée | Conséquence |
| --- | --- | --- |
| Recrutement et RH | candidat qui écrit et n'a pas de retour | candidat perdu, poste non pourvu dans les délais |
| Comptabilité | client qui envoie une pièce et personne ne la classe | clôture retardée, relance en cascade |
| Immobilier | prospect qui demande un bien et attend | visite perdue, mandat pris par un concurrent |

C'est le point où les trois segments se rejoignent réellement, et c'est là que le socle technique est commun : recevoir, router, relancer, tracer. La promesse unique du produit se formule donc ainsi : aucune demande entrante ne reste sans réponse ni sans suite.

Cette formulation a une conséquence commerciale utile. Elle est vérifiable. Le client peut compter ses demandes sans réponse avant et après. Peu de promesses d'automatisation sont aussi faciles à prouver.

## Ce que le catalogue complet change commercialement

Trois effets, deux favorables et un défavorable.

**Favorable : la porte d'entrée se multiplie.** Un client qui refuse un audit peut accepter un service unique à 440 000 FCFA. Le catalogue donne six façons de commencer au lieu d'une.

**Favorable : la vente remonte.** Un client entré par les emails et le CRM est un candidat naturel pour la génération de documents, puis pour la qualification. C'est la logique du parcours en trois étages.

**Défavorable : le temps de vente s'allonge.** Sept services signifient sept argumentaires, sept devis types et sept jeux de conditions. Pour un opérateur seul, cela se construit progressivement, pas en une fois.

## Priorité de construction

| Ordre | Service                | Motif                                                             |
| ----- | ---------------------- | ----------------------------------------------------------------- |
| 1     | Emails et CRM          | disponible, trois segments concernés, prix du cours documenté     |
| 2     | Génération de contenu  | disponible, docgen déjà construit, forte demande documentaire     |
| 3     | Qualification de leads | disponible avec adaptation du scoring                             |
| 4     | Réponse WhatsApp       | actif wa-akg construit, canal dominant, trois segments concernés  |
| 5     | Processus internes     | après un premier audit client                                     |
| 6     | Chatbots RAG           | après un pilote documentaire                                      |
| 7     | Agents vocaux          | en dernier, conditions techniques et économiques les plus lourdes |

Cet ordre n'est pas un ordre de vente. C'est un ordre de préparation commerciale : les argumentaires et devis types se rédigent dans cet ordre, parce que les quatre premiers reposent sur des briques qui existent déjà.

## Modèle de structuration retenu

Le cours propose trois modèles.

| Modèle      | Cible          | Compatibilité Neotech Lab                          |
| ----------- | -------------- | -------------------------------------------------- |
| Sur-mesure  | grands comptes | incompatible avec un opérateur unique              |
| Standardisé | PME            | compatible, mais rigide face aux variantes d'école |
| Hybride     | PME et ETI     | retenu : socle standard plus options               |

Le modèle hybride est le seul tenable. Un socle commun, aligné sur les services 1, 3 et 4, puis des options facturées séparément pour les besoins propres à chaque établissement.

## Formulation de la valeur

Le cours insiste sur un point : la mesure du succès doit parler en ROI, jamais en technologie. Des formulations comme « nous vous faisons économiser 20 heures par semaine » sont le seul langage que les décideurs écoutent.

Application à la niche :

| Formulation à éviter                     | Formulation à retenir                                                              |
| ---------------------------------------- | ---------------------------------------------------------------------------------- |
| « Un workflow n8n connecté à votre CRM » | « Chaque demande d'inscription est traitée le jour même, sans relance manuelle »   |
| « Un agent IA avec mémoire »             | « Plus aucun dossier ne reste sans réponse au-delà de 48 h »                       |
| « Génération automatique de documents »  | « Les attestations et bulletins sont produits en une heure au lieu de deux jours » |

Les chiffres de la dernière colonne sont des ordres de grandeur à mesurer avant d'être annoncés. Ils ne doivent pas être promis lors d'un premier rendez-vous.

## Argument de marge sur la stack

Le cours donne un calcul utile : sur un workflow de 10 étapes exécuté 1 000 fois par mois, Make compte 10 000 opérations facturables, alors que n8n compte 1 000 exécutions. En auto-hébergement, n8n ne facture rien.

Neotech Lab héberge déjà n8n sur son VPS. Deux conséquences :

1. Le coût marginal d'exécution est proche de zéro, ce qui laisse la marge intacte sur l'abonnement mensuel.
2. Il n'y a pas de dépendance à un fournisseur sur le prix, donc pas de hausse imposée à répercuter sur un client local à budget contraint.

Le cours chiffre le coût de stack à 150 à 400 € par mois, refacturables. Neotech Lab est sous ce seuil puisque l'hébergement est déjà amorti. C'est un avantage à ne pas brader : il doit servir la marge, pas justifier des prix plus bas.

## Règles internes retenues

1. **Refuser hors segment.** Se déclarer spécialisé tout en acceptant tous les projets rend la promesse incroyable. Une demande hors des trois segments est refusée ou orientée, avec un motif écrit.
2. **Ne jamais vendre un outil.** Toute proposition part d'un processus client nommé, avec ses étapes actuelles et son goulot.
3. **Trois niveaux systématiques.** Aucun devis ne s'arrête à l'implémentation sans proposer le niveau maintenance.
4. **Décliner la spécialisation partout.** Audit, exemples, vocabulaire, devis. Pas seulement sur une page d'accueil.
5. **Catalogue large, marché étroit.** Six services au catalogue, trois segments en cible. Ne jamais présenter le catalogue comme une preuve de polyvalence : c'est la profondeur d'une offre, pas l'étendue d'un marché.
6. **Un service non disponible ne se vend pas sans condition.** Les services 2 et 5 exigent un pilote ou un test préalable écrit dans le devis. Vendre sans cette réserve revient à promettre un résultat non démontré.
7. **Adapter les briques au terrain.** Aucun composant du cours n'entre tel quel s'il suppose un marché étranger. L'enrichissement de leads en est l'exemple : remplacé, pas recopié.

## Limites

- Les prix locaux sont des hypothèses, non validées par un entretien client.
- Seul le service 1 a un prix explicite dans le cours. Les cinq autres sont des propositions de répartition, à confronter au marché.
- Les services 2 et 5 n'ont aucun actif existant : ils demandent un pilote avant d'être vendus.
- Le cours cite des fourchettes européennes issues d'un marché où la concurrence est dense. Elles servent de plafond indicatif, pas de prix cible.
- L'enrichissement Clearbit et Apollo proposé par le cours est inutilisable sur un prospect malien. Il est remplacé par un scoring sur données déclarées.
- La mention Bpifrance et l'étude IDC citées par le cours ne sont pas vérifiées ici.
- Les ratios de positionnement local, 45 % sur la mise en place et 38 % sur l'abonnement, sont des choix, pas des mesures.

## Suite

Unité 4 : modèle économique et stratégie de prix, pour trancher entre facturation au projet, à la valeur ou à l'usage. Traité dans `docs/04-prix.md`.
