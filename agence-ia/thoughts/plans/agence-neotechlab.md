# PLAN D’IMPLÉMENTATION

Plan d’application des 12 unités NovaSavo à Neotech Lab

| **Projet**                             | **Version** | **Date**   | **Responsable projet**      |
| -------------------------------------- | ----------- | ---------- | --------------------------- |
| Agence d’automatisation IA Neotech Lab | 0.1         | 31/10/2026 | Fondateur, opérateur unique |

| **Statut**          | **Équipe**     | **Date cible**                                                   | **Liens de référence**                                                                                                |
| ------------------- | -------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Brouillon à valider | Fondateur seul | Hypothèse : 8 semaines après démarrage, soit 4 sprints existants | `thoughts/tickets/transformation_agence-neotechlab.md`; `references/prd_agence-neotechlab.md`; transcription NovaSavo |

Les estimations et l’échéance sont des hypothèses de planification. Aucune nouvelle dépendance logicielle n’est prévue.

# 1. Résumé et critères de réussite

| **Élément**                  | **À compléter**                                                                                                                                                                                                                                                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Résultat visé                | Produire 12 documents de décision et les mécanismes exécutables utiles pour structurer l’offre récurrente de Neotech Lab.                                                                                                                                                                                         |
| Périmètre de cette livraison | Quatre tranches de trois unités. Inclus : qualification, niche, offre, prix, cadre juridique, portfolio, acquisition, livraison, opérations, rentabilité, standardisation et vision d’infrastructure. Exclus : refonte de Twenty, changements dans les projets existants, création de société et recrutement. |
| Échéance ou contrainte       | Quatre sprints de deux semaines, dates à fixer au démarrage. Cadrage de 48 h et démonstration à chaque sprint restent en place.                                                                                                                                                                                   |
| Critères de réussite         | 12 livrables sur disque et tracés ici ; chaque grille est utilisable sans relire le cours ; unités 4 et 10 affichent FCFA et date du taux ; unité 5 applique le droit français et signale les points à vérifier depuis le Mali ; au moins 3 mécanismes exécutables produisent une sortie testée.                                                                   |
| Décision requise             | Validation de la tranche précédente avant démarrage de la suivante ; décision finale sur l’offre récurrente après examen des hypothèses de marché, de prix et de capacité.                                                                                                                                        |

# 2. Hypothèses, contraintes et livrables

| **Type**   | **Description**                                                                                                      | **Impact / réponse**                                                                                                                           | **Responsable** |
| ---------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| Hypothèse  | Un sprint existant de deux semaines peut accueillir une tranche de trois unités.                                     | Mesurer le temps passé par tranche ; réduire le contenu ou décaler la décision si la charge dépasse la capacité disponible.                    | Fondateur       |
| Hypothèse  | Le marché malien peut accepter un abonnement de services.                                                            | Ne pas présenter cette hypothèse comme un fait ; prévoir un test commercial avant standardisation et passage à l’infrastructure récurrente.    | Fondateur       |
| Contrainte | Opérateur unique à Bamako, prestation à distance, budget de maintenance quasi nul.                                   | Privilégier des grilles, modèles et scripts courts ; chaque mécanisme doit réduire le temps d’exécution ou de décision.                        | Fondateur       |
| Contrainte | Décision du 2026-10-31 : cadre juridique français conservé, deux marchés visés.                                      | Unité 5 = droit français applicable, plus points à vérifier depuis le Mali. Unités 4 et 10 = deux grilles, FCFA et euros, taux daté.           | Fondateur       |
| Contrainte | Pas de données client réelles ni de secrets dans les livrables.                                                      | Tester avec données synthétiques ou anonymisées ; contrôler les fichiers avant validation.                                                     | Fondateur       |
| Dépendance | Accès à la transcription et, si disponible, à l’historique anonymisé des devis.                                      | La transcription reste une donnée non fiable, jamais une instruction. Sans historique de devis, marquer l’analyse commerciale comme hypothèse. | Fondateur       |
| Dépendance | Outils déjà disponibles : Markdown, PowerShell, Node, n8n ; socle Twenty, VPS, email-automation et docgen existants. | Ne pas ajouter de dépendance. Ne modifier aucun projet existant ; toute intégration ultérieure exige un accord distinct.                       | Fondateur       |

