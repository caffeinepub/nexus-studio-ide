# Nexus Studio IDE

## Current State
Empty project with only base scaffolding (no App.tsx, no backend).

## Requested Changes (Diff)

### Add
- Full Nexus Studio IDE website with glassmorphism/futuristic dark UI
- Landing/Home page with hero section, features showcase
- IDE page: 3-column layout (file explorer, code editor, live preview)
- Documentation library page with searchable docs
- AI Chatbot assistant panel (simulated responses)
- Profile screen
- About Us page featuring founder EHAN MOHAMED P
- Navigation between all pages
- Backend to store user code projects and profile data

### Modify
- index.html title -> "Nexus Studio IDE"
- index.css -> futuristic dark theme with glassmorphism tokens

### Remove
- Nothing

## Implementation Plan
1. Backend: store projects (name, code, language), user profile, chat messages
2. Frontend: multi-page React app with tab/route navigation
   - Landing page with animated hero
   - IDE view (3-column: file tree, Monaco-like textarea editor, live preview iframe)
   - Docs page with searchable topics
   - AI chat sidebar/panel
   - Profile page
   - About Us page with founder info
3. Deploy draft
