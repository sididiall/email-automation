# Revue finale — Agence d'automatisation IA Neotech Lab

Date : 2026-10-31
Ticket : `thoughts/tickets/transformation_agence-neotechlab.md`
PRD : `references/prd_agence-neotechlab.md`
Plan : `thoughts/plans/agence-neotechlab.md`
Périmètre : 12 unités de la formation NovaSavo, 4 tranches, 12 livrables, 10 mécanismes

## 1. Réconciliation avec les critères du PRD

| Critère du PRD                                                          | Verdict               | Preuve                                                                           |
| ----------------------------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------- |
| Les 12 unités ont produit chacune un livrable sur disque                | **tenu**              | `docs/01-` à `docs/12-`, 6 903 à 19 837 octets chacun                            |
| Chaque grille ou checklist est utilisable sans relire le cours          | **tenu**              | chaque livrable porte ses critères, ses seuils et ses règles internes            |
| Les artefacts tarifaires portent une valeur FCFA et une hypothèse datée | **tenu**              | `docs/03-offre.md` et `docs/04-prix.md`, parité fixe 1 EUR = 655,957 FCFA        |
| Le cadre juridique nomme l'écart avec le contexte d'exercice            | **tenu avec réserve** | `docs/05-juridique.md`, droit français conservé, accès depuis Bamako non tranché |
| Au moins 3 mécanismes exécutables testés avec sortie réelle             | **dépassé**           | 10 mécanismes, tous exécutés au moins une fois, ASCII et parse vérifiés          |

Quatre critères sur cinq tenus, un tenu avec réserve. Aucun critère manqué.

## 2. Inventaire des livrables

| Tranche | Documents                                     | Mécanismes                                                                                   |
| ------- | --------------------------------------------- | -------------------------------------------------------------------------------------------- |
| 1       | 01-qualification, 02-niche, 03-offre          | qualification.ps1, notation-niche.ps1, niches-candidates.csv                                 |
| 2       | 04-prix, 05-juridique, 06-portfolio           | chiffrer-offre.ps1, verifier-etudes-cas.ps1, etudes-de-cas.csv                               |
| 3       | 07-acquisition, 08-livraison, 09-operations   | plan-90-jours.ps1, verifier-phase-livraison.ps1, prioriser-boucles.ps1, boucles-internes.csv |
| 4       | 10-rentabilite, 11-echelle, 12-infrastructure | rentabilite.ps1, analyser-echelle.ps1, metriques-echelle.csv                                 |

Deux documents ont été réécrits en profondeur après la première version : `03-offre.md` passé de 3 à 7 services à la demande du fondateur, et `02-niche.md` corrigé après une évaluation trop grossière du secteur immobilier.

## 3. Ce qui n'est pas fait, et qui compte

### 3.1 Les entretiens terrain n'ont pas eu lieu

C'est le manque le plus lourd. Aucun prix local n'est validé par un client.

Conséquence directe : tous les montants de `docs/03-offre.md` et `docs/04-prix.md` restent des hypothèses. Ils sont marqués comme telles dans les documents, mais un prix non validé ne se présente pas à un prospect.

L'instrument existe et fonctionne : `mecanismes/guide-entretien.md`, `entretiens-terrain.csv`, `analyser-entretiens.ps1`. Il attend six entretiens, deux par segment.

### 3.2 Les trois segments ne passent pas le seuil de notation

Décision du fondateur du 2026-10-31 : cibler recrutement, comptabilité et immobilier. Scores obtenus : 16, 15 et 17, contre un seuil de 18.

La niche la mieux notée, les écoles et centres de formation privés à 18, a été écartée. Elle reste documentée et ses questions d'entretien sont conservées.

Ce n'est pas une erreur de méthode, c'est une décision assumée. Elle a un coût écrit noir sur blanc dans `02-niche.md` : moins de crédibilité perçue, donc un prix plus proche du généraliste.

### 3.3 Le portfolio est vide de références clients

`mecanismes/etudes-de-cas.csv` ne contient aucune ligne. La décision retenue est de documenter les quatre systèmes internes en exploitation comme systèmes construits, jamais comme missions clients. C'est plus faible qu'une référence, et le document le dit.

### 3.4 Les métriques d'échelle n'ont aucun relevé

`mecanismes/metriques-echelle.csv` est vide. Le mécanisme fonctionne mais ne peut rien prouver tant que deux relevés réels n'existent pas. Il est donc, à ce jour, un cadre sans données.

### 3.5 Le cadre juridique n'a pas été validé par un professionnel

`docs/05-juridique.md` n'est pas un avis juridique, et le doc le précise. Deux points restent ouverts :

