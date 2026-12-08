# A5 — Intégrer un agent aux systèmes du client

Source : unité 5 du cours « Automatisation des processus métier avec agents IA »
Statut : décision retenue, méthode transposée le 2026-11-01

## L'idée qui justifie l'unité

Un agent non connecté est un moteur puissant sans transmission. Il raisonne, il planifie, mais sans accès au CRM, aux stocks ou aux documents, il ne produit rien.

La formulation du cours est juste et elle a une conséquence commerciale : la valeur d'un agent ne se mesure pas au modèle utilisé, mais à sa capacité à lire et écrire de façon fiable dans les systèmes du client. C'est exactement là que se situe le travail facturable, et c'est là que la plupart des démonstrations s'arrêtent.

Les quatre exigences citées pour un agent prêt pour la production :

1. contrats de données corrects ;
2. permissions limitées ;
3. reprises idempotentes ;
4. auditabilité de bout en bout.

Ces quatre points recoupent les normes de construction de `docs/08-livraison.md`. Aucune nouveauté de fond, mais une formulation plus nette.

## Les trois modes d'intégration

| Mode               | Systèmes visés                      | Pertinence Neotech Lab                                      |
| ------------------ | ----------------------------------- | ----------------------------------------------------------- |
| API REST           | applications modernes, ERP récents  | mode principal : Twenty expose une API, n8n a un nœud HTTP  |
| Connecteurs natifs | SaaS standard, Microsoft 365        | mode principal : n8n couvre les services courants sans code |
| Middleware ou ESB  | mainframe, AS/400, systèmes anciens | hors périmètre, aucun client visé n'en possède              |

Le cours affirme que ces trois modes couvrent tous les contextes. Son propre tableau le contredit : une application accessible uniquement par son interface, sans API, exige un pont RPA, qui n'est aucun des trois. C'est un oubli de l'auteur, pas une nuance.

Ce quatrième cas existe et il faut le prévoir : une application métier ancienne, sans API, pilotable seulement par son écran.

## L'audit préalable, transposé

Le cours prévoit une à deux semaines d'audit pour identifier les systèmes, les protocoles d'authentification et la politique de sécurité.

Ce format suppose un parc informatique d'entreprise. Chez une structure de cinq à trente personnes, l'inventaire se fait en une à deux heures avec une liste fixe.

| Point à relever                    | Pourquoi                                  |
| ---------------------------------- | ----------------------------------------- |
| Systèmes concernés et leur éditeur | détermine l'existence d'une API           |
| Présence d'une API documentée      | décide entre API, connecteur ou pont RPA  |
| Mode d'authentification            | clé, OAuth, ou compte utilisateur partagé |
| Où vivent les données              | cloud, serveur local, ou poste de travail |
| Qui possède les accès              | conditionne la remise des identifiants    |

Les trois erreurs listées par le cours restent valables et se traduisent directement : négliger l'authentification, connecter sans cartographier, ignorer où sont les données.

## Les quatre paliers de déploiement

C'est l'apport le plus utile de l'unité, et il complète le mode ombre de l'unité 3.

| Palier                 | Ce que fait l'agent                                                | Durée indicative du cours | Risque   |
| ---------------------- | ------------------------------------------------------------------ | ------------------------- | -------- |
| 1. Ombre               | décide sans agir, les décisions sont comparées aux actions réelles | non chiffrée              | nul      |
| 2. Lecture seule       | consulte et recommande                                             | 2 à 4 semaines            | nul      |
| 3. Actions guidées     | prépare l'action, un humain valide avant exécution                 | 4 à 8 semaines            | maîtrisé |
| 4. Écritures autonomes | agit seul, avec seuils et limites de périmètre                     | non chiffrée              | réel     |

Deux remarques sur la forme du cours. La section sur l'intégration ERP ne présente que les paliers 1 à 3 dans sa partie « niveaux de risque » alors que la procédure de déploiement en compte 4 : la première section est incomplète, il faut lire la seconde pour avoir l'ensemble.

