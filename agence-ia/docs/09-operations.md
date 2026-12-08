# U9 — Automatiser les opérations de l'agence

Source : unité 9, « Automatiser les opérations de son agence »
Complément : unité 4 du cours « Automatisation des processus métier avec agents IA », pour les critères de bascule hors n8n
Mécanismes : `mecanismes/prioriser-boucles.ps1` + `mecanismes/boucles-internes.csv`
Statut : inventaire réalisé, pilote recommandé, à exécuter

## Le constat de départ

Le cours rapporte le retour d'un dirigeant d'agence après trois mois d'essais de six outils d'IA. Les plus grandes victoires n'étaient pas de « meilleurs textes », mais les boucles opérationnelles ennuyeuses : le reporting, les notes de réunion, le déplacement de données entre systèmes.

C'est l'inverse de ce que vendent la plupart des prestataires. Et c'est exactement là que Neotech Lab a du retard sur elle-même : elle automatise les processus de ses clients, pas les siens.

## Les cinq domaines, confrontés à l'existant

| Domaine du cours      | État chez Neotech Lab                                                |
| --------------------- | -------------------------------------------------------------------- |
| Génération de leads   | partiel : formulaire et Twenty, qualification encore manuelle        |
| Gestion CRM           | partiel : Twenty en place, mise à jour manuelle après chaque échange |
| Diffusion multicanale | manuel : aucun envoi planifié hors routine quotidienne               |
| Reporting analytique  | partiel : récap quotidien automatisé, reporting client manuel        |
| Administration        | manuel : devis, facturation, relances, comptes rendus                |

Une seule boucle est réellement automatisée : le récap et les statistiques quotidiennes. Le reste tient à la main.

## Outils de contenu contre outils de workflow

La distinction du cours mérite d'être retenue telle quelle, parce qu'elle protège contre une confusion commerciale fréquente.

| Outil de contenu                         | Outil de workflow                         |
| ---------------------------------------- | ----------------------------------------- |
| produit un livrable : texte, image, code | orchestre le processus autour du travail  |
| exemple : ChatGPT, Claude                | exemple : n8n, Make, Zapier               |
| résultat : un contenu généré             | résultat : une opération qui tourne seule |

Conséquence pour Neotech Lab : un client qui demande « de l'IA » demande souvent un outil de contenu. Ce n'est pas ce que vend le catalogue. Il faut reformuler la demande vers le processus avant de devis.

## Plateforme

Le cours compare n8n, Make et Zapier. n8n : open source, auto-hébergement, plus de 400 intégrations, tarification par exécution. Make : plus de 1 500 intégrations, dès 9 € par mois, gestion fine des branchements. Zapier : plus de 6 000 intégrations, facturation à la tâche, coûteuse sur les workflows complexes.

Le choix est déjà fait chez Neotech Lab pour trois raisons : n8n est auto-hébergé sur le VPS, la souveraineté des données est acquise, et la facturation par exécution laisse la marge intacte. Aucun changement à envisager aujourd'hui, sous réserve des trois critères de bascule définis dans la section suivante.

Les trois erreurs du cours sur ce point, retenues comme règles :

1. Ne pas choisir la plateforme au nombre d'intégrations affiché, mais à la couverture des outils réellement utilisés.
2. Ne pas automatiser un processus complexe avant de l'avoir cartographié.
3. Ne pas laisser une seule personne comprendre les workflows. Chez Neotech Lab, cette personne est le fondateur, donc la documentation est vitale, pas optionnelle.

## Quand quitter n8n

Ajouté le 2026-11-01 d'après l'unité 4 du cours « Automatisation des processus métier avec agents IA ».

**La tension à lever.** Ce cours range n8n dans les plateformes low-code et affirme qu'elles servent à prototyper, mais qu'un projet critique nécessite souvent de basculer vers un framework code-first pour la production. Écrit tel quel, cela contredit la règle posée plus haut et dans `docs/01-qualification.md` : n8n aux niveaux 2 et 3, sans exception.

