# A10 — Observabilité et optimisation d'un agent

Source : unité 10 du cours « Automatisation des processus métier avec agents IA »
Mécanisme : `mecanismes/agents-ia/analyser-telemetrie.ps1` + `telemetrie-exemple.csv`
Statut : décision retenue sur le principe, transposition forte sur les moyens, mécanisme testé le 2026-11-01

## Ce que l'unité apporte

Un agent non observé est une boîte noire. Il peut prendre une décision fausse sans que personne ne s'en aperçoive, et trois risques en découlent : impossible de prouver la logique décisionnelle en cas de contrôle, erreurs opérationnelles non détectées, confiance des utilisateurs qui s'érode.

L'unité nomme les quatre familles de données à collecter, l'acronyme MELT : métriques, événements, journaux, traces.

Elle apporte aussi quatre leviers de réduction de latence, dont trois sont directement applicables : raccourcir le prompt, router les cas simples vers un modèle léger, mettre en cache les réponses répétitives.

C'est le chaînon qui manquait. Tous les livrables précédents exigent un journal des décisions, sans jamais dire quoi en faire.

## La section à ne pas appliquer

L'unité consacre un passage au réglage des hyperparamètres : taux d'apprentissage, taille de lot, nombre d'époques, recherche par grille, recherche aléatoire, optimisation bayésienne.

**Cette section ne concerne pas un agent basé sur un LLM commercial.** Ces réglages s'appliquent quand on entraîne un modèle que l'on possède. Avec Claude ou GPT, vous ne réglez ni taux d'apprentissage ni nombre d'époques : ce sont des paramètres du fournisseur.

Reprendre ce passage dans une proposition commerciale serait une faute de compétence visible par tout client un peu technique. Je ne le retiens pas.

## L'exemple de cache, à corriger avant usage

L'unité fournit un code Python de cache de réponses, avec une clé calculée en MD5 sur la requête et le contexte, et une durée de vie.

Trois problèmes, dont un grave :

- **Aucune invalidation.** Une réponse mise en cache pendant une heure sur « où est ma commande » continuera d'être servie alors que la commande a bougé. Pour un agent de support, ce n'est pas une lenteur évitée, c'est une information fausse donnée à un client.
- **Aucune borne de taille.** Le dictionnaire grossit indéfiniment. Sur un service qui tourne, c'est une fuite mémoire.
- **MD5** n'est pas une faute de sécurité ici, mais l'usage d'un condensat non salé sur une requête client n'est pas une bonne pratique à montrer.

Ce qui est retenu : un cache uniquement sur des réponses stables par nature, jamais sur des données qui changent, avec une clé qui inclut la version de la donnée source, et une taille maximale explicite.

## L'exemple de latence qui prouve le contraire

L'unité illustre la lenteur par « combien font 47 fois 83 », traité en 4,2 secondes par un agent non optimisé.

C'est un mauvais exemple, et il se retourne : une multiplication ne devrait jamais passer par un modèle de langage. Elle se calcule en microsecondes. L'exemple ne démontre pas qu'il faut optimiser l'agent, il démontre qu'il ne fallait pas le solliciter.

Cela recoupe l'unité 8 : une décision déterministe appartient à une table ou à une règle, pas à un LLM.

## Le routage par mots-clés, et mieux

L'unité propose de router selon la présence de mots comme « expliquer », « analyser », « comparer ».

C'est faible, et son propre tableau comparatif l'admet : précision moyenne, adaptabilité limitée. La phrase « explique-moi où est ma commande » contient « explique » et partirait vers le modèle coûteux.

La meilleure réponse existe déjà dans le projet : router sur le type de tâche, déterminé par la table de décision de l'unité 8. Une tâche connue et stable va au modèle léger par une règle ; une tâche non couverte tombe dans la règle par défaut et va au modèle puissant, ou à un humain.

## Les surcoûts d'outils, non exploitables

L'unité donne un tableau : LangSmith environ 0 %, Laminar environ 5 %, AgentOps environ 12 %, Langfuse environ 15 % de surcoût de latence.

Aucune méthodologie, aucune version, aucune condition de mesure. Ces chiffres ne peuvent pas fonder un choix technique chez un client. Ils sont mentionnés pour mémoire et écartés des décisions.