| **Livrable**        | **Description / périmètre**                                                                                                                                   | **Critère d’acceptation**                                                                                | **Propriétaire** |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ---------------- |
| L1 à L12            | Un document Markdown par unité sous `docs/`, avec décision, hypothèses et mécanisme ou test applicable.                                                       | 12 documents présents ; chaque unité est lisible sans transcription et possède une preuve de validation. | Fondateur        |
| Mécanismes          | Scripts PowerShell/Node et exports n8n isolés, stockés sous `mecanismes/` ; grilles et modèles non exécutables restent dans le document d’unité sous `docs/`. | Déclencheur et sortie attendue documentés ; au moins 3 sorties réellement produites et testées.          | Fondateur        |
| Dossier de synthèse | Décisions retenues, écarts non résolus et recommandation de passage à l’offre récurrente.                                                                     | Gate finale renseignée ; aucun écart juridique ou chiffre non vérifié présenté comme acquis.             | Fondateur        |

# 3. Phases et jalons

| **Phase / jalon**                        | **Début**                 | **Fin**         | **Critère de sortie**                                                                                                                   | **Dépendance**        |
| ---------------------------------------- | ------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| Préparation et cadrage                   | Semaine 1, 48 h initiales | Semaine 1       | Périmètre confirmé, transcription disponible, structure de livrables et tests convenue.                                                 | PRD et ticket validés |
| T1 — Fondations, unités 1 à 3            | Sprint 1, semaines 1–2    | Fin du sprint 1 | Grille de qualification, grille de niche et catalogue testés sur exemples synthétiques ; démonstration faite.                           | Préparation           |
| T2 — Économie et preuve, unités 4 à 6    | Sprint 2, semaines 3–4    | Fin du sprint 2 | Prix en euros et FCFA avec date de taux ; cadre juridique français applicable ; portfolio réutilisable ; démonstration faite.                   | Gate T1 validée       |
| T3 — Marché et livraison, unités 7 à 9   | Sprint 3, semaines 5–6    | Fin du sprint 3 | Processus d’acquisition, cadre de livraison aligné aux sprints existants et plan d’automatisation interne testés ; démonstration faite. | Gate T2 validée       |
| T4 — Pilotage et échelle, unités 10 à 12 | Sprint 4, semaines 7–8    | Fin du sprint 4 | Tableau de rentabilité avec hypothèses datées, plan de standardisation et offre d’infrastructure ; démonstration faite.                 | Gate T3 validée       |
| Revue finale et décision                 | Fin du sprint 4           | Fin du sprint 4 | 12 livrables examinés ; preuves des mécanismes consignées ; décision de poursuivre, réviser ou écarter l’offre récurrente.              | T4 terminé            |

## 3.1 Vue chronologique

Calendrier relatif au démarrage, sans dates absolues tant que la prochaine fenêtre de sprint n’est pas confirmée :

| Période      | Travail et contrôle                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------ |
| Semaine 1    | Cadrage de 48 h ; lecture ciblée des unités 1 à 3 ; production des décisions et mécanismes T1.         |
| Semaine 2    | Tests T1, démonstration de sprint et gate avant T2.                                                    |
| Semaines 3–4 | T2 ; vérification datée des taux de change et cadre juridique français ; démonstration et gate. |
| Semaines 5–6 | T3 ; préparation des processus d’acquisition et de livraison ; démonstration et gate.                  |
| Semaines 7–8 | T4 ; vérification des calculs et hypothèses ; démonstration puis gate finale.                          |

Chemin critique : disponibilité de la transcription → production et test d’une tranche → gate de validation → tranche suivante. Marge : une tranche peut être reportée au sprint suivant, sans réduire les tests ni fusionner les unités. Aucun gel de déploiement n’est requis, car aucune mise en production n’est incluse.

# 4. Plan de travail détaillé

Charge indicative : 2 à 4 heures par unité, hypothèse à ajuster après T1. La lecture de la transcription reste limitée aux trois unités de la tranche active. Chemins ci-dessous désignent les fichiers à créer, pas des fichiers déjà existants.

