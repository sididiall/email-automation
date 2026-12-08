# A8 — Tables de décision et logique métier

Source : unité 8 du cours « Automatisation des processus métier avec agents IA »
Mécanisme : `mecanismes/agents-ia/verifier-table-decision.ps1` + `table-decision-exemple.csv`
Statut : décision retenue avec une réserve de conformité majeure, mécanisme testé le 2026-11-01

## Ce que l'unité apporte

Une méthode pour formaliser les décisions répétitives sans écrire de code : un schéma d'attributs typés, une table de décision, une intégration dans un flux.

C'est directement utile. Une grande partie de ce qu'un workflow doit trancher n'est pas du jugement : c'est du routage, de l'éligibilité, du seuil. Traiter ces cas avec un LLM serait payer une prédiction pour appliquer une règle.

## Le problème de vocabulaire, qu'il faut poser d'abord

L'unité définit l'agent décisionnel ainsi : « il ne raisonne pas comme un humain, il applique un ensemble de règles métier prédéfinies ».

Cette définition ne décrit pas un agent au sens du reste du cours. Elle décrit un moteur de règles. Et elle contredit deux textes déjà lus :

- l'unité 1 du cours sur l'agence dit qu'un modèle de langage prédit la suite la plus plausible, sans consulter de base de vérité ;
- l'unité 3 de ce même cours définit le workflow agentique par son raisonnement probabiliste.

Autrement dit : si une table de décision définit entièrement le comportement, il n'y a aucun modèle de langage dans la boucle. Ce n'est pas un agent, c'est une automatisation déterministe.

Dans la grille de `qualification.ps1`, cela correspond au niveau 1. La conséquence commerciale est nette : ne pas vendre au prix d'un agent ce qui s'exécute avec un nœud Switch.

Le mécanisme et les tables restent utiles. C'est l'étiquette qu'il faut corriger.

## Les trois erreurs du cours, rendues bloquantes

| Erreur du cours                           | Ce que fait le mécanisme                                                  |
| ----------------------------------------- | ------------------------------------------------------------------------- |
| Confondre condition et action             | refuse une règle sans condition qui n'est pas déclarée par défaut         |
| Conditions redondantes ou contradictoires | refuse deux règles aux conditions identiques avec des actions différentes |
| Oublier le cas par défaut                 | refuse une table sans règle par défaut                                    |

La troisième est la plus grave en production. Sans règle par défaut, une entrée imprévue n'a pas d'action : le flux s'arrête silencieusement, ou pire, prend la première règle rencontrée.

C'est exactement le même principe que le déclencheur d'escalade de l'unité 3 : tout chemin non prévu doit aboutir à un humain, jamais à rien.

## Le schéma de règles comme contrat de données

L'unité impose de typer les attributs avant de construire la table. Huit types sont proposés : Boolean, Integer, String, Date, Date et heure, Enum, Number, String List.

Le point le plus utile est une astuce : tout attribut Enum doit avoir une valeur par défaut, par exemple « Inconnu ». Sans cela, une valeur inattendue fait échouer l'évaluation.

Cela recoupe directement `verifier-qualite-donnees.ps1` : une colonne dont la valeur n'est pas dans l'énumération attendue est un défaut de validité, et l'unité 6 le compte comme bloquant.

## La réserve de conformité, à ne pas ignorer

L'unité présente comme réussite le cas d'une banque traitant « des centaines de demandes par jour sans intervention humaine » pour l'octroi de prêts, avec rejet automatique.

**C'est une décision entièrement automatisée produisant un effet juridique.** L'article 22 du RGPD l'interdit sans intervention humaine, et `docs/05-juridique.md` l'écrit déjà noir sur blanc : aucune décision à effet juridique sans validation humaine.

Le cours ne mentionne pas cette limite. Vendre un tel dispositif à un client français exposérait ce client à une sanction, et vous avec lui.

