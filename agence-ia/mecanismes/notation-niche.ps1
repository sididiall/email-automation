<#
.SYNOPSIS
  Note et classe des niches candidates selon cinq dimensions.

.DESCRIPTION
  Declencheur : evaluer des niches avant de s'engager sur un positionnement.

  Sortie attendue : un tableau markdown classe par score decroissant, avec verdict
  par niche, et un objet JSON si -Json est passe.

  Base : unite 2 de la formation NovaSavo, systeme de notation de 1 a 5 sur cinq
  dimensions, seuils 18 pour une consideration serieuse et 22 pour un excellent score.

  Dimensions notees de 1 a 5 par le decideur humain, jamais par le script :
    revenu        revenu annuel moyen des entreprises cibles
    douleur       acuite et cout du probleme, repetitivite et mesurabilite
    accessibilite facilite a joindre le decideur
    concurrence   nombre d'agences deja positionnees, note inversee
    avantage      connaissances, connexions ou credibilite existantes

  Le script additionne et tranche. Il ne note pas a la place du decideur.

.PARAMETER Path
  Fichier CSV avec les colonnes : niche, revenu, douleur, accessibilite, concurrence,
  avantage, marche, note. Separateur point-virgule, encodage UTF-8.

.EXAMPLE
  .\notation-niche.ps1 -Path .\niches-candidates.csv
#>
param(
  [Parameter(Mandatory = $true)][string]$Path,
  [switch]$Json
)

if (-not (Test-Path -LiteralPath $Path)) { throw "Fichier introuvable : $Path" }

$rows = Import-Csv -LiteralPath $Path -Delimiter ';' -Encoding UTF8
if ($rows.Count -eq 0) { throw "Aucune niche dans $Path" }

$dimensions = @('revenu', 'douleur', 'accessibilite', 'concurrence', 'avantage')

$results = foreach ($r in $rows) {
  $total = 0
  foreach ($d in $dimensions) {
    $v = 0
    if (-not [int]::TryParse($r.$d, [ref]$v)) { throw "Note non entiere pour '$($r.niche)' sur '$d' : '$($r.$d)'" }
    if ($v -lt 1 -or $v -gt 5) { throw "Note hors 1-5 pour '$($r.niche)' sur '$d' : $v" }
    $total += $v
  }
  $verdict = if ($total -ge 22) { 'excellent' } elseif ($total -ge 18) { 'serieux' } else { 'ecarte' }
  [pscustomobject]@{
    niche         = $r.niche
    marche        = $r.marche
    revenu        = [int]$r.revenu
    douleur       = [int]$r.douleur
    accessibilite = [int]$r.accessibilite
    concurrence   = [int]$r.concurrence
    avantage      = [int]$r.avantage
    total         = $total
    verdict       = $verdict
    note          = $r.note
  }
}

$ranked = $results | Sort-Object -Property @{ Expression = 'total'; Descending = $true }, niche

if ($Json) { return $ranked | ConvertTo-Json -Depth 3 }

$retained = @($ranked | Where-Object { $_.verdict -ne 'ecarte' })

Write-Output "| Niche | Marche | Revenu | Douleur | Acces | Concur. | Avantage | Total | Verdict |"
Write-Output "| --- | --- | --- | --- | --- | --- | --- | --- | --- |"
foreach ($x in $ranked) {
  Write-Output "| $($x.niche) | $($x.marche) | $($x.revenu) | $($x.douleur) | $($x.accessibilite) | $($x.concurrence) | $($x.avantage) | $($x.total) | $($x.verdict) |"
}
Write-Output ""
if ($retained.Count -eq 0) {
  Write-Output "Aucune niche au seuil de 18. Ne pas s'engager : completer la liste ou revoir les notes avec des faits, pas des impressions."
}
else {
  Write-Output "Retenues au seuil de 18 : $($retained.Count) sur $($ranked.Count)."
  Write-Output "Premiere : $($retained[0].niche) avec $($retained[0].total) points."
  Write-Output "Verification de viabilite a faire avant engagement : liste de 1000 prospects qualifiables, dix acteurs qui depensent deja au niveau vise, douleur repetitive et mesurable."
}
