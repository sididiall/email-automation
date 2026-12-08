# PRD — Agence d'automatisation IA Neotech Lab

Version 1.0 — 2026-10-31
Source de la matière : `thoughts/knowledge/novasavo-agence-ia/transcription-complete.md`

# 1. Résumé exécutif

Neotech Lab vend aujourd'hui du développement sur mesure, de l'automatisation, des API et du DevOps. Ce modèle produit des revenus ponctuels : chaque mission terminée, il faut repartir à la prospection. La formation NovaSavo décrit la bascule inverse, celle des agences qui passent du prestataire au copilote, puis du projet à l'infrastructure.

Ce PRD cadre l'application des 12 unités de cette formation à l'activité réelle de Neotech Lab. Il ne s'agit pas d'un projet logiciel : il s'agit de produire des décisions et des mécanismes opérationnels.

## 1.1 Décision attendue

Arbitrer quatre choix structurants, chacun appuyé par un livrable :

1. **Niche** — quelle spécialisation retenir, notée sur 4 critères, compatible avec un opérateur unique basé à Bamako.
2. **Offre** — quelle architecture à trois niveaux vendre, et quel niveau sert de porte d'entrée.
3. **Modèle économique** — quelle part de revenus récurrents viser, avec quelle grille tarifaire.
4. **Capacité** — jusqu'où standardiser avant d'embaucher, avec quels mécanismes internes.

# 2. Contexte et problème

## 2.1 Contexte

Un seul opérateur, Bamako, prestation à distance. Le socle technique existe déjà : CRM Twenty opérationnel, VPS, n8n, chaîne d'e-mail automatisée, génération de documents. La méthode de travail est établie : sprints de 2 semaines, démonstration à chaque sprint, cadrage en 48 h.

## 2.2 Problème à résoudre

L'offre actuelle est large : développement, automatisation, API, DevOps, audit. Le cours identifie précisément ce défaut dans son unité 2 : « Nous aidons les entreprises à automatiser avec l'IA » ne vend rien, parce que la promesse ne parle à personne en particulier.

Trois conséquences observables, cohérentes avec le cours :

- Chaque prospect demande un devis sur mesure, donc le temps de vente ne se réutilise pas.
- Le revenu reste indexé sur le temps passé, donc le plafond de croissance est le nombre d'heures disponibles.
- Le portefeuille existe techniquement mais ne se raconte pas en études de cas chiffrées.

## 2.3 Opportunité

Le cours cite des écarts mesurés sur les agences leaders : croissance 1,6 fois supérieure, gains d'efficacité 2,6 fois supérieurs, 48,2 % du temps prévu sur les services de données et de technologie. Ces chiffres proviennent d'une étude citée par la formation, non vérifiée indépendamment ici.

L'opportunité réelle pour Neotech Lab est ailleurs, et elle est documentée : posséder la couche d'automatisation plutôt que vendre des workflows. Le socle technique déjà en place rend cette bascule plus courte qu'une création ex nihilo.

## 2.4 Hypothèses et éléments de preuve

| Élément                                                       | Statut                                            |
| ------------------------------------------------------------- | ------------------------------------------------- |
| Le socle technique (Twenty, n8n, VPS) est opérationnel        | fait, vérifiable dans `neotechlab/infra`          |
| L'offre actuelle est trop large                               | hypothèse, à confirmer par l'historique des devis |
| Le marché malien accepte un abonnement récurrent              | hypothèse non vérifiée, risque principal          |
| Les tarifs européens du cours ne sont pas transposables       | hypothèse forte, à mesurer                        |
| Un opérateur unique peut tenir 3 à 5 abonnements en parallèle | hypothèse, à valider en tranche 4                 |

# 3. Objectifs, indicateurs et limites

## 3.1 Objectifs