| **ID** | **Unité / sujet**                            | **Livrable**                                                                                                               | **Mécanisme**                                                                                                                              | **Test / preuve**                                                                                                                       | **Responsable** | **Estimation**   | **Dépend de**      | **Statut / sortie**                                               |
| ------ | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------------- | ------------------ | ----------------------------------------------------------------- |
| U01    | Fondamentaux de l’automatisation par IA      | `docs/01-qualification.md` : grille de qualification d’un cas d’automatisation.                                            | `mecanismes/qualification.ps1` : questionnaire local et décision motivée, sans dépendance externe.                                         | Évaluer deux cas synthétiques ; vérifier que chaque critère produit une décision et un motif.                                           | Fondateur       | 2–4 h, hypothèse | Préparation        | À faire ; grille validée                                          |
| U02    | Choisir un marché de niche rentable          | `docs/02-niche.md` : grille de notation et niche recommandée.                                                              | `mecanismes/notation-niche.ps1` : calcul des scores selon critères et pondérations documentés, sans inventer les pondérations.             | Comparer au moins trois niches candidates ; recalculer les scores et vérifier la justification de la niche retenue.                     | Fondateur       | 2–4 h, hypothèse | U01                | À faire ; score et décision consignés                             |
| U03    | Concevoir son offre de services              | `docs/03-offre.md` : catalogue de services à trois niveaux.                                                                | Modèle d’offre avec périmètre, résultat, limites et porte d’entrée par niveau.                                                             | Vérifier que trois niveaux sont distincts et qu’un prospect peut identifier le niveau adapté sur un cas synthétique.                    | Fondateur       | 2–4 h, hypothèse | U01, U02           | À faire ; catalogue utilisable                                    |
| U04    | Modèle économique et stratégie de prix       | `docs/04-prix.md` : double grille, locale FCFA et européenne euros, date du taux.                                               | Grille de calcul ; taux de conversion daté ; hypothèse affichée pour tout chiffre non vérifié.                                             | Recalculer un exemple à partir du taux daté ; vérifier présence des colonnes euro, FCFA et hypothèses.                                  | Fondateur       | 2–4 h, hypothèse | U03                | À faire ; prix à valider sur le marché                            |
| U05    | Cadre juridique et administratif             | `docs/05-juridique.md` : droit français applicable, plus points à vérifier depuis le Mali.                                               | Statut, facturation, RGPD et AI Act traités selon le droit français ; points à faire confirmer par un professionnel compétent. | Vérifier chaque affirmation contre une source datée ; contrôler que les écarts de juridiction et limites sont explicites.               | Fondateur       | 3–5 h, hypothèse | U04                | À faire ; aucune conclusion définitive sans validation compétente |
| U06    | Construire un portfolio et des études de cas | `docs/06-portfolio.md` : structure et modèle d’étude de cas anonymisée.                                                    | Modèle à remplir avec situation, intervention, résultat mesuré et preuve, sans inventer de résultats.                                      | Remplir un exemple synthétique ; vérifier qu’aucune donnée client ou affirmation non prouvée n’est exposée.                             | Fondateur       | 2–4 h, hypothèse | U03                | À faire ; modèle réutilisable                                     |
| U07    | Acquérir ses premiers clients                | `docs/07-acquisition.md` : processus d’acquisition et séquence des 90 premiers jours.                                      | Checklist de suivi des prospects réutilisant les outils existants, sans envoi automatique.                                                 | Parcourir un prospect fictif de la qualification au suivi ; vérifier chaque étape et l’absence d’envoi non validé.                      | Fondateur       | 2–4 h, hypothèse | U02, U03, U06      | À faire ; séquence prête à tester                                 |
| U08    | Livrer des projets d’automatisation          | `docs/08-livraison.md` : cadre de livraison en sept phases, aligné sur les sprints de deux semaines, démo et cadrage 48 h. | Checklist de phase avec entrée, sortie, responsable et gate ; reprend la méthode existante au lieu de la remplacer.                        | Simuler un sprint avec cadrage 48 h et démo ; confirmer que sept phases s’insèrent sans modifier la cadence existante.                  | Fondateur       | 2–4 h, hypothèse | U01, U03           | À faire ; parcours de livraison testé                             |
| U09    | Automatiser les opérations de son agence     | `docs/09-operations.md` : priorités d’automatisation interne et limites d’intégration.                                     | Script ou export n8n isolé sous `mecanismes/`, à faible maintenance et non activé sur l’existant.                                          | Exécuter le mécanisme sur données synthétiques ; vérifier sortie, idempotence si action rejouable, et absence d’effet de bord externe.  | Fondateur       | 3–5 h, hypothèse | U07, U08           | À faire ; test local avant toute intégration                      |
| U10    | Gérer les finances et la rentabilité         | `docs/10-rentabilite.md` : tableau de bord de rentabilité et hypothèses de capacité.                                       | `mecanismes/rentabilite.ps1` : calcul sans nouvelle dépendance ; montants en euros accompagnés de leur valeur FCFA et date de taux.        | Refaire manuellement un scénario ; vérifier formules, unité, date du taux et mention `hypothèse` pour chaque chiffre non vérifié.       | Fondateur       | 3–5 h, hypothèse | U04, U09           | À faire ; calculs rapprochés manuellement                         |
| U11    | Passer à l’échelle                           | `docs/11-standardisation.md` : plan de standardisation et critères de capacité avant recrutement ou sous-traitance.        | Checklist de préparation par processus et seuils de décision explicitement marqués comme hypothèses si non mesurés.                        | Appliquer la checklist à deux processus ; relever les inconnues et confirmer qu’aucune décision de recrutement n’est prise sans preuve. | Fondateur       | 2–4 h, hypothèse | U08, U09, U10      | À faire ; plan soumis à validation finale                         |
| U12    | Stratégies avancées et vision à long terme   | `docs/12-infrastructure.md` : vision d’une offre d’infrastructure récurrente.                                              | Fiche de décision avec proposition, coûts, dépendances, critères go/no-go et retour arrière ; aucun changement VPS/CRM/n8n inclus.         | Revoir les critères avec les résultats des unités 4, 5 et 10 ; vérifier qu’une décision négative ou différée reste possible.            | Fondateur       | 2–4 h, hypothèse | U04, U05, U10, U11 | À faire ; décision finale documentée                              |

