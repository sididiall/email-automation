---
type: transformation-organisationnelle
status: open
slug: agence-neotechlab
openchamber: {}
prd: references/prd_agence-neotechlab.md
plan: thoughts/plans/agence-neotechlab.md
source: thoughts/knowledge/novasavo-agence-ia/transcription-complete.md
---

# Ticket — Transformer Neotech Lab en agence d'automatisation IA structurée

## Phase 0 — Qualification

**type : `script`** — motif : le chemin est connu d'avance. La formation fournit 12 unités ordonnées, chacune avec ses sections et ses « Points Clés ». Il n'y a pas de stratégie à adapter en route, donc pas de boucle ReAct. Le découpage en 4 tranches de 3 unités est fixé avant exécution.

### Intention dominante par tranche

| Tranche | Unités     | Intention dominante                                                 |
| ------- | ---------- | ------------------------------------------------------------------- |
| T1      | 1, 2, 3    | structurer — bâtir les fondations : qualification, niche, offre     |
| T2      | 4, 5, 6    | structurer — économie et preuve : prix, juridique, portfolio        |
| T3      | 7, 8, 9    | analyser — marché et livraison : acquisition, livraison, opérations |
| T4      | 10, 11, 12 | contrôler — pilotage et échelle : finances, standardisation, vision |

### Cadrage contexte

**Objectif** — disposer d'un jeu de décisions et de mécanismes opérationnels qui transforment l'activité actuelle de Neotech Lab (prestations sur mesure) en agence d'automatisation IA avec revenus récurrents.

**Périmètre inclus**

- Grille de qualification d'un cas d'automatisation.
- Grille de notation des niches appliquée aux marchés réels.
- Catalogue de services à trois niveaux.
- Double grille tarifaire, locale FCFA et européenne euros.
- Cadre juridique français appliqué à une prestation depuis le Mali.
- Structure de portfolio et d'études de cas.
- Processus d'acquisition et séquence des 90 premiers jours.
- Cadre de livraison aligné sur les sprints de 2 semaines.
- Automatisations internes de l'agence.
- Tableau de bord de rentabilité.
- Plan de standardisation et de passage à l'échelle.
- Vision d'infrastructure récurrente.

**Périmètre exclu**

- Refonte du CRM Twenty existant.
- Modification des projets `email-automation`, `docgen`, `infra`, `socle`.
- Création de société, démarches administratives réelles au Mali.
- Recrutement.

**Utilisateurs** — le fondateur, seul opérateur. Les artefacts sont des outils de décision personnels, réutilisables en avant-vente.

**Stack** — n8n déjà en place, scripts PowerShell et Node, fichiers Markdown. Aucune nouvelle dépendance.

**Données et PII** — aucune donnée client réelle n'entre dans ce projet. Les exemples sont anonymisés. Aucun secret dans les fichiers produits.

**Contraintes**

- Contexte limité : 231 Ko de transcription, traiter 3 unités à la fois.
- Cours franco-centré : décision du 2026-10-31 = garder le cadre juridique français (clients français possibles), et produire deux grilles tarifaires, locale FCFA et européenne euros.
- Seul opérateur : privilégier des mécanismes qui réduisent le temps, pas qui ajoutent de la maintenance.

**Critères de succès vérifiables**

1. Les 12 unités ont produit chacune un livrable sur disque, tracé dans le plan.
2. Chaque grille ou checklist est utilisable sans relire le cours.
3. Les artefacts tarifaires portent une grille FCFA et une grille euros, avec hypothèse datée.
4. Le cadre juridique applique le droit français et signale les points à vérifier pour une prestation depuis le Mali.
5. Au moins 3 mécanismes sont exécutables et testés (sortie produite, pas seulement écrite).

**Risques**

| Risque                              | Effet                                    | Parade                                                              |
| ----------------------------------- | ---------------------------------------- | ------------------------------------------------------------------- |
| Recopie du cours sans transposition | Livrables inapplicables au contexte réel | Double grille imposée, cadre français assumé, relecture par tranche |
| Saturation de contexte              | Qualité dégradée en fin de parcours      | Tranches de 3 unités, artefacts sur disque                          |
| Mécanismes théoriques               | Non utilisés en pratique                 | Test réel de chaque mécanisme avant clôture                         |
| Surproduction documentaire          | Poids de maintenance pour un solo        | Un fichier par unité maximum, pas d'annexe creuse                   |

**Portes**

- Gate avant chaque tranche : valider que les livrables de la tranche précédente sont utilisables.
- Gate avant toute création de fichier dans un autre projet Neotech Lab.
- Gate finale : revue des 12 livrables et décision de passage à l'offre récurrente.

## Demande

Appliquer les 12 unités de la formation NovaSavo à Neotech Lab, en produisant par unité un document de décision et, quand c'est pertinent, un mécanisme exécutable.

## Références

- `thoughts/knowledge/novasavo-agence-ia/transcription-complete.md`
- `C:\Users\sidi\.config\opencode\AGENTS.md`
- `C:\Users\sidi\.config\opencode\command\workflow.md`