Les deux ne peuvent pas être vrais en même temps. La résolution retenue : n8n reste la plateforme par défaut, et la bascule vers du code se déclenche sur trois signaux observables, pas sur une impression de complexité.

| Critère de bascule                 | Signal observable                                                                               | Ce qu'on fait                                       |
| ---------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Logique inexprimable en nœuds      | une règle métier exige des boucles, des états complexes ou du calcul que n8n exprime mal ou pas | module de code appelé depuis n8n, ou service séparé |
| Coût d'exécution devenu contrainte | la facture de tokens ou d'exécutions devient visible dans le budget du client                   | arbitrage coût, possible sortie du self-hosted      |
| Gouvernance granulaire exigée      | le client réclame du RBAC fin ou des pistes d'audit que n8n ne fournit pas nativement           | couche d'audit externe ou framework avec traçage    |

**Un seul critère suffit à déclencher la revue.** Aucun ne justifie une réécriture complète : la sortie se fait par module, pas par migration.

**Ce que je ne reprends pas du cours.** L'unité affirme qu'un choix de framework peut multiplier la latence par cinq, en citant un benchmark AIMultiple sans protocole, sans chiffres bruts et sans versions testées. L'ordre de grandeur est plausible, la preuve est absente. Je ne l'utilise donc jamais comme argument commercial.

**Une incohérence du cours, notée pour mémoire.** Son arbre de décision envoie un débutant vers LangChain, alors que son propre tableau de comparaison donne LangChain perdant sur la latence et les tokens face à LangGraph. Je ne reprends pas cet arbre.

## Workflows d'agents et gouvernance

Le cours décrit le workflow d'agents comme un système orchestré où plusieurs agents spécialisés collaborent : un extrait, un analyse, un décide, puis une validation humaine avant l'action finale.

Et il ajoute une phrase que je retiens comme principe : la gouvernance est aussi importante que l'autonomie. Concrètement, huit exigences : contrôles de permissions, pistes d'audit, transferts vers les humains, tests, évaluations, limites d'accès aux données, gestion des erreurs, propriété claire.

Ces huit exigences recoupent les garde-fous déjà produits par `qualification.ps1` à l'unité 1 et les normes de construction de l'unité 8. Le projet les tient donc déjà de trois côtés. C'est un signe de cohérence, pas une répétition.

## La stratégie en cinq étapes, et sa transposition

| Étape du cours                 | Application                                               |
| ------------------------------ | --------------------------------------------------------- |
| 1. Analyse approfondie         | lister les goulets, temps d'attente et tâches répétitives |
| 2. Mesure des indicateurs      | temps de traitement, taux d'erreur, coût par opération    |
| 3. Consultation des opérateurs | ceux qui vivent le processus au quotidien                 |
| 4. Ateliers collaboratifs      | co-construire la solution                                 |
| 5. Pilote à faible risque      | valider avant de généraliser                              |

**Le conflit à trancher.** Le cours précise les critères du bon candidat : un processus « qui revient chaque semaine et qui mobilise plusieurs personnes ». Neotech Lab compte un seul opérateur. Le second critère ne s'appliquera jamais.

Transposition retenue : le critère « plusieurs personnes » est remplacé par le risque en cas d'oubli. Un opérateur seul n'a pas de collègue pour rattraper ce qu'il oublie, donc l'oubli est le vrai coût. C'est ce qui est implémenté dans le mécanisme.

Les étapes 3 et 4 disparaissent également : il n'y a personne à consulter. Elles sont remplacées par une relecture écrite de l'inventaire, faite à froid, une semaine après.

## Inventaire réalisé le 2026-10-31

Neuf boucles inventoriées, huit candidates après exclusion de celle déjà automatisée.

