# U7 — Acquérir les premiers clients

Source : unité 7, « Acquérir ses premiers clients »
Mécanisme : `mecanismes/plan-90-jours.ps1`
Statut : décisions retenues, canal d'acquisition transposé au contexte réel

## Décision centrale

Le modèle agence est retenu comme voie d'acquisition, pas le modèle logiciel. Le cours donne l'argument : une agence assemble des briques éprouvées, les adapte à un cas d'usage, facture la mise en place et l'exploitation, et encaisse en quelques semaines. Un SaaS propriétaire demande du temps, du capital et un cycle de maturation long.

Neotech Lab est déjà dans cette situation : les briques existent. Il ne manque pas de produit, il manque des clients. Construire un SaaS maintenant serait l'erreur exacte que l'unité décrit.

## La porte d'entrée est déjà définie

Le cours présente les trois étages d'offre : audit, setup, récurrence. C'est exactement l'architecture retenue à l'unité 3 pour Neotech Lab.

Conséquence pratique : l'audit n'est pas un produit secondaire, c'est le mécanisme d'acquisition. Il transforme un prospect tiède en client payant à faible risque, puis ouvre l'implémentation.

| Étage      | Rôle commercial                                     | Statut Neotech Lab                                      |
| ---------- | --------------------------------------------------- | ------------------------------------------------------- |
| Audit      | porte d'entrée, risque faible, démontre l'expertise | à vendre en priorité, prix local 150 000 à 400 000 FCFA |
| Setup      | cœur de la valeur, périmètre défini                 | catalogue de 7 services                                 |
| Récurrence | revenu prévisible                                   | abonnement, seuil 150 000 FCFA d'économie client        |

## Transposition du marketing de contenu

C'est ici que le cours demande le plus d'adaptation, et je dois être franc sur l'écart.

**Ce que le cours recommande.** Un blog WordPress optimisé, des outils SEO payants (Ahrefs, SEMrush), une newsletter Mailchimp, une diffusion automatisée Buffer ou Hootsuite. Six étapes : buyers persona, optimisation du blog, contenus à valeur ajoutée, appel à l'action, diffusion, collaboration avec le commercial.

**Pourquoi cela ne s'applique pas tel quel au marché local.** Le marketing de contenu repose sur une hypothèse : des prospects qui tapent une requête dans un moteur de recherche. Ce volume de recherche n'existe pas pour « automatisation pour cabinets comptables à Bamako ». Produire des articles pour un canal sans trafic serait du temps perdu pour un opérateur seul.

**Ce qui reste valable.** La définition du lead qualifié : projet défini, budget alloué, volonté de réussite. Et le constat que 95 à 99 % des visiteurs ne deviennent pas clients immédiatement, donc qu'il faut un mécanisme de capture.

**Transposition retenue, par marché.**

| Marché            | Canal principal               | Canal secondaire        | Contenu utile                            |
| ----------------- | ----------------------------- | ----------------------- | ---------------------------------------- |
| Bamako, local     | prospection directe et réseau | WhatsApp professionnel  | audit offert comme premier rendez-vous   |
| Europe à distance | LinkedIn                      | articles de fond ciblés | études de cas chiffrées, pas de blog SEO |

**Conséquence sur la stack.** Pas d'abonnement Ahrefs ou SEMrush au démarrage. Le coût de ces outils dépasse la marge d'un premier contrat local. Alternatives gratuites suffisantes pour commencer : Google Search Console pour les requêtes réelles, LinkedIn pour la visibilité, le site existant comme vitrine.

Je marque cela comme recommandation, pas comme vérité du cours : si le marché européen devient prioritaire, l'outillage SEO redevient pertinent.

## Filtre de qualification d'un lead

Trois critères, repris du cours et applicables sans outil.

| Critère             | Question à poser                         | Signal négatif                      |
| ------------------- | ---------------------------------------- | ----------------------------------- |
| Projet défini       | que voulez-vous obtenir, et pour quand ? | « on verra », « on explore »        |
| Budget alloué       | avez-vous prévu un budget cette année ?  | « il faudrait que ce soit gratuit » |
| Volonté de réussite | qui portera le projet chez vous ?        | aucun interlocuteur nommé           |

Un lead qui échoue sur deux critères n'est pas un prospect, c'est une conversation. Il part en suivi long, pas en devis.

## Les 90 premiers jours

Structure du cours, quatre phases.