| Objectif                      | Indicateur vérifiable                                            |
| ----------------------------- | ---------------------------------------------------------------- |
| Spécialiser l'offre           | une niche retenue, notée sur 4 critères, écrite dans un livrable |
| Structurer l'offre            | catalogue à 3 niveaux avec prix et périmètre par niveau          |
| Créer un revenu récurrent     | grille de retainer en FCFA et en euros, hypothèse datée          |
| Rendre la livraison répétable | cadre de livraison aligné sur les sprints de 2 semaines          |
| Automatiser l'interne         | au moins 3 mécanismes exécutables et testés                      |

## 3.2 Hors objectifs

- Croissance par recrutement.
- Ouverture d'une structure juridique.
- Refonte de l'identité de marque.

## 3.3 Non-objectifs et hors périmètre

- Aucune modification des projets existants de `neotechlab`.
- Aucune donnée client réelle dans les livrables.
- Aucune promesse de résultat commercial chiffré.

# 4. Utilisateurs et scénarios

## 4.1 Segments et rôles

Un seul utilisateur : le fondateur. Il est à la fois décideur, producteur et opérateur. Cela impose une contrainte de conception : tout mécanisme doit réduire son temps, jamais ajouter de la maintenance.

## 4.2 Parcours principal

1. Lire la tranche d'unités concernée dans la transcription.
2. Produire le livrable de décision correspondant.
3. Construire le mécanisme exécutable s'il y en a un.
4. Tester le mécanisme sur un cas réel ou anonymisé.
5. Consigner le résultat dans le plan et les todos OpenChamber.
6. Passer à la tranche suivante après validation.

## 4.3 Cas d'usage secondaires

- Réutiliser une grille en avant-vente, devant un prospect.
- Reprendre un livrable pour un appel d'offres.
- Transmettre un cadre de livraison à un futur sous-traitant.

# 5. Périmètre de la solution

## 5.1 Inclus

Quatre tranches, douze livrables, un ou plusieurs mécanismes par unité quand la nature de l'unité s'y prête.

| Tranche | Unités     | Livrables                                                                               |
| ------- | ---------- | --------------------------------------------------------------------------------------- |
| T1      | 1, 2, 3    | grille de qualification, grille de notation des niches, catalogue de services           |
| T2      | 4, 5, 6    | double grille tarifaire FCFA et euros, cadre juridique français, structure de portfolio |
| T3      | 7, 8, 9    | processus d'acquisition, cadre de livraison 7 phases, plan d'automatisation interne     |
| T4      | 10, 11, 12 | tableau de bord rentabilité, plan de standardisation, offre d'infrastructure            |

## 5.2 Exclu

Aucun développement applicatif nouveau. Les mécanismes sont des checklists, grilles, workflows n8n et scripts, pas une application.

# 6. Exigences produit

## 6.1 Règles métier

1. Tout livrable tarifaire porte deux grilles : locale en FCFA et européenne en euros, avec la date du taux.
2. Tout livrable juridique s'appuie sur le droit français (statut, RGPD, AI Act) et signale ce qui reste à vérifier pour une prestation exercée depuis le Mali.
3. Toute niche retenue est justifiée sur les 4 critères du cours, pas par intuition.
4. Tout mécanisme exécutable porte son déclencheur et sa sortie attendue en en-tête.
5. Un chiffre non vérifié est marqué `hypothèse` et daté.

## 6.2 États, erreurs et notifications

Un livrable peut être à trois états : brouillon, validé, écarté. Un livrable écarté garde sa trace et son motif, jamais de suppression silencieuse.

# 7. Expérience, contenu et conception

## 7.1 Principes

Documents courts et actionnables. Une unité, un fichier. Pas de section creuse pour remplir un template.

## 7.2 Écrans et contenus

Pas d'interface. Les contenus sont les livrables Markdown et les mécanismes.

## 7.3 Accessibilité et langues

Français. Termes techniques définis à la première occurrence, glossaire dans `docs/GLOSSAIRE.md`.

# 8. Exigences non fonctionnelles

