# U06 - Sorties structurees

Declencheur : sortie destinee a du code ou un pipeline.
Sortie attendue : schema valide en code, zero reessai manuel.

Checklist :
- [ ] JSON par defaut avec champs, types et exemple dans le prompt
- [ ] XML pour hierarchie et enveloppes ; balises dehors, JSON dedans
- [ ] Markdown reserve au lecteur humain, jamais a un parseur
- [ ] Mode JSON natif ou schema-first ou tool calling ; temperature 0
- [ ] Validation Pydantic ou Zod obligatoire : JSON valide nest pas forcement correct