| Phase                  | Semaines | Contenu du cours                                                 |
| ---------------------- | -------- | ---------------------------------------------------------------- |
| Onboarding et accès    | 1-2      | accès site, outils, comptes, historique, interlocuteur unique    |
| Audit et plan d'action | 3-4      | feuille de route priorisée, objectif chiffré par trimestre       |
| Premiers chantiers     | mois 2   | fondations et quick wins visibles                                |
| Premier bilan chiffré  | mois 3   | tendance de productivité, tenue du planning, qualité de relation |

Le cours insiste sur un point que je reprends intégralement : chaque semaine perdue à courir après un accès est une semaine facturée sans production. C'est le piège numéro un pour un opérateur seul, parce qu'il ne peut pas imputer ce temps à quelqu'un d'autre.

## Alignement avec les sprints de 2 semaines

Neotech Lab travaille déjà en sprints de 2 semaines avec cadrage en 48 h. Les 90 jours s'y emboîtent sans changer la méthode.

| Phase du cours         | Équivalent sprint Neotech Lab                 |
| ---------------------- | --------------------------------------------- |
| Onboarding et accès    | sprint 0, précédé du cadrage 48 h             |
| Audit et plan d'action | fin du sprint 1, avec livrable écrit          |
| Premiers chantiers     | sprints 2 et 3                                |
| Premier bilan chiffré  | sprint 4, avec revue et décision de poursuite |

Six sprints environ couvrent 90 jours. La revue de périmètre tombe au sprint 4, le point de sortie au sprint 5 ou 6.

## Quick wins et fondations

Le cours pose l'équilibre : les fondations paient dans six mois, les quick wins rassurent dans trois semaines. Tout en long terme fait douter le client ; des quick wins seuls ne créent rien de durable.

Application concrète par segment, avec la promesse transverse retenue à l'unité 3.

| Segment           | Quick win, 3 semaines                         | Fondation, 6 mois                                      |
| ----------------- | --------------------------------------------- | ------------------------------------------------------ |
| Recrutement et RH | relance automatique des candidats sans retour | socle de suivi des candidatures dans Twenty            |
| Comptabilité      | relance des pièces manquantes                 | collecte et classement mensuel automatisés             |
| Immobilier        | réponse immédiate aux demandes entrantes      | quittances et états des lieux produits automatiquement |

## Le mécanisme

`mecanismes/plan-90-jours.ps1` produit le calendrier daté des quatre phases, la liste des six accès à obtenir avec leur état, un verdict sur l'équilibre quick win / fondation, et les deux portes de décision.

Trois cas testés le 2026-10-31 :

| Cas                                | Résultat                                                        |
| ---------------------------------- | --------------------------------------------------------------- |
| Accès complets, équilibre respecté | calendrier complet, aucune alerte                               |
| Accès partiels, aucun quick win    | alerte sur 5 accès manquants, alerte sur l'absence de quick win |
| Date au mauvais format             | refus explicite, format attendu rappelé                         |

Un défaut corrigé au passage : PowerShell 5.1 lit un script sans BOM en ANSI, ce qui casse le parsing sur un tiret cadratin. Tous les scripts du projet sont désormais en ASCII strict.

## Règles internes retenues

1. **L'audit est le produit d'entrée.** Aucun prospect ne reçoit de devis d'implémentation sans audit préalable.
2. **Un lead sans budget n'est pas un lead.** Il part en suivi long, jamais en devis.
3. **Aucune production sans les six accès.** Le plan ne démarre pas tant qu'un accès manque.
4. **Un quick win dans les trois semaines.** Aucune mission ne démarre sans un gain visible à trois semaines.
5. **Pas d'abonnement SEO au démarrage.** Google Search Console et LinkedIn suffisent tant que le marché local domine.
6. **Revue de périmètre avant la fin.** Au sprint 4, pas au jour 90.

## Limites et points à vérifier

- Le volume de recherche local pour les requêtes d'automatisation n'est pas mesuré. Mon affirmation selon laquelle il est négligeable est une hypothèse, pas un relevé.
- Les chiffres du cours (85 % des entreprises utilisent du contenu, 95 à 99 % de visiteurs non convertis) proviennent d'études non vérifiées ici.
- La référence à l'agence Markentive pour la définition du lead est citée de seconde main.
- Aucun lead réel n'a encore été qualifié avec le filtre proposé.

## Suite

Unité 8 : livrer des projets d'automatisation, cadre en sept phases.
