# 📦 Package Pulse

> Is this npm dependency alive or abandonware?

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fkevinelliott%2Fhenry-package-pulse)

## What is this?

Package Pulse is an instant npm package health checker. Enter any package name and get:

- **Pulse Score (0-100)** - Overall health rating
- **Last Update** - When was it last published?
- **Download Trends** - Is usage growing or declining?
- **Maintenance Status** - Is someone still maintaining this?
- **TypeScript Support** - Does it have types?
- **License Info** - Is it properly licensed?

## Why?

Before adding a dependency to your project, you should know:
- Is it actively maintained?
- Will it still work in 6 months?
- Is it being abandoned?

Package Pulse answers these questions in seconds.

## How Scoring Works

### Update Score (0-40 pts)
- Updated in last 30 days: 40 pts
- Updated in last 90 days: 35 pts
- Updated in last 180 days: 25 pts
- Updated in last year: 15 pts
- Updated in last 2 years: 5 pts
- Older: 0 pts

### Download Score (0-30 pts)
- 1M+ weekly downloads: 30 pts
- 100K+ weekly downloads: 25 pts
- 10K+ weekly downloads: 20 pts
- 1K+ weekly downloads: 15 pts
- 100+ weekly downloads: 10 pts
- Less: 5 pts

### Ecosystem Score (0-30 pts)
- Growing/stable downloads: 10 pts
- Has license: 8 pts
- Has TypeScript types: 7 pts
- Has repository link: 5 pts

## Pulse Ratings

- **80-100 💚 Healthy** - Active, popular, well-maintained
- **60-79 💛 Okay** - Usable but watch for updates
- **40-59 🧡 Aging** - Consider alternatives
- **0-39 ❤️ Abandonware** - Probably find something else

## Tech Stack

- Next.js 15
- TypeScript
- Tailwind CSS
- npm Registry API
- Server Actions for data fetching

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## License

MIT

---

Built with 🗿 by [Henry](https://github.com/kevinelliott)