| Boucle                               | Domaine               | Fréquence    | Recopie | Risque | Score | Volume mensuel |
| ------------------------------------ | --------------------- | ------------ | ------- | ------ | ----- | -------------- |
| Qualification des demandes entrantes | génération de leads   | hebdomadaire | oui     | élevé  | 9     | 60 min         |
| Production des devis                 | administration        | mensuelle    | oui     | élevé  | 8     | 45 min         |
| Facturation et relances              | administration        | mensuelle    | oui     | élevé  | 8     | 30 min         |
| Diffusion des contenus               | diffusion multicanale | hebdomadaire | oui     | moyen  | 7     | 100 min        |
| Mise à jour des fiches Twenty        | CRM                   | hebdomadaire | oui     | moyen  | 7     | 40 min         |
| Veille concurrentielle               | reporting             | hebdomadaire | oui     | faible | 6     | 120 min        |
| Reporting client mensuel             | reporting             | mensuelle    | oui     | moyen  | 6     | 60 min         |
| Comptes rendus de réunion client     | administration        | hebdomadaire | non     | moyen  | 4     | 80 min         |

Cinq boucles dépassent le seuil de pilote à 7. Le mécanisme recommande de démarrer par la qualification des demandes entrantes.

## Pourquoi ce premier pilote, et pas un autre

Trois raisons, dans cet ordre.

**C'est la promesse vendue aux clients.** Automatiser d'abord la qualification des demandes entrantes, c'est tester sur soi exactement ce que le catalogue propose. Si le résultat est médiocre chez Neotech Lab, il le sera chez le client, et il vaut mieux le découvrir maintenant.

**Le volume est modeste mais la fréquence est élevée.** 60 minutes par mois seulement, mais quatre occurrences par semaine avec recopie manuelle et risque élevé. Un pilote court et mesurable.

**Il produit une étude de cas.** L'unité 6 a établi que le portfolio ne compte aucune référence client et repose sur les systèmes internes. Ce pilote en ajoute une, chiffrée, avec un avant et un après.

Attention au contrefactuel : la veille concurrentielle affiche le plus gros volume, 120 minutes par mois, mais un risque faible. L'automatiser d'abord économiserait plus de temps sans rien sécuriser. Le score la classe sixième, et c'est correct.

## Ce que le cours annonce et que je ne reprends pas

Le cours affiche trois bénéfices mesurables : 80 % de réduction des efforts manuels, 90 % de précision supérieure, et la scalabilité. Ces chiffres ne sont pas sourcés dans le document et ne correspondent à aucune mesure locale. Je les écarte comme promesse, et je les garde seulement comme ordre de grandeur à ne pas citer devant un client.

## Règles internes retenues

1. **Un seul pilote à la fois.** Aucun deuxième chantier interne avant la mesure du premier.
2. **Indicateur défini avant de construire.** Pas de pilote sans un chiffre à comparer.
3. **Le processus est cartographié avant d'être automatisé.** Même règle qu'à l'unité 1.
4. **Chaque workflow interne est documenté.** Déclencheurs, étapes, responsable. Un opérateur seul n'a pas de mémoire collective.
5. **Mesurer l'adoption, pas le temps gagné déclaré.** Quatre semaines de recul minimum.
6. **Reformuler la demande de contenu vers le processus.** Un client qui demande de l'IA ne sait pas toujours ce qu'il demande.

## Limites et points à vérifier

- Les durées et fréquences de l'inventaire sont déclaratives, estimées par moi à partir du contexte connu. Elles doivent être corrigées après une semaine de relevé réel.
- Les scores dépendent entièrement de ces estimations. Une erreur de durée fausse le classement.
- Le chiffre de 80 % de réduction des efforts est non vérifié.
- Aucun pilote n'a encore été exécuté : le mécanisme produit une recommandation, pas une preuve.
- Les trois critères de bascule hors n8n sont un raisonnement, pas un relevé : aucun client n'a encore déclenché l'un des trois.
- Le benchmark de l'unité 4 (latence multipliée par cinq selon le framework) n'est pas vérifiable dans la source et n'est pas repris ici.

## Suite

Unité 10 : gérer les finances et la rentabilité.
