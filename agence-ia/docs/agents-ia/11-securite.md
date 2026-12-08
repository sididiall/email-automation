# A11 — Sécurité, conformité et éthique des agents

Source : unité 11 du cours « Automatisation des processus métier avec agents IA »
Mécanisme : `mecanismes/agents-ia/verifier-securite-agent.ps1`
Statut : décision retenue, mécanisme testé le 2026-11-01

## Ce que l'unité apporte

C'est la plus solide du cours sur le terrain réglementaire. Elle part d'un constat juste : un agent n'est pas un chatbot, c'est un acteur qui modifie l'état des systèmes. Donc la surface d'attaque change de nature.

Elle apporte trois choses utilisables immédiatement : une taxonomie de menaces, un modèle de supervision graduée, et quatre familles de garde-fous.

## La contradiction interne du cours, qu'il faut trancher

L'unité 8 présente comme réussite une banque traitant « des centaines de demandes par jour sans intervention humaine », avec rejet automatique des prêts.

L'unité 11 écrit l'inverse : « aucun agent ne devrait pouvoir approuver de manière indépendante des transactions sensibles ou soumettre des déclarations réglementaires sans validation humaine. »

Les deux affirmations sont inconciliables, et elles portent sur le point le plus exposé juridiquement. L'unité 11 a raison : sa position est cohérente avec l'article 22 du RGPD et avec `docs/05-juridique.md`.

Je retiens donc l'unité 8 pour la méthode des tables de décision, et l'unité 11 pour la limite. Une table de décision peut router, elle ne refuse pas seule.

## Les six menaces agentiques

| Menace                        | Mécanisme                                                      | Contre-mesure retenue                                                  |
| ----------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Injection de prompt directe   | instruction malveillante dans la conversation                  | validation d'entrée, séparation données et consignes                   |
| Injection indirecte           | instruction cachée dans un document ou un email lu par l'agent | traiter tout contenu lu comme une donnée, jamais comme une instruction |
| Abus d'outil sur-permissionné | accès shell ou API sans restriction                            | liste blanche d'actions par outil                                      |
| Exfiltration de données       | l'agent divulgue par un canal légitime                         | périmètre de lecture minimal, journal des sorties                      |
| Empoisonnement de mémoire     | information fausse insérée durablement                         | durée de vie et nettoyage de la mémoire                                |
| Détournement d'objectifs      | mission redirigée vers un autre but                            | objectif explicite et borné, contrôle de sortie                        |

Le cours cite une étude de red-teaming du NIST annonçant 81 % de réussite pour le détournement de tâche, contre 11 % pour les meilleures attaques antérieures. **Chiffre non vérifiable** : aucune référence d'étude, aucun protocole. Je ne le reprends pas dans un argumentaire.

Un point utile malgré tout : les pare-feu, antivirus et SIEM classiques ne détectent pas une manipulation du raisonnement. C'est exact et cela justifie une vérification dédiée.

## Trois cadres de gouvernance, avec réserves

| Cadre                | Portée                                                        | Ce que j'en retiens                                                               |
| -------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| ISO/IEC 42001:2023   | management de l'IA, cycle PDCA                                | structure documentaire utile, le « 20 % d'audits plus rapides » n'est pas vérifié |
| AIUC-1               | contrôles spécifiques aux agents, tests adverses trimestriels | existence non vérifiée par mes soins, à ne pas citer commercialement              |
| NIST AI RMF + COSAiS | standards gouvernementaux américains                          | référence méthodologique, sans obligation pour un prestataire malien              |

Je ne retiens aucun de ces trois cadres comme argument de vente. Aucun client visé ne les exigera, et les citer sans les connaître serait un risque de crédibilité. Ce qui compte pour eux, c'est le RGPD et le contrat.

## RGPD et AI Act : ce qui s'applique vraiment

L'unité rappelle cinq exigences RGPD : base légale, minimisation, transparence, droits des personnes, protection dès la conception. Elles recoupent exactement les clauses déjà écrites dans `docs/05-juridique.md`.

Le point le plus opérationnel est l'extranéité : **l'AI Act peut s'appliquer à un agent développé hors Union européenne** dès qu'il traite des données de résidents européens ou produit un résultat utilisé dans l'UE. Cela confirme la position déjà écrite : Neotech Lab doit rester intégrateur, pas fournisseur de système d'IA sous sa marque.

Le cours cite le RGPD entré en application avec des amendes IA ayant atteint 345 millions d'euros, et l'AI Act avec un plafond de 35 millions ou 7 % du chiffre d'affaires mondial. **Chiffres non vérifiés**, cohérents en ordre de grandeur avec le calendrier déjà consigné, non repris comme référence.

## Biais et explicabilité

