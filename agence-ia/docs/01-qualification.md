# U1 — Qualifier une demande client avant de devis

Source : unité 1, « Les fondamentaux de l'automatisation par IA »
Mécanisme : `mecanismes/qualification.ps1`
Statut : décision validée, mécanisme testé le 2026-10-31

## Décision retenue

Toute demande entrante est qualifiée sur trois notes avant de produire un devis. La qualification détermine le niveau technique, donc le prix et les garde-fous. Aucune demande ne part en devis sans cette étape.

La règle du cours qui fonde cette décision : l'automatisation classique exécute, l'automatisation par IA comprend et décide. Confondre les deux mène soit à payer un LLM pour faire ce qu'une règle fait mieux et moins cher, soit à confier à une règle un jugement qu'elle ne peut pas rendre.

## Grille de qualification

Trois notes, chacune de 0 à 2.

| Critère                   | 0                             | 1                            | 2                                |
| ------------------------- | ----------------------------- | ---------------------------- | -------------------------------- |
| Jugement requis           | action mécanique              | décision simple et répétable | décision complexe, contextuelle  |
| Structuration des données | texte libre, documents variés | semi-structuré               | données parfaitement structurées |
| Variabilité des cas       | cas identiques                | quelques variations          | cas imprévisibles                |

Score = jugement + (2 − structuration) + variabilité, sur 6.

| Score | Niveau | Technologie                               | Taux d'automatisation retenu |
| ----- | ------ | ----------------------------------------- | ---------------------------- |
| 0 à 1 | 1      | règles fixes, workflow standard, sans LLM | 70 %                         |
| 2 à 4 | 2      | workflow classique qui déclenche un LLM   | 50 %                         |
| 5 à 6 | 3      | agent autonome, mémoire et outils         | 35 %                         |

Le taux d'automatisation est une hypothèse de calcul, pas une promesse. Il sert à estimer un gain avant mission, puis se mesure sur quatre semaines d'exploitation.

## Cas testés le 2026-10-31

Trois cas réels de l'activité Neotech Lab, exécutés avec le mécanisme.

| Cas                                  | Notes     | Score | Niveau | Gain estimé       |
| ------------------------------------ | --------- | ----- | ------ | ----------------- |
| Synchro formulaire vers CRM          | 0 / 2 / 0 | 0     | 1      | 7 h par semaine   |
| Tri des emails entrants              | 1 / 0 / 1 | 4     | 2      | 10 h par semaine  |
| Veille concurrentielle avec synthèse | 2 / 0 / 2 | 6     | 3      | 3,5 h par semaine |

Le cas 3 est passé en secteur réglementé pour vérifier les garde-fous. Sortie obtenue : journal des décisions de l'agent, validation humaine avant effet externe, plafond d'itérations et escalade, contrôle par échantillon, gestion des exceptions. Cinq garde-fous, sans doublon après correction.

Observation utile : le cas 3 rapporte moins d'heures que les deux autres malgré une complexité supérieure. C'est normal et il faut le dire au client. Un agent autonome automatise moins fortement un travail de jugement. Le vendre comme une machine à supprimer des heures serait une surpromesse.

## Plateforme

n8n reste la plateforme par défaut. Trois raisons : elle est déjà en place chez Neotech Lab, elle supporte les nœuds AI Agent avec mémoire et le protocole MCP, et elle évite d'exposer des données clients à un service tiers.

Le cours recommande Make ou Zapier pour les profils non techniques. Cette recommandation s'applique dans un seul cas : un client qui veut maintenir seul un workflow de niveau 1, sans donnée sensible. Dans tous les autres cas, la maintenance reste chez Neotech Lab, donc n8n.

| Situation                                        | Plateforme                |
| ------------------------------------------------ | ------------------------- |
| Niveau 2 ou 3                                    | n8n, sans exception       |
| Niveau 1 avec données sensibles                  | n8n                       |
| Niveau 1, client autonome, données non sensibles | Make ou Zapier acceptable |
| Client déjà équipé Microsoft 365                 | Power Automate à évaluer  |

## Les 5 étapes, transposées en process Neotech Lab

| Étape du cours            | Application Neotech Lab                                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 1. Identifier la tâche    | le client décrit une douleur, pas une tâche. Je reformule en tâche automatisable et je la note avec la grille |
| 2. Choisir la plateforme  | n8n par défaut, sauf cas de niveau 1 client autonome                                                          |
| 3. Connecter un LLM       | modèle choisi selon la sensibilité des données, jamais de donnée client vers un outil hors registre           |
| 4. Configurer le workflow | workflow classique qui déclenche l'IA au bon moment, pas d'IA partout                                         |
| 5. Tester et itérer       | mesure sur 4 semaines : heures gagnées et taux d'utilisation des sorties                                      |

## Règles internes issues des erreurs fréquentes du cours

1. **Cartographier avant de construire.** Aucun workflow n'est construit sans avoir listé ses étapes et ses exceptions. Une demande sans cartographie repart en cadrage.
2. **Réserver l'IA au jugement.** Une tâche mécanique se traite par une règle. Proposer un LLM sur une tâche mécanique est un surcoût déguisé en modernité.
3. **Prévoir l'échec.** Chaque workflow livré contient une notification, une reprise ou une validation humaine en cas d'erreur. Un workflow sans chemin d'échec n'est pas livrable.

## Ce que je ne retiens pas du cours

Le cours présente la RPA comme la solution la plus répandue en Europe, avec un retour sur investissement en moins de 12 mois. Ce chiffre vient du marché européen et ne s'applique pas au marché malien sans vérification. Je le garde comme ordre de grandeur à citer avec prudence, jamais comme engagement.

Le cours cite aussi n8n comme nécessitant une certaine expertise technique. C'est exact, et c'est un argument de vente : cette expertise est précisément ce que le client achète.

## Limites

- Le taux d'automatisation par niveau est une hypothèse de calcul, non mesurée.
- La grille ne dit rien de la faisabilité technique réelle : elle classe, elle ne valide pas.
- Un cas de niveau 3 exige une phase de cadrage plus longue, non chiffrée ici.

## Suite

Unité 2 : choisir une niche rentable et noter les marchés candidats.
