# Guide d'entretien terrain — recrutement, comptabilité, immobilier

Objectif : valider ou invalider les trois hypothèses qui bloquent la tranche 2.
Mécanisme associé : `entretiens-terrain.csv` pour la saisie, `analyser-entretiens.ps1` pour le verdict.
Durée cible par entretien : 20 à 25 minutes.
Nombre minimal : 6 entretiens, soit 2 par segment retenu.

Trois segments sont concernés depuis la décision du 2026-10-31 : recrutement et cabinets RH, comptabilité, immobilier local en gestion locative et promotion. Les écoles et centres de formation restent un quatrième candidat, non retenu à ce stade, et la section qui les concerne est conservée pour un usage ultérieur.

Le corps du guide est commun aux trois. Les sections finales donnent les questions propres à chaque segment, à substituer aux questions 8 et 9.

## Ce que l'entretien doit trancher

Trois hypothèses, aujourd'hui non vérifiées.

| Hypothèse                                              | Ce qui la valide                                                             | Ce qui l'invalide                                                    |
| ------------------------------------------------------ | ---------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| La douleur est répétitive, quantifiable et mal résolue | fréquence quotidienne ou hebdomadaire, coût chiffrable, aucun outil en place | douleur annuelle, coût impossible à estimer, outil déjà satisfaisant |
| Le pouvoir de dépense existe                           | l'établissement paie déjà un prestataire numérique ou un logiciel            | aucun budget numérique récurrent                                     |
| Le décideur est joignable directement                  | le directeur décide seul ou influence la décision                            | décision par un groupe ou un siège à l'étranger                      |

Le guide ne cherche pas à vendre. Il cherche le vocabulaire exact et les faits. Vendre pendant l'entretien fausserait les réponses.

## Déroulé

### A. Contexte, 3 minutes

**1. Comment se déroulent les inscriptions chez vous, de la première demande jusqu'à l'élève assis en classe ?**

Notez les étapes dans l'ordre, avec les outils cités. C'est votre cartographie gratuite.
Signe à retenir : s'il cite WhatsApp, un cahier, des appels, il n'y a pas de système.

**2. Combien de demandes recevez-vous par mois, et combien d'inscriptions aboutissent ?**

Notez les deux chiffres. L'écart entre les deux est le coût d'opportunité.

### B. La douleur, 8 minutes

**3. Sur ce parcours, quelle est la partie qui vous coûte le plus de temps ou d'argent ?**

Question ouverte. Laissez parler sans interrompre. C'est ici que sort le vrai problème, souvent différent de celui qu'on imaginait.

**4. Combien de fois par semaine cette situation se produit-elle ?**

Réponse attendue : un nombre. Si la réponse est « rarement » ou « une fois par an », la douleur n'est pas assez répétitive pour un abonnement.

**5. Que se passe-t-il quand une demande n'est pas traitée à temps ?**

Cherche l'effet réel : élève perdu, parent mécontent, remboursement, mauvaise réputation. Si l'effet est nul, la douleur n'est pas coûteuse.

**6. Aujourd'hui, comment gérez-vous cette partie ?**

Trois réponses possibles et leur sens :

- travail manuel d'un employé : douleur mal résolue, coût mesurable
- prestataire externe ou logiciel existant : budget déjà engagé, donc pouvoir de dépense prouvé
- rien, on subit : douleur forte mais budget peut-être absent

**7. Avez-vous déjà essayé de régler ce problème ? Qu'est-ce qui a échoué ?**

Cette question révèle les solutions déjà rejetées. Elle évite de proposer ce qui a déjà déçu.

### C. Quantification, 6 minutes

**8. Si vous estimez le temps passé par semaine sur cette partie, cela représente combien d'heures, et pour quelqu'un payé combien ?**

Demandez un chiffre même approximatif. Un coût en FCFA rend la douleur quantifiable, donc vendable.

**9. Combien vous coûte une inscription perdue, en moyenne ?**

C'est le chiffre qui portera votre argument de vente. Une inscription perdue vaut la scolarité annuelle non perçue.

### D. Budget et décision, 5 minutes

**10. Payez-vous déjà un prestataire ou un logiciel pour la gestion, le site, la communication ? Lequel, et combien par mois ?**

C'est le test de pouvoir de dépense. Une réponse à zéro n'est pas éliminatoire mais rend le niveau 1 audit indispensable avant tout engagement.

**11. Qui décide d'un investissement numérique dans l'établissement ?**

Notez le rôle exact. Si c'est le directeur, l'accès est direct. Si c'est un conseil ou un propriétaire à l'étranger, le cycle sera long.

### E. Clôture, 2 minutes

**12. Si une solution supprimait cette partie du travail, qu'est-ce que votre équipe ferait du temps libéré ?**

Réponse utile pour l'argumentaire, et test indirect de la valeur perçue. Si la réponse est vague, la douleur n'est pas si forte.

## Ce qu'il faut noter mot pour mot

Le cours insiste sur un point : le vocabulaire exact du client sert à rédiger un pitch qui sonne juste. Notez les expressions brutes, pas une reformulation.

