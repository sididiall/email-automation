<#
.SYNOPSIS
  Genere le plan des 90 premiers jours d'une mission client et controle les acces.

.DESCRIPTION
  Declencheur : signature d'un contrat client, avant le premier jour de production.

  Sortie attendue : un calendrier markdown des quatre phases avec dates calculees,
  la liste des acces a obtenir, et un verdict sur l'equilibre quick wins / fondations.

  Base : unite 7 de la formation NovaSavo, structure des 90 premiers jours en quatre
  phases, piege des acces, equilibre entre gains rapides et fondations durables.

  Les quatre phases et leurs bornes :
    semaines 1-2   onboarding et acces
    semaines 3-4   audit et plan d'action
    mois 2         premiers chantiers
    mois 3         premier bilan chiffre

  Le script ne facture rien et ne produit aucun engagement commercial. Il fixe
  l'echeance des jalons et rappelle ce qui bloque la production.

.PARAMETER DateDebut
  Date de demarrage de la mission, au format aaaa-mm-jj.

.PARAMETER Segment
  recrutement, comptabilite ou immobilier.

.PARAMETER QuickWin
  Le gain visible attendu sous trois semaines.

.PARAMETER Fondation
  Le chantier de fond qui paie dans six mois.

.PARAMETER Acces
  Acces deja obtenus, separes par des virgules. Valeurs reconnues : site, outils,
  comptes, historique, interlocuteur, donnees.

.EXAMPLE
  .\plan-90-jours.ps1 -DateDebut 2026-11-03 -Segment recrutement -QuickWin "relance automatique des candidats" -Fondation "socle de suivi des candidatures" -Acces site,outils
#>
param(
  [Parameter(Mandatory = $true)][string]$DateDebut,
  [Parameter(Mandatory = $true)][ValidateSet('recrutement', 'comptabilite', 'immobilier')][string]$Segment,
  [string]$QuickWin = '',
  [string]$Fondation = '',
  [string[]]$Acces = @()
)

try { $debut = [datetime]::ParseExact($DateDebut, 'yyyy-MM-dd', $null) }
catch { throw "DateDebut invalide : '$DateDebut'. Format attendu aaaa-mm-jj." }

$phases = @(
  @{ Nom = 'Onboarding et acces'; Du = 0; Au = 13; Livrable = 'acces complets, interlocuteur unique nomme, historique transmis' },
  @{ Nom = 'Audit et plan d action'; Du = 14; Au = 27; Livrable = 'feuille de route priorisee et objectif chiffre par trimestre' },
  @{ Nom = 'Premiers chantiers'; Du = 28; Au = 58; Livrable = 'quick win livre et fondation demarree' },
  @{ Nom = 'Premier bilan chiffre'; Du = 59; Au = 89; Livrable = 'tendance de productivite, tenue du planning, qualite de relation' }
)

Write-Output "# Plan des 90 premiers jours"
Write-Output ""
Write-Output "Segment : $Segment. Debut : $($debut.ToString('yyyy-MM-dd')). Fin : $($debut.AddDays(89).ToString('yyyy-MM-dd'))."
Write-Output ""
Write-Output "| Phase | Du | Au | Livrable attendu |"
Write-Output "| --- | --- | --- | --- |"
foreach ($p in $phases) {
  $d1 = $debut.AddDays($p.Du).ToString('yyyy-MM-dd')
  $d2 = $debut.AddDays($p.Au).ToString('yyyy-MM-dd')
  Write-Output "| $($p.Nom) | $d1 | $d2 | $($p.Livrable) |"
}
Write-Output ""

$requis = [ordered]@{
  site           = 'acces au site ou a la page publique'
  outils        = 'acces aux outils metier existants'
  comptes       = 'acces aux comptes et boites mail concernees'
  historique    = 'historique des echanges et des actions passees'
  interlocuteur = 'interlocuteur unique cote client'
  donnees       = 'donnees de depart pour mesurer le avant'
}
$obtenus = @($Acces | ForEach-Object { $_.ToLower().Trim() } | Where-Object { $_ -ne '' })
$manquants = @($requis.Keys | Where-Object { $obtenus -notcontains $_ })

Write-Output "## Acces"
Write-Output ""
foreach ($k in $requis.Keys) {
  $etat = if ($obtenus -contains $k) { 'obtenu' } else { 'MANQUANT' }
  Write-Output "- $k : $($requis[$k]) - $etat"
}
Write-Output ""

if ($manquants.Count -gt 0) {
  Write-Output "ALERTE : $($manquants.Count) acces manquant(s) : $($manquants -join ', ')."
  Write-Output "Chaque semaine passee a courir apres un acces est une semaine facturee sans production."
}
else {
  Write-Output "Acces complets : la production peut demarrer sans attente."
}
Write-Output ""

Write-Output "## Equilibre des premiers chantiers"
Write-Output ""
$qw = if ($QuickWin.Trim() -ne '') { $QuickWin.Trim() } else { '' }
$fd = if ($Fondation.Trim() -ne '') { $Fondation.Trim() } else { '' }

if ($qw -eq '' -and $fd -eq '') {
  Write-Output "REFUS : aucun quick win ni fondation declares. Une mission sans gain visible a trois semaines fait douter le client, une mission sans fondation ne laisse rien apres six mois."
}
elseif ($qw -eq '') {
  Write-Output "ALERTE : fondation declaree ('$fd') mais aucun quick win. Le client n aura aucun signe tangible avant six mois."
}
elseif ($fd -eq '') {
  Write-Output "ALERTE : quick win declare ('$qw') mais aucune fondation. Le client sera satisfait trois semaines puis constatera que rien ne tient."
}
else {
  Write-Output "Quick win, trois semaines : $qw"
  Write-Output "Fondation, six mois : $fd"
  Write-Output "Equilibre respecte : un signe visible a trois semaines, une base qui tient a six mois."
}
Write-Output ""

$revue = $debut.AddDays(76).ToString('yyyy-MM-dd')
$sortie = $debut.AddDays(89).ToString('yyyy-MM-dd')
Write-Output "## Portes de decision"
Write-Output ""
Write-Output "- Revue de perimetre le $revue : recadrer si le planning glisse, ne pas attendre la fin."
Write-Output "- Point de sortie le $sortie : mesurer la tendance de productivite, la tenue du planning et la qualite de relation. Activer la clause de sortie si les trois sont mauvais."
Write-Output "- Regle : la trajectoire et le respect du plan annonce comptent plus qu un resultat definitif a 90 jours."