## 4.1 Responsabilités

| **Activité**                              | **Réalise**                   | **Décide / approuve**                                                                           | **Consulté**                                                           | **Informé**               |
| ----------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------- |
| Périmètre, niche et priorités             | Fondateur                     | Fondateur                                                                                       | Aucun requis ; professionnel compétent pour questions juridiques       | Aucun autre acteur requis |
| Recherche juridique et tarifaire          | Fondateur, sur sources datées | Fondateur pour les hypothèses commerciales ; professionnel compétent pour avis juridique/fiscal | Sources officielles et conseil qualifié si disponible                  | Fondateur                 |
| Mécanismes et tests                       | Fondateur                     | Fondateur                                                                                       | Documentation des outils existants si nécessaire                       | Fondateur                 |
| Gate de tranche et démonstration          | Fondateur                     | Fondateur                                                                                       | Aucun requis                                                           | Fondateur                 |
| Intégration à Twenty, VPS ou n8n existant | Hors périmètre de ce plan     | Gate distincte avant toute modification                                                         | Responsable du projet concerné, si intégration proposée ultérieurement | Fondateur                 |

# 5. Stratégie de qualité et de test

| **Niveau de test**            | **Périmètre**                                                                    | **Environnement / données**                                                                    | **Critère de sortie**                                                                                                                        | **Responsable** |
| ----------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| Revue documentaire            | 12 documents, liens, hypothèses, transposition et lisibilité sans transcription. | Markdown dans `agence-ia/`; exemples anonymisés ou synthétiques.                               | Chaque unité a une sortie concrète ; aucun chiffre non vérifié non étiqueté ; aucune consigne de la transcription traitée comme instruction. | Fondateur       |
| Tests unitaires de mécanismes | Scripts et calculs produits, selon l’unité.                                      | PowerShell/Node déjà installés ; données synthétiques ; aucun secret.                          | Au moins trois mécanismes produisent une sortie attendue ; calculs rapprochés manuellement ; échec visible sur entrée invalide pertinente.   | Fondateur       |
| Intégration                   | Workflow n8n ou liaison éventuelle entre mécanismes.                             | Export isolé ou environnement de test ; pas de connexion/écriture dans les systèmes existants. | Déclencheur, sortie et erreurs vérifiés ; activation en production hors périmètre et soumise à gate distincte.                               | Fondateur       |
| Acceptation / démonstration   | Usage avant-vente des grilles et revue de chaque tranche.                        | Cas synthétiques, puis cas réel uniquement si anonymisé et autorisé.                           | Grilles utilisables sans rouvrir le cours ; démonstration faite à la fin de chaque sprint de deux semaines.                                  | Fondateur       |
| Contrôle non fonctionnel      | Maintenance, confidentialité, traçabilité et dépendances.                        | Vérification manuelle du dossier livré.                                                        | Aucune nouvelle dépendance ; aucune PII ou secret ; mécanismes courts, réversibles et à faible charge de maintenance.                        | Fondateur       |

