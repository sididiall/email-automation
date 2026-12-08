# U12 — Offre d'infrastructure récurrente : décision go / no-go

Source : unité 12, « Stratégies avancées et vision à long terme »
Statut : décision conditionnelle, dernière unité du parcours

## Le paradoxe que l'unité pose

Une agence d'automatisation passe ses journées à automatiser les processus de ses clients. Son propre modèle économique, lui, reste souvent lié au temps passé.

C'est exactement la situation de Neotech Lab au terme de ce parcours. Le catalogue à sept services de l'unité 3 est solide, l'offre à trois niveaux est claire, mais tant que rien n'est standardisé, chaque client consomme des heures non réutilisables.

## Projet contre infrastructure

| Critère                   | Modèle projet                           | Modèle infrastructure        |
| ------------------------- | --------------------------------------- | ---------------------------- |
| Nature des revenus        | ponctuels                               | récurrents                   |
| Durée                     | courte                                  | longue                       |
| Scalabilité               | difficile, sur mesure                   | standardisée                 |
| Effet sur la valorisation | limité                                  | amélioré                     |
| Effet sur la charge       | chaque mission remet le compteur à zéro | le socle travaille sans vous |

La phrase du cours qui résume tout : vendre des workflows fragilise les revenus, posséder la couche d'automatisation les pérennise, parce que le client dépend d'un environnement structuré.

## Ce que les unités précédentes ont déjà établi

La décision de cette unité ne peut pas être prise dans le vide. Quatre contraintes ont été chiffrées plus tôt, et elles convergent.

| Source   | Contrainte établie                                                                                                                                  |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unité 10 | capacité maximale démontrée : 10 clients à 12 h par mois. Atteindre 1 000 000 FCFA/mois exige 10 à 14 clients. Le modèle par volume est donc bloqué |
| Unité 10 | un client européen rapporte environ 2,6 fois plus qu'un client local à travail comparable                                                           |
| Unité 11 | le goulot n'est pas l'acquisition mais la capacité à livrer. Standardiser avant d'automatiser                                                       |
| Unité 9  | une seule boucle interne vraiment automatisée à ce jour. La qualification des demandes entrantes est la meilleure candidate au pilote, à 9 sur 10   |

Conclusion logique : puisque le volume est bloqué, la seule voie de croissance est de réduire les heures par client tout en gardant le revenu. C'est la définition même du modèle d'infrastructure.

## Décision

**Go conditionnel.** L'offre d'infrastructure récurrente est la bonne direction, mais elle n'est pas vendable aujourd'hui.

Les trois étapes du cours, confrontées à l'état réel de Neotech Lab :

| Étape du cours                              | État réel                                                                                                  |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1. Identifier le workflow le plus répétable | fait sur le papier : qualification et réponse aux demandes entrantes. Aucun client ne l'a encore acheté    |
| 2. Standardiser la structure opérationnelle | non fait. Nommage, journalisation, permissions et intégrations ne sont pas formalisés pour un socle client |
| 3. Offrir l'accès par abonnement            | prématuré. Aucun client ne paie de retainer à ce jour                                                      |

## Les quatre conditions du go

L'offre devient vendable quand les quatre conditions sont réunies. Aucune ne se contourne.

| #   | Condition                                                              | Vérification                                                   | Outil                                       |
| --- | ---------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------- |
| 1   | un workflow standardisé, documenté, exécuté chez deux clients au moins | deux dossiers clients avec le même socle et les mêmes journaux | `verifier-phase-livraison.ps1` phases 1 à 7 |
| 2   | un indicateur mesuré avant et après sur quatre semaines                | deux relevés, aucun indicateur en régression                   | `analyser-echelle.ps1`                      |
| 3   | une marge brute d'au moins 70 % sur le retainer                        | calcul de marge avec le coût de stack réel                     | `rentabilite.ps1`                           |
| 4   | un client qui paie déjà le retainer depuis trois mois                  | trois factures encaissées                                      | `chiffrer-offre.ps1` pour le montant        |

Si une condition manque, l'offre reste en pilote. Le cours prévient d'ailleurs contre l'erreur opposée : lancer des démonstrations superficielles. Un pilote de petite taille mais mesurable vaut mieux qu'une offre annoncée sans preuve.

## Les cinq piliers, filtrés

Le cours liste cinq piliers d'une vision long terme. Trois tiennent pour un opérateur seul, deux sont hors d'atteinte aujourd'hui.

