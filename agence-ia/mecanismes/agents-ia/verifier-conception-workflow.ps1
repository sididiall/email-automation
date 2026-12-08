<#
.SYNOPSIS
  Verifie la conception declaree d'un workflow agentique avant construction.

.DESCRIPTION
  Declencheur : un workflow agentique est concu (palier, agents, outils, escalade)
  et doit etre valide avant d'ecrire la moindre ligne de workflow.

  Sortie attendue : un verdict (conception valide, a completer, refusee) et la liste
  des manques nommes.

  Base : unite 3 du cours "Automatisation des processus metier avec agents IA".
  Trois paliers : agent unique, multi-agents, essaim avec orchestrateur.
  Limites de fiabilite citees par le cours : au-dela de 15 a 20 outils au total,
  un agent se trompe davantage ; chaque agent doit rester sur 3 a 5 outils.
  Le mode ombre et le deploiement progressif viennent du cas assurance du cours.

.PARAMETER Palier
  un, multi ou essaim.

.PARAMETER Agents
  Nombre d'agents du workflow.

.PARAMETER OutilsParAgent
  Nombre d'outils confies a l'agent le plus outille.

.PARAMETER Escalade
  Conditions observables de transfert a un humain. Vingt caracteres minimum : une
  condition nommee, jamais "si besoin".

.PARAMETER ModeOmbreJours
  Duree d'execution en parallele sans action, en jours.

.PARAMETER DeploiementProgressif
  Le deploiement commence par une fraction du volume.

.PARAMETER Observabilite
  Les decisions de l'agent sont tracees et consultables.

.PARAMETER RetourArriere
  Procedure d'arret ou de retour a l'humain. Dix caracteres minimum.

.EXAMPLE
  .\verifier-conception-workflow.ps1 -Palier un -Agents 1 -OutilsParAgent 4 `
    -Escalade "transfert si piece manquante ou montant hors bareme" -ModeOmbreJours 14 `
    -DeploiementProgressif -Observabilite -RetourArriere "bascule manuelle en 1 clic"
#>
param(
  [Parameter(Mandatory = $true)][ValidateSet('un','multi','essaim')][string]$Palier,
  [Parameter(Mandatory = $true)][ValidateRange(1, 100)][int]$Agents,
  [Parameter(Mandatory = $true)][ValidateRange(1, 200)][int]$OutilsParAgent,
  [Parameter(Mandatory = $true)][string]$Escalade,
  [int]$ModeOmbreJours = 0,
  [switch]$DeploiementProgressif,
  [switch]$Observabilite,
  [Parameter(Mandatory = $true)][string]$RetourArriere
)

$bloquants = @()
$avertissements = @()

if ($Escalade.Trim().Length -lt 20) {
  $bloquants += "escalade non nommee : decrire une condition observable, jamais 'si besoin'"
}
if ($RetourArriere.Trim().Length -lt 10) {
  $bloquants += "retour arriere absent ou trop vague : nommer la procedure d'arret"
}

if ($Palier -eq 'un' -and $Agents -ne 1) {
  $bloquants += "palier 'un' declare avec $Agents agents : un agent unique n'en compte qu'un"
}
if ($Palier -eq 'multi' -and $Agents -lt 2) {
  $bloquants += "palier 'multi' declare avec $Agents agent : au moins deux sont necessaires"
}
if ($Palier -eq 'essaim' -and $Agents -lt 3) {
  $bloquants += "palier 'essaim' declare avec $Agents agents : un essaim en suppose au moins trois"
}

if ($OutilsParAgent -gt 5) {
  $avertissements += "$OutilsParAgent outils sur un agent : le cours situe la fiabilite a 3-5"
}

$totalOutils = $Agents * $OutilsParAgent
if ($totalOutils -gt 20) {
  $avertissements += "$totalOutils outils au total : au-dela de 15-20 le choix d'outil se degrade, decouper davantage"
}

if ($ModeOmbreJours -lt 14) {
  $avertissements += "mode ombre de $ModeOmbreJours jour(s) : le cas du cours en tient six semaines, deux semaines est un plancher prudent"
}
if (-not $DeploiementProgressif) {
  $avertissements += "pas de deploiement progressif : demarrer sur une fraction du volume"
}
if (-not $Observabilite) {
  $avertissements += "pas d'observabilite declaree : sans trace des decisions, l'agent est indebogable"
}

$verdict = if ($bloquants.Count -gt 0) { 'refusee' } elseif ($avertissements.Count -gt 0) { 'a completer' } else { 'conception valide' }

Write-Output "PALIER    : $Palier, $Agents agent(s), $OutilsParAgent outil(s) par agent, $totalOutils au total"
Write-Output "ESCALADE  : $Escalade"
Write-Output "OMBRE     : $ModeOmbreJours jour(s), deploiement progressif = $([bool]$DeploiementProgressif), observabilite = $([bool]$Observabilite)"
Write-Output "VERDICT   : $verdict"
if ($bloquants.Count -gt 0) {
  Write-Output "BLOQUANTS :"
  $bloquants | ForEach-Object { Write-Output "  - $_" }
}
if ($avertissements.Count -gt 0) {
  Write-Output "AVERTISSEMENTS :"
  $avertissements | ForEach-Object { Write-Output "  - $_" }
}
if ($verdict -eq 'refusee' -or $verdict -eq 'a completer') {
  Write-Output "-> construction non autorisee en l'etat"
}
