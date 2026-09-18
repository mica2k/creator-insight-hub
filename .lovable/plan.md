# Accès client par code + entrée admin séparée

## Ce que vous aurez

**1. Connexion client (page d'accueil publique)**
- Bouton « Continuer avec Google » (déjà sécurisé, à mettre en avant) + e-mail / mot de passe.
- Inscription : nom, e-mail, mot de passe **et code d'accès** fourni après le paiement.

**2. Le code d'accès ouvre l'espace**
- Après inscription ou première connexion Google, si la personne n'est rattachée à aucune marque, elle arrive sur un écran « Activez votre espace » où elle saisit son code.
- Code valide → son espace client s'ouvre sur la marque correspondante.
- Code invalide, expiré, déjà utilisé ou révoqué → message clair, pas d'accès aux données.
- Un client déjà activé ne revoit jamais cet écran.

**3. Génération des codes (vous)**
- Nouvelle page admin « Codes d'accès » : créer un code pour une marque (durée de validité au choix), copier le code à envoyer au client après paiement, voir qui l'a utilisé et quand, révoquer un code.

**4. Entrée admin séparée**
- Le bouton « Console admin » disparaît du menu client : plus aucune trace visible côté client.
- Vous entrez par une adresse discrète connue de vous seul (`/streambox-console`), qui vous emmène dans la console admin.
- Si quelqu'un d'autre ouvre cette adresse, il est renvoyé vers son espace client — la vérification est faite côté serveur, pas seulement dans l'affichage.

## Sécurité
- Les codes sont vérifiés en base par une fonction sécurisée : un client ne peut ni lister, ni deviner, ni réutiliser un code.
- Seuls les administrateurs peuvent créer, voir et révoquer des codes.
- Un client sans marque rattachée ne voit aucune donnée, même en tapant une adresse directement.

## Détails techniques
- Table `access_keys` et fonction `redeem_access_key` déjà en place ; ajout des règles RLS admin (création, lecture, révocation) et des GRANT nécessaires.
- Nouveau garde `ActivationGate` dans `ProtectedRoute` : vérifie `user_clients` ; si vide et non-admin → redirection `/activate`.
- Nouvelles pages : `ActivatePage.tsx`, `AdminAccessKeysPage.tsx` (+ lien dans `AdminLayout`).
- `LoginPage.tsx` : champ code optionnel à l'inscription, échangé juste après la création de session.
- `App.tsx` : routes `/activate`, `/admin/keys`, `/streambox-console` (redirection vers `/admin/brands`) ; suppression du bouton admin dans `PortalLayout`.
