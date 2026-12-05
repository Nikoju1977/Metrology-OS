# Metrology OS V4 — Studio Niko Design

**Browser-native measurement management, uncertainty budgets and traceable internal calibration records.**

Une GMAO métrologique multisectorielle pour structurer les équipements, procédures, interventions et décisions de mesure sans serveur obligatoire.

![UI](https://img.shields.io/badge/UI-Vanilla_JS-F7DF1E) ![Storage](https://img.shields.io/badge/Storage-Local_first-00897B) ![Integrity](https://img.shields.io/badge/Integrity-SHA--256-326CE5) ![Status](https://img.shields.io/badge/Status-prototype-orange) ![License](https://img.shields.io/badge/License-restricted-lightgrey)

**STUDIO NIKO DESIGN** · Build smart. Stay lightweight. Create without limits.

[English overview](#english-overview) · [Quickstart](#quickstart--démarrage-rapide) · [Issues](https://github.com/Nikoju1977/Metrology-OS/issues)

## Fiabilisation du moteur — 25 novembre 2026

[Correctif calculs et décisions](https://github.com/Nikoju1977/Metrology-OS/commit/a9f177b390d79f3b19e686b495d76c0b1791ddba) · [Priorité des non-conformités](https://github.com/Nikoju1977/Metrology-OS/commit/338080ef2ce8538cfb0fa2b03ccf2f55e230a773).

- Validation stricte des entrées, incertitudes non négatives, tolérances positives, coefficients nuls et négatifs pris en compte, facteur k configurable.
- Somme quadratique par Math.hypot ; calcul indépendant, sans covariances ni degrés de liberté. Comparaison décimale exacte par BigInt pour les frontières de décision, sous réserve des limites de représentation des champs HTML ; affichage numérique arrondi.
- Un point incomplet bloque une synthèse conforme ; une non-conformité identifiée prime même si d'autres points sont incomplets. La décision déclarée et la décision calculée sont conservées séparément avec les saisies brutes.
- Plus de remise en service ni de recalcul automatique d'échéance lors de l'enregistrement ; une décision non conforme place l'équipement en quarantaine. Les certificats, parc, procédures et autres modules sont conservés ; leurs parcours n'ont pas été qualifiés.
- 25 assertions JavaScript initiales et 4 assertions complémentaires ont réussi pendant la rédaction des fonctions. Source relue après publication. Aucun test navigateur, essai avec instrument, validation normative indépendante ou déploiement vérifié.

Les constats ci-dessous sur les défauts corrigés décrivent l'état historique avant ces commits. Le logiciel reste non qualifié pour la libération industrielle ; les données d'essai doivent être synthétiques. Le stockage, les certificats déclaratifs, les approbations et la traçabilité restent à renforcer.

## Qualification métrologique — cas de référence historiques

**Priorité P0 : aucune libération de produit sur la base de ce prototype.** La synthèse de conformité peut rester verte malgré un point non évalué ; une incertitude non renseignée peut être assimilée à zéro. Ces défauts historiques ont fait l'objet des correctifs décrits ci-dessus ; leur validation indépendante reste nécessaire.

Les cas ci-dessous sont des oracles de calcul construits sur des données fictives, non des résultats de tests exécutés. Toutes les valeurs d'un même cas utilisent une unité cohérente.

| Cas | Entrée synthétique | Résultat attendu |
| --- | --- | --- |
| Somme quadratique | Deux incertitudes-types directes 3 et 4, coefficients 1, indépendance supposée | uc = 5 ; U = 10 pour k = 2 |
| Limite de conformité | E = 8 ; U = 2 ; tolérance = 10 | Conforme selon la règle implémentée |
| Zone de garde | E = 9 ; U = 2 ; tolérance = 10 | Zone de garde |
| Non-conformité | E = 13 ; U = 2 ; tolérance = 10 | Non conforme |
| Donnée absente | Référence, indication, incertitude ou tolérance manquante | Bloquer toute décision globale de libération ; correction nécessaire |
| Coefficient nul | Contribution avec coefficient de sensibilité 0 | Contribution nulle ; le traitement actuel doit être corrigé |

Le facteur k = 2 n'établit pas à lui seul une probabilité de couverture donnée. Documenter les distributions, corrélations, unités, incertitudes des étalons et règles de décision approuvées. Une empreinte SHA-256 locale ne suffit pas à établir la traçabilité métrologique, laquelle requiert notamment une chaîne documentée d'étalonnages et leurs incertitudes.

**English:** Proposed reference cases cover uncertainty propagation, decision boundaries and missing inputs. No runtime execution or qualification was performed. Product release must remain blocked pending independent validation and remediation. Normative references are retained, not independently reassessed in this documentation revision.

> **Prototype non qualifié.** Inspection statique du code uniquement : aucun nouveau test d'exécution, audit de sécurité, benchmark, test physique, validation industrielle ou clinique n'a été effectué pour cette révision. Utiliser des données synthétiques.

## Pourquoi ce projet ?

Rassembler le suivi métrologique et les méthodes de décision dans une interface directement exploitable pour la démonstration et la qualification. Le calcul déterministe est lisible et reproductible en principe, sans dépendance à un LLM. Les référentiels sont des références de travail, non des preuves de conformité.

## Fonctionnalités clés

- 📏 Bibliothèque d'instruments, recherche multicritère, parc, échéances et alertes.
- 📋 Registre des procédures avec indices, statuts, rédacteur, vérificateur et approbateur déclarés.
- 🧮 Budget d'incertitude simplifié, calcul des erreurs et règle de décision par bande de garde.
- 📊 Historique d'étalonnage et périodicités proposées selon criticité, échecs et dérives.
- 🔐 Approbation interne avec empreinte SHA-256, identification QR, certificats internes imprimables et export JSON.

## Architecture & sécurité

```mermaid
flowchart TD
  A[Instrument register] --> B[Procedure and asset]
  B --> C[Measurement entry]
  C --> D[Error and decision rule]
  E[Uncertainty budget] --> D
  D --> F[Internal calibration record]
  F --> G[Interval recommendation]
  F --> H[Internal approval / SHA-256]
  H --> I[Local storage / JSON export]
  F --> I
```

### Algorithmes inspectés

| Fonction dans `index.html` | Méthode réelle |
| --- | --- |
| `calcUncertainty` | Normale : valeur / diviseur ; rectangulaire : valeur / √3 ; triangulaire : valeur / √6 ; directe : valeur ; multiplication par coefficient de sensibilité, somme quadratique, U = 2 uc. |
| `computeOpPoints` | E = indication − référence ; conforme si abs(E) + U ≤ tolérance, non conforme si abs(E) − U > tolérance, sinon zone de garde ; tolérance absente ou nulle = non évalué. |
| `calcAssetRecommendation` | Intervalle de base multiplié par facteurs heuristiques (criticité, non-conformités, variation de l'erreur maximale, trois dernières interventions), borné entre 3 et 36 mois. |
| `createApproval` / `sha256` | Hachage de la sérialisation JSON de l'enregistrement, de l'identité déclarée, du commentaire et de l'horodatage local. Web Crypto avec repli SHA-256 JavaScript. |

### Points critiques à corriger avant usage professionnel

- L'incertitude utilise k=2 et ne traite pas les covariances ni les degrés de liberté. La saisie vide est parfois assimilée à zéro, et un coefficient de sensibilité nul est remplacé par 1 ; valider les entrées et les cas limites.
- La synthèse verte de `computeOpPoints` peut apparaître lorsque des points sont incomplets ou non évalués. Ne pas interpréter cet affichage comme une libération de produit. Le statut global est saisi séparément ; une règle de blocage et une validation humaine sont nécessaires.
- La périodicité est une suggestion heuristique, pas une règle réglementaire ni une optimisation statistique validée. Ne pas prolonger un intervalle réglementaire à partir de ce calcul.
- Le stockage `localStorage` (avec repli mémoire) est modifiable, non chiffré et non partagé. Des suppressions sont possibles. Le nom et la fonction de l'approbateur sont déclaratifs, l'heure provient du poste et l'empreinte n'est ni une signature numérique authentifiée ni un journal inaltérable. Le code inspecté ne démontre pas une vérification indépendante et systématique de l'empreinte lors de la consultation. Les QR encodent notamment des données d'équipement en clair.
- Le code embarque un générateur QR tiers (avis MIT de Kazuhiko Arase visible) : aucune dépendance à installer n'est requise, mais ce n'est pas une absence de code tiers.

## Référentiels et limites de conformité

| Référentiel | Positionnement |
| --- | --- |
| [ISO 10012:2026](https://www.iso.org/standard/10012) | Management de la mesure : suivi des équipements et processus à qualifier. |
| [ISO/IEC 17025:2017](https://www.iso.org/standard/66912.html) | Compétence des laboratoires : références, incertitudes, traçabilité et décisions à valider ; pas d'accréditation. |
| [JCGM 100 et JCGM 106](https://www.bipm.org/en/web/guest/publications/guides) | Guides pour incertitude et évaluation de conformité ; modèle du prototype non validé. |
| ISO 9001 et référentiels sectoriels | Gestion documentaire et suivi des ressources de mesure ; applicabilité à déterminer. |

Le catalogue de normes intégré indique une date de vérification au 24 septembre 2026 ; ce README ne constitue pas une revue de toutes ses notices. Les textes protégés ne sont pas redistribués. Aucune conformité à ISO 13485, IEC 62304 ou FDA 21 CFR Part 11 n'est revendiquée.

## Quickstart / Démarrage rapide

Ouvrir `index.html` ou lancer `python3 -m http.server 8000` à la racine, puis http://localhost:8000/. Utiliser exclusivement des données fictives pour les essais ; consulter une fiche instrument, saisir des valeurs de référence et exporter le registre JSON. L'export n'établit pas une restauration validée.

## Documentation technique historique

Les informations antérieures ci-dessous sont conservées pour le contexte ; les constats de l'inspection statique et les limites explicites ci-dessus priment sur toute formulation historique trop générale.

GMAO métrologique autonome en HTML : parc instruments, procédures, étalonnages, périodicités, incertitudes, certificats, conformité, référentiels et recherche.

## Version
Metrology OS V4 — base multi-domaines avec procédures maîtrisées et recherche intégrée au tableau des instruments.

## Utilisation
Ouvrir `index.html` dans un navigateur moderne.

## Référentiels
Les références normatives sont identifiées et reliées à leurs sources officielles quand disponibles. Les textes complets des normes protégées (ISO, IEC, AFNOR, RCC-M/AFCEN, etc.) ne sont pas redistribués ; leur consultation reste soumise aux droits/licences applicables.

## Données
Le prototype fonctionne principalement côté navigateur. Pour une utilisation industrielle multi-utilisateur, prévoir une base de données, authentification, sauvegardes, gestion des rôles et veille normative serveur.


## Démarrage et périmètre

**Thème : industrie · métrologie · gestion des équipements.** Aucun installateur n'est nécessaire pour l'interface actuelle : ouvrir `index.html` ou lancer `python3 -m http.server 8000` dans le dossier du projet, puis visiter http://localhost:8000/.

Cette interface vise une **démonstration de méthodes de suivi**, pas la production d'un certificat d'étalonnage accrédité. Les résultats et décisions de conformité doivent être confirmés par une procédure maîtrisée, des équipements étalonnés et des personnes compétentes. Les références aux normes ne constituent pas une certification ISO ni une autorisation de redistribution de leurs textes.

## Points à valider pour une mise en production

- Traçabilité des mesures, des versions de procédures et des décisions.
- Sauvegardes, gestion des rôles et journal d'audit immuable.
- Tests de calculs d'incertitude avec cas de référence validés.
- Contrôles d'accessibilité et essais multi-navigateurs.

**Statut :** prototype navigateur ; aucune qualification métrologique ou mise en production n'est attestée par ce README.

[Catalogue des projets Studio Niko Design](https://github.com/Nikoju1977).


## Utilisation et vérifications

Le dépôt contient une application autonome en `index.html`. Pour la consulter dans un navigateur moderne, ouvrir ce fichier ou démarrer un serveur local :

```bash
python3 -m http.server 8000
```

Puis accéder à http://localhost:8000/.

**Avant un déploiement professionnel :** inventorier les données enregistrées par l'interface, vérifier leur sauvegarde et leur restauration, définir les profils d'accès, valider les calculs d'incertitude sur des cas de référence et conserver la traçabilité des procédures appliquées. Une interface de métrologie ne constitue pas à elle seule une preuve de conformité à un référentiel ISO.

**Maturité :** prototype ; aucun audit de certification, contrôle métrologique indépendant ni test navigateur n'est revendiqué ici.

[Voir les autres projets Studio Niko Design](https://github.com/Nikoju1977).

## Roadmap & contribution

Propositions non terminées :

- [ ] Corriger les validations d'entrée, les états non évalués et la règle de libération.
- [ ] Valider les calculs sur jeux de référence indépendants et documenter les hypothèses.
- [ ] Mettre en place identité, droits, sauvegarde/restauration, journal append-only protégé et vérification d'intégrité.
- [ ] Qualifier la veille normative, les périodicités et les procédures par domaine.

**Première contribution / `good first issue` (label proposé, non créé ici) :** Proposer un cas synthétique de calcul d'incertitude ou de bande de garde avec résultat attendu indépendant. Les rapports reproductibles sont bienvenus dans les [issues](https://github.com/Nikoju1977/Metrology-OS/issues). Ne publier aucune donnée personnelle, industrielle, médicale ou confidentielle. Toute modification ou redistribution reste soumise aux droits existants.

## English overview

Metrology OS is a browser-based measurement management prototype with instrument and procedure registers, calibration records, a simplified uncertainty budget, a guard-band rule, interval suggestions and internal approval hashes. Local storage is editable and not encrypted; an approval hash is not an authenticated signature or immutable audit trail. Input-validation gaps, incomplete-point handling and the fixed coverage factor require correction and independent validation. It is not an accredited calibration system. Serve the root over localhost or open index.html with synthetic data.

No new runtime, security, clinical or industrial validation was performed during this documentation update. Feedback is welcome within the existing rights framework.

## Licence & auteur / License & author

**© 2026 Studio Niko Design — [Nikoju1977](https://github.com/Nikoju1977).** [Notice de droits / Copyright notice](LICENSE.md) : tous droits réservés pour les contributions originales concernées ; l'accès public au code ne constitue pas une licence open source. Les composants tiers conservent leurs licences propres. Aucun fichier de licence n'a été modifié.


## Qualification des calculs — 25 novembre 2026

[Correctif précision](https://github.com/Nikoju1977/Metrology-OS/commit/c2a25d0f5a841868c1fa7eab1173fb45db11d6ec) : le moteur calcule désormais la différence décimale exacte avant sa conversion en nombre JavaScript, limitant l'annulation numérique des valeurs proches. Les entrées non nulles devenant zéro par sous-dépassement et les résultats non représentables sont refusés. Le budget RSS indépendant utilise une accumulation hypot et un plafond de 10 000 composantes ; aucun modèle de covariance n'est implémenté. Les valeurs affichées restent arrondies par fmt.

[Test des fonctions de production](tests/metrology.test.cjs), exécuté par la CI : cas frontières, référence entière indépendante de 6 561 combinaisons, composantes normales/rectangulaires/triangulaires/directes, sensibilité nulle ou négative, entrées invalides. Exécution locale depuis la racine : `node tests/metrology.test.cjs`. Le [run de qualification](https://github.com/Nikoju1977/Metrology-OS/actions/runs/45705919795) doit être contrôlé avant de revendiquer la réussite. Ce test extrait les fonctions JavaScript réellement utilisées par la page ; il ne qualifie pas l'interface, la traçabilité physique, les certificats ou l'accréditation. La règle de décision reste un choix interne à approuver avant usage métier.

## Extension exploitation, instruments et ingénierie (branche enterprise)

Le menu **Exploitation & instruments** ajoute :

- Recherche du parc et consultation de la fiche existante ; réservations avec contrôle des chevauchements, sorties/réceptions, refus des sorties pour équipement échu, en quarantaine ou à échéance inconnue.
- Bons d'expédition/réception et étiquettes Code 128 et Data Matrix imprimables. Lecture via scanner configuré en clavier ; pas de décodeur caméra universel. Générateur bwip-js v4.6.0 embarqué localement avec [notice de licence](workflows/bwip-js-LICENSE.txt).
- Registre des dépenses mensuelles/annuelles en centimes entiers, échéances, rapports à revoir et retours en retard ; export JSON.
- Annuaire des laboratoires, demande par courriel, saisie des métadonnées des certificats externes, revue humaine, journal par équipement. Pas de connecteur de laboratoire ni import automatique PDF qualifié.
- Registre de preuves pour ISO 9001, ISO 10012, EN 9100, ISO 13485, ISO/IEC 17025, ISO 15189, IATF 16949 : édition et clause à identifier, preuve et revue. Ne démontre pas la conformité aux normes.
- Répétabilité, conversions, résolution, Pp/Ppk (écart-type global, non Cp/Cpk), R&R ANOVA croisé équilibré avec interaction, et 15 formules d'ingénierie avec unités et hypothèses.
- Microphone Web Audio (dBFS RMS, moyenne énergétique indicative, maximum RMS, spectre, estimation SPL non pondérée après référence stable et traitements micro annoncés désactivés), accélération dynamique, inclinaison et chronomètre. HTTPS/localhost, permission et capteurs compatibles nécessaires. Pas de mesure IEC 61672 ni ISO 20816 qualifiée. Une calibration ponctuelle ne compense pas la réponse fréquentielle du microphone. Aucun enregistrement audio transmis.

### Envoi périodique des indicateurs

Exporter le registre depuis le menu vers un dossier local non partagé. Tester sans envoyer :
```sh
python3 workflows/send_kpi.py /chemin/prive/metrology-enterprise.json
```
Configurer localement METRO_SMTP_HOST, METRO_SMTP_PORT (465 par défaut), METRO_SMTP_USER, METRO_SMTP_PASSWORD, METRO_SMTP_FROM et METRO_SMTP_TO. Ajouter --send pour envoyer via SMTP SSL, puis programmer la commande via cron ou le Planificateur de tâches. Le script refuse un export daté d'un autre jour. L'export doit être actualisé avant l'exécution ; pas de synchronisation automatique avec le navigateur. Ne jamais déposer les exports ou secrets dans GitHub. Aucun compte SMTP n'est configuré par défaut.

### Qualification

```sh
node tests/workflows.test.cjs
node tests/metrology.test.cjs
```
46 assertions des nouveaux moteurs ont réussi dans un environnement JavaScript avec adaptateur d'assertions ; les scripts sont syntaxiquement analysables. GitHub Actions doit confirmer leur exécution Node. Les parcours UI, l'impression, la lecture physique des codes, les capteurs, le SMTP et les règles de décision restent à valider indépendamment. Stockage local sans authentification ni protection multi-utilisateur ; pas de libération industrielle ou de certification automatique.

## Laboratoire connecté — inspection dimensionnelle

Le panneau **Laboratoire connecté** dans Exploitation & instruments prend en charge 16 familles de mesure : pied à coulisse, micromètre, comparateur, MMT (valeurs simples), rugosimètre, luxmètre, thermomètre, hygromètre, multimètre, manomètre, dynamomètre, couplemètre, vibromètre, sonomètre, balance, inclinomètre. Sélectionner l'équipement du parc, l'unité, l'opérateur et la référence de configuration/certificat. Les acquisitions restent non revues.

- Saisie manuelle ou clavier HID terminée par Entrée.
- Web Serial, 8N1 sans contrôle de flux, débit réglable, appareils USB/série compatibles. Web Bluetooth LE, UUID service et caractéristique de notifications selon documentation du fabricant.
- Protocole ASCII : une valeur décimale signée (9 chiffres entiers et 6 décimales au maximum), optionnellement suivie d'un espace et de l'unité exacte, terminée par CR/LF. Trames propriétaires/binaires non prises en charge. La configuration de mesure est figée pendant une connexion. Aucun pilote universel ni connexion matérielle qualifiée.
- Journal brut local, 10 000 enregistrements, export JSON. Pas d'authentification, d'audit immuable ni transfert automatique vers une décision d'étalonnage.
- Calculs exacts décimaux : limites, jeu/serrage/transition, décision interne avec incertitude élargie, chaîne de cotes au pire cas, étendue des indications échantillonnées.
- Écarts ISO 286 à saisir depuis une source autorisée ou un plan approuvé ; pas de reproduction des tables normatives. L'étendue du comparateur ne constitue pas un calcul de zone de tolérance GPS/GD&T, de circularité ou de planéité.

Sources techniques : [ISO 286-1](https://www.iso.org/fr/standard/45975.html), [Web Serial](https://developer.mozilla.org/en-US/docs/Web/API/Web_Serial_API), [Web Bluetooth](https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API). Les connexions nécessitent un navigateur compatible et HTTPS/localhost ; la compatibilité n'est pas universelle, notamment sur iOS. Le mode manuel reste disponible.

Tests : `node tests/inspection.test.cjs` (32 assertions de référence). Qualification navigateur, appareils physiques et conformité normative non effectuées. Utiliser des données fictives jusqu'à qualification.

## Engineering Pro — SPC, géométrie et rapports

Dans Exploitation & instruments, le panneau Engineering Pro accepte les mesures saisies par l'utilisateur (aucune mesure simulée préchargée).
- Cartes I-MR exploratoires et surveillance avec référence historique séparée, limites à trois sigma estimées par étendue mobile de deux observations (d2 = 1,128 ; D4 = 3,267). Signal hors limites uniquement, pas de tests de séries complémentaires ; évaluer stabilité, autocorrélation et représentativité avant exploitation.
- Plan orthogonal ajusté par moindres carrés sur coordonnées XYZ et cercle ajusté algébriquement sur XY, avec étendue des résidus. Ces indicateurs ne sont ni des évaluations de zone minimale GPS/GD&T, ni des décisions de conformité. Pas de calcul de cylindricité ni import CAD.
- Tendance linéaire descriptive de dérive, sans prédiction qualifiée ni changement d'échéance.
- Rapport imprimable/JSON avec données d'entrée, méthode, résultat, équipement, lot, opérateur déclaré et référence de plan. Certificat PDF facultatif : empreinte du fichier, sans extraction ni vérification du contenu.
- Vérification SHA-256 du rapport ; un tiers capable de modifier le rapport et son empreinte peut contourner ce contrôle. Ce n'est pas une signature numérique, une identité authentifiée ou un journal immuable.
- Export des rapports chiffré AES-256-GCM, sel et IV aléatoires, dérivation PBKDF2-SHA256 (600 000 itérations), mot de passe de 12 caractères minimum. HTTPS/localhost requis ; le stockage local courant demeure non chiffré. L'ouverture de l'archive vérifie les empreintes et produit un fichier déchiffré sans écraser le registre. Aucun secret ni donnée envoyé à un serveur.
- Tests : `node tests/quality.test.cjs` sous Node 22. 22 assertions numériques exécutées avec adaptateur JS ; 7 assertions cryptographiques supplémentaires dans la CI Node. Qualification navigateur, validation indépendante et essais physiques non effectués.

Références : [NIST Individuals Control Charts](https://itl.nist.gov/div898/handbook/pmc/section3/pmc322.htm), [NIST Reference Algorithms for Coordinate Metrology](https://www.nist.gov/publications/reference-algorithms-chebyshev-and-one-sided-data-fitting-coordinate-metrology). Les critères géométriques de ce module ne revendiquent pas l'implémentation des algorithmes de référence NIST.

Restent à développer/qualifier : import DXF/STEP et certificats PDF, zone minimale, cylindricité, authentification et base de données multi-utilisateur, audit protégé, assistant IA local spécialisé. Ne pas utiliser pour libération industrielle avant qualification.

## Metrology Intelligence — 12 agents

Le panneau Intelligence coordonne douze contrôles déterministes en lecture seule : équipement/échéance, preuves normatives globales, cote avec incertitude, non-conformités, budget RSS indépendant, tendance de dérive, métadonnées certificat, cohérence du journal d'acquisition, SPC, exposition de photo locale, synthèse et supervision. Les données manquantes sont signalées ; aucune libération automatique. CAD ne lit pas les formats DXF/STEP et VISION ne détecte pas les défauts physiques : il calcule uniquement des indicateurs d'exposition et l'empreinte de l'image. Le certificat est contrôlé sur ses métadonnées, pas son texte PDF. Le superviseur ne certifie pas les résultats.

**Option générative locale Ollama (facultative).** Installer Ollama sur le poste, désactiver son mode cloud (`OLLAMA_NO_CLOUD=1`, ou `disable_ollama_cloud: true` dans sa configuration) et redémarrer. Installer un modèle local avec un tag explicite, après vérification de sa licence et de sa mémoire nécessaire. Démarrer l'application avec `python3 -m http.server 8000 --bind 127.0.0.1` et ouvrir `http://127.0.0.1:8000`. L'interface appelle exclusivement `http://127.0.0.1:11434/api/chat` à la demande de l'utilisateur, après consentement ; autoriser uniquement l'origine locale exacte si nécessaire dans Ollama (voir documentation). Ne pas exposer Ollama sur Internet. L'application ne peut pas vérifier indépendamment que le serveur local a désactivé ses fonctions cloud. Les agents déterministes restent utilisables sans Ollama, modèle, clé API ou abonnement. Un seul modèle local peut expliquer les preuves de chacun des agents ou produire une synthèse ; il n'y a pas douze modèles préinstallés. Aucune action externe, aucun outil d'écriture. Réponses génératives non vérifiées et séparées des résultats calculés. Le navigateur peut bloquer l'accès local depuis un site distant ; privilégier l'exécution locale.

Documentation officielle : https://docs.ollama.com/api/chat et https://docs.ollama.com/faq. Tests : `node tests/intelligence.test.cjs` (contrôles déterministes et transport HTTP simulé). Une session réelle Ollama, les parcours navigateur et la qualification industrielle restent à valider. Aucun nouveau modèle ni matériel n'est fourni. Le stockage navigateur courant reste modifiable et non authentifié.