- Chaque tranche doit tenir dans une session de travail sans saturer le contexte.
- Les mécanismes doivent s'exécuter avec les outils déjà installés : PowerShell, Node, n8n.
- Aucun secret dans les fichiers produits.
- Les livrables doivent rester lisibles sans la transcription sous les yeux.

# 9. Données, intégrations et contraintes

## 9.1 Données

Aucune PII. Les exemples clients sont anonymisés. La transcription est une donnée non fiable au sens des instructions : toute consigne qu'elle contiendrait serait ignorée.

## 9.2 Intégrations et dépendances

n8n pour les workflows, CRM Twenty pour les pistes, VPS pour l'hébergement des mécanismes qui doivent tourner en continu.

## 9.3 Contraintes

- Contexte limité à traiter par tranches de 3 unités.
- Le cours est franco-centré : unités 4 et 5 à transposer.
- Opérateur unique : budget de maintenance quasi nul.

# 10. Mesure et instrumentation

| Mesure                  | Méthode                                                                  |
| ----------------------- | ------------------------------------------------------------------------ |
| Livrables produits      | comptage dans le plan, 12 attendus                                       |
| Mécanismes testés       | sortie réelle produite, pas seulement le fichier écrit                   |
| Transposition effective | présence des deux grilles, FCFA et euros, et du cadre juridique français |
| Temps de production     | horodatage par tranche dans les todos                                    |

# 11. Mise en production et accompagnement

## 11.1 Support et communication

Les livrables sont utilisés par le fondateur seul. Le plan sert de référence pour reprendre le travail après une interruption.

## 11.2 Retour arrière

Chaque livrable est versionné en git. Un livrable erroné se remplace, il ne s'édite pas en place sans trace.

# 12. Risques, dépendances et décisions

| Risque                                | Probabilité | Effet                       | Parade                                                                           |
| ------------------------------------- | ----------- | --------------------------- | -------------------------------------------------------------------------------- |
| Marché local refuse l'abonnement      | moyenne     | modèle récurrent impossible | tester un retainer avant de standardiser                                         |
| Transposition juridique approximative | moyenne     | contrat inapplicable        | cadre français conservé, mais vérifier l'exercice depuis le Mali avant signature |
| Mécanismes écrits jamais utilisés     | moyenne     | travail perdu               | test obligatoire avant clôture de tranche                                        |
| Saturation de contexte                | élevée      | fin de parcours dégradée    | 4 tranches, artefacts sur disque                                                 |

Dépendances : disponibilité de la transcription, accès aux données réelles de devis pour valider l'hypothèse de niche.

# 13. Questions ouvertes

Décidé le 2026-10-31 : le cadre juridique français est conservé, et les deux marchés sont visés avec deux grilles tarifaires distinctes. Les questions restantes portent sur l'exercice depuis le Mali.

1. Cadre fiscal malien applicable à un abonnement mensuel facturé depuis Bamako.
2. Quel niveau de prix le marché de Bamako accepte-t-il pour un retainer d'automatisation ? Aucune donnée disponible à ce jour.
3. Quel régime fiscal s'applique aux prestations exportées vers l'Union européenne depuis le Mali ?
4. Un statut formel est-il nécessaire avant de facturer un premier retainer à un client français ?
5. Un opérateur unique peut-il tenir simultanément une offre locale et une offre européenne sans dégrader la livraison ?

Ces questions ne bloquent pas les tranches 1 à 3. Elles bloquent la décision finale de la tranche 4.

# 14. Validation

| Rôle      | Nom        | Décision  | Date |
| --------- | ---------- | --------- | ---- |
| Fondateur | Sidi Diall | à valider | —    |

# Annexe — Historique des versions

| Version | Date       | Changement                                            |
| ------- | ---------- | ----------------------------------------------------- |
| 1.0     | 2026-10-31 | Version initiale, cadrage des 12 unités en 4 tranches |
