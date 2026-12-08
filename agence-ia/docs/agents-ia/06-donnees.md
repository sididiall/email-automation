# A6 — Vérifier la donnée avant de construire

Source : unité 6 du cours « Automatisation des processus métier avec agents IA »
Mécanisme : `mecanismes/agents-ia/verifier-qualite-donnees.ps1` + `qualite-donnees.csv`
Statut : décision retenue, mécanisme testé le 2026-11-01

## Le trou que cette unité bouche

La chaîne de décision comptait quatre étapes depuis la tranche 1. Elle filtrait le processus, le classait, le qualifiait et le chiffrait. Elle ne vérifiait jamais la matière première.

Or un processus peut être répétitif, régi par des règles explicites, stable à moins de 20 % d'exceptions, et échouer quand même. Il suffit que ses données soient fausses. Le filtre de l'unité 2 juge la procédure ; il ne juge pas la donnée qu'elle manipule.

Le principe GIGO, garbage in garbage out, résume la règle : la sophistication de l'agent ne compense pas la pauvreté de l'entrée. Un agent alimenté par des historiques incomplets proposera les mauvais produits, et son assurance dans la réponse n'y changera rien.

## Les six dimensions, et comment on les mesure

Le cours nomme six dimensions. Je les ai traduites en mesures calculables, sinon elles restent des adjectifs.

| Dimension  | Question posée                           | Mesure retenue                                               |
| ---------- | ---------------------------------------- | ------------------------------------------------------------ |
| Exactitude | les données reflètent-elles la réalité ? | part des enregistrements conformes à un contrôle terrain     |
| Complétude | manque-t-il quelque chose ?              | part des champs obligatoires renseignés                      |
| Cohérence  | les systèmes disent-ils la même chose ?  | part des valeurs identiques entre deux sources               |
| Actualité  | est-ce à jour ?                          | part des enregistrements dans la fenêtre de fraîcheur exigée |
| Validité   | le format est-il respecté ?              | part des valeurs conformes aux règles métier                 |
| Unicité    | y a-t-il des doublons ?                  | part des enregistrements sans doublon                        |

## Les seuils, et le verdict bloquant

Le cours ne fixe aucun seuil chiffré. C'est un manque réel pour un usage opérationnel : sans seuil, on ne décide pas.

Seuils retenus, et ils sont de moi :

| Niveau       | Mesure        | Conséquence                        |
| ------------ | ------------- | ---------------------------------- |
| conforme     | 95 % et plus  | rien à faire                       |
| à surveiller | 90 à 94 %     | instrumenter dès le premier sprint |
| bloquant     | moins de 90 % | construction interdite             |

La règle qui donne sa valeur au mécanisme : **une seule dimension bloquante suffit à interdire la construction**. Corriger la donnée d'abord, écrire le workflow ensuite. Jamais l'inverse.

## Résultat sur trois jeux réels

| Jeu de données                | Segment      | Volume | Exact. | Compl. | Cohér. | Actual. | Valid. | Unic. | Prêt |
| ----------------------------- | ------------ | ------ | ------ | ------ | ------ | ------- | ------ | ----- | ---- |
| Quittances et appels de loyer | immobilier   | 300    | 98     | 97     | 96     | 95      | 99     | 100   | oui  |
| Demandes d'entrée recrutement | recrutement  | 120    | 92     | 88     | 90     | 96      | 94     | 97    | non  |
| Pièces comptables clients     | comptabilité | 450    | 85     | 78     | 82     | 90      | 88     | 92    | non  |

Les valeurs sont des ordres de grandeur que j'ai posés pour démontrer le mécanisme, pas des mesures réelles. Elles doivent être remplacées par trois relevés effectifs avant d'être montrées à un client.

## Ce que ce résultat confirme, et ce qu'il apprend de neuf

**Il confirme le diagnostic de l'unité 2 sur la comptabilité.** Ce segment était disqualifié sur les exceptions, à 25 %. Il l'est aussi sur la donnée : quatre dimensions bloquantes sur six. Une raison de plus de ne pas y vendre un processus complet.

**Il apprend quelque chose que l'unité 2 ne disait pas : le recrutement est bloqué sur la complétude**, à 88 %. Les formulaires de candidature libres laissent le champ du poste vide. Un agent de qualification travaillant sur ces données trierait mal, avec assurance.

**Conséquence commerciale concrète.** La comptabilité et le recrutement ne peuvent pas recevoir un workflow d'écriture en premier projet. Mais ils peuvent recevoir autre chose, et c'est l'apport croisé avec l'unité 5.

## Le produit d'entrée que cette unité fait apparaître