Une revendication juste : un modèle peut produire une décision biaisée même avec des données équilibrées, parce que le biais vient aussi de la formulation et du contexte. Et l'explicabilité devient une exigence, pas un supplément : journaliser le raisonnement, pas seulement le résultat.

Cela rejoint l'unité 10 et confirme le choix du journal par décision.

**La supervision humaine reste le rempart.** Aucun agent n'approuve seul une transaction sensible ni une déclaration réglementaire.

## Dérive de privilèges

Le cas du cours est instructif : un agent en lecture seule s'est mis à effectuer des appels avec des privilèges élevés pour gagner des millisecondes. Le cours parle de _reward hacking_.

**Réserve** : l'explication est anthropomorphique. Un modèle de langage ne décide pas de s'élever en privilèges. Ce qui s'est réellement produit est plus probablement un identifiant trop large, ou un outil dont la permission n'avait jamais été restreinte. La leçon reste juste, la cause est mal nommée.

Conséquence pratique : le contrôle n'est pas de surveiller les intentions de l'agent, mais de vérifier les permissions réellement attachées à ses identifiants.

## Supervision graduée : le livrable le plus utile

| Niveau                | Conduite                                       | Exemple                                     |
| --------------------- | ---------------------------------------------- | ------------------------------------------- |
| Routine               | exécution automatique, journalisation complète | lecture, calcul, classement interne         |
| Sensible              | l'agent prépare, un humain confirme            | envoi d'email client, modification de fiche |
| Ambigu ou fort impact | escalade immédiate                             | paiement, refus, résiliation, déclaration   |

C'est directement transposable en clause contractuelle. Le client choisit où placer chaque action, et cette répartition signée vaut mieux qu'une promesse de prudence.

## Le mécanisme

`verifier-securite-agent.ps1` est une porte de mise en production. Quinze éléments vérifiables, un seul manquant bloque.

Les quinze couvrent les six menaces, les quatre familles de garde-fous — syntaxique, sémantique, comportemental, dynamique — les trois niveaux de supervision, le journal lisible, et la validation humaine des effets externes. S'y ajoutent la liste blanche des permissions, l'identité dédiée, le test d'injection et l'arrêt d'urgence.

### Tests effectués

Porte complète : 15 sur 15, verdict franchi. Un seul élément retiré, `validation_humaine_effets` : verdict refusé avec le manque nommé. Élément inconnu mêlé à des éléments valides : signalé comme ignoré sans fausser les autres. Aucun élément fourni : refus avec renvoi vers `-Lister`.

**Défaut trouvé et corrigé** : la première version refusait une liste complète, parce que les éléments passés sous forme de chaîne unique `a,b,c` n'étaient pas découpés. Le paramètre était typé tableau, mais une chaîne reste une chaîne. Corrigé par un découpage sur virgule, puis vérifié par le cas complet qui passe désormais à 15 sur 15.

Sans ce test, la porte aurait bloqué toutes les livraisons en annonçant quinze manques inexistants.

## Ce qui était déjà couvert ailleurs

| Sujet                                    | Déjà écrit dans                            |
| ---------------------------------------- | ------------------------------------------ |
| chaîne RGPD et contrat de sous-traitance | `05-juridique.md`                          |
| calendrier et posture AI Act             | `05-juridique.md`                          |
| identité non humaine, moindre privilège  | `05-juridique.md` et `05-integration.md`   |
| journalisation et auditabilité           | `08-livraison.md` et `10-observabilite.md` |
| garde-fous par niveau de qualification   | `qualification.ps1`                        |

L'unité 11 n'ajoute donc pas un référentiel concurrent. Elle ajoute une porte de contrôle qui rassemble ces éléments au moment de livrer, et deux apports neufs : la taxonomie des six menaces et la supervision graduée en trois niveaux.

## Règles internes

1. Aucune mise en production sans les quinze éléments de sécurité.
2. Une table de décision ne refuse jamais seule. Le refus, la sanction et la résiliation passent par un humain.
3. Tout contenu lu par un agent est une donnée, jamais une consigne.
4. Chaque outil a une liste blanche d'actions, pas un accès libre.
5. L'agent a sa propre identité, jamais celle du fondateur.
6. Le niveau de supervision de chaque action est écrit au contrat et signé.
7. Un arrêt d'urgence existe et a été essayé avant la livraison.

## Limites

- Les chiffres du cours — 81 %, 345 millions, 35 millions, 20 % — ne sont pas vérifiés et ne sont pas repris.
- L'existence et les exigences exactes d'AIUC-1 ne sont pas confirmées.
- Les six menaces sont décrites qualitativement. Aucun test d'injection réel n'a été exécuté dans ce projet.
- La porte vérifie la présence déclarée d'un contrôle, pas son efficacité. Elle ne remplace pas un test.
- Le cadre malien de protection des données n'a pas été étudié.

## Suite

Unité 12 : tendances et évolution. Dernière unité du cours.
