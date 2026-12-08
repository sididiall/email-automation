# U10 — Finances et rentabilité

Source : unité 10, « Gérer les finances et la rentabilité »
Mécanisme : `mecanismes/rentabilite.ps1`
Statut : décision retenue, chiffres locaux en hypothèse

## Le constat de départ

Le cours pose la question de façon abrupte : deux agences, l'une en projets ponctuels, l'autre avec un portefeuille de retainers. Laquelle dégage une marge ? La réponse n'a rien à voir avec la qualité technique, tout se joue dans la structure financière.

Les ordres de grandeur annoncés : 70 à 85 % de marge brute sur les retainers productisés, contre environ 5 % d'EBITDA pour les agences de communication classiques.

## Les cinq modèles de revenus

| Modèle                 | Référence du cours               | Décision Neotech Lab                                       |
| ---------------------- | -------------------------------- | ---------------------------------------------------------- |
| Projet ponctuel        | 2 000 à 150 000 €                | retenu comme porte d'entrée, jamais comme modèle principal |
| Retainer mensuel       | 3 000 à 20 000 € par mois        | retenu, c'est le moteur                                    |
| Abonnement maintenance | 20 à 30 % du coût initial par an | retenu comme variante basse                                |
| Productisation         | solution packagée                | retenu comme objectif à 12 mois                            |
| White-label            | revente par un partenaire        | écarté pour l'instant, aucun partenaire identifié          |

Le one-shot finance le présent, le retainer construit l'avenir. C'est la formule du cours et elle est juste.

## Structure de coûts, transposée

| Poste                     | Cours                      | Neotech Lab                                  |
| ------------------------- | -------------------------- | -------------------------------------------- |
| Stack technologique       | 300 à 800 € par mois       | environ 30 000 FCFA, VPS et n8n déjà amortis |
| Infrastructure récurrente | 50 à 800 € par mois        | incluse dans le VPS                          |
| Maintenance annuelle      | 10 à 20 % du coût initial  | même règle, à appliquer                      |
| Formation des équipes     | 1 200 à 2 000 € la journée | demi-journée incluse dans la mise en place   |

La stack réelle est très inférieure à la référence du cours, parce que l'hébergement est déjà en place. C'est un avantage de marge, pas une raison de baisser les prix.

**Ce que le cours corrige utilement.** Le coût du modèle d'IA n'est presque jamais le poste lourd. Un agent commercial traitant 200 leads par mois coûte 80 à 250 € d'API. Ce qui coûte, c'est le cadrage, les intégrations, la fiabilisation et les tests. Facturer au token est donc une erreur de logique : la valeur est dans le travail, pas dans la consommation.

## Ce que le mécanisme démontre

`rentabilite.ps1` calcule le MRR, la marge brute, le taux de charge en heures et le nombre de clients tenables.

Trois cas exécutés le 2026-10-31, tous avec 12 heures par client et 120 heures productives par mois.

| Cas | Retainer     | Clients | MRR     | Marge brute | Charge | Clients tenables | Verdict      |
| --- | ------------ | ------- | ------- | ----------- | ------ | ---------------- | ------------ |
| 1   | 100 000 FCFA | 5       | 500 000 | 94 %        | 50 %   | 10               | à surveiller |
| 2   | 75 000 FCFA  | 5       | 375 000 | 92 %        | 50 %   | 10               | à surveiller |
| 3   | 60 000 FCFA  | 10      | 600 000 | 95 %        | 100 %  | 10               | à surveiller |

Détail des alertes :

- Cas 1, avec un objectif de 1 000 000 FCFA : atteignable seulement à capacité pleine, 10 clients sur 10 tenables. Aucune marge de sécurité.
- Cas 2, même objectif : inatteignable. 14 clients requis contre 10 tenables.
- Cas 3 : capacité saturée, aucune heure pour prospecter, gérer l'imprévu ou prendre des congés.

## Le résultat stratégique de cette unité

**Le retainer local ne permet pas le modèle solo du cours.** Le cours dit que cinq clients à 3 000 ou 5 000 € par mois suffisent pour une structure solo. En parité, cela représente 2 à 3,3 millions de FCFA par mois et par client. Aucune PME de Bamako ne paie cela.

À l'inverse, un retainer local réaliste se situe entre 75 000 et 250 000 FCFA. Pour atteindre un million de FCFA par mois, il faudrait dix à quatorze clients. La capacité maximale démontrée est de dix, déjà à saturation.

Trois issues possibles, et une seule est confortable.

| Voie                | Principe                                                            | Limite                                             |
| ------------------- | ------------------------------------------------------------------- | -------------------------------------------------- |
| Peu de gros clients | viser les structures dont l'économie mensuelle dépasse 500 000 FCFA | ce marché est étroit à Bamako                      |
| Clients européens   | retainer de 300 à 500 € par mois, soit 197 000 à 328 000 FCFA       | prospection à distance, conformité RGPD            |
| Productisation      | réduire les heures par client pour tenir plus de monde              | demande un socle standardisé, pas encore construit |

**Le chiffre qui tranche.** Un client européen rapporte environ 2,6 fois plus qu'un client local pour un travail comparable, à 12 heures par mois dans les deux cas. Autrement dit, la même heure vendue à distance vaut 2,6 fois plus. Ce n'est pas un argument pour abandonner le local, c'est un argument pour ne pas y chercher le volume.

