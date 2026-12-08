<#
.SYNOPSIS
  Calcule la rentabilite et la capacite d'un portefeuille de retainers.

.DESCRIPTION
  Declencheur : avant de signer un client recurrent, ou pour verifier qu'un
  objectif de revenu est atteignable avec la capacite reelle d'un operateur seul.

  Sortie attendue : MRR, marge brute, taux de charge en heures, nombre maximal de
  clients tenables, et verdict explicite.

  Base : unite 10 de la formation NovaSavo. Marge brute cible 70 a 85 pour cent
  sur les retainers productises. Capacite d'un operateur unique a verifier, le
  cours supposant une agence de deux a trois personnes.

  Seuils appliques :
    marge brute sous 70 pour cent          alerte marge
    taux de charge au-dessus de 80 pour cent alerte capacite
    objectif exigeant plus de clients que la capacite  alerte objectif

.PARAMETER RetainerMoyenFcfa
  Montant mensuel moyen d'un client recurrent, en FCFA.

.PARAMETER NbClients
  Nombre de clients recurrents actifs.

.PARAMETER HeuresParClientMois
  Heures de travail necessaires par client et par mois, tout compris.

.PARAMETER HeuresDisponiblesMois
  Heures reellement productives disponibles dans le mois.

.PARAMETER ObjectifRevenuFcfa
  Revenu mensuel a atteindre. Optionnel.

.EXAMPLE
  .\rentabilite.ps1 -RetainerMoyenFcfa 100000 -NbClients 5 -ObjectifRevenuFcfa 1000000
#>
param(
  [Parameter(Mandatory = $true)][ValidateRange(1, 100000000)][int]$RetainerMoyenFcfa,
  [Parameter(Mandatory = $true)][ValidateRange(0, 200)][int]$NbClients,
  [Parameter(Mandatory = $false)][ValidateRange(1, 400)][int]$HeuresParClientMois = 12,
  [Parameter(Mandatory = $false)][ValidateRange(1, 400)][int]$HeuresDisponiblesMois = 120,
  [Parameter(Mandatory = $false)][ValidateRange(0, 1000000000)][int]$ObjectifRevenuFcfa = 0,
  [Parameter(Mandatory = $false)][ValidateRange(0, 100000000)][int]$CoutsStackFcfa = 30000
)

$mrr = $RetainerMoyenFcfa * $NbClients
$margeBrute = if ($mrr -gt 0) { [math]::Round(100 * ($mrr - $CoutsStackFcfa) / $mrr, 1) } else { 0 }

$heuresNecessaires = $HeuresParClientMois * $NbClients
$tauxCharge = [math]::Round(100 * $heuresNecessaires / $HeuresDisponiblesMois, 1)

$clientsMax = [math]::Floor($HeuresDisponiblesMois / $HeuresParClientMois)
$revenuMax = $clientsMax * $RetainerMoyenFcfa
$revenuParHeure = if ($heuresNecessaires -gt 0) { [math]::Round($mrr / $heuresNecessaires, 0) } else { 0 }

$alertes = @()

if ($mrr -le $CoutsStackFcfa) {
  $alertes += "MRR inferieur ou egal au cout de stack : activite en perte"
}
elseif ($margeBrute -lt 70) {
  $alertes += "Marge brute $margeBrute pour cent, sous la cible de 70 : soit le prix est trop bas, soit la stack coute trop cher"
}

if ($tauxCharge -ge 100) {
  $alertes += "Capacite saturee : $heuresNecessaires heures necessaires pour $HeuresDisponiblesMois disponibles, aucune heure pour prospecter, gerer l'imprevu ou prendre des conges"
}
elseif ($tauxCharge -gt 80) {
  $alertes += "Capacite tendue a $tauxCharge pour cent : aucune marge pour la prospection ni l'imprevu"
}

$clientsNecessaires = 0
if ($ObjectifRevenuFcfa -gt 0) {
  $clientsNecessaires = [math]::Ceiling($ObjectifRevenuFcfa / $RetainerMoyenFcfa)
  if ($clientsNecessaires -gt $clientsMax) {
    $alertes += "Objectif inatteignable a ce prix : $clientsNecessaires clients requis contre $clientsMax tenables en capacite"
  }
  elseif ($clientsNecessaires -eq $clientsMax) {
    $alertes += "Objectif atteignable seulement a capacite pleine : $clientsNecessaires clients, soit aucune marge de securite"
  }
}

$verdict = if ($alertes.Count -eq 0) { 'tenable' } elseif ($alertes.Count -eq 1) { 'a surveiller' } else { 'non tenable' }

[pscustomobject]@{
  mrr_fcfa               = $mrr
  marge_brute_pourcent   = $margeBrute
  couts_stack_fcfa       = $CoutsStackFcfa
  heures_necessaires     = $heuresNecessaires
  heures_disponibles     = $HeuresDisponiblesMois
  taux_charge_pourcent   = $tauxCharge
  clients_max_tenables   = $clientsMax
  revenu_max_fcfa        = $revenuMax
  revenu_par_heure_fcfa  = $revenuParHeure
  clients_necessaires    = $clientsNecessaires
  alertes                = $alertes
  verdict                = $verdict
} | ConvertTo-Json -Depth 3
