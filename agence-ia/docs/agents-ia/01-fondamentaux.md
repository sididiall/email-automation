# A1 — Fondamentaux des agents IA

Source : unité 1 du cours « Automatisation des processus métier avec agents IA »
Statut : décision retenue
Complément de : `docs/01-qualification.md` (grille de qualification de la première formation)

## Ce que cette unité apporte au projet

Elle fournit le vocabulaire technique qui manquait. La première formation disait combien facturer une automatisation, jamais ce qu'on construit dedans. Cette unité nomme les objets.

Elle comble aussi un trou dans la grille de qualification. Le mécanisme `qualification.ps1` sort un niveau 1, 2 ou 3, sans jamais dire quel type d'agent cela correspond. La typologie de cette unité permet de le nommer.

## Vocabulaire fixé

Un agent IA n'est ni un chatbot ni un assistant. La distinction engage la vente : promettre un agent et livrer un chatbot est un litige.

| Critère       | Agent IA                                           | Chatbot          | Assistant IA                              |
| ------------- | -------------------------------------------------- | ---------------- | ----------------------------------------- |
| Autonomie     | agit et décide sans supervision constante          | suit un script   | recommande, n'exécute pas sans validation |
| Décision      | indépendante, fondée sur l'objectif et le contexte | inexistante      | limitée                                   |
| Apprentissage | continu, à partir du feedback                      | statique         | minimal                                   |
| Complexité    | processus multi-étapes de bout en bout             | requête unitaire | tâche unique assistée                     |

Règle commerciale : le mot « agent » ne s'emploie que si les quatre colonnes de gauche sont vraies. Sinon on dit automatisation, workflow ou assistant.

## Les cinq types, reliés à la grille de qualification

| Type du cours           | Ce qu'il fait                              | Niveau dans `qualification.ps1`            |
| ----------------------- | ------------------------------------------ | ------------------------------------------ |
| Réflexe simple          | règles condition-action, sans mémoire      | niveau 1, score 0 à 1                      |
| Réflexe basé sur modèle | maintient un état du monde                 | niveau 1 à 2, quand il faut suivre un état |
| Basé sur objectifs      | planifie pour atteindre un but             | niveau 2, score 2 à 4                      |
| Basé sur l'utilité      | compare les options pour maximiser un gain | niveau 2 à 3, usage rare ici               |
| Apprenant               | s'améliore par le feedback                 | niveau 3, score 5 à 6                      |

Cette table est la pièce manquante du dispositif. Désormais, un score de qualification se traduit en type d'agent, donc en effort de construction et en prix. Un niveau 1 se vend comme un workflow, un niveau 3 se vend comme un système à superviser.

Point d'honnêteté : les quatre premiers types viennent de la classification classique de l'IA, antérieure aux LLM. L'unité les applique aux agents modernes sans discuter cet emprunt. L'usage reste pertinent comme grille de complexité, pas comme description du fonctionnement interne d'un LLM.

## Le cycle en cinq étapes, utilisé comme checklist

Le cours décrit un cycle récurrent : définition des objectifs, collecte des données, prise de décision, exécution, apprentissage continu.

Ce cycle devient une checklist de construction, à dérouler pour chaque agent livré.

| Étape         | Question à laquelle l'agent doit répondre            | Preuve attendue                               |
| ------------- | ---------------------------------------------------- | --------------------------------------------- |
| Objectifs     | quelle intention est traduite en quelle action ?     | exemples d'entrées réelles et sortie attendue |
| Collecte      | quelles sources sont lues, avec quel droit d'accès ? | liste des connecteurs et permissions          |
| Décision      | sur quel critère l'agent tranche-t-il ?              | règle écrite, pas implicite                   |
| Exécution     | quel effet externe est produit, et qui le valide ?   | journal de l'action et de son auteur          |
| Apprentissage | que fait-on du feedback, et qui le traite ?          | procédure de correction, pas promesse         |

La cinquième étape est celle que personne ne livre. Un agent sans procédure de correction du feedback est un agent qui se dégrade sans que le client le sache. C'est ce qu'il faut écrire au contrat.

## Les quatre patterns d'orchestration

