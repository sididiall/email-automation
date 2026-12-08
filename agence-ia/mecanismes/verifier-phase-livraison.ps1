<#
.SYNOPSIS
  Controle qu'une phase de livraison est franchissable avant de passer a la suivante.

.DESCRIPTION
  Declencheur : fin d'une phase de livraison, avant d'ouvrir la suivante.

  Sortie attendue : la liste des elements obligatoires de la phase, leur etat,
  et un verdict franchissable ou bloque avec les manques nommes.

  Base : unite 8 de la formation NovaSavo. Cadre de livraison en sept phases,
  checklist d'integration client en cinq domaines, normes de construction en
  quatre domaines, documents de remise au nombre de quatre.

  Le script ne juge pas la qualite du travail. Il verifie la presence des
  elements dont l'absence provoque du retravail ou une perte de confiance.

.PARAMETER Phase
  Numero de la phase, de 1 a 7.

.PARAMETER Elements
  Elements deja satisfaits, separes par des virgules. Les noms exacts sont
  affiches par le script quand on lance -Lister.

.EXAMPLE
  .\verifier-phase-livraison.ps1 -Phase 1 -Lister

.EXAMPLE
  .\verifier-phase-livraison.ps1 -Phase 1 -Elements entretiens,objectifs,flux,donnees,acces
#>
param(
  [Parameter(Mandatory = $true)][ValidateRange(1, 7)][int]$Phase,
  [string[]]$Elements = @(),
  [switch]$Lister
)

$phases = @{
  1 = @{
    Nom = 'Decouverte'
    Role = 'clarifier le resultat commercial et les contraintes avant toute conception'
    Requis = [ordered]@{
      entretiens = '3 a 5 entretiens de 60 a 90 minutes realises'
      objectifs  = 'objectifs commerciaux du client explicites'
      flux       = 'flux de travail actuels documentes, avec leurs canaux'
      donnees    = 'disponibilite et qualite des donnees evaluees'
      technique  = 'contraintes techniques et dependances identifiees'
      acces      = 'acces aux systemes obtenus pendant la decouverte, pas apres'
    }
  }
  2 = @{
    Nom = 'Cadrage'
    Role = 'prevenir la derive de perimetre avant qu elle ne commence'
    Requis = [ordered]@{
      perimetre   = 'perimetre ecrit, aligne sur l offre et le prix'
      livrables   = 'livrables listes et acceptes par le client'
      criteres    = 'criteres de succes mesurables fixes AVANT la construction'
      proprietaire = 'proprietaire unique nomme cote client'
      communication = 'canaux, frequence des mises a jour et delais de reponse'
      horsperimetre = 'hors-perimetre ecrit noir sur blanc'
    }
  }
  3 = @{
    Nom = 'Conception'
    Role = 'servir de plan directeur approuve avant la construction'
    Requis = [ordered]@{
      architecture = 'architecture documentee et lisible'
      exemples     = 'jeu de 100 a 1000 exemples couvrant cas normaux et limites'
      gardefous    = 'garde-fous IA definis : validation, seuils de confiance, revue humaine'
      deploiement  = 'strategie de deploiement et de retour arriere'
      validation   = 'architecture approuvee par le client avant developpement'
    }
  }
  4 = @{
    Nom = 'Construction'
    Role = 'implementer selon des normes qui rendent le systeme maintenable'
    Requis = [ordered]@{
      nommage        = 'conventions de nommage appliquees'
      journalisation = 'journalisation et piste d audit en place'
      permissions    = 'permissions au moindre privilege'
      sousflux       = 'authentification, validation, reprises et notifications en sous-flux reutilisables'
      configuration  = 'aucune valeur codee en dur, tout en configuration'
    }
  }
  5 = @{
    Nom = 'QA / UAT'
    Role = 'prouver que le systeme fonctionne, pas seulement qu il demontre bien'
    Requis = [ordered]@{
      qaplanifiee = 'fenetre de QA bloquee dans le calendrier du sprint, pas apres'
      caslimites  = 'cas limites testes'
      degrades    = 'formats degrades testes'
      uat         = 'recette client realisee avec les criteres de succes du cadrage'
      seuils      = 'seuils de confiance et escalade humaine verifies en conditions reelles'
    }
  }
  6 = @{
    Nom = 'Lancement'
    Role = 'deployer en production sans laisser le client dependant'
    Requis = [ordered]@{
      docarchitecture = 'documentation d architecture remise'
      guideutilisation = 'guide d utilisation remis'
      guidedepannage  = 'guide de depannage remis'
      docmaintenance  = 'documentation de maintenance remise'
      plansecours     = 'plan de secours et procedure de retour arriere connus du client'
      formation       = 'session de demonstration en direct realisee'
    }
  }
  7 = @{
    Nom = 'Optimisation et maintenance'
    Role = 'maintenir le systeme sain et la relation vivante'
    Requis = [ordered]@{
      suivi      = 'suivi en place sur les indicateurs du cadrage'
      goulots    = 'alerte sur les taches bloquantes'
      boucle48   = 'boucle de reponse sous 48 heures sur les signaux client'
      revue90    = 'revue a 90 jours planifiee'
      adoption   = 'mesure de l adoption reelle, pas de la feuille de temps'
    }
  }
}

$p = $phases[$Phase]

if ($Lister) {
  Write-Output "Phase $Phase - $($p.Nom)"
  Write-Output "Role : $($p.Role)"
  Write-Output ""
  Write-Output "Elements obligatoires :"
  foreach ($k in $p.Requis.Keys) { Write-Output "  $k : $($p.Requis[$k])" }
  return
}

$faits = @($Elements | ForEach-Object { $_.ToLower().Trim() } | Where-Object { $_ -ne '' })
$inconnus = @($faits | Where-Object { -not $p.Requis.Contains($_) })
if ($inconnus.Count -gt 0) {
  Write-Output "ATTENTION : element(s) inconnu(s) pour la phase $Phase - $($inconnus -join ', ')."
  Write-Output "Elements valides : $($p.Requis.Keys -join ', ')."
  Write-Output ""
}

$manquants = @($p.Requis.Keys | Where-Object { $faits -notcontains $_ })

Write-Output "Phase $Phase - $($p.Nom)"
Write-Output "Role : $($p.Role)"
Write-Output ""
foreach ($k in $p.Requis.Keys) {
  $etat = if ($faits -contains $k) { 'OK' } else { 'MANQUANT' }
  Write-Output "  [$etat] $k : $($p.Requis[$k])"
}
Write-Output ""

if ($manquants.Count -eq 0) {
  Write-Output "VERDICT : phase franchissable. $($p.Requis.Count) elements sur $($p.Requis.Count) satisfaits."
}
else {
  Write-Output "VERDICT : phase bloquee. $($manquants.Count) manque(s) sur $($p.Requis.Count) : $($manquants -join ', ')."
  if ($Phase -eq 1) { Write-Output "Rappel : une decouverte negligee produit trois fois plus de retravail en aval." }
  if ($Phase -eq 5) { Write-Output "Rappel : une demonstration convaincante ne prouve pas qu une automatisation est livrable." }
}
