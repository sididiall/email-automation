# U04 - Few-shot

Declencheur : sortie imprecise en zero-shot sur tache repetee.
Sortie attendue : gabarit 4 blocs, 2-5 exemples.

Gabarit : 1 contexte, 2 consigne, 3 exemples etiquetes identiques, 4 nouvelle entree en suspens.

Checklist :
- [ ] Zero-shot dabord ; one-shot = gain marginal max ; few-shot = 2-5 paires
- [ ] Format coherent, diversite des cas, couverture des etiquettes
- [ ] Ordre maitrise : biais recence et primaute testes
- [ ] Budget fenetre : chaque exemple consomme des tokens