Et le palier 3 est présenté comme le point d'entrée recommandé pour tout projet ERP. C'est cohérent avec la logique commerciale : un palier en lecture seule produit de la valeur visible sans aucun risque opérationnel.

## Ce que cette échelle apporte à la vente

Elle règle un problème que `07-acquisition.md` n'avait pas résolu : comment livrer quelque chose de visible en trois semaines sans engager la responsabilité sur une écriture automatique.

Le palier 2, lecture seule, est un livrable en soi. L'agent consulte, il restitue, il recommande. Le client voit le résultat, personne ne risque rien, et le palier 3 se vend ensuite naturellement.

C'est aussi une réponse au doute du prospect : « et si l'agent se trompe ? » devient « au début il ne touche à rien, il vous montre ce qu'il aurait fait ».

## Gouvernance : l'agent est une identité

Le cours traite les agents comme des identités gouvernées de première classe : SSO, permissions par rôle, périmétrage par environnement. Chaque action doit être attribuable, auditable et réversible.

Transposition concrète, et c'est une règle que je n'avais pas encore écrite : **un workflow n8n ne doit jamais utiliser les identifiants personnels du fondateur.** Il lui faut sa propre clé API, avec le périmètre minimal nécessaire, révocable sans casser le reste.

Sans cela, aucun audit n'est possible : on ne peut pas distinguer une action de l'agent d'une action humaine, et une révocation d'accès coupe tout.

## Connecteur d'IA contre simple passerelle

Le cours distingue les deux, et la distinction a une valeur commerciale. Une passerelle transmet des données. Un connecteur d'IA orchestre, contextualise, formate, applique les droits, et réinsère la réponse dans l'interface d'origine.

C'est le même argument que les 70 % de conseil de la première formation, appliqué à la technique : ce qui se vend n'est pas le tuyau, c'est le comportement autour du tuyau.

## Ce que je ne retiens pas

**Le middleware et l'ESB.** Aucun client visé n'a de mainframe ni d'AS/400. n8n joue le rôle d'orchestrateur à cette échelle, pour un coût sans comparaison avec un iPaaS d'entreprise.

**Le mode décentralisé.** Il suppose plusieurs agents qui communiquent en pair-à-pair. Ni les trois segments ni les actifs actuels ne le justifient. La coordination centralisée reste la règle, comme écrit en unité 3.

**Les seuils de confiance du palier 4.** Le cours les remet ici alors que l'unité 3 les contestait déjà. Même position : les déclencheurs d'escalade doivent être observables, pas un score auto-déclaré.

**Les trois cas cités** (ARC Europe, NewGlobe, Newzip) ne sont pas vérifiables et concernent de grandes organisations. Le chiffre de 835 000 dollars d'économie annuelle chez NewGlobe n'a aucune transposition possible chez une PME de Bamako. Ils servent d'illustration, jamais de référence dans un devis.

## Règles internes

1. Aucune intégration sans inventaire écrit des systèmes, des API et des accès.
2. Un système sans API se traite par pont RPA, et cela se dit au devis dès le départ.
3. Le déploiement suit les quatre paliers, sans exception. Le palier 2 est le minimum vendable.
4. Chaque workflow a sa propre identité et sa propre clé, jamais celle du fondateur.
5. Toute écriture autonome a une limite de périmètre chiffrée et un journal.
6. La réversibilité se prépare avant le palier 4, pas après un incident.
7. Un connecteur se vend par son comportement, jamais comme une simple connexion.

## Limites

- Aucun client réel n'a encore fourni d'inventaire : la liste en cinq points est une construction, pas un formulaire éprouvé.
- Les durées des paliers 1 et 4 ne sont pas chiffrées par le cours ; celles des paliers 2 et 3 viennent de son exemple ERP.
- Le pont RPA n'a pas été testé sur un système réel sans API.
- L'alternative iPaaS n'a pas été chiffrée : l'affirmation « n8n suffit à cette échelle » repose sur un raisonnement, pas sur une comparaison de coûts.

## Suite

Unité 6 : la gestion des données, c'est-à-dire ce qui détermine la fiabilité de l'agent avant même son modèle.
