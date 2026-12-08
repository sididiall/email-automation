# U4 — Modèle économique et stratégie de prix

Source : unité 4, « Modèle économique et stratégie de prix »
Mécanisme : `mecanismes/chiffrer-offre.ps1`
Statut : décision retenue, mécanisme testé le 2026-10-31

## Le problème que règle cette unité

Un workflow livré continue de travailler après la facture. Il traite des documents, relance des candidats, produit des quittances. Pendant ce temps, l'agence est repartie sur autre chose. L'écart entre la valeur produite et la valeur facturée est la fuite que cette unité colmate.

## Trois modèles, trois logiques

| Modèle              | Ce qu'il vend   | Avantage                          | Inconvénient                                 |
| ------------------- | --------------- | --------------------------------- | -------------------------------------------- |
| Projet fermé        | une livraison   | facile à vendre, périmètre clair  | revenus irréguliers                          |
| Rétention mensuelle | une relation    | revenus prévisibles               | attentes à cadrer sur le périmètre inclus    |
| Partage de résultat | une performance | le client ne perçoit aucun risque | mesure difficile, accès aux métriques requis |

Le cours précise que la plupart des agences ne choisissent pas : elles combinent. Le modèle dominant est un projet initial suivi d'un retainer mensuel.

**Décision retenue : modèle combiné, projet initial plus retainer.** Le partage de résultat est écarté pour l'instant : il exige un accès permanent aux métriques du client, ce qui est irréaliste avec une PME de Bamako équipée d'un cahier et d'un téléphone.

## Un point d'exécution que le cours souligne

Le retainer se facture dès la mise en production, pas après une période d'essai. Attendre ancre l'idée que la maintenance est optionnelle.

## Unité de travail plutôt que tokens

Le cours est net : les clients n'achètent pas des tokens, ils achètent un résultat qu'ils savent déjà compter. Une équipe de support comprend les conversations gérées, une équipe d'opérations les documents traités, une équipe de vente les candidats ou leads qualifiés.

Transposé aux trois segments retenus :

| Segment                      | Unité de travail naturelle                |
| ---------------------------- | ----------------------------------------- |
| Recrutement et RH            | candidats qualifiés, entretiens planifiés |
| Comptabilité                 | pièces collectées, mois clôturés          |
| Immobilier, gestion locative | quittances émises, relances de loyer      |

Ces unités serviront à construire une tarification à l'usage une fois les premiers clients en place. Pour l'instant, elles servent à mesurer l'adoption, pas à facturer.

## Prix du marché et transposition

Le cours donne des fourchettes européennes.

| Poste                    | Référence du cours   | Équivalent FCFA     | Positionnement local proposé |
| ------------------------ | -------------------- | ------------------- | ---------------------------- |
| Consultation PME         | 500 à 2 000 €        | 328 000 à 1 312 000 | 150 000 à 500 000            |
| Chatbot personnalisé     | 1 000 à 3 000 €      | 656 000 à 1 968 000 | 400 000 à 1 200 000          |
| Rétention mensuelle      | 300 à 500 € par mois | 197 000 à 328 000   | 75 000 à 200 000             |
| Coût de stack            | 30 à 50 € par mois   | 20 000 à 33 000     | identique                    |
| Marge agence spécialisée | 40 à 80 %            | —                   | à mesurer                    |

**Statut des prix locaux : hypothèses.** Aucun entretien ne les a confirmés.

Le cours note que les prix varient selon le pays et la taille du client, et que les freelances qui débutent se situent en bas de fourchette. C'est exactement la situation de Neotech Lab : bas de fourchette au départ, remontée au fur et à mesure des références.

## Le mécanisme de chiffrage

Le principe vient du cours : le client compare le prix au coût de la personne ou du processus remplacé, jamais au temps de développement. Le calcul part donc de l'économie mensuelle du client, pas de mes heures.

Formule appliquée :

1. retainer = économie mensuelle × taux de capture, 20 % par défaut
2. projet initial = retainer × 3 mois
3. marge = (retainer − coût de stack) / retainer

Deux bornes encadrent le résultat. En bas, la marge doit atteindre la cible de 60 %. En haut, la capture ne doit pas dépasser 40 % de l'économie, sinon le client ne perçoit plus son gain.

## Cas testés le 2026-10-31

| Cas                         | Économie mensuelle | Retainer | Projet  | Marge | Verdict    |
| --------------------------- | ------------------ | -------- | ------- | ----- | ---------- |
| Secrétariat à temps partiel | 500 000 FCFA       | 100 000  | 300 000 | 70 %  | chiffrable |
| Petite structure            | 150 000 FCFA       | 30 000   | 90 000  | 0 %   | à revoir   |
| Cabinet comptable établi    | 1 500 000 FCFA     | 300 000  | 900 000 | 90 %  | chiffrable |

## Le constat qui compte pour la décision des trois secteurs

Le cas 2 échoue, et ce n'est pas un défaut du mécanisme. Avec une économie de 150 000 FCFA par mois et un coût de stack de 30 000, une capture à 20 % donne exactement le coût de l'infrastructure. La marge est nulle.

Autrement dit : **sous 150 000 FCFA d'économie mensuelle, l'abonnement ne tient pas.** Il faut alors vendre un audit payant ou une prestation ponctuelle, jamais un retainer.

Ce seuil a une conséquence directe sur les trois segments retenus. Les petites agences de recrutement et les petits cabinets comptables ont souvent une économie mensuelle inférieure à 500 000 FCFA, puisqu'ils n'emploient qu'une ou deux personnes sur ces tâches. Ils seront donc des clients à audit, pas des clients à abonnement. Le revenu récurrent viendra des structures plus grosses.

Le cas 3 montre l'inverse : à 90 % de marge, il reste de la place pour baisser la capture et gagner le client. Un cabinet à 1,5 million d'économie peut être signé à 15 % de capture au lieu de 20 % sans dégrader la marge.

## Règles internes retenues

1. **Jamais d'heure facturable.** Le cours liste comme erreur de facturer au temps passé quand l'IA réduit le temps de production. Le devis part de l'économie du client.
2. **Retainer dès la mise en production.** Pas de période d'essai gratuite.
3. **Seuil d'abonnement à 150 000 FCFA d'économie.** En dessous, audit ou ponctuel.
4. **Mesurer l'adoption, pas la feuille de temps.** Le suivi porte sur les unités de travail produites.
5. **Ne pas dépasser 40 % de capture.** Au-delà, le client ne voit plus son gain et résilie.

## Limites

- Les prix locaux sont des hypothèses, non validés par entretien.
- Le coût de stack de 30 000 FCFA est une estimation, non un relevé de facture.
- L'économie mensuelle du client est déclarée par lui au départ. Tant qu'elle n'est pas mesurée après trois mois, le calcul reste une projection.
- Le cours cite Tim Williams et l'étude de cas Known et Skeptic AI. Aucune de ces références n'a été vérifiée indépendamment ici.

## Suite

Unité 5 : cadre juridique, en conservant le droit français comme décidé.
