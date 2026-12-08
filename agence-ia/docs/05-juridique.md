# U5 — Cadre juridique applicable

Source : unité 5, « Cadre juridique et administratif »
Décision de cadrage du 2026-10-31 : conserver le cadre français
Statut : document de travail, **pas un avis juridique**

## Pourquoi ce document existe

Une violation du RGPD expose à 4 % du chiffre d'affaires mondial ou 20 millions d'euros, le montant le plus élevé étant retenu. Une infraction à l'AI Act monte à 6 % du chiffre d'affaires. Ces chiffres viennent du cours et correspondent aux plafonds réglementaires connus.

Neotech Lab traite des données de personnes résidant en France dès le premier client européen. Ce n'est donc pas un sujet à traiter plus tard.

## Fait vérifié qui commande l'analyse

J'ai vérifié la localisation du serveur qui héberge n8n et les automatisations.

| Élément     | Valeur constatée                                                                 |
| ----------- | -------------------------------------------------------------------------------- |
| Pays du VPS | France                                                                           |
| Hébergeur   | Hostinger International Limited, AS47583                                         |
| Commande    | `ssh vps-ntl "curl -s https://ipinfo.io/country; curl -s https://ipinfo.io/org"` |

Conséquence directe : les données traitées par les workflows **restent hébergées dans l'Union européenne**. Il n'y a donc pas de transfert vers un pays tiers du fait de l'hébergement. C'est un point favorable et il faut le dire au client, parce qu'il fait tomber l'objection la plus fréquente.

## Le point juridique qui reste ouvert

Neotech Lab est établi au Mali et le fondateur accède aux données depuis Bamako. Les lignes directrices du comité européen de la protection des données sur les transferts considèrent l'accès à distance depuis un pays tiers comme un transfert, même quand les données restent stockées dans l'UE.

Si cette lecture s'applique, il faut :

1. des clauses contractuelles types entre le client français et Neotech Lab ;
2. une analyse d'impact du transfert ;
3. documenter les mesures compensatoires : chiffrement au repos, accès nominatif, journalisation, pas de copie locale des données.

**Ce point doit être confirmé par un professionnel avant signature du premier contrat européen.** Je ne le tranche pas.

## Chaîne des responsabilités

| Acteur          | Rôle RGPD                 | Obligations principales                                         |
| --------------- | ------------------------- | --------------------------------------------------------------- |
| Client français | responsable de traitement | base légale, information des personnes, DPIA si nécessaire      |
| Neotech Lab     | sous-traitant             | instructions documentées, sécurité, confidentialité, assistance |
| Hostinger       | sous-traitant ultérieur   | hébergement, mesures de sécurité, localisation UE               |

Un contrat de sous-traitance conforme aux clauses types de la CNIL est nécessaire entre le client et Neotech Lab. Neotech Lab doit répercuter les mêmes obligations sur Hostinger via son contrat d'hébergement.

## Statut juridique

Le cours détaille le choix français : micro-entreprise, entreprise individuelle, SASU, SAS, EURL, SARL. Quatre critères orientent : nature de l'activité, mode de rémunération, protection du patrimoine personnel, tolérance à la gestion administrative.

Les ordres de grandeur cités par le cours, à vérifier chaque année car ils évoluent :

| Élément                             | Référence du cours                             |
| ----------------------------------- | ---------------------------------------------- |
| Impôt sur les sociétés              | 25 % en 2026                                   |
| Cotisations travailleur non salarié | environ 45 % hors micro-entreprise             |
| Cotisations assimilé salarié        | environ 82 %, protection étendue               |
| Associés en SARL                    | 100 maximum, clause d'agrément                 |
| SAS                                 | liberté statutaire, statuts à rédiger finement |

**Décision non prise, et c'est volontaire.** Le choix dépend d'un arbitrage que je ne peux pas faire : facturer depuis une structure malienne vers la France en export de services, ou créer une structure française. Chaque option a des conséquences fiscales et sociales opposées.

Ce que je peux affirmer : **le RGPD s'applique dans les deux cas**, dès lors que les données concernent des résidents européens. Le statut ne dispense de rien.

Les trois erreurs listées par le cours sont retenues comme règles :

1. Ne pas choisir un statut sur le seul critère de la simplicité administrative.
2. Ne pas confondre régime fiscal et régime social : un statut peut être bon sur l'un et mauvais sur l'autre.
3. Vérifier que l'activité d'automatisation IA est compatible avec la forme choisie avant de l'ouvrir.

Le volet américain du cours, LLC et S-Corp, ne concerne pas Neotech Lab. Il est écarté.

## AI Act : ce qui s'applique réellement

Le calendrier du cours :

| Date           | Obligation                                                                                   |
| -------------- | -------------------------------------------------------------------------------------------- |
| 13 juin 2024   | adoption du règlement                                                                        |
| 2 février 2025 | interdiction des pratiques : deepfakes non marqués, scoring social, manipulation subliminale |
| 12 août 2025   | transparence pour les modèles d'IA à usage général                                           |
| août 2026      | documentation obligatoire pour les systèmes à haut risque                                    |

La distinction qui compte pour Neotech Lab est celle entre fournisseur et déployeur.

