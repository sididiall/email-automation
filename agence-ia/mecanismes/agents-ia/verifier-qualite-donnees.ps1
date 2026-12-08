<#
.SYNOPSIS
  Mesure la qualite des donnees d'un jeu destine a un agent, sur six dimensions.

.DESCRIPTION
  Declencheur : un processus a passe le filtre des quatre piliers (evaluer-processus.ps1)
  et l'on s'apprete a concevoir le workflow. Avant de concevoir, on verifie la donnee.

  Sortie attendue : un tableau par jeu de donnees avec les six dimensions mesurees,
  le verdict par dimension, le verdict global de preparation agentique, et la liste
  des dimensions bloquantes.

  Base : unite 6 du cours Automatisation des processus metier avec agents IA.
  Principe GIGO : un agent ne peut pas compenser des donnees de mauvaise qualite.

  Les six dimensions et leur mesure, en pourcentage :
    exactitude  part des enregistrements conformes a la realite constatee
    completude  part des champs obligatoires renseignes
    coherence   part des valeurs identiques entre deux systemes qui portent la meme donnee
    actualite   part des enregistrements dans la fenetre de fraicheur exigee
    validite    part des valeurs respectant le format et les regles metier
    unicite     part des enregistrements sans doublon

  Seuils : 95 et plus = conforme ; 90 a 94 = a surveiller ; moins de 90 = bloquant.
  Ces seuils sont un choix de conception, pas une prescription du cours.

  Regle : une seule dimension bloquante suffit a interdire la construction. Corriger
  la donnee avant d'ecrire le workflow, jamais l'inverse.

.PARAMETER Path
  Fichier CSV, separateur point-virgule, encodage UTF-8.
  Colonnes : jeu_donnees, segment, exactitude, completude, coherence, actualite,
  validite, unicite, volume_lignes, note.
#>
param(
  [Parameter(Mandatory = $true)][string]$Path,
  [switch]$Json
)

if (-not (Test-Path -LiteralPath $Path)) { throw "Fichier introuvable : $Path" }

$rows = @(Import-Csv -LiteralPath $Path -Delimiter ';' -Encoding UTF8 | Where-Object { $_.jeu_donnees -and $_.jeu_donnees.Trim() -ne '' })
if ($rows.Count -eq 0) {
  Write-Output "Aucun jeu de donnees saisi. La qualite ne peut pas etre evaluee sur du vide."
  return
}

$dimensions = [ordered]@{
  exactitude = 'exactitude'
  completude = 'completude'
  coherence  = 'coherence'
  actualite  = 'actualite'
  validite   = 'validite'
  unicite    = 'unicite'
}

$results = foreach ($r in $rows) {
  $notes = [ordered]@{}
  $bloquantes = @()
  $aSurveiller = @()
  foreach ($d in $dimensions.Keys) {
    $raw = $r.($dimensions[$d])
    $v = 0.0
    if (-not [double]::TryParse(($raw -replace '[^0-9\.]', ''), [ref]$v)) {
      throw "Valeur non numerique pour '$($r.jeu_donnees)' sur '$d' : '$raw'"
    }
    if ($v -lt 0 -or $v -gt 100) {
      throw "Valeur hors 0-100 pour '$($r.jeu_donnees)' sur '$d' : $v"
    }
    $etat = if ($v -ge 95) { 'conforme' } elseif ($v -ge 90) { 'a surveiller' } else { 'bloquant' }
    if ($etat -eq 'bloquant') { $bloquantes += $d }
    elseif ($etat -eq 'a surveiller') { $aSurveiller += $d }
    $notes[$d] = [pscustomobject]@{ valeur = $v; etat = $etat }
  }
  $volume = 0; [void][int]::TryParse(($r.volume_lignes -replace '[^0-9]', ''), [ref]$volume)
  [pscustomobject]@{
    jeu          = $r.jeu_donnees
    segment      = $r.segment
    volume       = $volume
    notes        = $notes
    bloquantes   = $bloquantes
    aSurveiller  = $aSurveiller
    pret         = ($bloquantes.Count -eq 0)
    pretStrict   = ($bloquantes.Count -eq 0 -and $aSurveiller.Count -eq 0)
  }
}

if ($Json) {
  $results | ConvertTo-Json -Depth 5
  return
}

Write-Output "| Jeu de donnees | Segment | Volume | Exact. | Compl. | Coher. | Actual. | Valid. | Unic. | Pret |"
Write-Output "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |"
foreach ($x in $results) {
  $cells = foreach ($d in $dimensions.Keys) {
    $n = $x.notes[$d]
    "$([math]::Round($n.valeur,1)) [$($n.etat)]"
  }
  $pret = if ($x.pret) { 'oui' } else { 'NON' }
  Write-Output "| $($x.jeu) | $($x.segment) | $($x.volume) | $($cells -join ' | ') | $pret |"
}
Write-Output ""

$bloquees = @($results | Where-Object { -not $_.pret })
if ($bloquees.Count -eq 0) {
  Write-Output "VERDICT : toutes les donnees sont pretes pour un agent."
  $surveillees = @($results | Where-Object { $_.aSurveiller.Count -gt 0 })
  if ($surveillees.Count -gt 0) {
    Write-Output "Reserve : $($surveillees.Count) jeu(x) ont des dimensions a surveiller, a instrumenter des le premier sprint."
  }
}
else {
  Write-Output "VERDICT : $($bloquees.Count) jeu(x) sur $($results.Count) ne sont pas pretes."
  foreach ($b in $bloquees) {
    Write-Output "  - $($b.jeu) : bloquant sur $($b.bloquantes -join ', ')"
  }
  Write-Output ""
  Write-Output "DECISION : construction du workflow non autorisee sur ces jeux. Corriger la donnee d'abord."
  Write-Output "Un agent ne compense pas une donnee fausse : il propage l'erreur plus vite."
  Write-Output "Ordre correct : nettoyer les dimensions bloquantes, remesurer, puis concevoir."
}
