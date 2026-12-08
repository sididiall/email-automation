# A12 — Tendances, et clôture du cours

Source : unité 12 du cours « Automatisation des processus métier avec agents IA »
Mécanisme : aucun. Cette unité est prospective, rien n'y est testable.
Statut : lue, synthèse écrite le 2026-11-01

## Ce que l'unité apporte

Trois éléments solides : le cadre ReAct comme cycle de fonctionnement, les deux protocoles MCP et A2A, et une section « hype contre réalité » qui dit enfin la vérité.

## L'aveu qui valide les critiques des unités précédentes

La dernière section écrit ceci : « une grande partie de ce qui est commercialisé comme automatisation agentique n'est en réalité que du RPA avancé ou des LLM enchaînant des appels API ».

C'est exactement la conclusion tirée à l'unité 8 : une table de décision n'est pas un agent, c'est une automatisation déterministe. Le cours met douze unités à le reconnaître, et il le fait dans le dernier paragraphe.

Conséquence pratique pour la vente : la question à poser à un prospect n'est plus « voulez-vous de l'IA ? » mais « votre processus a-t-il besoin de jugement, ou seulement de règles ? ». La grille `qualification.ps1` répond déjà à cela.

## La contradiction sur le cas bancaire, définitivement tranchée

L'unité 8 présentait une approbation de prêt entièrement automatique comme une réussite.

L'unité 12 décrit le même cas autrement : l'agent collecte, analyse et rédige la note, **puis le chargé de clientèle valide le raisonnement et autorise l'envoi**.

Trois unités sur quatre donnent donc la bonne version : 11 et 12 exigent la validation humaine, 8 l'omet. Je retiens la validation humaine, sans exception, pour tout refus, sanction ou décision à effet juridique.

## ReAct, et pourquoi ce n'est pas nouveau pour vous

Le cycle perception, réflexion, action, observation en boucle jusqu'à l'objectif est le cadre standard des agents depuis 2022.

Il correspond à ce que fait déjà un nœud AI Agent dans n8n : le modèle reçoit un contexte, choisit un outil, observe le résultat, recommence. Rien à implémenter, mais le vocabulaire est utile face à un client technique.

## MCP et A2A : les deux seuls éléments réellement prospectifs

| Protocole      | Rôle                                                   | Statut chez Neotech Lab                                                     |
| -------------- | ------------------------------------------------------ | --------------------------------------------------------------------------- |
| MCP, Anthropic | connecter un agent à des outils et bases externes      | déjà présent : n8n supporte MCP, `wa-akg` expose une API, OpenCLI s'y prête |
| A2A, Google    | faire collaborer des agents de fournisseurs différents | aucun usage actuel, aucun besoin identifié chez les trois segments          |

MCP mérite l'attention : c'est ce qui permet à un agent de brancher des outils sans code spécifique à chaque intégration. C'est concret et déjà utilisable.

A2A reste hors de portée. Il suppose plusieurs agents de provenances différentes coopérant. Aucun client visé n'a ce besoin, et l'unité 9 a déjà montré que le multi-agents n'est pas justifié pour vous.

## Les chiffres à ne pas reprendre

Tous les chiffres de cette unité sont invérifiables en l'état, et plusieurs se contredisent.

| Affirmation                                                         | Problème                                                                         |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| multi-agents 45 % plus rapide, 60 % plus précis                     | aucun protocole, et contredit l'avertissement de l'unité 9 sur le coût en tokens |
| l'efficacité des tokens explique 80 % de la variance de performance | plausible comme intuition, invraisemblable comme mesure, non sourcé              |
| GPT-5.2, +200,6 % sur des benchmarks de raisonnement                | aucun benchmark nommé, aucun protocole                                           |
| Claude 4.5 Sonnet, 30 heures de concentration, 77,2 % de précision  | aucun protocole, aucune tâche décrite                                            |
| 35 % d'adoption, 44 % en projet, 23 % autonome, 88 % d'usage        | cohérents entre eux, mais aucune source datée                                    |

Un point mérite d'être relevé : l'unité affirme que le multi-agents améliore la vitesse de 45 % et la précision de 60 %, puis affirme vingt lignes plus loin que la majorité des déploiements ne sont que du RPA avancé. Les deux ne peuvent pas être vrais ensemble.

Aucun de ces chiffres n'entre dans un devis ni dans une proposition commerciale.