| Pilier                                                         | Verdict Neotech Lab                                                                                         |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Plateforme unifiée qui connecte stratégie, exécution et retour | partiellement en place : Twenty, n8n, docgen. Le retour client reste manuel                                 |
| Innovation continue par l'IA                                   | retenu, sous forme de veille et de pilotes, pas de R&D                                                      |
| Opérations résilientes en période de disruption                | retenu : c'est la documentation des flux qui rend l'activité résiliente, pas la technologie                 |
| Pratiques durables dans la décision quotidienne                | hors d'atteinte à ce stade. Aucune marge de manœuvre sur l'empreinte tant que l'activité n'est pas rentable |
| Empowerment des personnes                                      | retenu, sous forme de guides client qui réduisent le support                                                |

## Copilote stratégique : la posture à adopter

Le cours décrit la bascule depuis 2024 : les dirigeants de PME ne cherchent plus un prestataire qui livre des workflows, mais un sparring-partner capable de co-construire une feuille de route à 3 à 5 ans.

Les signaux faibles à repérer chez un client : questions répétées sur la viabilité business de l'IA, recherche de soutien pour une feuille de route pluriannuelle, volonté d'impliquer l'agence dans la priorisation des cas d'usage.

L'astuce du cours est directement applicable et gratuite. Lors d'un premier échange, reformuler la demande technique en question business : « quel indicateur doit bouger grâce à cette automatisation ? ». Cela installe la posture de copilote sans vendre du temps.

Règle interne retenue : cette question est posée à chaque premier rendez-vous, sans exception. Elle sert aussi de filtre, puisque le client qui ne sait pas y répondre n'a pas de douleur mesurable.

## Partenariats stratégiques

Le cours décrit des programmes d'alliance avec des commissions jusqu'à 30 %, du co-marketing et aucune contrainte de volume. L'exemple donné est le programme E-goi, une plateforme marketing.

Position honnête : le mécanisme est intéressant, aucun candidat n'est identifié à ce jour pour les trois segments de Neotech Lab. Devenir partenaire d'une plateforme n'a de sens que si les clients visés l'utilisent déjà. Aucune vérification n'a été faite sur ce point, et je n'invente pas de partenaire.

Ce qui est retenu du principe, indépendamment du partenaire : le partage de revenus sur des comptes gérés est un levier de récurrence qui ne demande pas de construire un produit.

## L'ère des agents : time-to-value

Le cours mesure la bascule : plus de la moitié des entreprises utilisant l'IA générative déploient des agents en production, 88 % des premiers adoptants rapportent un retour significatif. Ces chiffres ne sont pas vérifiés localement et ne servent pas d'argument commercial.

Ce qui est retenu est plus modeste et plus solide : les agents réduisent le temps d'implémentation, donc le délai avant que le client voie un résultat. Ce délai devient le différenciateur.

Les quatre étapes du cours pour déléguer du jugement à un agent recoupent exactement les garde-fous du mécanisme de qualification de l'unité 1 :

| Étape du cours                                                 | Garde-fou déjà produit             |
| -------------------------------------------------------------- | ---------------------------------- |
| lister les tâches à jugement simple et répétable               | `qualification.ps1`, niveau 2 et 3 |
| définir le niveau d'autonomie et les cas de reprise humaine    | plafond d'itérations et escalade   |
| prévoir un journal des décisions                               | journal des décisions de l'agent   |
| mesurer la qualité des décisions, pas seulement le temps gagné | contrôle par échantillon           |

Cette convergence n'est pas une coïncidence : elle indique que les garde-fous sont correctement dimensionnés.

## Règles internes retenues

1. **Vendre la récurrence dès le premier contrat**, même petite. Une mission sans maintenance proposée est une récurrence perdue.
2. **Poser la question business au premier rendez-vous.** Quel indicateur doit bouger.
3. **Un pilote mesurable plutôt qu'une démonstration.** Deux relevés avant d'annoncer un gain.
4. **Aucune offre d'infrastructure avant les quatre conditions.** Annoncer un abonnement sans socle standardisé serait une surpromesse.
5. **Documenter pour être résilient.** Un flux non documenté est un flux qui dépend d'une seule personne, et cette personne est moi.
6. **Ne pas copier les chiffres du cours dans un argumentaire** sans les avoir mesurés sur un cas réel.

## Limites

- Les chiffres BCG cités par le cours (croissance 1,6 fois, efficacité 2,6 fois, 48,2 % du temps sur données et technologie) ne sont pas vérifiés et ne sont pas repris comme promesse.
- Les statistiques sur les agents en production ne sont pas sourcées localement.
- Aucun partenaire stratégique n'est identifié.
- Les quatre conditions du go ne sont pas remplies à ce jour. La décision est donc une feuille de route, pas une autorisation de vendre.
- Les prix et niveaux de marge restent des hypothèses, faute d'entretiens terrain.

## Fin du parcours

Les douze unités sont traitées. Ce document clôt la tranche 4.

La suite attendue est la revue finale : réconciliation des douze livrables contre les critères de réussite du PRD, contrôle de la double grille tarifaire et du cadre juridique, puis signature de la gate de clôture.
