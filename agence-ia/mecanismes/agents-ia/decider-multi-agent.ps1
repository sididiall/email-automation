<#
.SYNOPSIS
  Decide si un systeme multi-agent est justifie, ou si un agent unique suffit.

.DESCRIPTION
  Declencheur : un processus exige plusieurs competences et la question se pose
  de le confier a un agent unique ou de le decomposer en plusieurs agents.

  Sortie attendue : une recommandation structurelle (agent unique ou multi-agents),
  le nombre d agents et la charge d outils par agent, puis les conditions manquantes
  pour conclure sur le cout.

  Base : unite 9 du cours agents IA. Trois seuils sont repris du cours :
    - plus de 15 a 20 outils sur un agent font chuter la selection sous 80 pour cent
    - 3 a 5 outils par agent est la cible
    - un SMA n a de sens que si les competences sont reellement distinctes

  POINT DE METHODE : le cours affirme qu un SMA consomme environ 15 fois plus de
  tokens qu une interaction par chat. Ce ratio compare un SMA a un chat, pas un SMA
  a un agent unique. Il ne permet donc pas de chiffrer le surcout de la decomposition.
  Le script exige un facteur mesure par l utilisateur, et refuse de conclure sans lui.

.PARAMETER Etapes
  Nombre de competences reellement distinctes dans le processus.

.PARAMETER OutilsTotal
  Nombre d outils distincts necessaires au processus complet.

.PARAMETER AppelsMois
  Volume d executions mensuelles prevues.

.PARAMETER ValeurMensuelleFcfa
  Valeur mensuelle de la tache pour le client. Zero si inconnue.

.PARAMETER CoutMilleTokensFcfa
  Cout mesure de mille tokens chez le fournisseur retenu. Zero si inconnu.

.PARAMETER FacteurMulti
  Surcout token mesure du multi-agents par rapport a l agent unique. Zero si non mesure.

.EXAMPLE
  .\decider-multi-agent.ps1 -Etapes 4 -OutilsTotal 12 -AppelsMois 500 -ValeurMensuelleFcfa 400000
#>
param(
  [Parameter(Mandatory = $true)][ValidateRange(1, 50)][int]$Etapes,
  [Parameter(Mandatory = $true)][ValidateRange(1, 200)][int]$OutilsTotal,
  [int]$AppelsMois = 0,
  [decimal]$ValeurMensuelleFcfa = 0,
  [decimal]$CoutMilleTokensFcfa = 0,
  [ValidateRange(0, 100)][decimal]$FacteurMulti = 0
)

$bloquants = New-Object System.Collections.Generic.List[string]
$alertes = New-Object System.Collections.Generic.List[string]

# Structuration
$agents = [int][math]::Ceiling($OutilsTotal / 5)
if ($agents -gt $Etapes) { $agents = $Etapes }
if ($agents -lt 1) { $agents = 1 }
$outilsParAgent = [math]::Round($OutilsTotal / $agents, 1)

if ($Etapes -lt 2) {
  $bloquants.Add("une seule competence : aucune decomposition possible, un agent unique suffit")
}
if ($agents -gt $Etapes) {
  $bloquants.Add("$agents agents pour $Etapes competences : plus d agents que de roles reels")
}
if ($outilsParAgent -gt 5) {
  $alertes.Add("$outilsParAgent outils par agent, au-dela de la cible de 3 a 5 : la selection d outil se degrade")
}
if ($OutilsTotal -gt 15) {
  $alertes.Add("$OutilsTotal outils au total : au-dela de 15, la precision de selection passe sous 80 pour cent sur un agent unique")
}

# Conditions de conclusion
if ($ValeurMensuelleFcfa -le 0) {
  $alertes.Add("valeur mensuelle absente : impossible de justifier le surcout d une decomposition")
}
if ($CoutMilleTokensFcfa -le 0) {
  $alertes.Add("cout des tokens inconnu : le cout du dispositif n est pas chiffrable")
}
if ($FacteurMulti -le 0) {
  $alertes.Add("surcout multi-agents non mesure : ne pas promettre un budget sans mesure prealable")
}

# Recommandation
$multi = ($Etapes -ge 2 -and $OutilsTotal -gt 5 -and $bloquants.Count -eq 0)
$reco = if ($nonRentable) { 'multi-agents ecarte sur le cout' } elseif ($multi) { 'multi-agents structurellement justifie' } elseif ($bloquants.Count -gt 0) { 'agent unique impose' } else { 'agent unique suffisant' }

Write-Output "Competences distinctes : $Etapes"
Write-Output "Outils au total       : $OutilsTotal"
Write-Output "Agents calcules       : $agents"
Write-Output "Outils par agent      : $outilsParAgent"
Write-Output ""

# Cout, seulement si les mesures existent
$nonRentable = $false
if ($CoutMilleTokensFcfa -gt 0 -and $AppelsMois -gt 0) {
  $tokens = 3000
  $coutSimple = [math]::Round(($AppelsMois * $tokens / 1000) * $CoutMilleTokensFcfa, 0)
  Write-Output "Cout mensuel agent unique (hypothese $tokens tokens par appel) : $coutSimple FCFA"
  if ($FacteurMulti -gt 0) {
    $coutMulti = [math]::Round($coutSimple * (1 + $FacteurMulti), 0)
    Write-Output "Cout mensuel multi-agents (facteur $FacteurMulti mesure)        : $coutMulti FCFA"
    if ($ValeurMensuelleFcfa -gt 0 -and $coutMulti -gt ($ValeurMensuelleFcfa * 0.3)) {
      $alertes.Add("le cout multi-agents depasse 30 pour cent de la valeur mensuelle : la decomposition n est pas rentable")
      $nonRentable = $true
    }
  } else {
    Write-Output "Cout mensuel multi-agents : non calculable, facteur non mesure"
  }
  Write-Output ""
}

if ($bloquants.Count -gt 0) {
  Write-Output "BLOQUANTS ($($bloquants.Count)) :"
  foreach ($b in $bloquants) { Write-Output "  - $b" }
} else {
  Write-Output "BLOQUANTS : aucun"
}
if ($alertes.Count -gt 0) {
  Write-Output "AVERTISSEMENTS ($($alertes.Count)) :"
  foreach ($a in $alertes) { Write-Output "  - $a" }
} else {
  Write-Output "AVERTISSEMENTS : aucun"
}
Write-Output ""
$recoFinal = if ($nonRentable) { 'multi-agents ecarte sur le cout' } elseif ($multi) { 'multi-agents structurellement justifie' } else { $reco }
Write-Output "RECOMMANDATION : $recoFinal"
if ($multi -and -not $nonRentable -and $alertes.Count -gt 0) {
  Write-Output "Ne pas engager la decomposition avant d avoir mesure le surcout token et la valeur de la tache."
}