Exemples d'expressions à conserver telles quelles : « les dossiers traînent », « les parents relancent », « on perd des inscrits en septembre », « le cahier de caisse ».

## Après les entretiens

1. Saisir chaque entretien dans `entretiens-terrain.csv`.
2. Lancer `analyser-entretiens.ps1 -Path entretiens-terrain.csv`.
3. Lire le verdict par hypothèse.
4. Réviser les notes de la niche dans `docs/02-niche.md` si les faits contredisent l'hypothèse.
5. Ajuster les prix locaux de `docs/03-offre.md`.

Aucune note ne se révise sans fait consigné. Une impression d'entretien n'est pas une donnée.

## Points de vigilance

- Ne pas orienter les réponses en citant une solution avant la question 12.
- Ne pas demander « voulez-vous automatiser ? » : la réponse est toujours oui par politesse, elle ne vaut rien.
- Ne pas promettre un prix pendant l'entretien. La grille n'est pas validée.
- Si un établissement refuse l'entretien, le remplacer, ne pas compléter par supposition.

## Variante immobilier

Les questions 1 à 7 et 10 à 12 s'appliquent telles quelles. Deux questions changent de contenu, et trois s'ajoutent.

### Questions 8 et 9 remplacées

**8 bis. Sur un mandat de gestion ou une vente, combien de temps passez-vous en administratif : relances, documents, suivi ?**

Réponse en heures par semaine et en coût. C'est l'équivalent de la question 8 pour la formation.

**9 bis. Sur l'année écoulée, combien de loyers ont été payés en retard, et combien ont été perdus ?**

Réponse attendue en nombre et en montant. Un impayé récupéré vaut le coût de plusieurs mois d'abonnement. C'est l'argument de vente le plus direct du secteur.

### Questions ajoutées

**13. Quand un prospect vous contacte pour un bien, en combien de temps lui répondez-vous ?**

Le cours cite un chiffre qui sert de levier : l'agent qui répond en cinq minutes est cent fois plus susceptible d'établir le contact que celui qui répond en trente minutes, et la plupart mettent quatre à six heures. Vérifiez si le chiffre tient chez votre interlocuteur. S'il met une demi-journée, la démonstration est immédiate.

**14. Combien de biens ou de mandats gérez-vous en ce moment ?**

Sert à dimensionner l'offre et à estimer le volume de documents récurrents. Un gestionnaire de 50 unités n'a pas le même besoin qu'un gestionnaire de 300.

**15. Qui produit les quittances, les états des lieux et les appels de loyer ? Combien de temps cela prend-il ?**

C'est la question qui valide l'avantage docgen. Si la réponse est « la comptable, deux jours par mois », l'argument de vente est chiffré sans effort.

### Ce qui change dans la grille de notation

Pour l'immobilier, la dimension « douleur » se note principalement sur les questions 8 bis, 9 bis et 13. La dimension « revenu » se note sur le nombre de mandats et le montant moyen d'une transaction, pas sur le chiffre d'affaires déclaré.

## Variantes recrutement et comptabilité

Ajoutées le 2026-10-31 après décision de viser trois secteurs. Les questions 1 à 7, 10 à 12 restent communes. Trois questions propres à chaque segment remplacent les questions 8 et 9.

### Recrutement et cabinets RH

**8 ter. Combien de candidatures recevez-vous par mois, et combien de placements aboutissent ?**

Le rapport entre les deux est le coût caché du tri manuel. Même logique que la question 2 pour la formation.

**14 ter. Combien de temps s'écoule entre la réception d'un CV et le premier entretien proposé ?**

Si la réponse dépasse la semaine, le candidat est déjà pris ailleurs. C'est l'équivalent du délai de réponse immobilier : l'argument se démontre par un chiffre, pas par une promesse.

**15 ter. Qui relance les candidats, planifie les entretiens et prépare les contrats ou promesses d'embauche ?**

Vise l'avantage docgen. Si la réponse est « la responsable, une demi-journée par dossier », l'argument est chiffré.

### Comptabilité

**8 quater. Combien de clients suivez-vous, et combien de pièces recevez-vous par mois ?**

Dimensionne le volume de collecte et de classement, donc le niveau d'automatisation pertinent.

**14 quater. Combien de relances faut-il en moyenne pour obtenir les pièces d'un client ?**

C'est la douleur centrale du métier, et la plus facile à quantifier. Un cabinet qui relance trois fois chaque client sait immédiatement de quoi on parle.

**15 quater. Combien de jours ouvrables faut-il pour clôturer un mois, et qui produit les documents récurrents ?**

Réponse en jours. Si la clôture traîne au-delà du 10 du mois suivant, la douleur est structurelle et non ponctuelle.

### Ce qui reste identique

Pour les trois segments, les tests de décision ne changent pas : fréquence quotidienne ou hebdomadaire, coût chiffrable, budget numérique déjà engagé, décideur identifié nommément. Le script `analyser-entretiens.ps1` s'applique sans modification, la colonne `structure` permettant de distinguer les segments.
