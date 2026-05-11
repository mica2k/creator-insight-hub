## Vision

Transformer StreamBox en **agent IA conversationnel** dédié aux agences vidéo et marques. Au lieu d'un dashboard rigide, l'utilisateur parle à un agent qui analyse ses comptes sociaux, ses créateurs, ses campagnes vidéo et génère graphiques, rapports et insights à la demande. Le dashboard existant devient un panneau secondaire ("Vues sauvegardées") accessible depuis le chat.

## Nouvelle architecture UX

### Écran principal après login : `/` (Hub IA)
- Grosse barre de chat centrée style Perplexity, avec suggestions de prompts contextuels :
  - "Compare les perfs de mes créateurs sur YouTube ce mois"
  - "Quels sont mes 3 reels Instagram les plus engageants ?"
  - "Génère un rapport client pour [marque]"
  - "Idées de contenu vidéo pour [marque] basées sur les tendances"
- Sélecteur de marque/contexte en haut (toutes mes marques / une marque spécifique)
- Historique des conversations dans une sidebar gauche fine et rétractable
- Cartes "Insights du jour" générées automatiquement sous la barre

### Réponses de l'agent
L'agent répond en **streaming markdown** + composants riches inline :
- Tableaux de créateurs/posts cliquables
- Mini graphiques (Recharts) générés depuis la donnée
- Cartes KPI
- Suggestions d'actions ("Programmer ce post", "Exporter en PDF")
- Boutons d'action ("Voir le détail", "Ouvrir dans dashboard")

