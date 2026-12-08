<#
.SYNOPSIS
  Qualifie une demande client en niveau de maturite d'automatisation.

.DESCRIPTION
  Declencheur : une demande entrante (prospect, client existant, tache interne Neotech Lab)
  doit etre classee avant tout devis.

  Sortie attendue : un objet JSON avec le niveau (1 regles, 2 workflow+LLM, 3 agent),
  la technologie, la plateforme, les garde-fous obligatoires et un ROI estime.

  Base : unite 1 de la formation NovaSavo, trois niveaux de maturite et comparaison
  automatisation classique / automatisation par IA.

  Les trois notes vont de 0 a 2 :
    -Jugement      0 action mecanique, 1 decision simple et repetable, 2 decision complexe
    -Structuration 2 donnees parfaitement structurees, 0 texte libre ou documents varies
    -Variabilite   0 cas identiques, 2 cas imprevisibles

.PARAMETER VolumeHebdo
  Nombre d'occurrences traitees par semaine.

.PARAMETER TempsManuelMin
  Minutes de travail humain par occurrence.

.PARAMETER SecteurReglemente
  Finance, sante, juridique ou tout traitement de donnees personnelles sensibles.

.EXAMPLE
  .\qualification.ps1 -Jugement 0 -Structuration 2 -Variabilite 0 -VolumeHebdo 200 -TempsManuelMin 3
#>
param(
  [ValidateRange(0, 2)][int]$Jugement = 0,
  [ValidateRange(0, 2)][int]$Structuration = 2,
  [ValidateRange(0, 2)][int]$Variabilite = 0,
  [ValidateRange(0, 100000)][int]$VolumeHebdo = 50,
  [ValidateRange(0, 600)][int]$TempsManuelMin = 5,
  [switch]$SecteurReglemente
)

$score = $Jugement + (2 - $Structuration) + $Variabilite

if ($score -le 1) {
  $niveau = 1
  $techno = 'Regles fixes et workflow standard, sans LLM'
  $tauxAutomatisation = 0.70
}
elseif ($score -le 4) {
  $niveau = 2
  $techno = 'Workflow classique qui declenche un LLM pour le jugement'
  $tauxAutomatisation = 0.50
}
else {
  $niveau = 3
  $techno = 'Agent autonome avec memoire et outils, supervision minimale'
  $tauxAutomatisation = 0.35
}

$plateforme = 'n8n'
$alternative = 'Aucune necessaire, n8n deja en place'
if ($niveau -eq 1 -and -not $SecteurReglemente -and $Jugement -eq 0) {
  $alternative = 'Make ou Zapier si le client doit maintenir le workflow seul'
}

$gardeFous = @('Gerer les exceptions : notification, reprise ou validation humaine')
if ($niveau -ge 2) {
  $gardeFous += 'Controle par echantillon sur les sorties du LLM'
}
if ($niveau -eq 3) {
  $gardeFous += 'Plafond d iterations et escalade humaine obligatoire'
  $gardeFous += 'Journal des decisions de l agent'
}
if ($SecteurReglemente) {
  if ($niveau -lt 3) { $gardeFous += 'Journal des decisions avec source tracee' }
  $gardeFous += 'Validation humaine avant tout effet externe'
}

$heuresGagnees = [math]::Round(($VolumeHebdo * $TempsManuelMin / 60) * $tauxAutomatisation, 1)
$risque = if ($Variabilite -eq 2 -or $SecteurReglemente) { 'eleve' } elseif ($Variabilite -eq 1) { 'moyen' } else { 'faible' }

[pscustomobject]@{
  score            = $score
  niveau           = $niveau
  technologie      = $techno
  plateforme       = $plateforme
  alternative      = $alternative
  heures_gagnees   = $heuresGagnees
  risque           = $risque
  garde_fous       = $gardeFous
  taux_hypothese   = "Taux d automatisation $([int]($tauxAutomatisation*100)) pour cent : hypothese, a mesurer sur 4 semaines"
} | ConvertTo-Json -Depth 3
