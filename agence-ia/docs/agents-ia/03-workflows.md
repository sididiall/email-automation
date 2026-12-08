# A3 — Concevoir le workflow, et le déployer sans casser

Source : unité 3 du cours « Automatisation des processus métier avec agents IA »
Mécanisme : `mecanismes/agents-ia/verifier-conception-workflow.ps1`
Statut : décision retenue, mécanisme testé le 2026-11-01

## Ce que cette unité apporte, et ce qu'elle comble

Les documents de livraison décrivaient comment conduire un projet, pas comment concevoir le flux lui-même. Cette unité donne la structure interne : quand découper, combien d'agents, combien d'outils par agent, où placer l'humain.

Elle apporte aussi une pratique qui manquait entièrement à `08-livraison.md` : le mode ombre. C'est l'apport le plus exploitable de l'unité.

## Workflow agentique contre automatisation classique

| Critère      | Automatisation classique | Workflow agentique                |
| ------------ | ------------------------ | --------------------------------- |
| Raisonnement | règles déterministes     | probabiliste                      |
| Données      | structurées              | structurées et non structurées    |
| Chemins      | prévisibles              | embranchements non prédéfinis     |
| Incertitude  | exception à éliminer     | caractéristique normale du flux   |
| Escalade     | erreur technique         | mécanisme prévu dès la conception |

La conséquence pratique est nette : on ne dessine plus un diagramme de flux, on conçoit un ensemble de décisions avec des issues prévues. Trois erreurs du cours, toutes fréquentes en premier projet :

- concevoir un enchaînement linéaire sans point de décision ;
- confier toutes les tâches à un seul agent pour simplifier ;
- traiter une baisse de confiance comme une erreur à corriger automatiquement au lieu d'escalader.

## Pourquoi découper, avec les seuils

Le cours donne trois écueils chiffrés de l'agent monolithique :

| Écueil                               | Seuil cité                                               |
| ------------------------------------ | -------------------------------------------------------- |
| Saturation de la fenêtre de contexte | performances en baisse au-delà de 60 à 70 % d'occupation |
| Erreur de sélection d'outil          | dégradation au-delà de 15 à 20 outils                    |
| Latence                              | accumulation par traitement séquentiel                   |

La réponse est de confier 3 à 5 outils par agent. Bénéfice secondaire : les étapes indépendantes peuvent s'exécuter en parallèle, donc la latence totale devient celle de l'étape la plus longue au lieu de la somme.

Ces seuils ne sont pas sourcés dans l'unité. Le seuil d'outils correspond à ce que j'observe en pratique, le seuil de contexte dépend entièrement du modèle utilisé. Je les garde comme repères de conception, pas comme garanties.

## Les trois paliers, et leur traduction dans nos grilles

| Palier                    | Description                                   | Correspondance avec `qualification.ps1` |
| ------------------------- | --------------------------------------------- | --------------------------------------- |
| Agent unique              | un agent, outils restreints                   | niveau 2, score 2 à 4                   |
| Multi-agents              | agents spécialisés, séquentiels ou parallèles | niveau 3, score 5 à 6                   |
| Essaim avec orchestrateur | superviseur qui délègue dynamiquement         | niveau 3 avec parallélisme réel         |

Le cours insiste : commencer par le plus simple capable de répondre au besoin, et documenter les critères qui justifieraient de passer au palier suivant. C'est exactement la règle des quatre patterns de l'unité 1.

Point important : un processus de niveau 1 dans `qualification.ps1` n'est pas un workflow agentique. C'est de la RPA. Le mot agent ne s'emploie pas.

## Coordination centralisée ou décentralisée

| Critère     | Centralisée                              | Décentralisée                        |
| ----------- | ---------------------------------------- | ------------------------------------ |
| Structure   | un orchestrateur unique décide et agrège | agents en pair-à-pair                |
| Visibilité  | complète, traçabilité facilitée          | état partagé plus complexe           |
| Défaillance | point unique                             | pas de point unique                  |
| Usage       | débuter, déboguer                        | grande échelle, tolérance aux pannes |

Le cours recommande la coordination centralisée pour débuter, et note que LangGraph et CrewAI l'adoptent par défaut. Son astuce est la plus utile de la section : imposer une limite stricte au nombre d'outils par agent même en architecture centralisée, parce que cela simplifie le débogage.

Pour Neotech Lab, la question ne se pose pas vraiment : n8n est centralisé par nature. La décentralisation supposerait plusieurs agents autonomes communiquant entre eux, ce qui n'est pas atteignable avec les actifs actuels et n'est pas demandé par les trois segments.

## Le sous-processus ad hoc, traduit en n8n

Le cours illustre avec Camunda : un sous-processus BPMN ad hoc permet d'injecter un comportement piloté par IA dans un flux par ailleurs déterministe. L'ordre des tâches internes est choisi par le LLM, l'enveloppe reste prévisible.

C'est exactement ce que fait n8n avec un nœud AI Agent inséré dans un workflow classique. Le cours décrit en BPMN ce que la plateforme fait nativement, et cela confirme la recommandation déjà écrite dans `01-qualification.md` : workflow classique qui déclenche le LLM au bon moment, jamais l'IA partout.

Inutile d'installer Camunda. Le concept se transpose, l'outil ne se justifie pas.

## L'humain dans la boucle : le mode ombre

