# FrameLoop

**AI-powered circular eyewear marketplace for India.** Buy, sell, exchange and donate pre-owned spectacles, sunglasses, optical frames and fashion eyewear — with AI-assisted prescription reading, explainable prescription matching and a Digital Eyewear Passport for every pair.

> Academic portfolio project. Uses **synthetic prescriptions** and **simulated payments** only. Not a medical device. AI does not certify lens power, medical suitability, UV protection or brand authenticity. Consult a licensed optometrist before using prescription eyewear.

**Status:** Phase 0 — planning and architecture complete; no application code yet.

## Highlights

- Prescription document → AI extraction → user confirmation → deterministic, explainable match against listings
- AI-assisted listing generation (always reviewed by the seller)
- Digital Eyewear Passport with QR and ownership/condition history
- One customer account for buying, selling, exchanging and donating
- Separate role-protected admin panel with moderation and audit log
- Defence-in-depth authorization: middleware + service guards + Postgres RLS

## Tech stack

Next.js (App Router) · TypeScript · Tailwind CSS · shadcn/ui · Supabase (Postgres, Auth, Storage) · Zod · Vitest · Playwright · GitHub Actions · Vercel

## Documentation

| Doc                                            | Contents                                          |
| ---------------------------------------------- | ------------------------------------------------- |
| [docs/PROJECT_SCOPE.md](docs/PROJECT_SCOPE.md) | Objectives, in/out of scope, roles, safety limits |
| [docs/FEATURES.md](docs/FEATURES.md)           | Page inventory, requirements, workflows           |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)   | System design, access control, security, AI layer |
| [docs/DATABASE.md](docs/DATABASE.md)           | Schema, relationships, RLS, storage               |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | Tokens, components, accessibility                 |
| [docs/ROADMAP.md](docs/ROADMAP.md)             | 21-day plan, acceptance criteria, risks           |
| [AGENTS.md](AGENTS.md)                         | Rules for AI coding agents                        |

## Getting started

Setup instructions will be added in Phase 1. Planned:

```bash
git clone https://github.com/Srishty-cmd/FrameLoop.git
cd FrameLoop
cp .env.example .env.local   # Supabase + AI provider keys
npm install
npm run dev
```

## Roadmap

Foundation → Listings → Prescriptions → Matching → Orders & Passport → AI listing assistant → Exchange & Donation → Admin & hardening → Ship. See [docs/ROADMAP.md](docs/ROADMAP.md).

## License

To be decided (see open decisions in the Phase 0 report).