L'unité 5 avait établi un palier 2 : l'agent en lecture seule, qui restitue et recommande sans écrire. Appliqué à la donnée, cela donne un produit précis et vendable sans risque.

Un agent qui lit les pièces comptables, détecte les champs manquants, les formats invalides et les doublons, et produit un rapport. Il ne corrige rien. Il montre au client l'état réel de ses données, chiffré.

Trois intérêts à ce produit d'entrée :

- il se vend à un client dont les données sont trop sales pour un workflow complet ;
- il crée la valeur du nettoyage sans engager de responsabilité sur une écriture ;
- il produit le relevé des six dimensions qui conditionne la suite.

C'est la réponse au cas où le filtre dit non : ne pas partir, vendre le diagnostic.

## Agents gardiens de la qualité : ce que je retiens

Le cours décrit des agents qui surveillent, détectent et corrigent en continu, avec jusqu'à 80 % de réduction de l'effort manuel de nettoyage selon le fournisseur cité. Les plateformes nommées sont Ataccama ONE, Databricks, Alation et Precisely.

Deux réserves avant de reprendre cela.

**Les chiffres viennent des éditeurs eux-mêmes.** Aucun protocole, aucune taille d'échantillon. Je ne les reprends pas devant un client.

**Les quatre plateformes visent l'entreprise, pas une PME.** Un client avec 40 000 pièces comptables n'a pas besoin d'un catalogue de données gouverné.

Ce qui se transpose sans outil : un relevé périodique des six dimensions par script, exécuté dans n8n, avec alerte au-delà d'un seuil. Ce que fait déjà, à petite échelle, le mécanisme écrit ici.

## Gouvernance adaptative et identités non humaines

Le cours insiste sur un point que je retiens intégralement : les agents, comptes de service et bots sont des **identités non humaines**, et doivent être gouvernés comme telles, avec authentification propre, permissions propres et traçabilité propre.

Cela prolonge directement la règle écrite en unité 5 : aucune automatisation ne doit tourner avec les identifiants personnels du fondateur. Une identité non humaine est révocable sans casser le reste, ce qu'un compte personnel n'est pas.

Le reste de la gouvernance adaptative, politiques qui apprennent des schémas de données, reste hors de portée et sans objet à cette échelle.

## L'architecture à quatre agents : hors d'échelle

Le cours décrit un agent de qualité, un agent de lignage, un agent de profilage et un agent de surveillance, reliés par un bus de collaboration.

C'est cohérent à l'échelle d'une plateforme de données d'entreprise. Pour un opérateur unique servant des PME, multiplier quatre agents pour vérifier six ratios serait une faute d'ingénierie. Un script suffit, et c'est ce que j'ai écrit.

La seule idée à garder est la troisième erreur listée par le cours : ignorer le lignage. Savoir d'où vient une valeur anormale évite de corriger l'effet au lieu de la cause.

## Une critique, et elle recoupe la précédente

Le scénario de l'unité met en scène un agent qui propose une correction avec 85 % de confiance, et demande ce qu'il faut faire. La bonne réponse est d'examiner, valider, puis approuver si c'est justifié.

C'est exactement la position défendue dans l'unité 3 : un score de confiance auto-déclaré ne décide pas seul. Le cours se contredit donc légèrement, puisqu'il fait par ailleurs de ce score un déclencheur. Je retiens la version prudente, celle de la validation humaine.

## Règles internes

1. Aucune conception de workflow sans relevé des six dimensions sur le jeu réel.
2. Une dimension sous 90 % bloque la construction. Corriger d'abord.
3. Les relevés sont refaits après nettoyage, jamais supposés acquis.
4. Un client aux données bloquantes reçoit un diagnostic payant, pas un abandon.
5. Tout agent a sa propre identité et ses propres permissions, jamais un compte personnel.
6. Le lignage est conservé : une valeur anormale doit pouvoir remonter à sa source.
7. Aucun chiffre d'éditeur dans un devis. Le relevé du client est la seule référence.

## Limites

- Les seuils 95 et 90 sont un choix non éprouvé, comme les seuils de l'unité 2.
- Les trois jeux de données sont illustratifs, non mesurés.
- Le cours ne dit rien de la fréquence de relevé souhaitable ; je ne l'ai pas inventée.
- Les statistiques citées, 12,9 millions de dollars de coût annuel, 187 millions pour Samsung Securities en 2018, 80 % des experts, ne sont pas vérifiées et ne sont pas reprises comme arguments.
- Le mécanisme suppose une mesure déjà faite. Il ne mesure rien lui-même : il juge des valeurs qu'on lui donne.

## Suite

Unité 7 : traitement du langage naturel pour l'interaction métier.
