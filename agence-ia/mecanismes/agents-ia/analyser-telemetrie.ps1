<#
.SYNOPSIS
  Analyse la telemetrie d'un agent et rend les indicateurs qui comptent.

.DESCRIPTION
  Declencheur : un agent ou un workflow a tourne assez longtemps pour produire
  un journal d'executions, et il faut decider quoi corriger.

  Sortie attendue : volumetrie, latence p50 et p95, consommation de tokens,
  taux d'escalade, taux d'echec, taux de reussite du cache, puis un verdict
  par indicateur et une priorite d'action.

  Base : unite 10 du cours agents IA (MELT : metriques, evenements, journaux,
  traces). Le cours propose une chaine OpenTelemetry complete ; ce script lit
  un simple CSV, ce qui suffit a un operateur seul.

  Format du CSV, separateur point-virgule :
    horodatage  date et heure de l'execution
    duree_ms    duree totale en millisecondes
    tokens      tokens consommes par l'execution
    statut      succes, echec ou escalade
    modele      modele appele
    cache       oui si la reponse vient du cache, non sinon

.PARAMETER SeuilP95Ms
  Latence p95 au-dela de laquelle l'experience se degrade. Defaut 5000.

.PARAMETER SeuilEscalade
  Taux d'escalade humain en pourcentage au-dela duquel l'automatisation echoue. Defaut 25.

.PARAMETER SeuilEchec
  Taux d'echec en pourcentage au-dela duquel le flux n'est pas fiable. Defaut 5.

.EXAMPLE
  .\analyser-telemetrie.ps1 -Path .\telemetrie-exemple.csv -CoutMilleTokensFcfa 12
#>
param(
  [Parameter(Mandatory = $true)][string]$Path,
  [double]$CoutMilleTokensFcfa = 0,
  [int]$SeuilP95Ms = 5000,
  [int]$SeuilEscalade = 25,
  [int]$SeuilEchec = 5
)

if (-not (Test-Path -LiteralPath $Path)) { throw "Fichier introuvable : $Path" }

$rows = @(Import-Csv -LiteralPath $Path -Delimiter ';' -Encoding UTF8 | Where-Object { $_.horodatage -and $_.horodatage.Trim() -ne '' })
if ($rows.Count -eq 0) { throw "Aucune execution dans $Path" }

$durees = New-Object System.Collections.Generic.List[int]
$tokens = 0
$echecs = 0; $escalades = 0; $succes = 0; $cacheOui = 0

foreach ($r in $rows) {
  $d = 0
  if (-not [int]::TryParse(($r.duree_ms -replace '[^0-9]', ''), [ref]$d)) { throw "Duree non numerique pour l'execution du $($r.horodatage) : '$($r.duree_ms)'" }
  $durees.Add($d)
  $t = 0
  if ([int]::TryParse(($r.tokens -replace '[^0-9]', ''), [ref]$t)) { $tokens += $t }
  switch (($r.statut -as [string]).Trim().ToLower()) {
    'succes'   { $succes++ }
    'echec'    { $echecs++ }
    'escalade' { $escalades++ }
    default    { throw "Statut inconnu pour l'execution du $($r.horodatage) : '$($r.statut)'" }
  }
  if (($r.cache -as [string]).Trim().ToLower() -eq 'oui') { $cacheOui++ }
}

function Get-Percentile($valeurs, [double]$p) {
  $tri = @($valeurs | Sort-Object)
  $i = [int][math]::Ceiling($p * $tri.Count) - 1
  if ($i -lt 0) { $i = 0 }
  if ($i -ge $tri.Count) { $i = $tri.Count - 1 }
  return $tri[$i]
}

$n = $rows.Count
$p50 = Get-Percentile $durees 0.50
$p95 = Get-Percentile $durees 0.95
$max = ($durees | Measure-Object -Maximum).Maximum
$moy = [math]::Round((($durees | Measure-Object -Average).Average), 1)
$txEchec = [math]::Round(100 * $echecs / $n, 1)
$txEscalade = [math]::Round(100 * $escalades / $n, 1)
$txSucces = [math]::Round(100 * $succes / $n, 1)
$txCache = [math]::Round(100 * $cacheOui / $n, 1)
$tokensMoy = if ($n -gt 0) { [math]::Round($tokens / $n, 0) } else { 0 }
$cout = if ($CoutMilleTokensFcfa -gt 0) { [math]::Round(($tokens / 1000) * $CoutMilleTokensFcfa, 0) } else { 0 }

Write-Output "| Indicateur | Valeur |"
Write-Output "| --- | --- |"
Write-Output "| Executions | $n |"
Write-Output "| Latence p50 | $p50 ms |"
Write-Output "| Latence p95 | $p95 ms |"
Write-Output "| Latence maximale | $max ms |"
Write-Output "| Latence moyenne | $moy ms |"
Write-Output "| Tokens consommes | $tokens |"
Write-Output "| Tokens par execution | $tokensMoy |"
if ($CoutMilleTokensFcfa -gt 0) { Write-Output "| Cout estime | $cout FCFA |" }
Write-Output "| Taux de succes | $txSucces % |"
Write-Output "| Taux d'echec | $txEchec % |"
Write-Output "| Taux d'escalade | $txEscalade % |"
Write-Output "| Reponses servies par le cache | $txCache % |"
Write-Output ""

$alertes = New-Object System.Collections.Generic.List[string]
$priorites = New-Object System.Collections.Generic.List[string]

if ($p95 -gt $SeuilP95Ms) {
  $alertes.Add("latence p95 a $p95 ms, au-dela du seuil de $SeuilP95Ms ms")
  $priorites.Add("reduire la latence : prompt plus court, modele plus leger sur les cas simples, ou cache")
}
if ($txEchec -gt $SeuilEchec) {
  $alertes.Add("taux d'echec a $txEchec pour cent, au-dela du seuil de $SeuilEchec")
  $priorites.Add("traiter les echecs avant toute optimisation : un flux qui echoue vite reste un flux qui echoue")
}
if ($txEscalade -gt $SeuilEscalade) {
  $alertes.Add("taux d'escalade a $txEscalade pour cent, au-dela du seuil de $SeuilEscalade")
  $priorites.Add("revoir les declencheurs d'escalade : trop d'escalades vides l'automatisation de son sens")
}
if ($txCache -lt 10) {
  $alertes.Add("cache utilise sur $txCache pour cent des executions seulement")
  $priorites.Add("retirer le cache ou revoir sa cle : un cache qui ne sert pas ne coute que de la complexite")
}

if ($alertes.Count -eq 0) {
  Write-Output "ALERTES : aucune"
} else {
  Write-Output "ALERTES ($($alertes.Count)) :"
  foreach ($a in $alertes) { Write-Output "  - $a" }
}
Write-Output ""

if ($priorites.Count -eq 0) {
  Write-Output "VERDICT : indicateurs dans les seuils. L'agent est exploitable en l'etat."
} else {
  Write-Output "VERDICT : a corriger. Ordre d'action :"
  $i = 1
  foreach ($p in $priorites) { Write-Output "  $i. $p"; $i++ }
}
