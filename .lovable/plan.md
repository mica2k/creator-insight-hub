## Plan

### 1. Landing page publique (`/`) — inspirée streambox.be
Nouvelle route racine avec sections animées au scroll (IntersectionObserver + animations Tailwind existantes : `fade-in`, `scale-in`).
- Hero plein écran : logo StreamBox, headline accrocheuse, sous-titre, CTA "Se connecter" / "Créer un compte"
- Section "Une plateforme. Tout votre écosystème social." (3-4 features avec icônes)
- Section "Comment ça marche" (3 étapes : Inscription → Clé d'accès → Dashboard)
- Section "Pour les agences & marques"
- Section témoignages / chiffres clés
- Footer avec liens
- Tout réutilise les tokens HSL existants (StreamBox blue #2196F3, Plus Jakarta Sans)
- Le dashboard actuel `AgencyOverview` est déplacé vers `/dashboard`

### 2. Refonte du flux d'authentification & accès
- Landing `/` est publique
- `/login` reste, mais après connexion → redirection vers `/dashboard`
- Nouveau composant `RequireAccess` qui vérifie si l'utilisateur a soit le rôle `admin` soit une `client_key` validée. Sinon il est redirigé vers `/unlock`
- Nouvelle page `/unlock` : champ pour entrer la clé d'accès fournie par l'admin → si valide, accès débloqué
- Un user sans clé voit un dashboard vide + message "Entrez votre clé d'accès"

### 3. Système de rôles + clés (backend)
Migration Supabase :
- Enum `app_role` : `admin`, `user`
- Table `user_roles` (user_id, role) avec RLS + fonction `has_role()` SECURITY DEFINER
- Table `clients` (brands gérées par l'agence) : nom, logo, secteur, archived
- Table `access_keys` : code UNIQUE, client_id, created_by (admin), used_by (user nullable), used_at, expires_at, status
- Table `user_clients` : lien user_id ↔ client_id (créé automatiquement quand une clé est utilisée)
- Table `appointments` : user_id, admin_id, scheduled_at, duration_min, status, google_event_id, notes
- RLS partout : users voient uniquement leurs clients ; admins voient tout via `has_role(uid,'admin')`
- Trigger : à la 1ère inscription, créer profile + rôle `user` par défaut

### 4. Espace admin
Routes protégées par `has_role(uid,'admin')` :
- `/admin/clients` : liste de toutes les marques en cards (logo + KPIs résumés), bouton "Ajouter une marque"
- `/admin/clients/:id` : détail d'une marque avec onglets (Vue d'ensemble, Données analytics, Clés d'accès, Membres)
- Dans l'onglet Clés : bouton "Générer une clé" → crée un code unique copiable, table des clés actives/utilisées
- `/admin/calendar` : vue calendrier des RDV à venir, badge ⚠️ rouge si RDV pris à moins de 48h
- Sidebar adaptative : montre les liens admin uniquement si `has_role`

### 5. Calendrier de prise de RDV
Côté utilisateur :
- Page `/booking` : sélection date/heure (Calendar shadcn), créneaux dispos par jour, validation min 48h à l'avance (sinon erreur), formulaire (sujet, notes)
- À la confirmation : insertion dans `appointments` + appel edge function `create-calendar-event`

Côté admin :
- Voit tous les RDV, peut accepter/refuser, badge "moins de 48h" mis en évidence

### 6. Intégration Google Calendar (admin)
- Connecteur Google Calendar via `standard_connectors--connect`
- Edge function `create-calendar-event` : reçoit le RDV, appelle le gateway Google Calendar pour créer l'événement dans le calendrier de l'admin (compte connecté), retourne `google_event_id`
- Edge function `cancel-calendar-event` pour annulation
- Le calendrier connecté est celui de l'admin (compte agence) — c'est exactement ce qui est demandé

### 7. Détails techniques
- Nouvelles pages : `LandingPage.tsx`, `UnlockPage.tsx`, `BookingPage.tsx`, `admin/ClientsPage.tsx`, `admin/ClientDetailPage.tsx`, `admin/AdminCalendarPage.tsx`
- `AppRoutes` réorganisé : `/` public, `/login`, `/unlock`, `/booking`, `/dashboard/*` (user), `/admin/*` (admin only)
- Hook `useUserRole()` qui lit `user_roles` ; hook `useUserClients()` qui lit les marques accessibles
- Sidebar et data des pages existantes filtrent désormais par les `client_id` accessibles à l'utilisateur (vide si aucune clé)
- Garder les pages existantes (Analytics, ROI, Benchmark, etc.) — elles afficheront simplement les données filtrées par client

### Ordre d'exécution
1. Migration DB (rôles, clients, clés, RDV) — approbation requise
2. Connecteur Google Calendar — approbation requise
3. Code : landing → auth flow → admin → booking → edge functions
