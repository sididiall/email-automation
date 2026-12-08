<#
.SYNOPSIS
  Controle une table de decision avant integration dans un workflow.

.DESCRIPTION
  Declencheur : une table de decision est produite (routage, eligibilite, escalade)
  et doit etre verifiee avant d'etre branchee sur un flux.

  Sortie attendue : tableau des regles avec statut, liste des bloquants nommes,
  liste des avertissements, et verdict exploitable ou refusee.

  Base : unite 8 du cours agents IA. Trois erreurs du cours sont rendues bloquantes :
  confondre condition et action, avoir des conditions redondantes ou contradictoires,
  oublier le cas par defaut.

  Format du CSV, separateur point-virgule :
    regle       identifiant court et unique
    conditions  une ou plusieurs conditions separees par la barre verticale,
                sous la forme nom=valeur ; vide pour la regle par defaut
    action      action declenchee
    defaut      oui sur la ligne qui capture les cas non couverts

.PARAMETER Path
  Fichier CSV de la table de decision.

.PARAMETER MaxRegles
  Au-dela, la table est signalee comme difficile a relire par un non-technicien. Defaut 12.

.EXAMPLE
  .\verifier-table-decision.ps1 -Path .\table-routage.csv
#>
param(
  [Parameter(Mandatory = $true)][string]$Path,
  [int]$MaxRegles = 12
)

if (-not (Test-Path -LiteralPath $Path)) { throw "Fichier introuvable : $Path" }

$rows = @(Import-Csv -LiteralPath $Path -Delimiter ';' -Encoding UTF8 | Where-Object { $_.regle -and $_.regle.Trim() -ne '' })
if ($rows.Count -eq 0) { throw "Aucune regle dans $Path" }

function Get-Conditions([string]$texte) {
  if ([string]::IsNullOrWhiteSpace($texte)) { return @() }
  return @($texte.Split('|') | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' })
}

$bloquants = New-Object System.Collections.Generic.List[string]
$alertes = New-Object System.Collections.Generic.List[string]

$regles = foreach ($r in $rows) {
  $conds = Get-Conditions $r.conditions
  $estDefaut = ($r.defaut -as [string]).Trim().ToLower() -eq 'oui'
  [pscustomobject]@{
    regle      = $r.regle.Trim()
    conditions = $conds
    cle        = ($conds | Sort-Object) -join ' & '
    nbConds    = $conds.Count
    action     = ($r.action -as [string]).Trim()
    defaut     = $estDefaut
  }
}

# 1. Regle par defaut obligatoire
if (-not ($regles | Where-Object { $_.defaut })) {
  $bloquants.Add("aucune regle par defaut : une entree non couverte n'a pas d'action, ce qui est exactement l'erreur 3 du cours")
}

# 2. Contradictions : memes conditions, actions differentes
$groupes = $regles | Where-Object { -not $_.defaut } | Group-Object cle
foreach ($g in $groupes) {
  $actions = @($g.Group | ForEach-Object { $_.action } | Sort-Object -Unique)
  if ($actions.Count -gt 1) {
    $bloquants.Add("contradiction sur [$($g.Name)] : actions differentes -> $($actions -join ' / ')")
  }
  elseif ($g.Count -gt 1) {
    $alertes.Add("doublon sur [$($g.Name)] : $($g.Count) regles pour la meme decision")
  }
}

# 3. Regle sans condition et non marquee defaut
foreach ($r in $regles) {
  if ($r.nbConds -eq 0 -and -not $r.defaut) {
    $bloquants.Add("regle '$($r.regle)' sans condition et non declaree par defaut : condition et action sont confondues")
  }
  if ([string]::IsNullOrWhiteSpace($r.action)) {
    $alertes.Add("regle '$($r.regle)' sans action : la sortie n'est pas definie")
  }
}

# 4. Regle rendue inutile par une regle plus generale de meme action
$actives = @($regles | Where-Object { -not $_.defaut -and $_.nbConds -gt 0 })
foreach ($a in $actives) {
  foreach ($b in $actives) {
    if ($a.regle -eq $b.regle) { continue }
    if ($a.action -ne $b.action) { continue }
    if ($b.nbConds -ge $a.nbConds) { continue }
    $incluse = $true
    foreach ($c in $b.conditions) { if ($a.conditions -notcontains $c) { $incluse = $false; break } }
    if ($incluse) { $alertes.Add("regle '$($a.regle)' masquee par '$($b.regle)' : conditions incluses, meme action") }
  }
}

# 5. Lisibilite
$effectives = @($regles | Where-Object { -not $_.defaut })
if ($effectives.Count -gt $MaxRegles) {
  $alertes.Add("$($effectives.Count) regles pour un maximum conseille de $MaxRegles : decouper la table ou la reserver a un outil")
}

# Affichage
Write-Output "| Regle | Conditions | Action | Defaut |"
Write-Output "| --- | --- | --- | --- |"
foreach ($r in $regles) {
  $c = if ($r.nbConds -eq 0) { '(aucune)' } else { $r.conditions -join ' ET ' }
  $d = if ($r.defaut) { 'oui' } else { '' }
  Write-Output "| $($r.regle) | $c | $($r.action) | $d |"
}
Write-Output ""
Write-Output "Regles effectives : $($effectives.Count) | avec defaut : $(@($regles | Where-Object { $_.defaut }).Count)"
Write-Output ""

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

if ($bloquants.Count -gt 0) {
  Write-Output "VERDICT : refusee. Ne pas brancher cette table sur un flux en l'etat."
} elseif ($alertes.Count -gt 0) {
  Write-Output "VERDICT : exploitable avec reserves. Corriger les avertissements avant la mise en production."
} else {
  Write-Output "VERDICT : exploitable. Brancher sur le flux et journaliser chaque decision."
}
