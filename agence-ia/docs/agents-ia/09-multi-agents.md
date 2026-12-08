# A9 — Systèmes multi-agents : quand ils se justifient

Source : unité 9 du cours « Automatisation des processus métier avec agents IA »
Mécanisme : `mecanismes/agents-ia/decider-multi-agent.ps1`
Statut : décision retenue avec des seuils repris du cours, mécanisme testé le 2026-11-01

## Ce que l'unité apporte

Une méthode pour découper un processus complexe en agents spécialisés, avec les seuils qui rendent la décomposition nécessaire.

Le chiffre le plus utile de l'unité est celui-ci : au-delà de 15 à 20 outils sur un agent, la précision de sélection tombe sous 80 %. La cible est de 3 à 5 outils par agent. C'est ce qui justifie objectivement de découper, et ce n'est pas une question de mode.

## Le chiffre que l'unité enterre

L'unité liste parmi ses inconvénients : « les SMA utilisent environ 15 fois plus de tokens que les interactions par chat ».

Ce chiffre devrait commander la décision. Il est rangé en quatrième position dans une liste de quatre inconvénients, après les avantages qui annoncent moins 30 % de coûts.

Il y a de plus une ambiguïté qu'il faut lever : **ce ratio compare un système multi-agent à une conversation par chat, pas à un agent unique.** Il ne permet donc pas de calculer le surcoût de la décomposition. Le cours ne donne aucun ratio multi-agents contre agent unique.

Conséquence pour le mécanisme : il refuse de conclure sur le coût tant que le facteur n'a pas été mesuré sur le cas réel. Un pourcentage inventé serait pire qu'une absence de chiffre.

## Les trois conditions du cours, rendues explicites

| Condition                          | Ce qu'elle impose                                              |
| ---------------------------------- | -------------------------------------------------------------- |
| Compétences réellement distinctes  | au moins deux étapes que l'on ne peut pas confier au même rôle |
| Plus de cinq outils au total       | sinon un agent unique suffit                                   |
| Valeur de tâche justifiant le coût | sans valeur connue, aucune conclusion possible                 |

Le mécanisme transforme ces conditions en bloquants et avertissements. Il calcule le nombre d'agents par division du nombre d'outils par cinq, plafonné au nombre de compétences réelles. Ce calcul est volontairement grossier : il sert à détecter l'absurde, pas à dimensionner finement.

## Ce que je ne retiens pas

**FIPA-ACL.** Ce standard date des années 1990. Aucun cadre moderne ne l'utilise littéralement : LangGraph et CrewAI font transiter un état partagé, pas des messages performatifs. Le recommander à un client serait un anachronisme coûteux.

**Le modèle DRAMA et l'allocation dynamique.** Séparer un plan de contrôle d'un plan de travail suppose un volume et une variabilité que ne connaît aucune structure visée. C'est la même conclusion que pour l'architecture à quatre agents de l'unité 6.

**L'architecture décentralisée.** Déjà écartée aux unités 3 et 5, pour les mêmes raisons.

**Le résultat Anthropic de plus 90,2 %.** Mesuré sur des évaluations internes, non reproductible, et sans rapport avec un cabinet de dix personnes.

**L'affirmation que tous les agents doivent avoir un modèle différent.** Le cours la présente comme une erreur à corriger. C'est en réalité une décision de coût : faire tourner trois agents sur un modèle cher multiplie la facture sans gain garanti. Pour un opérateur seul avec des clients à budget contraint, un modèle unique et bon marché est souvent le bon choix. Le cours se contredit ici avec son propre avertissement sur les tokens.

## L'idée que je garde, et qui est la plus utile

**La stigmergie.** Les agents ne s'envoient pas de messages : ils modifient un environnement partagé et les autres le lisent.

L'exemple du cours est une équipe de développement où les agents partagent un dépôt de code. Transposé à vos cas, cela donne : les agents partagent une base de données ou un dossier de fichiers, et l'état du dossier porte la coordination.

C'est exactement ce que fait déjà n8n : chaque nœud écrit dans un état, le suivant le lit. Pas de protocole de messages à implémenter, pas de bus de communication.

## Le mécanisme

`decider-multi-agent.ps1` prend le nombre de compétences distinctes, le nombre d'outils, le volume mensuel, et facultativement la valeur mensuelle, le coût des tokens et le surcoût mesuré du multi-agents.

Il rend :

- le nombre d'agents et les outils par agent ;
- les bloquants, notamment une seule compétence qui interdit toute décomposition ;
- les avertissements, notamment l'absence de mesures de coût ;
- une recommandation : agent unique imposé, agent unique suffisant, multi-agents structurellement justifié, ou multi-agents écarté sur le coût.

### Tests effectués

Petit processus, une compétence, quatre outils : agent unique imposé, avec trois avertissements sur l'absence de mesures.

Rapport à quatre compétences et douze outils : trois agents, quatre outils par agent, multi-agents structurellement justifié, deux avertissements sur les mesures manquantes.

Même processus avec mesures et facteur de 1,5 : coût multi-agents à 75 000 FCFA contre une valeur de 200 000, soit plus de 30 %, recommandation « écarté sur le coût ».

Même processus avec faible volume et forte valeur : coût à 5 400 FCFA, aucune alerte, recommandation « justifié ».

Un défaut a été trouvé et corrigé pendant ces tests : la recommandation annonçait « justifié » alors que le contrôle de coût venait de conclure l'inverse. L'ordre de calcul était en cause, pas la règle.

## Règles internes

1. Aucune décomposition sans au moins deux compétences réellement distinctes.
2. Un agent unique tant que le total d'outils reste sous cinq.
3. Jamais plus de cinq outils par agent, cible trois à quatre.
4. Aucun engagement de coût sur un dispositif multi-agents sans facteur mesuré.
5. Un modèle unique et bon marché par défaut ; le modèle différencié est une optimisation, pas une correction.
6. La coordination passe par l'état partagé, pas par un protocole de messages.
7. Le multi-agents se refuse quand son coût dépasse 30 % de la valeur de la tâche.

## Limites

- Le calcul du nombre d'agents divise les outils par cinq, ce qui est grossier et ne remplace pas un dimensionnement réel.
- Le seuil de 30 % du coût sur la valeur est un choix de ma part.
- Le facteur de surcoût token n'a jamais été mesuré sur un cas réel.
- Aucun client visé ne déclenche aujourd'hui ce mécanisme : il prépare un cas qui n'existe pas encore.

## Suite

Unité 10 : surveillance, débogage et optimisation. C'est la pièce qui manque encore au dispositif, et sans elle un agent livré n'est pas exploitable.
