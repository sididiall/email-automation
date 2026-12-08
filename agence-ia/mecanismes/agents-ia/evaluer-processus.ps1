<#
.SYNOPSIS
  Evalue et classe des processus metier candidats a l'automatisation.

.DESCRIPTION
  Declencheur : un client ou un prospect propose plusieurs processus. Il faut
  choisir lequel automatiser d'abord, et justifier l'exclusion des autres.

  Sortie attendue : tableau markdown des processus retenus classes par score PPA,
  liste separee des processus disqualifies avec le pilier manquant nomme.

  Base : unite 2 du cours "Automatisation des processus metier avec agents IA",
  quatre piliers du processus candidat et methode PPA en cinq etapes
  (cartographie, CSF, TSF, SF, ROI).

  Quatre piliers, refus obligatoire si un seul manque :
    - repetitivite : execution au moins hebdomadaire
    - volume       : masse traitee, rapporte pour information
    - regles       : logique explicite et documentee
    - stabilite    : taux d'exceptions inferieur a 20 pour cent

  CSF, TSF et SF sont notes de 0 a 5 par le decideur humain. Le script additionne
  et tranche, il ne note pas a la place du decideur.

  ECART ASSUME AVEC LE COURS : le cours disqualifie tout processus mensuel.
  Un lot mensuel a fort volume serait donc exclu alors qu'il est rentable.
  Ici, un processus mensuel ou annuel reste recevable si son volume depasse
  200 occurrences par mois, avec un avertissement explicite.

  Les seuils de verdict (11 et 8 sur 15) sont un choix de l'auteur, pas une
  donnee du cours. A revoir apres deux ou trois projets reels.

.PARAMETER Path
  Fichier CSV, separateur point-virgule, colonnes : processus, segment,
  frequence, volume_mois, exceptions_pourcent, regles_explicites, csf, tsf, sf,
  investissement_fcfa, gain_mensuel_fcfa, note.

.EXAMPLE
  .\evaluer-processus.ps1 -Path .\processus-candidats.csv
#>
param(
  [Parameter(Mandatory = $true)][string]$Path,
  [switch]$Json
)

if (-not (Test-Path -LiteralPath $Path)) { throw "Fichier introuvable : $Path" }

$rows = @(Import-Csv -LiteralPath $Path -Delimiter ';' -Encoding UTF8 | Where-Object { $_.processus -and $_.processus.Trim() -ne '' })
if ($rows.Count -eq 0) { throw "Aucun processus dans $Path" }

function ToInt([string]$v, [string]$quoi, [string]$nom) {
  $n = 0
  $clean = ($v -replace '[^0-9]', '')
  if (-not [int]::TryParse($clean, [ref]$n)) { throw "Valeur non entiere pour '$nom' sur '$quoi' : '$v'" }
  return $n
}

$retenus = @()
$rejetes = @()

