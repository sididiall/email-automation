# U8 — Livrer des projets d'automatisation

Source : unité 8, « Livrer des projets d'automatisation »
Mécanisme : `mecanismes/verifier-phase-livraison.ps1`
Statut : cadre retenu, découverte et engagement client transposés

## Le diagnostic de départ

Le cours ouvre sur un constat qui vise directement la pratique courante : 88 % des organisations déploient de l'IA dans certaines opérations, et à peu près le même pourcentage n'en retire aucun impact significatif. Ce n'est pas un problème d'outillage, c'est un problème de système. Les projets échouent parce qu'ils ajoutent de l'IA à des flux existants au lieu de repenser le flux.

Lecture pour Neotech Lab : livrer un workflow qui accélère un processus mal conçu ne produira pas de résultat mesurable. C'est aussi la limite de la promesse « aucune demande ne reste sans réponse » si le circuit de traitement en aval reste manuel et lent. Répondre plus vite à une demande qu'on ne sait pas traiter ne fait que déplacer le goulot.

## Le cadre en sept phases

| Phase                          | Ce qu'elle sécurise                                 |
| ------------------------------ | --------------------------------------------------- |
| 1. Découverte                  | le résultat commercial et les contraintes réelles   |
| 2. Cadrage                     | la protection contre la dérive de périmètre         |
| 3. Conception                  | le plan directeur approuvé avant construction       |
| 4. Construction                | un système maintenable, pas seulement fonctionnel   |
| 5. QA et UAT                   | la preuve que ça fonctionne, pas que ça se démontre |
| 6. Lancement                   | un déploiement de production sans dépendance        |
| 7. Optimisation et maintenance | un système qui reste sain                           |

Deux modèles existent dans le cours : le cadre fin en sept phases, adapté aux offres packagées, et un cadre large en quatre étapes, adapté aux projets sur mesure. Neotech Lab vend des offres packagées, donc le cadre à sept phases est retenu.

## La découverte est le point critique

Le cours est catégorique : négliger la découverte produit trois fois plus de retravail en aval. Et les organisations qui suivent un cadre établi atteignent des taux de succès 2,5 fois plus élevés que celles qui improvisent.

Le format du cours : 3 à 5 entretiens de 60 à 90 minutes, couvrant objectifs commerciaux, flux actuels, disponibilité des données et exigences techniques. Puis une évaluation technique en semaines 1 et 2, et une planification d'architecture en semaines 2 et 3, approuvée par le client avant développement.

**Conflit à trancher pour Neotech Lab.** Ce format représente 3 à 7 heures d'entretien, plus l'analyse, sur un client dont l'audit est facturé 150 000 à 400 000 FCFA en local. Le calcul ne tient pas. Le cours suppose un ticket d'entrée européen.

Transposition retenue, à assumer explicitement :

| Contexte                       | Format de découverte                                           |
| ------------------------------ | -------------------------------------------------------------- |
| Audit local, petit ticket      | 3 entretiens de 45 minutes et un questionnaire écrit préalable |
| Audit local, structure moyenne | 4 entretiens de 60 minutes                                     |
| Mission européenne             | format du cours, 3 à 5 entretiens de 60 à 90 minutes           |

La règle : le temps de découverte doit être payé par l'audit. Si l'audit ne le finance pas, c'est que le prix de l'audit est trop bas, pas que la découverte est inutile.

## Checklist d'intégration client, cinq domaines

À vérifier avant de commencer la construction.

| Domaine              | Exigence                                                                          |
| -------------------- | --------------------------------------------------------------------------------- |
| Accès et comptes     | tous les accès configurés, obtenus pendant la découverte                          |
| Données et entrées   | sources inventoriées, format et qualité documentés, 100 à 1 000 exemples préparés |
| Critères de succès   | résultats mesurables et indicateurs définis avant construction                    |
| Risque et conformité | exigences réglementaires et risques évalués                                       |
| Communication        | canaux, fréquence des mises à jour, délais de réponse                             |

Les trois erreurs que le cours identifie, et que je reprends comme interdits :

1. Réclamer les accès une fois la construction lancée. Les accès se prennent en découverte.
2. Se contenter d'un ou deux documents d'exemple fournis à la va-vite. Le jeu doit couvrir cas normaux, cas limites et formats dégradés.
3. Définir les critères de succès au moment de la recette. Ils se fixent avant, et se valident avec le client.

## Normes de construction, quatre domaines

| Domaine        | Règle                                                         |
| -------------- | ------------------------------------------------------------- |
| Nommage        | conventions constantes, pour que n'importe qui puisse auditer |
| Journalisation | journalisation et piste d'audit, non négociable               |
| Permissions    | moindre privilège                                             |
| QA             | intégrée au calendrier du sprint, jamais après sa clôture     |

Plus une règle d'hygiène que le cours donne et que je retiens : avant de dupliquer un sous-flux d'un client à l'autre, remplacer toute valeur codée en dur par une variable de configuration. La duplication devient sans risque et l'audit reste lisible.

Sous-flux à standardiser dès le premier projet : authentification, validation, reprises, notifications. Ce sont les quatre briques qu'on réécrit mal à chaque fois quand elles ne sont pas standardisées.

## Alignement avec les sprints de 2 semaines

C'est ici que le cours et la méthode existante de Neotech Lab coïncident exactement. Le déroulé du cours :

| Jour        | Étape                                           |
| ----------- | ----------------------------------------------- |
| Jour 1      | planification du sprint, objectifs et livrables |
| Jours 1 à 9 | développement, avec livrables hebdomadaires     |
| Quotidien   | point de 15 minutes                             |
| Jour 10     | démo de sprint puis rétrospective               |

