<#
.SYNOPSIS
  Porte de securite avant mise en production d'un agent.

.DESCRIPTION
  Declencheur : un agent ou un workflow agentique est pret a passer en production
  chez un client.

  Sortie attendue : la liste des elements de securite presents et absents, puis un
  verdict franchissable ou bloquee. Un seul element manquant bloque.

  Base : unite 11 du cours agents IA. Six menaces agentiques, quatre familles de
  garde-fous, trois niveaux de supervision humaine, et le principe d'identite non
  humaine a privileges limites.

  Chaque element correspond a un controle verifiable, pas a une intention.

.PARAMETER Elements
  Elements de securite constates, separes par une virgule.

.PARAMETER Lister
  Affiche les elements attendus au lieu de verifier.

.EXAMPLE
  .\verifier-securite-agent.ps1 -Elements "menaces_cartographiees,permissions_allowlist,identite_dediee"
#>
param(
  [string[]]$Elements = @(),
  [switch]$Lister
)

$requis = [ordered]@{
  menaces_cartographiees          = 'les six menaces agentiques sont listees avec leur scenario pour ce client'
  permissions_allowlist           = 'chaque outil a une liste blanche d actions autorisees, pas un acces libre'
  identite_dediee                 = 'l agent a sa propre identite, jamais les identifiants personnels du fondateur'
  test_injection_prompt           = 'un test d injection directe et indirecte a ete execute, avec son resultat'
  politique_memoire               = 'la duree de vie et le nettoyage de la memoire persistante sont definis'
  arret_urgence                   = 'un moyen d arreter l agent immediatement existe et a ete essaye'
  garde_fou_syntaxique            = 'les formats d entree et de sortie sont valides avant usage'
  garde_fou_semantique            = 'la coherence du contenu produit est verifiee, pas seulement sa forme'
  garde_fou_comportemental        = 'le nombre d actions par minute ou par heure est borne'
  garde_fou_dynamique             = 'un comportement anormal declenche une restriction automatique'
  supervision_routine             = 'les taches routinieres s executent seules, avec journalisation complete'
  supervision_sensible            = 'les actions sensibles sont preparees puis soumises a confirmation humaine'
  supervision_haute_risque        = 'les cas ambigus ou a fort impact remontent immediatement a un humain'
  journal_decisions_lisible       = 'chaque decision est journalisee avec sa regle ou son raisonnement, en clair'
  validation_humaine_effets       = 'aucun effet externe sans validation humaine : email client, paiement, declaration'
}

if ($Lister) {
  Write-Output "Elements de securite attendus ($($requis.Count)) :"
  foreach ($k in $requis.Keys) { Write-Output "  - $k : $($requis[$k])" }
  return
}

if (-not $Elements -or $Elements.Count -eq 0) {
  throw "Aucun element fourni. Utiliser -Lister pour voir les $($requis.Count) elements attendus."
}

$fournis = @(
  foreach ($e in $Elements) {
    foreach ($morceau in ($e -split ',')) {
      $v = $morceau.Trim().ToLower()
      if ($v -ne '') { $v }
    }
  }
) | Select-Object -Unique
$inconnus = @($fournis | Where-Object { -not $requis.Contains($_) })
$manquants = @($requis.Keys | Where-Object { $fournis -notcontains $_ })

Write-Output "| Element | Statut |"
Write-Output "| --- | --- |"
foreach ($k in $requis.Keys) {
  $s = if ($fournis -contains $k) { 'present' } else { 'MANQUANT' }
  Write-Output "| $k | $s |"
}
Write-Output ""
Write-Output "Presents : $($requis.Count - $manquants.Count) sur $($requis.Count)"

if ($inconnus.Count -gt 0) {
  Write-Output "Elements non reconnus (ignores) : $($inconnus -join ', ')"
}

if ($manquants.Count -gt 0) {
  Write-Output ""
  Write-Output "MANQUES ($($manquants.Count)) :"
  foreach ($m in $manquants) { Write-Output "  - $m : $($requis[$m])" }
  Write-Output ""
  Write-Output "VERDICT : mise en production refusee. Traiter les manques avant de livrer."
} else {
  Write-Output ""
  Write-Output "VERDICT : porte franchie. Consigner dans docs/securite-agents.md et livrer."
}
