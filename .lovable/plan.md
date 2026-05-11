
# Jack by StreamBox — refonte façon Claude

## 1. Identité & branding

- Renommer partout l'agent en **Jack** (sous-titre "by StreamBox").
- Logo : petite pastille ronde crème avec un "J" serif + point bleu accent (généré, remplace l'icône `Sparkles`).
- Tagline accueil : *"Bonjour, je suis Jack. Votre copilote vidéo & marketing."*
- Suppression du bandeau hero "StreamBox AI" actuel, remplacé par une intro Claude-like : grand titre serif centré + 4 suggestions discrètes en pilules sous le composer.

## 2. Direction visuelle (style Claude + bleu StreamBox)

Palette (ajoutée à `index.css`, tokens HSL) :
- `--background` : crème cassé `#F7F4EE`
- `--surface` : blanc cassé `#FBF9F4` (cards, sidebar)
- `--foreground` : noir doux `#1F1B16`
- `--muted-foreground` : taupe `#7A7164`
- `--border` : sable `#E8E1D4`
- `--primary` (Jack accent) : bleu StreamBox conservé `#2196F3` mais désaturé légèrement pour s'accorder au crème → utilisé pour CTA, liens, focus, badges actifs
- `--accent` : terracotta doux `#C77B5C` pour highlights secondaires (badges tool, citations)
- Mode sombre : noir chaud `#1A1714` + crème inversée

Typo :
- Headings & messages assistant en **serif** : `"Source Serif 4"` (proche de Tiempos/Claude) via Google Fonts
- Body, UI, composer en **`Plus Jakarta Sans`** (conservé)
- Bulles user : pas de bulle colorée — texte foreground sur fond `surface` arrondi, pour rester sobre comme Claude ; côté assistant pas de fond du tout

Détails Claude-like :
- Densité aérée (line-height 1.65 sur l'assistant)
- Coins arrondis 12-16px
- Aucune ombre marquée, juste 1px border `--border`
- Animations courtes (150ms ease-out)

## 3. Layout général

```text
┌─────────────┬─────────────────────────────┬──────────────────┐
│  Sidebar    │   Chat Jack (centré 720px)   │  Artifacts panel │
│  (260px)    │                              │  (rétractable)   │
│             │   - Hero / messages          │                  │
│  - Logo J   │   - Tool calls compacts      │  S'ouvre quand  │
│  - Nouveau  │   - Composer en bas          │  Jack génère un  │
│  - Récents  │                              │  graph / rapport │
│  - Espace   │                              │  / tableau long  │
│    agence ▾ │                              │                  │
│  - Profil   │                              │                  │
└─────────────┴─────────────────────────────┴──────────────────┘
```

- Sidebar collapsible (icon-only) via `shadcn/ui sidebar`.
- Artifact panel : largeur 480px desktop, slide-in depuis la droite, fermable. Bouton "Ouvrir" sur chaque tool result lourd (chart, rapport, tableau >10 lignes).
- Sur tablette : artifacts en sheet plein écran.

## 4. Sidebar épurée

Sections :
1. **Logo Jack** + bouton "Nouvelle conversation" (CTA bleu)
2. **Récents** : 10 dernières conversations (titre tronqué, hover = supprimer)
3. **Espace agence** (collapsible, fermé par défaut) :
   - Vues & Dashboards → `/views`
   - Analytics → `/analytics`
   - Reporting → `/reporting`
   - ROI → `/roi`
   - Benchmark → `/benchmark`
   - Tendances → `/trends`
   - Inbox → `/inbox`
   - Social Listening → `/listening`
   - Booking → `/booking`
   - Admin clients → `/admin/clients` (si role admin)
4. **Bas de sidebar** : sélecteur de marque active (context switcher) + avatar utilisateur + Paramètres

## 5. Composer & messages (façon Claude)

- Composer : textarea sans bordure visible, fond `surface`, placeholder *"Demande à Jack…"*, bouton submit icône flèche ronde bleue en bas-droite (pattern AI Elements `PromptInputFooter`).
- Pas de bulle pour l'assistant ; juste le texte rendu en serif.
- Bulle user discrète : fond `surface` + border 1px, alignée à droite max 70%.
- État loading : "Jack réfléchit…" en shimmer (composant `Shimmer` AI Elements).
- Suggestions sous composer en mode hero : 4 pilules rondes textuelles ("Aperçu de mes marques", "Top vidéos du mois", "Idées de contenu", "Rapport client").
- Composer **toujours focus** par défaut, après envoi, après changement de conversation.

## 6. Tool calls + Artifacts

- Tool call dans le flux = ligne compacte : `[icône domaine] Nom de l'outil · statut` repliable (accordion fermé par défaut).
- Si l'output est un **chart**, **tableau long**, ou **rapport markdown long** → bouton secondaire *"Ouvrir dans le panneau"* qui pousse l'artifact dans le panneau droit.
- Petits outputs (ex. `list_brands` court) restent inline.
- Le panneau artifact garde un historique des artifacts de la conversation (onglets en haut), comme Claude.

## 7. Routing

- `/` → Jack (ChatHub renommé `JackHub.tsx`)
- `/c/:id` → conversation
- `/views`, `/analytics`, `/reporting`, `/roi`, `/benchmark`, `/trends`, `/inbox`, `/listening`, `/booking` → pages existantes, **enveloppées dans le même layout sidebar Jack** (pas leur propre sidebar) pour cohérence
- `/admin/*` → conservé
- `/login` → conservé, restylé crème

## 8. Détails techniques

- Installer AI Elements manquants si besoin : `bun x ai-elements@latest add conversation message prompt-input shimmer tool` (vérifier `MessageResponse` exporté).
- Refacto `MessageList` → utiliser `Conversation`, `Message`, `MessageResponse`, `Tool` d'AI Elements.
- Refacto `ChatComposer` → `PromptInput` + `PromptInputTextarea` + `PromptInputFooter` (submit dans le footer, `justify-end`).
- Nouveau composant `ArtifactPanel.tsx` (state local côté `JackHub`, ouvert via callback depuis `MessageList`).
- Nouveau composant `JackSidebar.tsx` (basé sur `shadcn/ui sidebar`, remplace `ConversationSidebar`).
- Nouveau layout `JackLayout.tsx` qui wrap aussi les routes legacy.
- Edge function `ai-agent` : renommer system prompt en *"Tu es Jack, l'IA de l'agence StreamBox…"*, ajouter dans la sortie des tools un flag `displayMode: "artifact" | "inline"` pour guider l'UI.
- Logo Jack : générer un PNG transparent via imagegen (rond crème, "J" serif, point bleu).
- Ajouter Google Fonts `Source Serif 4` dans `index.html`.
- Mettre à jour `tailwind.config.ts` : `fontFamily.serif = ["Source Serif 4", "serif"]`, classe utilitaire `prose-jack` pour styler les réponses assistant en serif.

## 9. Sécurité (suite du bug évoqué)

- Confirmer la suppression de tout reliquat `/unlock` (déjà fait, vérifier).
- `useUserRole` reste simple : retourne `{ role, loading }` depuis `user_roles`.
- Toutes les routes accessibles à tout user connecté ; les pages legacy affichent un état vide doux *"Aucune marque associée — demande à ton agence un accès"* au lieu de bloquer.

## 10. Hors scope (itérations suivantes)

- Branchement réel API Meta / YouTube (Jack continue avec données démo)
- Mode vocal
- Génération d'images dans le chat
- Versioning des artifacts (juste les afficher pour l'instant, pas de sauvegarde dédiée)

## Ordre d'exécution

1. Tokens design + fonts + logo Jack
2. `JackSidebar` + `JackLayout` + wrapping des routes legacy
3. Refonte `JackHub` avec AI Elements (Conversation, Message, PromptInput, Shimmer)
4. `ArtifactPanel` + intégration tool calls
5. Renommage agent → Jack côté edge function + system prompt
6. Polish responsive (collapse sidebar, sheet artifacts sur tablette)