| Pattern                | Principe                                                    | À utiliser quand                                                        |
| ---------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------- |
| Chaînage de prompts    | la sortie d'une étape devient l'entrée de la suivante       | le processus est linéaire et connu d'avance                             |
| Routage                | l'entrée est classée puis orientée vers un outil spécialisé | les demandes sont hétérogènes mais chacune relève d'un traitement clair |
| Traitement séquentiel  | pipeline prédéfini avec dépendances                         | l'ordre des étapes est imposé par le métier                             |
| Planificateur-critique | un agent propose, un autre évalue, la boucle tourne         | la qualité prime sur la latence                                         |

Le cours donne lui-même la règle de choix : commencer par le plus simple, le chaînage, et n'ajouter de la complexité qu'une fois chaque étape validée.

Cette règle rejoint directement les garde-fous déjà écrits dans `qualification.ps1`. Le pattern planificateur-critique est une boucle, donc il exige un plafond d'itérations et une escalade humaine. Sans ce plafond, une boucle propose-évalue peut tourner indéfiniment et consommer sans rendre de service.

## RPA et agents : la complémentarité confirmée

L'unité corrige une idée reçue : les agents ne remplacent pas la RPA, ils la complètent. La RPA exécute les tâches structurées, les agents traitent l'imprévu.

Cela confirme la décision déjà prise dans `docs/01-qualification.md` : niveau 1 en règles, niveau 2 en workflow plus LLM, niveau 3 en agent. Le cas de la facturation illustre la règle : 80 % de factures standardisées à la RPA, 20 % non standardisées aux agents.

Le cours nomme l'ensemble « automatisation agentique des processus » (APA) et parle d'agentification de l'entreprise. Je retiens le principe, pas le vocabulaire : ces termes n'aideront pas un directeur d'école privée à Bamako à comprendre ce qu'il achète.

## Ce que je nuance ou contredis

**La rationalité est une fiction utile, pas un fait.** L'unité range la rationalité parmi les huit principes d'un agent : « il choisit l'action optimale ». La première formation dit l'inverse à propos des modèles de langage : un modèle ne consulte pas une base de vérité, il prédit la suite la plus plausible, et ce qui ressemble à une décision réfléchie peut n'être qu'un calcul de probabilités.

Les deux affirmations ne peuvent pas être vraies ensemble. Je retiens la seconde, parce qu'elle décrit le mécanisme réel. Conséquence commerciale directe : ne jamais vendre un agent comme prenant des décisions optimales, mais comme appliquant une règle écrite sur un contexte interprété.

**Le chiffre de 75 % est périmé.** L'unité annonce que 75 % des grandes entreprises prévoient d'intégrer des agents d'ici fin 2025, source PwC. Nous sommes en 2026 : c'est une prévision dont l'échéance est passée, présentée comme un argument de marché actuel. À ne pas citer en avant-vente sans vérifier ce qui s'est réalisé.

**La date de création de l'AAIF est à vérifier.** L'unité situe en décembre 2025 la création de l'Agentic AI Foundation par la Linux Foundation. Je ne l'ai pas vérifiée et je ne la reprends pas.

## Règles internes retenues

1. **Nommer avant de vendre.** Aucun devis ne parle d'agent sans que le niveau de qualification et le type d'agent soient écrits.
2. **Un type, pas cinq.** Chaque livraison repose sur un type dominant, documenté. Un système qui prétend être apprenant et basé sur objectifs n'est ni l'un ni l'autre.
3. **Le pattern le plus simple d'abord.** Le chaînage avant le routage, le routage avant le planificateur-critique.
4. **Toute boucle a un plafond.** Planificateur-critique, retry, relance : nombre d'itérations écrit et escalade humaine prévue.
5. **Écrire la cinquième étape.** La procédure de traitement du feedback fait partie du livrable, sinon l'agent se dégrade sans témoin.
6. **L'exécution a un responsable nommé.** Tout effet externe indique qui le valide, humain ou règle.

## Limites

- La typologie en cinq types est antérieure aux LLM et l'unité ne discute pas cet emprunt.
- Aucun de ces principes n'a été éprouvé sur un client réel : le projet n'a encore ni client ni agent en production.
- Les quatre patterns sont décrits qualitativement, sans mesure de latence ni de coût.
- Les chiffres de marché cités par l'unité ne sont pas vérifiés.

## Suite

Unité 2 : identifier les processus réellement propices à l'automatisation par agents.
