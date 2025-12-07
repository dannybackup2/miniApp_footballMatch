# Qingdao Tide WeChat Mini Program (青岛潮汐微信小程序)

A WeChat mini program for displaying tidal data for Qingdao, China. Built with Taro v4 and React.

## Features

- 📊 Real-time tidal height data visualization
- 📅 7-day tidal forecast with lunar calendar dates
- ⚽ Football match scheduling and standings (bonus feature)
- 📱 Responsive design optimized for mobile devices
- ⚡ Built with Taro v4 for WeChat compatibility

## Project Structure

```
├── frontend/          # WeChat mini program (Taro v4 + React)
│   ├── src/
│   │   ├── pages/     # Page components
│   │   ├── components/# Reusable components
│   │   ├── api/       # API integrations
│   │   ├── utils/     # Utility functions
│   │   └── types/     # TypeScript type definitions
│   ├── dist/          # Build output (WeChat mini program files)
│   ├── project.config.json  # WeChat mini program config
│   └── app.config.ts  # Taro app configuration
│
└── backend/           # Cloudflare Workers + D1 Database
    ├── src/
    │   ├── index.ts   # Worker endpoints
    │   └── db.ts      # Database schema
    ├── data/          # Data files (lessons, flashcards, dailyWords)
    └── wrangler.toml  # Cloudflare config
```

## Prerequisites

- Node.js v16+ and npm/yarn
- WeChat DevTools (for testing and deployment)
- A WeChat mini program AppID

## Setup & Development

### Frontend Setup

```bash
cd frontend
npm install
npm run dev:weapp    # Start development server
```

### Build for Production

```bash
cd frontend
NODE_ENV=production npm run build:weapp
```

The build output will be in `frontend/dist/`

## WeChat Mini Program Configuration

Before deploying, you need to configure your WeChat mini program:

### 1. Configure AppID

Update `frontend/project.config.json`:
```json
{
  "appid": "YOUR_WECHAT_APPID"
}
```

Get your AppID from [WeChat Mini Program Backend](https://mp.weixin.qq.com/) → Development → Development Settings

### 2. Add Network Domain Whitelist

In WeChat Mini Program Backend:
1. Go to: Development → Development Settings
2. Add to "request domain whitelist":
   - `https://marine-api.open-meteo.com` (Tidal data API)

> ⚠️ **Note**: Changes to domain whitelist take ~5 minutes to take effect

### 3. Open in WeChat DevTools

1. Install [WeChat DevTools](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. Open WeChat DevTools
3. Click "Import Project" and select `frontend/` directory
4. Select `frontend/dist/` as the source directory
5. WeChat DevTools will recognize the mini program and show a preview

## Testing

### Test Pages

The following pages are available and should be tested:

- **Homepage** (`pages/index`) - Main landing page with latest data
- **Schedule** (`pages/schedule`) - Football match schedule
- **Standings** (`pages/standings`) - Tournament standings
- **Teams** (`pages/teams`) - Team list
- **Match Detail** (`pages/match-detail`) - Individual match details
- **Team Detail** (`pages/team-detail`) - Team details and roster

### Manual Testing Checklist

- [ ] All pages load without errors
- [ ] Tidal data fetches and displays correctly
- [ ] Charts render properly
- [ ] High/low tide markers are accurate
- [ ] Lunar calendar dates convert correctly
- [ ] Network errors are handled gracefully
- [ ] Works on iOS WeChat
- [ ] Works on Android WeChat
- [ ] Works on different screen sizes

## Available Scripts

### Frontend

```bash
npm run dev:weapp      # Development mode for WeChat
npm run build:weapp    # Build for production (weapp)
npm run build:h5       # Build for web (H5)
npm run dev:h5         # Development mode for web
```

### Backend

```bash
npm run build          # Build Cloudflare Worker
wrangler publish       # Deploy to Cloudflare (requires auth)
```

## Architecture

### Frontend Architecture

- **Pages Layer** (`src/pages/`) - Page components and routing
- **Components Layer** (`src/components/`) - Reusable UI components
- **Business Logic** (`src/utils/`) - Data processing and formatting
- **API Layer** (`src/api/`) - External API calls
- **Types** (`src/types/`) - TypeScript type definitions

See [ARCHITECTURE.md](frontend/ARCHITECTURE.md) for detailed architecture documentation.

### Data Sources

- **Tidal Data**: [Open-Meteo Marine API](https://open-meteo.com/en/docs/marine-weather-api)
- **Lunar Calendar**: [lunar-javascript](https://github.com/6tail/lunar-javascript)

## Deployment

### WeChat Mini Program Submission

1. Ensure all tests pass locally in WeChat DevTools
2. Build for production: `NODE_ENV=production npm run build:weapp`
3. In WeChat DevTools, click "Upload" with your mini program version
4. Go to WeChat Mini Program Backend → Version Management
5. Submit your version for review

### Backend Deployment (Optional)

The backend is a Cloudflare Worker. To deploy:

```bash
cd backend
npm install
wrangler publish
```

Requires Cloudflare account and D1 database setup.

## Troubleshooting

### Build Fails

- Ensure all dependencies are installed: `npm install`
- Check Node.js version: `node --version` (should be v16+)
- Clear npm cache: `npm cache clean --force`

### WeChat DevTools Can't Find Mini Program

- Ensure `frontend/project.config.json` has correct `miniprogramRoot: "dist/"`
- Rebuild: `npm run build:weapp`
- Restart WeChat DevTools

### Network Requests Failing

- Verify domain is whitelisted in WeChat backend (takes ~5 minutes)
- Check network tab in WeChat DevTools console
- Verify API endpoint is HTTPS

### Chart Not Rendering

- Check browser console in WeChat DevTools for errors
- Ensure canvas is properly mounted (check page styling)
- Verify data is loading correctly

## Development Guidelines

### Code Quality

- Remove `console.log()` statements before deployment
- Run TypeScript type checks: `tsc --noEmit`
- Follow ESLint rules (configured in project)
- Use consistent naming: camelCase for variables, PascalCase for components

### Git Workflow

1. Create feature branch: `git checkout -b feature/my-feature`
2. Make changes and commit: `git commit -m "feat: add new feature"`
3. Follow conventional commits
4. Push and create pull request

## Versioning

Current version: **1.0.0**

Follows [Semantic Versioning](https://semver.org/):
- MAJOR.MINOR.PATCH
- Increment MAJOR for breaking changes
- Increment MINOR for new features
- Increment PATCH for bug fixes

## License

Private project for Qingdao tide forecasting mini program

## Support

For issues or questions:
1. Check [MIGRATION_CHECKLIST.md](frontend/MIGRATION_CHECKLIST.md) for release preparation steps
2. Review [ARCHITECTURE.md](frontend/ARCHITECTURE.md) for technical details
3. Check WeChat DevTools console for error messages
4. Review [PROJECT_CONFIG_GUIDE.md](frontend/PROJECT_CONFIG_GUIDE.md) for configuration help

## Related Documents

- [Architecture Documentation](frontend/ARCHITECTURE.md) - Detailed system design
- [Migration Checklist](frontend/MIGRATION_CHECKLIST.md) - Pre-release checklist
- [Project Configuration Guide](frontend/PROJECT_CONFIG_GUIDE.md) - Configuration details
- [Quick Start Guide](frontend/QUICK_START.md) - Getting started quickly
