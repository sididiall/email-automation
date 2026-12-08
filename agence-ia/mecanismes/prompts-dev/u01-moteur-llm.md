# U01 - Moteur LLM

Declencheur : avant tout prompt code, regler le decodage.
Sortie attendue : temperature, top-p, fenetre et roles fixes.

Checklist :
- [ ] Fenetre contexte = invite + reponse ; max tokens = reponse seule
- [ ] Code : temperature 0 a 0.2 ; exploration seule au-dessus de 0.2
- [ ] Regler temperature OU top-p, jamais les deux (top-p 1.0 = desactive, top-k 0 = desactive)
- [ ] Regles metier en systeme ; requete en user ; historique renvoye chaque tour
- [ ] Noms rares et faits posterieurs au cutoff = risque hallucination eleve
- [ ] Aucune memoire inter-sessions ; savoir gele ; logique fragile a verifier
