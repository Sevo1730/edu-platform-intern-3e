# 🎓 Intern 3E — Education Platform (Nx Monorepo)

A team monorepo from the **Pinecone Academy internship (3E)**. Several teams built apps side by side in one Nx workspace; the main product is an online education platform with student and teacher roles.

## ✨ Highlights (team2-education)
- 👩‍🎓 Student & 👨‍🏫 teacher dashboards
- 📚 Courses, lessons and progress
- 🔐 Auth with Clerk
- 🔗 GraphQL API (Apollo Server) + Supabase
- ✍️ Collaborative rich-text editing (Tiptap + Liveblocks / Hocuspocus)

## 🛠 Tech Stack
Nx · Next.js · TypeScript · Tailwind · GraphQL (Apollo) · Supabase · Prisma · Clerk · Tiptap · Liveblocks · Cloudflare Workers

## 📁 Structure
```
apps/
  team2-education/   # team2-web (Next.js) + team2-service (GraphQL)
  team2/             # team2 frontend
  team1*, team3*     # other teams' apps
  todo, sample, example
```

## 🚀 Getting Started
```bash
npm install
npx nx dev team2-web          # see `npx nx show projects` for all apps
```
Create `.env.local` files with your own keys (DATABASE_URL, Clerk, Supabase, Liveblocks).

## 👤 My Role
**Sevo1730** — member of **team 2**: built pages and components for `team2-education/team2-web` and `team2/frontend`, plus parts of the GraphQL service.

## 👥 Contributors
Nansaa · munkhuu0000 · Zolbyr · Nansae1 · togtokh247 · tsengel23 · huslee · Khuslee1 · Sevo1730 and others

Original repo: `pinecone-studio/intern-3e` (exported without git history; secrets removed)
