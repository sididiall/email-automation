# U6 — Portfolio et études de cas

Source : unité 6, « Construire un portfolio et des études de cas »
Mécanisme : `mecanismes/verifier-etudes-cas.ps1` + `mecanismes/etudes-de-cas.csv`
Statut : décision retenue, mécanisme testé le 2026-10-31

## Le principe

Un portfolio d'agence d'automatisation ne liste pas des technologies. Il montre des systèmes qui tournent. « React, Python, n8n » ne convainc personne. Un workflow qui relance des candidats et récupère deux placements convainc.

La question que pose le cours est la bonne : quand vous visitez le site d'une agence, qu'est-ce qui vous impressionne, une liste de technologies ou la démonstration d'un workflow qui fait un travail réel ?

## La situation réelle de Neotech Lab

Neotech Lab n'a aujourd'hui aucune étude de cas client publiable. C'est un fait, pas un reproche. Publier un portfolio qui laisse croire à des missions clients inexistantes serait à la fois malhonnête et fragile en entretien.

Mais le cours dit aussi : montrer des systèmes réels que vous avez construits. Neotech Lab en a.

| Système existant                  | Ce qu'il démontre                                   | Statut de preuve        |
| --------------------------------- | --------------------------------------------------- | ----------------------- |
| Twenty CRM opérationnel           | intégration CRM, modèle de données, pipeline        | système en exploitation |
| Chaîne d'e-mail automatisée       | orchestration n8n, templates, envoi contrôlé        | système en exploitation |
| Générateur de documents           | production documentaire automatisée                 | système en exploitation |
| n8n auto-hébergé sur VPS français | maîtrise de l'hébergement, souveraineté des données | système en exploitation |

Décision : le portfolio démarre sur ces quatre systèmes, présentés pour ce qu'ils sont, des systèmes construits et exploités. Ils seront remplacés par des cas clients au fur et à mesure, sans jamais mélanger les deux catégories.

C'est plus faible qu'une référence client, et il faut le dire ainsi. Un système interne prouve la capacité de construire. Il ne prouve pas la capacité de livrer chez un tiers.

## Structure d'une étude de cas

Le cours impose trois éléments, et un quatrième que j'ajoute.

| Élément             | Exigence                                                              |
| ------------------- | --------------------------------------------------------------------- |
| Problème métier     | identifié, nommé avec le vocabulaire du client, pas avec le mien      |
| Solution construite | ce qui a été bâti, et ce qui a été volontairement écarté              |
| Résultat observable | chiffré, jamais « plus rapide » ou « plus efficace »                  |
| Unité de travail    | ce qui a été produit, pour rendre le résultat mesurable et comparable |

Le quatrième élément vient de l'unité 4 : sans unité de travail, un résultat n'est pas vérifiable. « Deux jours ramenés à deux heures » est vérifiable. « Gain de productivité » ne l'est pas.

## Le mécanisme de contrôle

`verifier-etudes-cas.ps1` refuse une étude de cas non publiable et nomme ce qui manque. Cinq règles :

1. Problème et solution d'au moins 30 caractères, sinon c'est un slogan.
2. Unité de travail obligatoire.
3. Résultat contenant un chiffre.
4. Preuve obligatoire : mesure, capture, journal ou témoignage.
5. Aucune raison sociale dans la preuve, sauf accord écrit explicite.

La cinquième règle est de moi, pas du cours. Publier le nom d'un client sans accord est un risque commercial et juridique, et le document de l'unité 5 sur la conformité s'applique ici aussi.

## Cas testés le 2026-10-31

Quatre études fictives, pour vérifier le mécanisme.

| Référence | Segment      | Statut     | Manques détectés                                                       |
| --------- | ------------ | ---------- | ---------------------------------------------------------------------- |
| CAS-01    | recrutement  | publiable  | aucun                                                                  |
| CAS-02    | comptabilité | incomplète | problème et solution trop courts, résultat non chiffré, preuve absente |
| CAS-03    | immobilier   | publiable  | aucun                                                                  |
| CAS-04    | inconnu      | incomplète | segment inconnu, raison sociale dans la preuve                         |

Sur fichier vide, le mécanisme produit l'alternative honnête : documenter les systèmes internes plutôt que de forcer un portfolio orienté client.

## Ce qu'il faut montrer de la stack, et ce qu'il faut taire

Le cours liste React, Next.js, Vercel, Docker, Python, n8n, modèles d'IA. C'est la stack d'une agence web moderne, pas nécessairement la vôtre.

Ce qui prouve la spécialisation chez Neotech Lab :

| À montrer               | Pourquoi                                                   |
| ----------------------- | ---------------------------------------------------------- |
| n8n auto-hébergé        | ancre dans l'automatisation, pas dans le développement web |
| génération de documents | différenciant réel, rare chez les concurrents              |
| hébergement en France   | argument de conformité, vérifié                            |
| intégration CRM         | prouve la capacité à brancher des systèmes entre eux       |

| À taire                      | Pourquoi                          |
| ---------------------------- | --------------------------------- |
| listes de frameworks         | ne distingue de personne          |
| outils généralistes          | dilue la spécialisation           |
| nombre d'années d'expérience | n'est pas une preuve de livraison |

Le cours listé comme erreur de présenter la stack comme une fin en soi. Elle est une preuve d'intégration, rien de plus.

## Sur les modèles de site et les outils

Le cours détaille des modèles Framer, gratuits et payants, ainsi que Portfely pour une mise en ligne en cinq minutes.

**Décision : ne rien acheter maintenant.** Le blocage n'est pas le design, c'est le contenu. Un modèle à 129 dollars habillé de zéro étude de cas publiable ne convertira pas mieux qu'une page simple. L'ordre correct est : produire deux études de cas publiables, puis choisir un support.

Si un support est nécessaire avant, un modèle gratuit suffit. Le cours lui-même recommande cette progression : gratuit d'abord, premium après le premier client.

## Règles internes retenues

1. **Aucune étude de cas sans chiffre.** Le mécanisme le vérifie mécaniquement, pas par discipline personnelle.
2. **Ne jamais présenter un système interne comme une mission client.** La distinction doit être explicite sur le portfolio.
3. **Anonymiser par défaut.** Nom du client seulement avec accord écrit.
4. **Une étude par segment visé** avant de revendiquer une spécialisation sectorielle.
5. **Le contenu avant le design.** Pas de dépense de template tant que deux cas ne sont pas publiables.

## Limites

- Les quatre cas testés sont fictifs. Aucun cas réel n'existe à ce jour.
- Le mécanisme vérifie la forme, pas la véracité. Un chiffre inventé passerait le contrôle.
- Le cours cite des modèles Framer avec leurs prix. Ces prix et la disponibilité des modèles n'ont pas été vérifiés, ils datent de la rédaction du cours.
- L'état actuel du site `neotechlab.tech` n'a pas été examiné dans ce travail.

## Suite

Unité 7 : acquérir les premiers clients.