C'est l'apport à retenir. Le cas du cours, sur des réclamations d'assurance :

1. l'agent tourne en parallèle du processus humain, sans agir, pendant six semaines ;
2. la mécanique d'escalade est vérifiée sans risque ;
3. le déploiement se fait ensuite sur 10 % du volume ;
4. résultat annoncé : 92 % des cas traités automatiquement, 8 % escaladés avec tout le contexte ;
5. temps de résolution humain réduit de 40 % sur les cas escaladés, grâce au contexte transmis.

Le mode ombre répond à une question que `08-livraison.md` laissait ouverte : comment mettre en service sans parier la relation client. La phase 6 du cadre de livraison prévoit la recette, la phase 7 le lancement, mais rien n'encadrait le passage.

Transposition au contexte local : six semaines de double traitement coûtent cher au client. Je retiens deux semaines minimum en local et six semaines pour un client européen ou un processus réglementé. C'est un arbitrage de coût, écrit et assumé.

## La critique la plus importante de cette unité

Le cours déclenche l'escalade sur un seuil de confiance auto-déclaré : en dessous de 85 ou 90 %, transfert à un humain.

**C'est un mécanisme fragile, et je ne le reprends pas tel quel.** La raison est documentée dans l'autre formation, unité 1 : un modèle de langage ne consulte pas une base de vérité, il prédit la suite la plus plausible. Un score de confiance est donc lui-même une prédiction, produite par le même mécanisme qui pourrait se tromper. Un modèle qui annonce 92 % de confiance ne fournit aucune preuve.

Ce qui fonctionne à la place : escalader sur des conditions observables et vérifiables.

| Déclencheur retenu                           | Pourquoi il est fiable                 |
| -------------------------------------------- | -------------------------------------- |
| champ obligatoire absent                     | vérifiable par comparaison à un schéma |
| valeurs contradictoires entre deux sources   | vérifiable par rapprochement           |
| montant hors d'une plage connue              | vérifiable par borne                   |
| expéditeur inconnu ou domaine non répertorié | vérifiable par liste                   |
| nombre de tentatives dépassé                 | vérifiable par compteur                |

Le score de confiance peut rester comme signal secondaire, jamais comme unique déclencheur. C'est une divergence assumée avec le cours, et elle est plus prudente que lui.

## Cadre de conception en cinq étapes, aligné sur vos sprints

| Étape du cours               | Durée annoncée | Transposition                                                   |
| ---------------------------- | -------------- | --------------------------------------------------------------- |
| 1. Audit des processus       | —              | déjà couvert par `evaluer-processus.ps1`, unité 2               |
| 2. Cartographie du workflow  | —              | playbook : séquence, décisions, outils, conditions de transfert |
| 3. Choix de l'architecture   | —              | palier, vérifié par le mécanisme                                |
| 4. Construction et test      | 8 semaines     | 4 sprints de 2 semaines                                         |
| 5. Surveillance et évolution | continu        | observabilité dès la construction                               |

Le découpage des 8 semaines du cours correspond exactement à votre rythme : 2 semaines de chemin heureux, 2 de gestion d'erreurs et d'escalade, 2 de mode ombre, 2 de déploiement progressif. Quatre sprints de deux semaines, sans rien changer à la méthode.

## Le mécanisme de vérification

`verifier-conception-workflow.ps1` valide une conception avant d'écrire la moindre ligne. Il refuse ou avertit sur neuf points.

Trois cas testés le 2026-11-01 :

| Cas | Déclaration                                                                                        | Verdict                                  |
| --- | -------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 1   | agent unique, 4 outils, escalade nommée, ombre 28 jours, progressif, observabilité, retour arrière | conception valide                        |
| 2   | palier multi avec 1 agent, 8 outils, escalade « si besoin », retour « voir »                       | refusée, 3 bloquants et 4 avertissements |
| 3   | escalade correcte mais ombre 5 jours, ni progressif ni observabilité                               | à compléter, 3 avertissements            |

Le cas 2 est le plus instructif : « si besoin » et « voir » sont refusés comme conditions. Un mécanisme d'escalade non nommé ne s'exécutera jamais au bon moment.

## Règles internes

1. Le palier se déclare avant la construction, avec les critères de passage au palier suivant.
2. Jamais plus de 5 outils par agent, 3 à 5 étant la cible.
3. Toute escalade se déclenche sur une condition observable, jamais sur un score de confiance seul.
4. Tout workflow a une procédure de retour arrière nommée.
5. Mode ombre de deux semaines minimum en local, six pour un client européen ou réglementé.
6. Le déploiement commence sur une fraction du volume, jamais à 100 %.
7. Un processus de niveau 1 ne s'appelle pas un agent.

## Limites

- Les seuils de contexte et d'outils viennent du cours sans protocole ni versions testées.
- Les chiffres du cas assurance, 92 %, 8 % et moins 40 %, ne sont pas vérifiés.
- Le mode ombre à deux semaines est mon arbitrage de coût, pas une recommandation du cours.
- La critique du score de confiance s'appuie sur un raisonnement, pas sur une mesure comparative menée ici.
- Le parallélisme supposé réduire la latence se heurte aux limites de débit du fournisseur de modèle. Le cours ne le mentionne pas.

## Suite

L'unité 4, déjà traitée, apporte les plateformes et les outils. La tranche 1 du second cours est ainsi complète : fondamentaux, sélection des processus, conception des workflows.