### Panneaux secondaires (accessibles depuis le chat ou la sidebar)
- **Dashboards** : vues sauvegardées (l'ancien `/dashboard` devient `/views`)
- **Contenu** : Inbox, Listening, Posts
- **Marques** (admin) : gestion clients
- **Rendez-vous** : booking calendar
- **Paramètres**

### Deux profils utilisateur
- **Agence (admin)** : voit toutes les marques, peut switcher de contexte, gérer les clients, inviter
- **Marque (client)** : voit uniquement ses propres données, agent IA scopé à sa marque

## Fix du bug de sécurité actuel

Le problème actuel : l'écran `/unlock` est encore dans le flux et bloque les utilisateurs, le rôle admin ne se propage pas correctement, et `useUserRole` peut renvoyer un état incohérent pendant le chargement.

Corrections :
1. Supprimer complètement la page `/unlock` et toute notion de "clé d'accès" côté UX (les tables restent en base mais ne sont plus exposées)
2. Simplifier `useUserRole` : un seul hook qui renvoie `{ role: 'admin' | 'user' | null, loading }` basé sur `user_roles`
3. Après login → redirect vers `/` (Hub IA) systématiquement, jamais `/unlock`
4. Les routes admin sont protégées par `<RequireAdmin>` mais ne redirigent plus en boucle
5. Pour les marques clientes : si aucun `user_clients` lié, l'agent affiche un message accueillant "Demandez à votre agence de vous associer une marque" — pas de blocage

## Backend (réutilise l'existant + ajouts)

Tables conservées : `clients`, `user_clients`, `user_roles`, `appointments`, `profiles`.
Tables retirées de l'UX : `access_keys` (gardée en DB, plus utilisée).

Nouvelles tables :
- `conversations` : id, user_id, client_id (nullable, pour scoper à une marque), title, created_at
- `messages` : id, conversation_id, role ('user'|'assistant'|'tool'), parts (jsonb), created_at

RLS : chaque user voit ses propres conversations ; admins voient tout.

## Edge function : `ai-agent`

Une edge function unique qui :
- Reçoit `{ messages, conversation_id, client_id }`
- Utilise Vercel AI SDK + Lovable AI Gateway (`google/gemini-3-flash-preview` par défaut)
- System prompt : "Tu es l'assistant IA d'une agence vidéo / marque. Tu analyses des données sociales (YouTube, Instagram, Facebook) et tu réponds avec insights, tableaux et graphiques."
- Tools définis (AI SDK `tool()`) :
  - `getCreators(clientId)` — liste les créateurs d'une marque
  - `getCreatorStats(creatorId, period)` — stats détaillées
  - `getTopPosts(clientId, platform, limit)` — meilleurs posts
  - `comparePeriods(clientId, period1, period2)` — comparaison
  - `generateChart(type, data)` — renvoie une spec de graphique à afficher
  - `searchTrends(topic)` — tendances vidéo (réutilise `ai-trends` existant)
  - `generateClientReport(clientId, period)` — résumé exécutif
- Streaming via `streamText` + `toUIMessageStreamResponse`
- Persistance via `onFinish` → écrit messages en DB
- Scoping strict : si user n'est pas admin, force `client_id` à un de ses `user_clients`

## Frontend nouveau

### Composants principaux
- `src/pages/ChatHub.tsx` — la nouvelle page racine après login
- `src/components/chat/ChatComposer.tsx` — barre de saisie (PromptInput AI Elements pattern)
- `src/components/chat/MessageList.tsx` — rendu `message.parts` avec markdown
- `src/components/chat/ToolCallCard.tsx` — affichage des appels d'outil (accordion input/output)
- `src/components/chat/ChartRenderer.tsx` — rend les graphiques Recharts depuis spec JSON
- `src/components/chat/SuggestedPrompts.tsx` — chips de prompts contextuels
- `src/components/chat/ConversationSidebar.tsx` — historique conversations
- `src/components/ContextSwitcher.tsx` — sélecteur de marque actif
- `src/hooks/useChat.ts` — wrapper autour de `@ai-sdk/react` `useChat`

### Routing révisé
```
/              → ChatHub (public landing si non loggé, hub IA si loggé)
/login         → LoginPage
/c/:id         → ChatHub avec une conversation spécifique
/views         → AgencyOverview (ancien dashboard, devient secondaire)
/views/analytics, /views/roi, etc. → routes dashboard regroupées
/inbox, /listening, /booking, /settings → conservées
/admin/clients, /admin/calendar → conservées (admin only)
```

Sidebar repensée : Chat (primaire), Dashboards, Contenu, Marques (admin), RDV, Paramètres.

## Identité visuelle (conserve la mémoire StreamBox)
- Fond blanc, accent StreamBox blue `#2196F3`, Plus Jakarta Sans
- Hub IA : centrage type Perplexity, beaucoup d'air autour de la barre, dégradé subtil bleu en arrière-plan
- Bulles de chat : user à droite avec fond `secondary`, assistant à gauche pleine largeur sans bulle (style ChatGPT)
- Tool cards : bordure fine, accent bleu sur l'icône, accordion shadcn

## Détails techniques

- Utiliser `@ai-sdk/react` (`useChat` + `DefaultChatTransport`) côté client, pointant vers l'edge function
- Persistance des messages côté serveur via `onFinish` dans l'edge function (jamais côté client)
- Les IDs de messages générés par Postgres (UUID), pas les IDs `msg_...` de l'AI SDK
- Streaming : afficher loader optimiste pendant `status === 'submitted'`, puis tokens dès `streaming`
- Graphiques : l'agent renvoie une spec JSON `{ type: 'bar'|'line'|'pie', data, dataKey }` que `ChartRenderer` transforme en composant Recharts
- Migration nouvelle pour `conversations` + `messages` avec RLS strict
- L'edge function utilise un client Supabase user-context (RLS) pour les lectures de données + service-role uniquement pour écrire les messages

## Ordre d'exécution

1. Migration DB : `conversations` + `messages` + RLS (validation requise)
2. Suppression UX du flux `/unlock` + simplification `useUserRole` (fix sécurité)
3. Edge function `ai-agent` avec tools de base (getCreators, getTopPosts, generateChart)
4. Composants chat (ChatComposer, MessageList, ChartRenderer, ToolCallCard)
5. Nouvelle `ChatHub` + routing + sidebar repensée
6. Suggestions de prompts + historique + ContextSwitcher
7. Itérations sur les tools (rapports, comparaisons, tendances)

## Hors scope de cette première itération
- Génération d'images / vidéos par l'agent (peut s'ajouter plus tard via Lovable AI image gen)
- Connexion réelle aux APIs Meta/YouTube (les tools renvoient pour l'instant des données depuis nos tables — plus tard on branche les vraies API)
- Mode vocal