- **Fournisseur** : celui qui met le système d'IA sur le marché. Ce n'est pas le rôle de Neotech Lab, qui assemble des briques existantes.
- **Déployeur** : celui qui utilise le système. C'est le rôle du client, et Neotech Lab l'assiste.

Sauf exception : un système que Neotech Lab mettrait sur le marché sous sa propre marque le ferait devenir fournisseur, avec les obligations lourdes correspondantes. C'est un argument pour rester intégrateur.

Les cas d'usage des trois segments retenus, relances et documents récurrents, ne relèvent pas des systèmes à haut risque au sens du cours. Une décision de crédit automatisée ou un rejet automatique de remboursement en relèveraient. Ce n'est pas le périmètre.

## La règle absolue sur les décisions automatisées

L'article 22 du RGPD interdit les décisions entièrement automatisées produisant des effets juridiques significatifs sans implication humaine. Le cours l'illustre par un cas concret : un agent qui rejette des demandes de remboursement sans intervention humaine.

**Règle interne : aucune décision à effet juridique ne sort d'un workflow sans validation humaine.** Cela concerne le rejet d'un candidat en recrutement, le refus d'un remboursement, la résiliation d'un contrat. La validation humaine n'est pas une option de confort, c'est une obligation.

## Contrat client : les clauses à ne pas oublier

Le cours cite une douzaine de clauses issues des modèles récents. Les plus critiques pour Neotech Lab, classées par risque :

| Clause                                 | Pourquoi elle est critique ici                                                               |
| -------------------------------------- | -------------------------------------------------------------------------------------------- |
| Objet et définitions                   | préciser « système d'IA », « sorties », « déployeur », « fournisseur » au sens de l'AI Act   |
| Rôles et responsabilités               | écrire noir sur blanc que le client est responsable de traitement, Neotech Lab sous-traitant |
| Conformité RGPD                        | base légale côté client, clauses types CNIL, coopération aux audits                          |
| Localisation des données               | indiquer l'hébergement en France, et l'accès depuis le Mali                                  |
| Gouvernance des données d'entraînement | Neotech Lab n'entraîne pas de modèle sur les données du client, l'écrire                     |
| Propriété intellectuelle et sorties    | qui possède le code, qui possède les documents générés                                       |
| Transparence et étiquetage             | informer les utilisateurs finaux quand une réponse est générée par IA                        |
| Responsabilité                         | plafond équilibré, jamais une responsabilité illimitée                                       |
| Sécurité                               | chiffrement, contrôle d'accès, journalisation                                                |
| Performance et SLA                     | engagement de disponibilité et délai de correction                                           |

Le cours compare deux logiques de propriété intellectuelle, et c'est une décision commerciale autant que juridique :

| Option                        | Effet                                                     |
| ----------------------------- | --------------------------------------------------------- |
| Cession des droits            | le client devient propriétaire des développements livrés  |
| Licence d'utilisation limitée | Neotech Lab conserve le socle et accorde un droit d'usage |

**Recommandation :** licence d'utilisation limitée avec cession des seuls livrables spécifiques au client. Cela permet de réutiliser le socle entre clients sans réécrire le contrat à chaque fois, et c'est cohérent avec la stratégie d'un produit unique à plusieurs entrées.

## Responsabilité quand un agent cause un préjudice

Le cours est clair : les agents IA n'ont pas de statut juridique propre. La responsabilité rejaillit sur les personnes et entités derrière eux. Une loi californienne récente interdit même à un défendeur d'invoquer l'autonomie de l'IA pour s'exonérer.

Conséquence pratique : la gouvernance se construit dès la conception, pas après un litige. Quatre éléments à intégrer dans chaque workflow :

1. limites d'autorité explicites, ce que l'agent ne peut pas faire ;
2. supervision humaine sur les décisions à effet ;
3. journal des décisions, conservé et consultable ;
4. contrôles de sécurité sur les entrées.

Ces quatre éléments recoupent exactement les garde-fous que produit `mecanismes/qualification.ps1`. La qualification technique et l'exigence juridique convergent.

## Règles internes retenues

1. **Aucune décision à effet juridique sans validation humaine.** Article 22 RGPD.
2. **Cartographier le trajet de chaque donnée avant tout nouvel outil.** D'où elle vient, pourquoi, qui y accède, combien de temps.
3. **Héberger en UE par défaut.** Le VPS français est un atout commercial, il doit être mentionné dans les propositions.
4. **Rester intégrateur, pas fournisseur de système d'IA.** Cela évite les obligations lourdes de l'AI Act.
5. **Licence d'utilisation limitée sur le socle, cession sur le spécifique.**
6. **Contrat de sous-traitance avant le premier euro encaissé**, jamais après.

## Limites de ce document

- Ce n'est pas un avis juridique. Les points marqués à confirmer exigent un professionnel.
- Les taux fiscaux et sociaux cités viennent du cours et datent de sa rédaction. Ils doivent être revérifiés.
- L'analyse du transfert par accès à distance doit être validée par un juriste spécialisé en protection des données.
- Le calendrier de l'AI Act est celui du cours. Il n'a pas été revérifié auprès d'une source officielle dans ce document.
- Le point le plus incertain reste le statut juridique à adopter, volontairement laissé ouvert.

## Suite

Unité 6 : portfolio et études de cas.
