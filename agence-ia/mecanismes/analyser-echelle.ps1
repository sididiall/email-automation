<#
.SYNOPSIS
  Compare deux releves de metriques de passage a l'echelle et signale les regressions.

.DESCRIPTION
  Declencheur : la phase de monitoring est celle que le cours dit systematiquement
  sautee. Ce mecanisme la rend obligatoire en comparant le dernier releve au precedent.

  Sortie attendue : tableau par indicateur avec valeur avant, valeur apres, sens
  attendu, sens observe, et verdict global. Un indicateur degrade est nomme.

  Base : unite 11 de la formation NovaSavo, tableau de bord du passage a l'echelle.
  Six indicateurs et leur sens attendu :
    temps_onboarding_jours          doit baisser
    heures_coordination_mois        doit baisser
    retards_livraison               doit baisser
    marge_projet_pourcent           doit augmenter
    taches_manuelles_par_compte     doit baisser
    delai_reponse_client_heures     doit baisser

.PARAMETER Path
  Fichier CSV avec les colonnes date et les six indicateurs, separateur point-virgule.
  Au moins deux releves sont necessaires.

.EXAMPLE
  .\analyser-echelle.ps1 -Path .\metriques-echelle.csv
#>
param(
  [Parameter(Mandatory = $true)][string]$Path
)

if (-not (Test-Path -LiteralPath $Path)) { throw "Fichier introuvable : $Path" }

$rows = @(Import-Csv -LiteralPath $Path -Delimiter ';' -Encoding UTF8 | Where-Object { $_.date -and $_.date.Trim() -ne '' })
if ($rows.Count -eq 0) {
  Write-Output "Aucun releve saisi. Sans mesure avant et apres, le passage a l echelle n est pas verifiable."
  return
}
if ($rows.Count -lt 2) {
  Write-Output "Un seul releve present. Il en faut deux pour observer une tendance : la premiere mesure seule ne prouve rien."
  return
}

$sens = [ordered]@{
  temps_onboarding_jours      = 'baisse'
  heures_coordination_mois    = 'baisse'
  retards_livraison           = 'baisse'
  marge_projet_pourcent       = 'hausse'
  taches_manuelles_par_compte = 'baisse'
  delai_reponse_client_heures = 'baisse'
}

$sorted = @($rows | Sort-Object { [datetime]::Parse($_.date) })
$avant = $sorted[$sorted.Count - 2]
$apres = $sorted[$sorted.Count - 1]

Write-Output "Comparaison entre le $($avant.date) et le $($apres.date)"
Write-Output ""
Write-Output "| Indicateur | Avant | Apres | Sens attendu | Sens observe | Etat |"
Write-Output "| --- | --- | --- | --- | --- | --- |"

$ameliore = 0
$degrade = 0
$degradeNoms = @()

foreach ($k in $sens.Keys) {
  $va = 0.0; $vb = 0.0
  if (-not [double]::TryParse(($avant.$k -replace ',', '.'), [ref]$va)) { throw "Valeur non numerique pour '$k' au releve $($avant.date) : '$($avant.$k)'" }
  if (-not [double]::TryParse(($apres.$k -replace ',', '.'), [ref]$vb)) { throw "Valeur non numerique pour '$k' au releve $($apres.date) : '$($apres.$k)'" }

  if ($vb -eq $va) {
    $observe = 'stable'
    $etat = 'inchange'
  }
  elseif ($vb -lt $va) {
    $observe = 'baisse'
    $etat = if ($sens[$k] -eq 'baisse') { 'ameliore' } else { 'degrade' }
  }
  else {
    $observe = 'hausse'
    $etat = if ($sens[$k] -eq 'hausse') { 'ameliore' } else { 'degrade' }
  }

  if ($etat -eq 'ameliore') { $ameliore++ }
  if ($etat -eq 'degrade') { $degrade++; $degradeNoms += $k }

  Write-Output "| $k | $va | $vb | $($sens[$k]) | $observe | $etat |"
}

Write-Output ""
Write-Output "Ameliores : $ameliore sur $($sens.Count). Degrades : $degrade."

if ($degrade -eq 0) {
  Write-Output "Verdict : passage a l echelle confirme sur ce releve. Aucun indicateur ne recule."
}
else {
  Write-Output "Verdict : a corriger. Indicateurs qui reculent : $($degradeNoms -join ', ')."
  Write-Output "Ne pas augmenter le nombre de clients tant que ces indicateurs ne reviennent pas au niveau precedent."
}
