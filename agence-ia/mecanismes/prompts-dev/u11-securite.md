# U11 - Securite des prompts

Declencheur : prompt exposant donnees, outils ou sorties sensibles.
Sortie attendue : risque traite, zero secret dans le prompt.

Checklist :
- [ ] Injection = risque OWASP n1 ; distinguer instructions et donnees
- [ ] Indirecte par web mail doc plus dangereuse que directe
- [ ] Shadow AI cartographie ; PII = traitement avec DPIA si risque eleve
- [ ] AI Act 4 categories, calendrier 2025-2026 applique
- [ ] Sortie non fiable : echapper avant rendu, jamais shell ni eval, valider schema