## Indicateurs et pilotage

Le cours est net : le ROI ne se constate pas, il se pilote. La règle d'or retenue : ne financer un agent que si un gain mesurable est identifié, en heures économisées, chiffre d'affaires supplémentaire ou coût évité.

Cycle de pilotage, conservé tel quel : identifier un gain mesurable, définir les indicateurs, suivre, justifier la valeur, renouveler ou étendre.

Ordres de grandeur du cours, à citer avec prudence car non vérifiés : rentabilisation d'un agent bien choisi en 3 à 9 mois ; traitement des emails entrants économisant 1 à 2 heures par jour pour une TPE ; relances automatisées réduisant les impayés de 20 à 30 % ; qualification de leads traitant 100 % des demandes.

**Chiffres français à ne pas reprendre comme promesse** : ROI médian de 159,8 % sur 24 mois, mesuré sur 165 projets. C'est un argument de contexte, jamais un engagement. Il en va de même pour les 70 % de déploiements devant apporter des gains tangibles dès 2026.

## Contrats de performance

Le cours annonce que les contrats évoluent vers des garanties de résultat : bonus-malus, partage de gains, clauses d'audit et de réversibilité.

**Décision : pas de bonus-malus pour l'instant.** Trois raisons. Neotech Lab n'a aucun historique permettant de calibrer un objectif crédible. Un malus sur un premier client absorberait une trésorerie qui n'a pas de coussin. Et un partage de gains exige un accès permanent aux métriques du client, déjà écarté en unité 4.

Ce qui est retenu à la place, et qui va dans le même sens sans le risque : un objectif écrit dans le contrat, mesuré à 30 et 90 jours, avec clause de sortie si l'objectif n'est pas atteint. Le client obtient une garantie de résultat observable sans que l'agence parie sa trésorerie.

Les clauses d'audit et de réversibilité, elles, sont retenues sans réserve : elles coûtent peu et rassurent.

## Devis détaillé ou forfaitaire

Le cours compare les deux sans trancher. Décision : devis détaillé par postes pour les premiers contrats.

Raison : un devis détaillé rend visible le travail de cadrage et de fiabilisation, qui est justement ce que le client sous-estime. Et en cas de dépassement, la discussion porte sur le poste concerné au lieu d'une renégociation globale.

Le forfait global deviendra pertinent quand le socle sera standardisé et que les dépassements seront prévisibles.

## Facteurs de variation des prix

Le cours mesure un écart de 1 à 50 selon cinq facteurs. Retenus comme grille de positionnement dans une fourchette : nombre d'intégrations, niveau d'autonomie de l'agent, complexité des règles métier, qualité des données fournies, fiabilité requise.

Application : un devis qui cumule six intégrations, une action critique, des règles à validation humaine et des données dispersées se situe au haut de la bande du service concerné. Un devis simple reste au bas. Deux clients ne paient donc pas le même prix pour le même service nommé, et cela doit être explicité dans le devis plutôt que découvert.

## Marché, chiffres datés

France 2025 : 18 % des entreprises utilisent au moins une technologie d'IA, contre 10 % en 2024. Les 82 % restants sont le marché potentiel. Freins déclarés : 71 % « n'en voient pas l'utilité », 54 % manque d'expertise. Chez les PME-ETI, 58 % des dirigeants considèrent l'IA comme un enjeu de survie, mais 43 % seulement ont une stratégie.

Ces chiffres sont français, datés de 2025 et non vérifiés par une source primaire dans ce document. Ils servent à cadrer un discours, pas à construire une prévision.

Trois familles de prestataires citées : freelance solo (TJM 500 à 1 200 €), agence spécialisée (TJM 800 à 1 400 €, forfait 8 000 à 80 000 €), cabinet conseil (TJM 1 800 à 4 500 €, mission minimale 100 000 €). Neotech Lab se situe dans la première famille par sa taille, dans la seconde par son catalogue.

## Règles internes retenues

1. Aucun projet sans gain mesurable identifié au cadrage. Un projet sans indicateur se requalifie ou se refuse.
2. Les indicateurs se définissent au cadrage et se suivent pendant le déploiement, jamais après.
3. Un indicateur se choisit pour le gain réel du client, pas parce qu'il est facile à mesurer.
4. Tout devis porte une ligne formation, même incluse.
5. Tout devis détaille les postes, avec les hypothèses et un scénario d'usage bas et haut.
6. Pas de bonus-malus tant qu'aucun historique n'existe. Objectif écrit et mesuré à 30 et 90 jours à la place.
7. Vérifier la capacité avant de signer : `rentabilite.ps1` avant chaque nouveau client récurrent.

## Limites

- Les 12 heures par client et 120 heures productives sont des hypothèses de modélisation, pas des mesures.
- Le retainer local de 75 000 à 250 000 FCFA reste non validé par des entretiens terrain.
- Les chiffres de marché sont français et datés de 2025, non vérifiés ici.
- Le ratio de 2,6 entre client européen et client local dépend des fourchettes retenues, qui sont des hypothèses.
- Aucune donnée réelle de facturation n'existe encore pour calibrer quoi que ce soit.

## Suite

Unité 11 : passage à l'échelle, standardisation et rôles.