- le statut juridique n'est pas tranché entre structure malienne et structure française ;
- l'accès aux données depuis Bamako constitue un transfert au sens des lignes directrices EDPB, et les mesures compensatoires ne sont pas définies.

## 4. Faits vérifiés pendant le projet

| Fait                                          | Méthode                                                                          | Conséquence                                                       |
| --------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Le VPS est hébergé en France                  | `ssh vps-ntl` puis `ipinfo.io` : `FR`, `AS47583 Hostinger International Limited` | argument d'avant-vente réel sur la localisation des données       |
| `wa-akg` v1.6.4 existe et fonctionne          | lecture de `package.json`, `swagger.json` 207 Ko, 109+ endpoints                 | le service WhatsApp est disponible, pas à construire              |
| PowerShell 5.1 lit un `.ps1` sans BOM en ANSI | un tiret cadratin a cassé le parsing d'un script                                 | tous les scripts en ASCII strict, vérifiés par analyse syntaxique |

## 5. Résultats stratégiques qui contredisent les attentes de départ

**Le volume local est bloqué.** `rentabilite.ps1` le démontre : avec 12 heures par client et 120 heures productives, dix clients maximum, et l'objectif de 1 000 000 FCFA mensuels est inatteignable par le volume aux prix locaux.

**Un client européen rapporte environ 2,6 fois plus** qu'un client local pour un travail comparable, à 12 heures dans les deux cas.

**Sous 150 000 FCFA d'économie mensuelle chez le client, l'abonnement ne tient pas.** Les petites structures sont donc des clients à audit payant, pas à abonnement.

**Le service WhatsApp est un produit d'entrée, pas de marge.** Le prix bas de fourchette exige déjà 310 000 FCFA de pertes mensuelles chez le client.

**La seule voie compatible avec un opérateur unique** est de réduire les heures par client à revenu constant, ce qui est la définition du modèle d'infrastructure. D'où le go conditionnel de `12-infrastructure.md`.

## 6. Défauts trouvés et corrigés en cours de route

| Défaut                                                     | Détection                        | Correction                                                                      |
| ---------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------- |
| Garde-fou dupliqué en qualification niveau 3 réglementé    | relecture de la sortie du test   | journal des décisions conditionné au niveau                                     |
| Ordre des branches de recommandation inversé               | test du cas défavorable          | branches réordonnées du fondamental au dérisoire, journalisé dans REFLEXIONS.md |
| Message d'alerte marge avec « either ... either »          | relecture de la sortie           | remplacé par « soit ... soit »                                                  |
| Capacité à 100 % classée « tendue » au lieu de « saturée » | test du cas de saturation        | branches réordonnées, cas objectif égal à capacité ajouté                       |
| Tiret cadratin cassant le parsing PowerShell               | un script refusait de s'exécuter | ASCII strict sur les 10 scripts                                                 |

Cinq défauts, tous trouvés par exécution ou relecture de sortie, aucun par relecture de code seule.

## 7. Ce qui reste à faire, par ordre de priorité

1. **Six entretiens terrain**, deux par segment. Instrument prêt. Débloque la validation des prix et la révision des notes de niche.
2. **Un professionnel du droit** sur les deux points ouverts du juridique, avant le premier contrat européen.
3. **Le pilote interne** recommandé par `09-operations.md` : qualification des demandes entrantes, score 9 sur 10. Produit la première étude de cas chiffrée.
4. **Deux relevés réels** de métriques d'échelle pour rendre `analyser-echelle.ps1` opérant.
5. **Deux études de cas publiables** avant de revendiquer une spécialisation par segment.

## 8. Recommandation finale

Le projet a produit ce qu'il devait produire : un appareil de décision et de contrôle, pas un chiffre d'affaires. Les douze documents se tiennent, les dix mécanismes fonctionnent, les décisions sont datées et leurs motifs écrits.

Le risque principal n'est pas documentaire, il est commercial. Trois segments sous le seuil, des prix non validés, aucun client. Le projet peut donner une impression de maturité que la réalité commerciale ne confirme pas encore.

Le seul critère qui distinguera un travail utile d'un travail de cabinet est le suivant : dans trois mois, y a-t-il un client qui paie un retainer, et une étude de cas chiffrée qui le prouve. Si la réponse est non, les douze documents auront servi à décider plus vite, pas à vendre.

## 9. Validation

| Rôle      | Nom        | Décision  | Date |
| --------- | ---------- | --------- | ---- |
| Fondateur | Sidi Diall | à valider | —    |

## Historique des versions

| Version | Date       | Changement                                         |
| ------- | ---------- | -------------------------------------------------- |
| 1.0     | 2026-10-31 | Revue finale des 12 livrables et des 10 mécanismes |
