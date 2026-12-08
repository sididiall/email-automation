<#
.SYNOPSIS
  Priorise les boucles operationnelles internes a automatiser.

.DESCRIPTION
  Declencheur : choix du prochain processus interne a automatiser dans l'agence.

  Sortie attendue : un tableau classe par score de candidature puis par volume
  mensuel, avec une recommandation de pilote et l'exclusion des boucles deja
  automatisees.

  Base : unite 9 de la formation NovaSavo. Cinquieme etape de la strategie,
  pilote a faible risque, et criteres du cours : un processus qui revient chaque
  semaine, qui mobilise plusieurs personnes, avec recopie manuelle.

  TRANSPOSITION ASSUMEE : Neotech Lab compte un seul operateur, donc le critere
  nombre de personnes est inutilisable. Il est remplace par le risque en cas
  d oubli, qui mesure l effet client et non le nombre d agents.

  Notation :
    frequence  quotidienne 4, hebdomadaire 3, mensuelle 2, annuelle 1
    recopie    oui 3, non 0
    risque     eleve 3, moyen 1, faible 0
  Score sur 10. Seuil de pilote : 7.

  Volume mensuel = minutes par occurrence x occurrences par mois.
  Occurrences : quotidienne 20, hebdomadaire 4, mensuelle 1, annuelle 0.08.

.PARAMETER Path
  Fichier CSV : boucle, domaine, frequence, recopie, risque, minutes, automatise.

.EXAMPLE
  .\prioriser-boucles.ps1 -Path .\boucles-internes.csv
#>
param(
  [Parameter(Mandatory = $true)][string]$Path
)

if (-not (Test-Path -LiteralPath $Path)) { throw "Fichier introuvable : $Path" }

$rows = @(Import-Csv -LiteralPath $Path -Delimiter ';' -Encoding UTF8 | Where-Object { $_.boucle -and $_.boucle.Trim() -ne '' })
if ($rows.Count -eq 0) { throw "Aucune boucle dans $Path" }

$pointsFrequence = @{ quotidienne = 4; hebdomadaire = 3; mensuelle = 2; annuelle = 1 }
$occurrences = @{ quotidienne = 20; hebdomadaire = 4; mensuelle = 1; annuelle = 0.08 }
$pointsRisque = @{ eleve = 3; moyen = 1; faible = 0 }

$resultats = foreach ($r in $rows) {
  $f = $r.frequence.ToLower().Trim()
  $risque = $r.risque.ToLower().Trim()
  if (-not $pointsFrequence.ContainsKey($f)) { throw "Frequence inconnue pour '$($r.boucle)' : '$($r.frequence)'. Valeurs : quotidienne, hebdomadaire, mensuelle, annuelle." }
  if (-not $pointsRisque.ContainsKey($risque)) { throw "Risque inconnu pour '$($r.boucle)' : '$($r.risque)'. Valeurs : eleve, moyen, faible." }
  $minutes = 0
  if (-not [int]::TryParse($r.minutes, [ref]$minutes)) { throw "Minutes non entieres pour '$($r.boucle)' : '$($r.minutes)'" }
  if ($minutes -le 0) { throw "Minutes nulles ou negatives pour '$($r.boucle)'" }

  $recopie = $r.recopie.ToLower().Trim() -eq 'oui'
  $dejaFait = $r.automatise.ToLower().Trim() -eq 'oui'

  $score = $pointsFrequence[$f] + $(if ($recopie) { 3 } else { 0 }) + $pointsRisque[$risque]
  $volume = [math]::Round($minutes * $occurrences[$f], 0)

  [pscustomobject]@{
    boucle    = $r.boucle
    domaine   = $r.domaine
    frequence = $f
    recopie   = $recopie
    risque    = $risque
    score     = $score
    volume    = $volume
    etat      = $(if ($dejaFait) { 'deja automatisee' } else { 'candidate' })
  }
}

$candidates = @($resultats | Where-Object { $_.etat -eq 'candidate' } | Sort-Object -Property @{ Expression = 'score'; Descending = $true }, @{ Expression = 'volume'; Descending = $true })
$exclues = @($resultats | Where-Object { $_.etat -eq 'deja automatisee' })

Write-Output "## Boucles candidates, classees"
Write-Output ""
Write-Output "| Boucle | Domaine | Frequence | Recopie | Risque | Score | Volume mensuel min |"
Write-Output "| --- | --- | --- | --- | --- | --- | --- |"
foreach ($c in $candidates) {
  $rec = if ($c.recopie) { 'oui' } else { 'non' }
  Write-Output "| $($c.boucle) | $($c.domaine) | $($c.frequence) | $rec | $($c.risque) | $($c.score) | $($c.volume) |"
}
Write-Output ""

if ($exclues.Count -gt 0) {
  Write-Output "Boucles deja automatisees, exclues du chantier : $((@($exclues | ForEach-Object { $_.boucle })) -join ', ')."
  Write-Output ""
}

$pilotes = @($candidates | Where-Object { $_.score -ge 7 })
$ainstruire = @($candidates | Where-Object { $_.score -ge 5 -and $_.score -lt 7 })
$reportees = @($candidates | Where-Object { $_.score -lt 5 })

Write-Output "Pilotes immediats, score 7 ou plus : $($pilotes.Count)."
Write-Output "A instruire, score 5 a 6 : $($ainstruire.Count)."
Write-Output "Reportees, score sous 5 : $($reportees.Count)."
Write-Output ""

if ($pilotes.Count -eq 0) {
  Write-Output "RECOMMANDATION : aucune boucle n atteint le seuil de pilote. Revoir les durees declarees ou elargir l inventaire."
}
else {
  $premier = $pilotes[0]
  Write-Output "RECOMMANDATION : demarrer par '$($premier.boucle)' ($($premier.domaine)), score $($premier.score) sur 10, volume estime $($premier.volume) minutes par mois."
  Write-Output "Regle du cours : un seul pilote a la fois, sur un processus a faible risque externe, avec un indicateur simple defini avant de construire."
  Write-Output "Boucle de decision : construire, mesurer sur 4 semaines, puis decider de generaliser ou d arreter."
}