Un sprint de dix jours ouvrés, c'est un sprint de deux semaines. La méthode Neotech Lab n'a donc rien à changer : elle doit seulement s'ajouter les règles du cours.

Quatre règles à ajouter :

1. Bloquer une fenêtre de QA dans le calendrier du sprint lui-même, jamais après sa clôture.
2. Terminer chaque sprint par une démonstration fonctionnelle, pas par un rapport d'avancement.
3. Définir à l'avance ce qui déclenche l'arrêt ou le report d'un sprint.
4. Noter à la fin de chaque sprint ce qui a ralenti, et corriger un point avant le suivant.

## Communication client

Le cours identifie trois défaillances de la vérification manuelle : l'incohérence, les clients à risque recevant moins d'attention et non plus, la qualité superficielle des réponses, et l'absence de documentation qui empêche tout apprentissage.

Les chiffres cités : les enquêtes post-jalon atteignent 30 à 40 % de réponse, contre 12 à 15 % pour une enquête annuelle. Une boucle de réponse sous 48 heures récupère 83 % des relations à risque.

Le modèle de communication structurée que je retiens :

| Élément              | Contenu                                                                                                                                 |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Réunion de lancement | note écrite avec périmètre, jalons, calendrier des mises à jour, propriétaire unique de chaque côté, délais de réponse, plan de secours |
| Choix structurés     | deux ou trois chemins clairs, avec les compromis coût, temps, qualité                                                                   |
| Confirmation écrite  | après chaque appel : décisions, propriétaires, dates, questions ouvertes                                                                |
| Boucle à mi-parcours | deux questions : qu'est-ce qui fonctionne dans notre communication, qu'est-ce qu'on devrait changer                                     |

**Occasion immédiate.** Ces quatre éléments sont exactement ce que Neotech Lab sait automatiser : n8n pour les déclencheurs, Twenty pour l'état, docgen pour les comptes rendus. Construire cette mécanique pour soi d'abord sert deux buts : elle rend la livraison réelle plus fiable, et elle devient une étude de cas publiable au sens de l'unité 6.

## Documents de remise

Quatre documents obligatoires, sans exception : documentation d'architecture, guide d'utilisation, guide de dépannage, documentation de maintenance.

Le cours ajoute le format de formation qui fonctionne : documentation écrite plus sessions de démonstration en direct.

Application : ces quatre documents se génèrent avec docgen à partir des données du projet. C'est un candidat direct au service 3 du catalogue, appliqué à Neotech Lab elle-même.

## Engagement client à cadrer d'avance

Le cours chiffre le temps d'engagement du client : 10 à 15 heures par semaine pendant la découverte, 5 à 8 heures pendant le développement, 8 à 12 heures pendant les tests et le lancement. Et il nomme la cause numéro un des retards : les parties prenantes non réactives.

**Réalité locale.** Une PME de Bamako ne libérera pas 15 heures par semaine. Annoncer ce chiffre fera perdre le contrat, ou masquera un retard inévitable.

Transposition retenue : annoncer un engagement réaliste, et le faire signer.

| Phase              | Annonce locale                         | Annonce européenne         |
| ------------------ | -------------------------------------- | -------------------------- |
| Découverte         | 4 à 6 heures au total, pas par semaine | 10 à 15 heures par semaine |
| Construction       | 2 à 3 heures par semaine               | 5 à 8 heures par semaine   |
| Tests et lancement | 4 à 6 heures au total                  | 8 à 12 heures par semaine  |

Un engagement non signé est un retard futur attribué à l'agence.

## Le mécanisme

`mecanismes/verifier-phase-livraison.ps1` contrôle une phase avant d'ouvrir la suivante. Chaque phase a ses éléments obligatoires, tirés du cours.

Quatre cas testés le 2026-10-31 :

| Cas                                 | Résultat                                          |
| ----------------------------------- | ------------------------------------------------- |
| Phase 1 complète, 6 éléments        | franchissable                                     |
| Phase 6 partielle, 2 éléments sur 6 | bloquée, 4 manques nommés                         |
| Phase 4 avec un élément inconnu     | avertissement, éléments valides listés, 2 manques |
| Phase 2 avec `-Lister`              | six éléments obligatoires affichés                |

Le mécanisme refuse d'inventer : un élément non reconnu est signalé, jamais ignoré en silence.

## Règles internes retenues

1. **Aucune construction sans découverte financée.** Si l'audit ne paie pas la découverte, le prix de l'audit est faux.
2. **Les accès se prennent avant, jamais après.** Un accès manquant arrête la production.
3. **Les critères de succès se signent au cadrage.** Jamais à la recette.
4. **La QA est dans le sprint.** Jamais après.
5. **Quatre documents à chaque livraison.** Architecture, utilisation, dépannage, maintenance.
6. **L'engagement client est chiffré et signé.** Heures annoncées par phase.
7. **Boucle de 48 heures sur tout signal client.**

## Limites et points à vérifier

- Les chiffres du cours (88 % sans impact, 3 fois plus de retravail, 2,5 fois plus de succès, 30-40 % de réponse aux enquêtes, 83 % de relations récupérées) proviennent d'études non vérifiées ici.
- Le volume de 100 à 1 000 exemples n'est pas calibré pour un premier projet local de petite taille.
- Aucun projet n'a encore été livré avec ce cadre : les seuils restent théoriques.
- La compression annoncée à 7-14 jours pour une offre productisée suppose une intégration propre et des accès prêts, ce qui reste à démontrer.

## Suite

Unité 9 : automatiser les opérations de l'agence elle-même.