Le second exemple, le remboursement immédiat pour un produit endommagé commandé par un client premium, est moins grave mais ne dispense pas d'un recours. Un remboursement refusé automatiquement doit pouvoir être contesté par un humain.

Ce qui est retenu : les tables de décision servent au routage, à l'éligibilité et à la priorisation. Elles ne tranchent jamais seules un refus, une sanction ou une résiliation.

## Deux autres affirmations à corriger

**« Une précision absolue ».** Faux, et le cours se contredit lui-même en listant trois erreurs qui cassent une table. Une table est aussi fiable que sa conception. Elle rend les erreurs reproductibles, ce qui est parfois pire qu'une erreur isolée.

**Les plateformes OpenRules et Decisions.** Ce sont des suites d'entreprise. Aucun client visé n'en a besoin : un nœud Switch dans n8n, ou une table lue depuis un CSV, fait le même travail. Le concept se transpose, les outils non.

## Le mécanisme

`verifier-table-decision.ps1` prend un CSV de quatre colonnes : identifiant de règle, conditions séparées par une barre verticale, action, indicateur de règle par défaut.

Trois bloquants :

- aucune règle par défaut ;
- contradiction, mêmes conditions et actions différentes ;
- règle sans condition et non déclarée par défaut.

Trois avertissements :

- doublon, mêmes conditions et même action ;
- règle masquée par une règle plus générale de même action ;
- table de plus de douze règles, difficile à relire par un non-technicien.

### Tests effectués

Table d'exemple, routage des candidatures en quatre règles : aucun bloquant, aucun avertissement, verdict exploitable.

Table volontairement défectueuse en six règles : trois bloquants nommés et trois avertissements, verdict refusée. Les bloquants relevés sont l'absence de règle par défaut, une contradiction sur `client=premium & montant=eleve` avec deux actions opposées, et une règle sans condition non déclarée par défaut. Les avertissements relèvent un doublon et deux signalements de règle masquée.

Fichier absent : refus avec message explicite. Script en ASCII strict, aucun `exit`.

## Où cela atterrit chez Neotech Lab

| Besoin             | Réponse retenue                                          |
| ------------------ | -------------------------------------------------------- |
| Où écrire la table | fichier CSV versionné, relu par le client                |
| Où l'exécuter      | nœud Switch n8n, ou nœud de code lisant le CSV           |
| Qui la maintient   | le client, sur un fichier lisible sans outil             |
| Quand journaliser  | chaque évaluation, avec la règle appliquée et la version |
| Quand escalader    | règle par défaut, systématiquement vers un humain        |

Le journal par décision n'est pas optionnel. Sans lui, un client qui conteste une décision ne peut pas savoir quelle règle s'est appliquée.

## Règles internes

1. Une table de décision n'est jamais vendue comme un agent. Elle relève du niveau 1.
2. Toute table a une règle par défaut, qui aboutit à un humain.
3. Aucune décision de refus, de sanction ou de résiliation n'est prise sans validation humaine.
4. Chaque attribut est typé, et tout Enum porte une valeur par défaut.
5. Chaque évaluation est journalisée avec la règle appliquée et sa version.
6. Une table de plus de douze règles se découpe ou passe dans un outil dédié.
7. La table est livrée dans un format que le client peut relire et modifier sans vous.

## Limites

- Le mécanisme ne vérifie pas la couverture complète des combinaisons possibles. Il détecte les contradictions, les doublons et l'absence de défaut, pas un trou dans la matrice.
- Il ne vérifie pas que le type déclaré correspond à la valeur observée. C'est le rôle de `verifier-qualite-donnees.ps1`.
- Les seuils de lisibilité, douze règles, sont un choix non éprouvé.
- Le cas bancaire du cours n'est pas transposable, et le cadre malien de l'article 22 n'a pas été vérifié.

## Suite

Unité 9 : systèmes multi-agents, pour les cas où une table et un agent unique ne suffisent plus.
