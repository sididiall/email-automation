<#
.SYNOPSIS
  Chiffre une offre d'automatisation a partir de la valeur remplacee, pas du temps passe.

.DESCRIPTION
  Declencheur : un cas a ete qualifie et le client a chiffre ce que le processus
  lui coute aujourd'hui. Avant d'envoyer un devis.

  Sortie attendue : retainer mensuel recommande, projet initial, marge realisee,
  equivalent en euros, et alertes si le prix sort des bornes.

  Base : unite 4 de la formation NovaSavo. Trois modeles de facturation, modele
  combine projet plus retainer comme pratique dominante, marge cible de 40 a 80 pour cent.

  Principe de calcul : le client compare le prix au cout de la personne ou du
  processus remplace, jamais au temps de developpement. Le retainer est donc un
  pourcentage de l'economie mensuelle, encadre par deux bornes.

  Bornes, volontairement bilaterales :
    marge trop faible      le retainer ne couvre pas le cout de la stack
    capture trop elevee    le client ne percevra pas le gain et partira

.PARAMETER EconomieMensuelleFcfa
  Ce que le client economise ou gagne par mois grace a l'automatisation.

.PARAMETER CoutsStackMensuelFcfa
  Cout mensuel de l'infrastructure imputable a ce client.

.PARAMETER TauxCapture
  Part de l'economie mensuelle transformee en abonnement. Defaut 20 pour cent.

.PARAMETER MoisEquivalent
  Nombre de mois de retainer factures en projet initial. Defaut 3.

.PARAMETER MargeCible
  Marge minimale acceptable sur le retainer. Defaut 60 pour cent.

.EXAMPLE
  .\chiffrer-offre.ps1 -EconomieMensuelleFcfa 500000
#>
param(
  [Parameter(Mandatory = $true)][ValidateRange(1, 1000000000)][int]$EconomieMensuelleFcfa,
  [ValidateRange(0, 100000000)][int]$CoutsStackMensuelFcfa = 30000,
  [ValidateRange(0.05, 0.9)][double]$TauxCapture = 0.20,
  [ValidateRange(1, 24)][int]$MoisEquivalent = 3,
  [ValidateRange(0.1, 0.95)][double]$MargeCible = 0.60
)

$pariteEurFcfa = 655.957
$retainer = [math]::Round($EconomieMensuelleFcfa * $TauxCapture)
$projet = $retainer * $MoisEquivalent
$marge = if ($retainer -gt 0) { ($retainer - $CoutsStackMensuelFcfa) / $retainer } else { 0 }
$captureReelle = $retainer / $EconomieMensuelleFcfa

$alertes = @()
if ($marge -lt $MargeCible) {
  $alertes += "Marge $([math]::Round($marge*100,1)) pour cent sous la cible $([math]::Round($MargeCible*100)) pour cent : remonter le taux de capture ou reduire le cout de stack"
}
if ($captureReelle -gt 0.40) {
  $alertes += "Capture $([math]::Round($captureReelle*100,1)) pour cent de l'economie : au-dela de 40 pour cent le client ne percoit plus son gain"
}
if ($retainer -le $CoutsStackMensuelFcfa) {
  $alertes += "Le retainer ne couvre pas la stack : mission non viable en l'etat"
}
if ($EconomieMensuelleFcfa -lt 100000) {
  $alertes += "Economie inferieure a 100 000 FCFA par mois : viser un audit payant plutot qu'un abonnement"
}

$verdict = if ($alertes.Count -eq 0) { 'chiffrable' } else { 'a revoir' }

[pscustomobject]@{
  verdict            = $verdict
  economie_mensuelle = $EconomieMensuelleFcfa
  retainer_fcfa      = $retainer
  retainer_eur       = [math]::Round($retainer / $pariteEurFcfa, 0)
  projet_initial_fcfa = $projet
  projet_initial_eur = [math]::Round($projet / $pariteEurFcfa, 0)
  marge_pct          = [math]::Round($marge * 100, 1)
  capture_pct        = [math]::Round($captureReelle * 100, 1)
  cout_stack_fcfa    = $CoutsStackMensuelFcfa
  alertes            = $alertes
  parite             = "1 EUR = $pariteEurFcfa FCFA, parite fixe"
} | ConvertTo-Json -Depth 3
