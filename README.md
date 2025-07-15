# TIL (Today I Learned) Log

A minimalist TIL (Today I Learned) log powered by Tana and Astro, deployed on Cloudflare Pages.

## Features

- 📝 Quick capture of daily learnings via Tana
- ⚡ Lightning-fast static site with Astro
- 🌐 Global deployment on Cloudflare Pages
- 📱 Mobile-first responsive design
- 🏷️ Tag-based categorization
- 🔄 Auto-updates via webhook

## Quick Start

### 1. Deploy to Cloudflare Pages

1. Create a GitHub repository with this code
2. Connect it to Cloudflare Pages
3. Set the following environment variables:
   - `GITHUB_TOKEN` - GitHub personal access token with repo permissions
   - `WEBHOOK_SECRET` - A secure random string
   - `REPO_OWNER` - Your GitHub username
   - `REPO_NAME` - Your repository name

### 2. Configure Tana Integration

Create a "Make API Request" command in Tana with these settings:

**URL:** `https://your-site.pages.dev/api/til`

**Method:** POST

**Headers:**
```
Authorization: Bearer YOUR_WEBHOOK_SECRET
Content-Type: application/json
```

**Body Template:**
```json
{
  "insight": "{{node}}",
  "tags": ["{{tags}}"],
  "source": "{{source}}"
}
```

### 3. Usage

1. In Tana, write your TIL as a node
2. Add relevant tags
3. Run your TIL publish command
4. Your learning is instantly published!

## Project Structure

```
src/
├── components/
│   ├── TIL.astro         # Individual TIL entry
│   └── Timeline.astro    # TIL feed display
├── content/
│   └── tils/            # JSON files for each day
├── layouts/
│   └── Layout.astro     # Base page layout
└── pages/
    └── index.astro      # Homepage

functions/
└── api/
    └── til.ts          # Webhook handler
```

## Development

```bash
npm install          # Install dependencies
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

## Customization

### Styling
- Edit Tailwind classes in components
- Modify `src/styles/global.css` for custom styles

### TIL Format
- Update the webhook handler in `functions/api/til.ts`
- Modify the TIL component in `src/components/TIL.astro`

## Tips

- Keep TILs short and focused (1-3 sentences)
- Use consistent tags for better organization
- Add source links when learning from specific resources
- Review your TIL timeline weekly to reinforce learning

## License

MIT