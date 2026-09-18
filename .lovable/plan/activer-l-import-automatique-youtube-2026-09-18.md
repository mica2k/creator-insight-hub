# Activer l'import automatique YouTube

## Objectif
Enregistrer vos identifiants Google, puis vérifier que la connexion YouTube remplit bien les statistiques et la bibliothèque de vidéos de la marque choisie.

## Ce qui est déjà en place
- Bouton « Connecter » YouTube sur la page Connexions, avec choix de la marque à alimenter.
- Retour automatique dans l'app après autorisation Google, et bouton « Importer » pour lancer une synchronisation.
- Import des vidéos (titre, miniature, vues, likes, commentaires, durée, date) et d'un relevé quotidien (abonnés, vues, engagements) pour la marque sélectionnée.
- URL de redirection à déclarer chez Google : `https://qmngjmyekxrwntzmmicn.supabase.co/functions/v1/youtube-oauth-callback`

## Étapes proposées
1. Brancher le code sur vos identifiants déjà enregistrés (`GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`) et redéployer les trois fonctions.
2. Vérifier que la page Connexions affiche bien YouTube comme disponible et propose l'autorisation Google.
3. Après votre autorisation, lancer un premier import et contrôler que les Statistiques et la page Contenus se remplissent.
4. Corriger le cas échéant les erreurs remontées par Google (API non activée, URL de redirection non déclarée, compte de test manquant).

## Détails techniques
- Secrets déjà enregistrés par vos soins : `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` — les fonctions seront mises à jour pour lire ces noms.
- Fonctions déjà déployées : `youtube-oauth-start`, `youtube-oauth-callback`, `youtube-sync`.
- Portées demandées : `youtube.readonly` et `yt-analytics.readonly` ; jeton de rafraîchissement stocké côté serveur.
- Écritures en base : `content_items` et `metric_snapshots` en upsert (pas de doublons), suivi dans `social_connections.last_synced_at`.

## Point à noter
Le temps de visionnage reste à 0 tant que l'API YouTube Analytics n'est pas exploitée ; je peux l'ajouter dans un second temps si vous le souhaitez.