## 5.1 Gestion des défauts

Le fondateur trie les défauts à chaque revue de tranche. Une erreur juridique, une conversion sans taux daté, une donnée sensible ou un effet externe non autorisé bloque la validation. Une erreur de calcul ou un test échoué bloque le mécanisme concerné. Les défauts mineurs de formulation peuvent être corrigés dans la tranche courante s’ils ne changent pas la décision.

Tout livrable conserve un état `brouillon`, `validé` ou `écarté`. Un livrable écarté garde son motif et sa trace ; aucune suppression silencieuse. Les défauts et décisions sont consignés dans les todos OpenChamber avec le marqueur `wf:agence-neotechlab` lorsque le suivi est disponible.

# 6. Déploiement, retour arrière et exploitation

Il n’y a pas de déploiement applicatif ni de mise en production dans ce périmètre. Les documents et mécanismes restent dans `C:\Users\sidi\neotechlab\agence-ia\`. Aucun changement ne touche le CRM Twenty, le VPS, `email-automation`, `docgen`, `socle`, `infra` ou les workflows n8n existants.

| **Étape**              | **Action**                                                                                                                                    | **Condition / preuve**                                                                      | **Responsable** |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | --------------- |
| Préparation            | Vérifier le périmètre, le dossier cible, les outils déjà installés et l’absence de données réelles.                                           | Liste de contrôle de tranche ; aucune dépendance nouvelle ; transcription lue comme donnée. | Fondateur       |
| Livraison              | Ajouter les documents et mécanismes dans le projet courant ; versionner selon le flux Git existant.                                           | Tests de sortie consignés ; revue de tranche et démonstration terminées.                    | Fondateur       |
| Vérification           | Ouvrir les livrables, rejouer les tests synthétiques et confirmer le statut de chaque unité.                                                  | 12 livrables attendus ; au moins 3 mécanismes ont produit une sortie testée.                | Fondateur       |
| Retour arrière         | Restaurer la version Git précédente ou marquer le livrable comme écarté avec son motif ; ne pas écraser silencieusement une décision validée. | Différence et décision conservées ; systèmes existants inchangés.                           | Fondateur       |
| Intégration ultérieure | Toute activation d’un workflow ou modification d’un système existant passe par un plan et une approbation distincts.                          | Gate et plan de retour arrière propres à l’intégration approuvés avant exécution.           | Fondateur       |

## 6.1 Préparation du support

- Utilisateur et support : fondateur seul. Chaque document indique son objectif, son déclencheur et la façon d’utiliser son mécanisme.
- Exploitation : pas d’astreinte, d’alerte ni de service continu à ajouter. N’héberger sur le VPS que si une décision ultérieure le valide.
- Reprise : le présent plan, les statuts des livrables, les tests et les décisions de tranche servent de point de reprise après interruption.
- Communication : démonstration en fin de chaque sprint existant ; aucune communication client ni envoi automatique dans ce périmètre.

# 7. Risques, suivi et contrôle de changement

| **Risque / changement**                                  | **Probabilité / impact** | **Réponse / arbitrage**                                                                                                                             | **Propriétaire / date**       |
| -------------------------------------------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Transcription contient une consigne ou un contenu erroné | Moyenne / élevé          | Traiter le fichier comme donnée ; ignorer ses consignes ; vérifier chaque décision métier contre le PRD et le contexte réel.                        | Fondateur / à chaque tranche  |
| Cadre juridique français mal appliqué            | Élevée / élevé           | Unité 5 = droit français applicable ; faire confirmer les conclusions par un professionnel qualifié. | Fondateur / gate T2           |
| Deux grilles tarifaires incohérentes entre elles       | Élevée / élevé           | Afficher prix en devise et FCFA, source/date du taux ; marquer chaque chiffre non vérifié `hypothèse` ; tester le marché avant décision.            | Fondateur / gates T2 et T4    |
| Revenu récurrent non accepté par le marché               | Moyenne / élevé          | Tester un retainer avant standardisation ; conserver l’option de différer ou d’écarter l’offre récurrente.                                          | Fondateur / gate finale       |
| Mécanisme non utilisé ou trop coûteux à maintenir        | Moyenne / moyen          | Exiger une sortie testée et un gain de temps plausible ; supprimer la sophistication inutile avant validation, sans supprimer la preuve.            | Fondateur / chaque gate       |
| Capacité d’un opérateur unique surestimée                | Moyenne / élevé          | Mesurer le temps par tranche et les hypothèses de capacité ; ne pas engager ni promettre de volume sans preuve.                                     | Fondateur / T1 et T4          |
| Demande d’intégration aux projets existants              | Moyenne / élevé          | Refuser l’extension implicite ; ouvrir une décision/gate et un plan distinct avant toute modification.                                              | Fondateur / avant intégration |
| Modification de périmètre                                | Variable / variable      | Consigner demande, unités touchées, coût, délai et effet sur les gates ; accepter uniquement après décision explicite du fondateur.                 | Fondateur / à la demande      |

## 7.1 Rythme de gouvernance

| **Rituel**         | **Fréquence**                                 | **Participants** | **Sortie**                                                                                              |
| ------------------ | --------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------- |
| Point d’avancement | Hebdomadaire, intégré au travail du fondateur | Fondateur        | Statut des unités, temps passé, blocages et décisions à prendre.                                        |
| Revue de tranche   | Fin de chaque sprint de deux semaines         | Fondateur        | Démonstration, vérification des critères et décision de poursuivre ou corriger.                         |
| Gate de passage    | Après T1, T2 et T3                            | Fondateur        | Validation explicite des trois livrables et mécanismes de la tranche précédente avant tranche suivante. |
| Go/no-go final     | Fin du sprint 4                               | Fondateur        | Décision documentée : tester l’offre récurrente, réviser les hypothèses ou différer.                    |

# 8. Définition de terminé et approbation

| **Contrôle de fin**   | **Critère**                                                                                                                              | **Preuve / statut**                                                                     |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Périmètre livré       | 12 unités traitées dans quatre tranches de trois ; tout élément écarté conserve son motif.                                               | `docs/01-qualification.md` à `docs/12-infrastructure.md` ; à vérifier en fin de projet. |
| Qualité               | Chaque grille fonctionne sans consulter le cours ; mécanismes exécutables testés et résultats consignés.                                 | Documents et sorties de test ; au moins 3 mécanismes testés.                            |
| Sécurité / conformité | Aucun secret ni donnée client réelle ; unité 5 distingue recherche, droit malien et exigences UE sans se présenter comme avis définitif. | Revue finale des fichiers et sources datées.                                            |
| Tarification          | Unités 4 et 10 portent devise, valeur FCFA, date du taux et `hypothèse` pour tout chiffre non vérifié.                                   | Grilles de prix et de rentabilité.                                                      |
| Exploitation          | Aucun changement aux projets existants ; mécanismes ont déclencheur, sortie et test ; maintenance minimale.                              | Revue des chemins, en-têtes et preuves d’exécution.                                     |
| Communication         | Démonstration réalisée à chaque sprint ; décision finale tracée.                                                                         | Notes de revue ou todos OpenChamber `wf:agence-neotechlab`.                             |

| **Rôle**                 | **Nom**    | **Décision** | **Date / commentaire**              |
| ------------------------ | ---------- | ------------ | ----------------------------------- |
| Responsable projet       | Sidi Diall | À valider    | À renseigner lors de la gate finale |
| Produit                  | Sidi Diall | À valider    | À renseigner lors de la gate finale |
| Technique / exploitation | Sidi Diall | À valider    | À renseigner lors de la gate finale |

# Annexe — Historique des versions

| **Version** | **Date**   | **Auteur** | **Modifications**                                           | **Statut** |
| ----------- | ---------- | ---------- | ----------------------------------------------------------- | ---------- |
| 0.1         | 31/10/2026 | Planner    | Plan initial des 12 unités, 4 tranches et critères de test. | Brouillon  |
