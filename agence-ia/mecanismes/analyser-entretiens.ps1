<#
.SYNOPSIS
  Analyse les entretiens terrain et rend un verdict sur les trois hypotheses de la niche.

.DESCRIPTION
  Declencheur : apres au moins trois entretiens avec des etablissements de formation,
  valider ou invalider les hypotheses qui bloquent le passage a la tranche 2.

  Sortie attendue : tableau markdown par entretien, verdict par hypothese
  (valide, partiel, invalide) et recommandation explicite.

  Base : unites 2 et 3 de la formation NovaSavo. Une douleur doit etre repetitive,
  quantifiable et mal resolue pour justifier un abonnement mensuel.

  Criteres de verdict, volontairement exigeants :
    couverture        au moins 3 entretiens saisis
    douleur           au moins 2 entretiens sur 3 en frequence quotidienne ou hebdomadaire
    quantification    au moins 2 entretiens avec un cout annuel chiffre
    pouvoir de depense au moins 2 entretiens avec une depense mensuelle existante
    decideur          au moins 2 entretiens ou le decideur est identifie nommement

.PARAMETER Path
  Fichier CSV issu de entretiens-terrain.csv, separateur point-virgule.
#>
param(
  [Parameter(Mandatory = $true)][string]$Path
)

if (-not (Test-Path -LiteralPath $Path)) { throw "Fichier introuvable : $Path" }

$rows = @(Import-Csv -LiteralPath $Path -Delimiter ';' -Encoding UTF8 | Where-Object { $_.structure -and $_.structure.Trim() -ne '' })
if ($rows.Count -eq 0) {
  Write-Output "Aucun entretien saisi. Le verdict reste impossible : trois entretiens sont le minimum."
  return
}

$freqOk = @('quotidien', 'hebdomadaire')
$decideurs = 'directeur|directrice|dirigeant|proprietaire|promoteur|fondateur'

$analyse = foreach ($r in $rows) {
  $cout = 0; [void][int]::TryParse(($r.cout_annuel_fcfa -replace '[^0-9]', ''), [ref]$cout)
  $depense = 0; [void][int]::TryParse(($r.depense_mensuelle_fcfa -replace '[^0-9]', ''), [ref]$depense)
  $demandes = 0; [void][int]::TryParse(($r.nb_demandes_mois -replace '[^0-9]', ''), [ref]$demandes)
  $inscriptions = 0; [void][int]::TryParse(($r.nb_inscriptions_mois -replace '[^0-9]', ''), [ref]$inscriptions)
  $taux = if ($demandes -gt 0) { [math]::Round(100 * $inscriptions / $demandes, 1) } else { 0 }
  [pscustomobject]@{
    structure    = $r.structure
    role         = $r.role
    frequence    = $r.frequence
    cout_annuel  = $cout
    depense      = $depense
    taux_conv    = $taux
    outil        = $r.outil_actuel
    decideur     = $r.decideur
    freq_ok      = $freqOk -contains ($r.frequence -as [string]).ToLower().Trim()
    cout_ok      = $cout -gt 0
    depense_ok   = $depense -gt 0
    decideur_ok  = ($r.decideur -match $decideurs)
  }
}

Write-Output "| Structure | Role | Frequence | Cout annuel FCFA | Depense mensuelle FCFA | Taux conversion | Decideur |"
Write-Output "| --- | --- | --- | --- | --- | --- | --- |"
foreach ($a in $analyse) {
  Write-Output "| $($a.structure) | $($a.role) | $($a.frequence) | $($a.cout_annuel) | $($a.depense) | $($a.taux_conv) % | $($a.decideur) |"
}
Write-Output ""

$n = $analyse.Count
$verdicts = [ordered]@{
  couverture         = $n -ge 3
  douleur            = (@($analyse | Where-Object freq_ok).Count -ge 2)
  quantification     = (@($analyse | Where-Object cout_ok).Count -ge 2)
  pouvoir_de_depense = (@($analyse | Where-Object depense_ok).Count -ge 2)
  decideur           = (@($analyse | Where-Object decideur_ok).Count -ge 2)
}

Write-Output "Verdict par hypothese :"
foreach ($k in $verdicts.Keys) {
  $v = if ($verdicts[$k]) { 'valide' } else { 'invalide' }
  Write-Output "  $k : $v"
}
Write-Output ""

$echecs = @($verdicts.Keys | Where-Object { -not $verdicts[$_] })
if ($n -lt 3) {
  Write-Output "RECOMMANDATION : completer jusqu'a 3 entretiens avant toute decision. Aucune revision de prix sur moins de 3 entretiens."
}
elseif ($echecs.Count -eq 0) {
  Write-Output "RECOMMANDATION : hypotheses validees. Reviser les notes de la niche dans docs/02-niche.md a partir des faits saisis, puis passer a la tranche 2."
}
elseif ($echecs -contains 'douleur' -or $echecs -contains 'quantification') {
  Write-Output "RECOMMANDATION : la douleur n'est pas assez repetitive ou chiffrable pour un abonnement. Reconsiderer la niche avec la grille de notation, ne pas forcer l'offre."
}
elseif ($echecs -contains 'pouvoir_de_depense') {
  Write-Output "RECOMMANDATION : la douleur peut etre reelle mais le budget absent. Ne pas construire de prix local : repositionner sur l'audit payant, ou basculer sur le marche europeen a distance."
}
else {
  Write-Output "RECOMMANDATION : hypotheses partiellement validees. Traiter les points invalides avant la tranche 2, sans changer de niche."
}
