# Pages de démonstration
- [x] Montrer l’accueil avec une invitation animée à cliquer sur Compte, sans ouverture automatique ; accès acheteur/vendeur vérifiés sur ordinateur et téléphone, aucune erreur d’exécution.
- [x] Corriger la destination du QR code vendeur : lien vers le site consulté plutôt que la version publiée antérieure ; deux scénarios ouverts sur téléphone après code postal, 13 tests réussis.
- [x] Déplacer les accès Acheteur / Vendeur dans le sous-menu Compte et retirer les boutons dédiés des pages du compte.
- [x] Remonter Mes coordonnées en tête du menu vendeur, retirer Paramètres et reprendre le fond sombre et les repères verts/orange du menu acheteur.
- [x] Ajouter les paramètres fictifs complets de Mme Marchand avec IBAN, Indivisions décoché, newsletter facultative et repères allumés/éteints dans le menu sombre ; modifications et isolation des deux scénarios vérifiées sur ordinateur et téléphone, 16 tests réussis.
- [x] Simplifier le résumé vendeur en Total adjugés et Adjudications encaissées, au prix marteau uniquement ; supprimer la demande de net vendeur.
- [x] Ajouter dans Compte le choix Acheteur / Vendeur, avec accès au suivi des objets confiés, sans modifier les comptes existants ; accès vérifié connecté, non connecté et sur téléphone.
- [x] Créer « Suivre mes objets confiés » sous Vendre : exemple Mme Marchand (6 objets), présentation ordinateur, accès téléphone facultatif par QR code et scénario de succession (120 lots). Notifications simulées, aucun envoi ; publication de cette nouvelle page non demandée.
- [x] Vérifier le code postal de démonstration, les filtres et nouveautés, les PDF et le courriel de décision sans enregistrer les choix ni modifier le compte acheteur : 35 tests réussis et parcours ordinateur/téléphone vérifiés, aucun appel d’écriture.
- [x] Corriger l’erreur 404 After Sale : lien du compte vers la page existante, compatibilité des anciennes adresses et URL de partage corrigée ; clic depuis le compte connecté, rechargement et redirections vérifiés sans erreur. Publication du correctif acceptée et programmée sous `sur-mesure-lmd.lovable.app` ; disponibilité publique non encore vérifiée.
- [x] Restreindre les accès aux bordereaux, estimations, rendez-vous et images ; corriger les règles publiques d’écriture apparentées sans supprimer de données. Aucun risque critique au contrôle renouvelé ; restent deux avertissements sur les mots de passe compromis et les envois anonymes de photos.
- [x] Préserver la réservation de créneaux sans exposer les coordonnées des autres clients : 38 tests réussis, dont 13 contrôles réels de droits ; rendez-vous créé depuis le formulaire et relu après rechargement ; toutes les données temporaires supprimées.
- [ ] Raccorder ultérieurement `sur-mesure.lemarteaudigital.fr`, contrôlé par le client : nécessite un plan permettant les domaines personnalisés ; ne bloque plus la publication, conformément au choix du client.
- [x] Republication demandée sous `sur-mesure-lmd.lovable.app`, conformément au choix du client ; demande acceptée et déploiement programmé, disponibilité non encore vérifiée ; dernier contrôle sans risque critique (deux avertissements persistants).
- [x] Vérifier l’accès public premiumlmd.lovable.app et les liens de ventes : adresse accessible ; version publiée antérieure aux derniers changements, republication nécessaire.
- [x] Examiner les visuels des ventes en préparation et corriger leurs catégories : vitrine en Mobilier & Objets d’Art, céramiques en Art XXe ; filtres et ouverture vérifiés, 9 tests réussis.
- [x] Laisser actives les ventes en préparation (date de vente non encore passée) même sans lot renseigné ; ne griser que les ventes passées sans lots.
- [x] Retirer des listes publiques les vingt dernières ventes en préparation au total (du 18 avril au 19 décembre 2026), sans effacer les historiques clients.
- [x] Retirer des listes publiques les sept ventes passées les plus anciennes et la vente judiciaire fictive, sans effacer les historiques clients.
- [x] Créer les mentions légales, CGV et confidentialité avec avertissement de démonstration et traitements réellement présents.
- [x] Présenter les avantages puis l’inscription sur /compte, avec la connexion en dessous et les liens de création corrigés ; conserver le profil existant, conformément à la confirmation du client.
- [x] Retirer le guillemet vide du guide, neutraliser le téléphone fictif et les liens sociaux partout, y compris les messages de réponse After Sale.
- [x] Vérifier les parcours, 18 tests, l’affichage sur ordinateur et téléphone, la création réelle d’un compte de test et la relecture du profil, ainsi que l’accès au compte existant sans le modifier.
- [x] Compter uniquement les lots avec descriptif et photo réellement affichable, et exclure les cases vides des catalogues.
- [x] Vérifier ce critère par 11 tests et dans les listes et catalogues sur ordinateur et téléphone : vente vide inactive, vente partielle à 1 lot, catalogue complet à 30 lots, ouverture d’une fiche et aucune erreur d’exécution.
- [x] Conserver toutes les spécialités du menu, mais rendre seulement Art moderne et Vins et spiritueux cliquables, sur ordinateur et téléphone.
- [x] Supprimer la fenêtre d’avertissement des spécialités et vérifier les accès.
- [x] Griser et désactiver les ventes sans lots, sans pastille ni fenêtre d’avertissement.
- [x] Conserver les ventes renseignées cliquables et vérifier les listes sur ordinateur et téléphone.

## Contrôle transversal
Règle : un lot renseigné possède une photo affichable et un descriptif ; un numéro ou une case ne suffit pas.
- [x] Listes ventes à venir, ventes passées (les deux pages), accueil et La Maison : accès via le comptage partagé ; totaux affichés corrigés.
- [x] Calendrier, survols, détails et frise : comptage et classement en préparation fondés sur les lots renseignés.
- [x] Catalogue de vente, titres, bouton catalogue, lots précédent/suivant, galerie d’accueil et After Sale : même filtre photo et descriptif.
- [x] Cartes de spécialités et retours vers une vente (en-têtes et accordéon) : accès partagé.
- [x] Imports JSON, externes et synchronisation Interenchères : le nombre annoncé reste une donnée source, jamais une preuve de catalogue rempli ; aucune donnée modifiée.
- [x] Export CSV d’archive et historiques personnels d’achats : conservés sans filtrage destructif ni modification des lots, paiements, paramètres ou autorisations.
- [x] Migrations : aucun calcul de disponibilité publique des ventes ; aucune fonction de base à modifier.