## La feuille de route en six phases, filtrée

| Phase du cours                               | Pertinence Neotech Lab                                                                  |
| -------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1. Alignement organisationnel et ambition    | inadapté : suppose un conseil d'administration                                          |
| 2. Activation des données, couche sémantique | partiellement retenu : le relevé des six dimensions de l'unité 6 suffit à cette échelle |
| 3. Transition vers des workflows agentiques  | retenu : c'est le cœur du métier                                                        |
| 4. Industrialisation et montée en échelle    | retenu, mais conditionné aux quatre conditions de `12-infrastructure.md`                |
| 5. Optimisation continue                     | retenu : c'est le journal de télémétrie de l'unité 10                                   |
| 6. Innovation, marketplaces d'agents         | hors de portée, aucun client, aucun modèle économique                                   |

Les phases 1 et 6 supposent une organisation et un marché qui n'existent pas ici. Les phases 3, 4 et 5 sont déjà couvertes par le dispositif.

## Le repositionnement commercial qui vaut d'être retenu

L'unité décrit le passage du collaborateur d'exécutant à validateur.

C'est un argument de vente honnête et efficace dans un contexte de résistance au changement. La formulation : votre employé ne disparaît pas, il valide au lieu de saisir. Il garde la responsabilité, perd la corvée.

Cela répond à la crainte principale d'un dirigeant, et cela reste vrai, contrairement à la promesse de suppression de poste.

## Bilan du cours en douze unités

| Unité | Sujet                    | Livrable              | Mécanisme                          |
| ----- | ------------------------ | --------------------- | ---------------------------------- |
| 1     | Fondamentaux des agents  | `01-fondamentaux.md`  | table score vers type d'agent      |
| 2     | Processus propices       | `02-processus.md`     | `evaluer-processus.ps1`            |
| 3     | Conception de workflows  | `03-workflows.md`     | `verifier-conception-workflow.ps1` |
| 4     | Plateformes et outils    | `09-operations.md`    | section « Quand quitter n8n »      |
| 5     | Intégration aux systèmes | `05-integration.md`   | paliers de déploiement             |
| 6     | Gestion des données      | `06-donnees.md`       | `verifier-qualite-donnees.ps1`     |
| 7     | Traitement du langage    | `07-nlp.md`           | jeu d'évaluation                   |
| 8     | Agents décisionnels      | `08-decision.md`      | `verifier-table-decision.ps1`      |
| 9     | Systèmes multi-agents    | `09-multi-agents.md`  | `decider-multi-agent.ps1`          |
| 10    | Surveillance et débogage | `10-observabilite.md` | `analyser-telemetrie.ps1`          |
| 11    | Sécurité et conformité   | `11-securite.md`      | `verifier-securite-agent.ps1`      |
| 12    | Tendances                | ce document           | aucun                              |

Neuf mécanismes exécutables, un document par unité, et une unité traitée ailleurs par cohérence.

## Ce que les deux formations réunies établissent

La première apprend à vendre et livrer. La seconde apprend à construire. Ensemble, elles couvrent la chaîne complète : filtrer un processus, vérifier la donnée, choisir l'architecture, contrôler la table de décision, sécuriser, observer, chiffrer, livrer.

Ce qui reste non prouvé, et qu'aucun cours ne donnera : qu'un client paie. Les six entretiens terrain n'ont pas été faits, et les prix restent des hypothèses.

## Règles internes

1. Aucun chiffre de tendance dans une proposition commerciale.
2. La question de qualification reste « jugement ou règles ? », jamais « voulez-vous de l'IA ? ».
3. MCP est utilisable aujourd'hui. A2A attend un besoin réel.
4. Le discours de vente dit que l'employé valide, jamais qu'il est remplacé.
5. Une promesse d'autonomie totale est un signal de vendeur peu fiable, y compris chez un concurrent.

## Limites

- Cette unité est la plus datée du cours. Ses chiffres de modèles seront faux dans six mois.
- Aucune vérification des protocoles MCP et A2A n'a été faite au-delà de leur existence.
- La feuille de route en six phases n'est pas transposable à un opérateur seul.
- Rien dans cette unité n'a été testé, puisque rien n'y est testable.

## Clôture

Le second cours est intégré. Les deux formations sont désormais lues, critiquées, et transposées.

Ce qui manque au projet n'est plus de la connaissance, c'est un client.