## La transposition qui compte

L'unité suppose une chaîne complète : exportateur OpenTelemetry, collecteur, backend d'observabilité, tableau de bord. C'est un empilement justifié pour une équipe, disproportionné pour un opérateur seul.

Ce qui suffit réellement : un journal structuré, une ligne par exécution, six colonnes. Et un script qui en tire les indicateurs qui décident.

| Ce que le cours propose       | Ce qui est retenu                        |
| ----------------------------- | ---------------------------------------- |
| OpenTelemetry plus collecteur | journal CSV écrit par le workflow        |
| Backend Langfuse ou Arize     | fichier versionné, lisible par le client |
| Tableau de bord temps réel    | analyse à la demande, par le script      |
| Instrumentation par agent     | une ligne par exécution, six champs      |

Langfuse auto-hébergé reste une option si un client l'exige. Ce n'est pas un prérequis.

## Le mécanisme

`analyser-telemetrie.ps1` lit un CSV de six colonnes : horodatage, durée en millisecondes, tokens, statut, modèle, cache.

Il calcule la volumétrie, la latence p50 et p95, la consommation de tokens, le coût estimé, les taux de succès, d'échec et d'escalade, et la part de réponses servies par le cache.

Quatre alertes, avec un ordre d'action :

| Alerte          | Seuil                 | Ce qu'elle signifie                                       |
| --------------- | --------------------- | --------------------------------------------------------- |
| Latence p95     | plus de 5000 ms       | l'expérience se dégrade                                   |
| Taux d'échec    | plus de 5 %           | le flux n'est pas fiable                                  |
| Taux d'escalade | plus de 25 %          | l'automatisation vide l'opération de son sens             |
| Cache           | moins de 10 % de hits | le cache ne sert à rien, il ne coûte que de la complexité |

L'ordre d'action est délibéré : les échecs passent avant l'optimisation. Un flux qui échoue vite reste un flux qui échoue.

Le quatrième indicateur est contre-intuitif et c'est le plus utile. Un taux d'escalade élevé peut se lire comme de la prudence. En réalité, au-delà d'un quart des cas renvoyés à un humain, vous avez automatisé la partie facile et déplacé le travail. Le client paie un abonnement pour un tri qu'il faisait déjà.

### Tests effectués

Télémetrie d'exemple, vingt exécutions : latence p95 à 6800 ms, taux d'échec à 10 %, cache à 5 %. Trois alertes, trois actions ordonnées, coût estimé 227 FCFA pour 18 890 tokens.

Télémetrie saine, dix exécutions : p95 à 1250 ms, aucun échec, cache à 50 %. Aucune alerte, verdict exploitable.

Statut inconnu dans une ligne : refus explicite nommant l'horodatage et la valeur. Script en ASCII strict, aucun `exit`.

## Règles internes

1. Tout agent livré écrit une ligne de journal par exécution, avec les six champs.
2. Le journal est remis au client à la livraison. Il lui appartient.
3. Les échecs se corrigent avant toute optimisation de vitesse.
4. Un taux d'escalade au-delà d'un quart des cas impose de revoir les déclencheurs, pas de féliciter la prudence.
5. Un cache qui ne sert pas se retire. Il ne se garde pas au cas où.
6. Aucun cache sur une donnée qui change. La clé inclut la version de la source.
7. Le routage se fait sur le type de tâche, jamais sur des mots-clés du message.

## Limites

- Les seuils 5000 ms, 5 % et 25 % sont des choix de ma part, non validés sur un agent réel.
- Le script ne lit qu'un fichier à la fois et ne compare pas deux périodes. La comparaison avant/après reste manuelle.
- Le coût n'est calculé que si le prix au millier de tokens est fourni. Aucun tarif n'est supposé.
- Le percentile est calculé sur un rang, ce qui est grossier sur de petits volumes. Sous vingt exécutions, p95 vaut le maximum.
- La traçabilité fine, celle qui dirait qu'un agent a utilisé le bon outil mais mal, n'est pas couverte. Il faudrait un journal par étape, non par exécution.

## Suite

Tranche 3 terminée avec cette unité. Restent les unités 11 et 12 : sécurité et éthique, puis tendances.
