<#
.SYNOPSIS
  Verifie qu'une etude de cas est publiable avant de la mettre dans le portfolio.

.DESCRIPTION
  Declencheur : avant de publier une etude de cas sur le portfolio ou dans une proposition.

  Sortie attendue : tableau markdown des etudes, statut publiable ou incomplete,
  et liste precise de ce qui manque a chacune.

  Base : unite 6 de la formation NovaSavo. Un portfolio demontre des systemes,
  pas des competences. Chaque projet doit illustrer un probleme metier identifie,
  une solution technique construite et un resultat observable.

  Regles de refus, volontairement strictes :
    probleme et solution   30 caracteres minimum, sinon c'est un slogan
    unite_travail          obligatoire, sinon l'adoption n'est pas mesurable
    resultat_chiffre       doit contenir un chiffre, sinon il n'est pas observable
    preuve                 obligatoire : mesure, capture, temoignage ou journal
    segment                doit figurer parmi les segments retenus
    anonymisation          aucun nom de client reel dans la colonne preuve

.PARAMETER Path
  Fichier CSV, separateur point-virgule, issu de etudes-de-cas.csv.

.PARAMETER AutoriserNomClient
  Par defaut refuse tout nom de client dans la preuve. Passer ce commutateur
  uniquement si le client a donne un accord ecrit de citation.
#>
param(
  [Parameter(Mandatory = $true)][string]$Path,
  [switch]$AutoriserNomClient
)

if (-not (Test-Path -LiteralPath $Path)) { throw "Fichier introuvable : $Path" }

$segments = @('recrutement', 'comptabilite', 'immobilier', 'formation')
$rows = @(Import-Csv -LiteralPath $Path -Delimiter ';' -Encoding UTF8 | Where-Object { $_.reference -and $_.reference.Trim() -ne '' })

if ($rows.Count -eq 0) {
  Write-Output "Aucune etude de cas saisie. Le portfolio ne peut pas encore s'appuyer sur des preuves."
  Write-Output "Alternative honnete : documenter les systemes internes deja en exploitation (CRM, relances, generation de documents) comme systemes construits, sans les presenter comme des missions clients."
  return
}

$resultats = foreach ($r in $rows) {
  $manques = @()
  if (($r.probleme -as [string]).Trim().Length -lt 30) { $manques += 'probleme trop court (30 caracteres minimum)' }
  if (($r.solution -as [string]).Trim().Length -lt 30) { $manques += 'solution trop courte (30 caracteres minimum)' }
  if ([string]::IsNullOrWhiteSpace($r.unite_travail)) { $manques += 'unite de travail absente' }
  if (($r.resultat_chiffre -as [string]) -notmatch '\d') { $manques += 'resultat non chiffre (aucun chiffre detecte)' }
  if ([string]::IsNullOrWhiteSpace($r.preuve)) { $manques += 'preuve absente' }
  if ($segments -notcontains ($r.segment -as [string]).Trim().ToLower()) { $manques += "segment inconnu : '$($r.segment)'" }
  if (-not $AutoriserNomClient -and ($r.preuve -as [string]) -match '\b(SARL|SAS|SA|SARLU|GIE|EURL)\b') {
    $manques += 'preuve contenant une raison sociale : anonymiser ou passer -AutoriserNomClient avec accord ecrit'
  }
  [pscustomobject]@{
    reference = $r.reference
    segment   = $r.segment
    statut    = if ($manques.Count -eq 0) { 'publiable' } else { 'incomplete' }
    manques   = $manques
  }
}

Write-Output "| Reference | Segment | Statut |"
Write-Output "| --- | --- | --- |"
foreach ($x in $resultats) {
  Write-Output "| $($x.reference) | $($x.segment) | $($x.statut) |"
}
Write-Output ""

$ok = @($resultats | Where-Object statut -eq 'publiable').Count
Write-Output "Publiables : $ok sur $($resultats.Count)."
foreach ($x in ($resultats | Where-Object statut -ne 'publiable')) {
  Write-Output "  $($x.reference) :"
  $x.manques | ForEach-Object { Write-Output "    - $_" }
}

Write-Output ""
if ($ok -eq 0) {
  Write-Output "RECOMMANDATION : aucune etude publiable. Ne pas publier de portfolio oriente client : documenter d'abord les systemes internes en exploitation."
}
elseif ($ok -lt 3) {
  Write-Output "RECOMMANDATION : $ok etude(s) publiable(s). Suffisant pour une premiere presence, insuffisant pour revendiquer une specialisation sectorielle. Viser une par segment retenu."
}
else {
  Write-Output "RECOMMANDATION : $ok etudes publiables. Le portfolio peut revendiquer les segments couverts."
}