foreach ($r in $rows) {
  $nom = $r.processus.Trim()
  $freq = ($r.frequence -as [string]).ToLower().Trim()
  $vol = ToInt $r.volume_mois 'volume_mois' $nom
  $exc = ToInt $r.exceptions_pourcent 'exceptions_pourcent' $nom
  $csf = ToInt $r.csf 'csf' $nom
  $tsf = ToInt $r.tsf 'tsf' $nom
  $sf  = ToInt $r.sf  'sf'  $nom
  $inv = ToInt $r.investissement_fcfa 'investissement_fcfa' $nom
  $gain = ToInt $r.gain_mensuel_fcfa 'gain_mensuel_fcfa' $nom

  foreach ($p in @($csf, $tsf, $sf)) {
    if ($p -lt 0 -or $p -gt 5) { throw "Note hors 0-5 pour '$nom' : $p" }
  }

  $manques = @()

  $freqOk = $freq -in @('quotidienne', 'hebdomadaire')
  $avertissement = ''
  if (-not $freqOk) {
    if ($freq -in @('mensuelle', 'annuelle') -and $vol -ge 200) {
      $freqOk = $true
      $avertissement = "frequence $freq mais volume $vol : recevable par la clause de lot a fort volume"
    }
    elseif ($freq -notin @('mensuelle', 'annuelle')) {
      $manques += "frequence inconnue : '$($r.frequence)'"
    }
    else {
      $manques += "frequence $freq avec volume $vol insuffisant pour un lot"
    }
  }
  if ($exc -ge 20) { $manques += "exceptions $exc pour cent, au-dessus de la borne de 20" }
  if (($r.regles_explicites -as [string]).ToLower().Trim() -ne 'oui') { $manques += "regles non explicites" }

  if ($manques.Count -gt 0) {
    $rejetes += [pscustomobject]@{ processus = $nom; segment = $r.segment; motif = ($manques -join ' ; ') }
    continue
  }

  $ppa = $csf + $tsf + $sf
  $roi = if ($inv -gt 0) { [math]::Round((($gain * 12 - $inv) / $inv) * 100, 1) } else { 0 }

  $verdict = if ($ppa -ge 11 -and $roi -gt 0) { 'prioritaire' } elseif ($ppa -ge 8) { 'envisageable' } else { 'ecarte' }

  $retenus += [pscustomobject]@{
    processus      = $nom
    segment        = $r.segment
    frequence      = $freq
    volume         = $vol
    exceptions     = $exc
    csf            = $csf
    tsf            = $tsf
    sf             = $sf
    ppa            = $ppa
    roi_pourcent   = $roi
    verdict        = $verdict
    sf_faible      = ($sf -le 2)
    avertissement  = $avertissement
    note           = $r.note
  }
}

$ordre = @{ 'prioritaire' = 0; 'envisageable' = 1; 'ecarte' = 2 }
$classes = @($retenus | Sort-Object -Property @{ Expression = { $ordre[$_.verdict] } }, @{ Expression = 'ppa'; Descending = $true }, processus)

if ($Json) {
  return [pscustomobject]@{ retenus = $classes; rejetes = $rejetes } | ConvertTo-Json -Depth 4
}

if ($classes.Count -gt 0) {
  Write-Output "| Processus | Segment | Frequence | Volume/mois | Exceptions | CSF | TSF | SF | PPA/15 | ROI | Verdict |"
  Write-Output "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |"
  foreach ($x in $classes) {
    Write-Output "| $($x.processus) | $($x.segment) | $($x.frequence) | $($x.volume) | $($x.exceptions) % | $($x.csf) | $($x.tsf) | $($x.sf) | $($x.ppa) | $($x.roi_pourcent) % | $($x.verdict) |"
  }
}
else { Write-Output "Aucun processus ne franchit les quatre piliers." }

Write-Output ""

$avert = @($classes | Where-Object { $_.avertissement -ne '' })
if ($avert.Count -gt 0) {
  Write-Output "Avertissements de frequence :"
  foreach ($a in $avert) { Write-Output "  - $($a.processus) : $($a.avertissement)" }
  Write-Output ""
}

$sfFaible = @($classes | Where-Object { $_.sf_faible })
if ($sfFaible.Count -gt 0) {
  Write-Output "Facteurs humains faibles (SF inferieur ou egal a 2), risque de rejet par les equipes :"
  foreach ($s in $sfFaible) { Write-Output "  - $($s.processus) (SF = $($s.sf))" }
  Write-Output ""
}

if ($rejetes.Count -gt 0) {
  Write-Output "Disqualifies par les quatre piliers :"
  Write-Output "| Processus | Segment | Motif |"
  Write-Output "| --- | --- | --- |"
  foreach ($j in $rejetes) { Write-Output "| $($j.processus) | $($j.segment) | $($j.motif) |" }
  Write-Output ""
}

$prio = @($classes | Where-Object { $_.verdict -eq 'prioritaire' })
if ($prio.Count -eq 0) {
  Write-Output "RECOMMANDATION : aucun processus n'atteint le seuil prioritaire. Cartographier l'AS-IS du mieux classe avant de conclure, ou reduire le perimetre a une etape du processus."
}
else {
  Write-Output "RECOMMANDATION : commencer par $($prio[0].processus) (PPA $($prio[0].ppa) sur 15, ROI $($prio[0].roi_pourcent) pour cent). Cartographier l'AS-IS avant toute construction, et valider avec les operateurs que le processus est stable sur un cycle complet."
}
