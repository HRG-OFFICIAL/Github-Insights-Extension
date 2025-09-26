# Project Structure

This document describes the organization and structure of the GitHub Insights Dashboard VS Code extension.

## 📁 Directory Structure

```
github-insights-dashboard/
├── .github/                    # GitHub Actions CI/CD workflows
│   └── workflows/
│       └── ci.yml             # Continuous Integration pipeline
├── dist/                       # Distribution files (generated)
│   └── *.vsix                 # Packaged extension files
├── fixtures/                   # Mock data for testing
│   └── mock-data.json         # Sample repository data
├── media/                      # Static assets for webview
│   ├── chart.min.js           # Chart.js library
│   ├── dashboard.css          # Dashboard styles
│   └── dashboard.js           # Dashboard scripts
├── scripts/                    # Development and build scripts
│   ├── dev.js                 # Development helper script
│   └── test-extension.js      # Extension testing script
├── src/                        # TypeScript source code
│   ├── extension.ts           # Main extension entry point
│   ├── github-api.ts          # GitHub API client
│   ├── cache-manager.ts       # Caching system
│   ├── data-processor.ts      # Data processing logic
│   ├── export-manager.ts      # Export functionality
│   ├── enhanced-dashboard.ts  # Dashboard HTML generator
│   ├── chart-manager.ts       # Chart data generation
│   └── http-client.ts         # HTTP request utilities
├── .gitignore                  # Git ignore rules
├── .vscodeignore              # VS Code extension ignore rules
├── CHANGELOG.md               # Version history
├── CONTRIBUTING.md            # Contribution guidelines
├── LICENSE                    # MIT License
├── package.json               # Extension manifest and dependencies
├── PROJECT_STRUCTURE.md       # This file
├── README.md                  # Main documentation
├── tsconfig.json              # TypeScript configuration
└── *.vsix                    # Packaged extension (in dist/)
```

## 🏗️ Architecture Overview

### Core Components

1. **Extension Entry Point** (`src/extension.ts`)
   - Main extension class `GitHubInsightsExtension`
   - Command registration and handling
   - Webview panel management
   - Repository detection and data fetching

2. **GitHub API Client** (`src/github-api.ts`)
   - REST API integration
   - Token management and validation
   - Error handling and rate limiting
   - Mock data fallback

3. **Caching System** (`src/cache-manager.ts`)
   - VS Code workspace state storage
   - TTL-based cache invalidation
   - Cache statistics and management

4. **Data Processing** (`src/data-processor.ts`)
   - Raw API data transformation
   - Statistics calculation
   - Data aggregation and formatting

5. **Dashboard Generator** (`src/enhanced-dashboard.ts`)
   - HTML template generation
   - Chart.js integration
   - Theme-aware styling
   - Interactive features

6. **Export Manager** (`src/export-manager.ts`)
   - CSV export functionality
   - HTML report generation
   - File system operations

7. **Chart Manager** (`src/chart-manager.ts`)
   - Chart data preparation
   - Chart.js configuration
   - Multiple chart types support

8. **HTTP Client** (`src/http-client.ts`)
   - HTTP request handling
   - Error management
   - Timeout handling

### Build Process

1. **Development**: `npm run dev` - Setup and test
2. **Compilation**: `npm run compile` - TypeScript to JavaScript
3. **Building**: `npm run build` - Clean and compile
4. **Packaging**: `npm run package` - Create .vsix file
5. **Publishing**: `npm run publish` - Publish to marketplace

### File Dependencies

```
extension.ts (main)
├── github-api.ts
│   └── http-client.ts
├── cache-manager.ts
├── data-processor.ts
├── export-manager.ts
└── enhanced-dashboard.ts
    ├── data-processor.ts (reused)
    └── chart-manager.ts
```

## 🧹 Cleanup Guidelines

### Files to Keep
- All files in `src/` directory
- All files in `scripts/` directory
- All files in `media/` directory
- All files in `fixtures/` directory
- All configuration files (`.json`, `.md`)
- GitHub Actions workflow

### Files to Ignore
- `node_modules/` - Dependencies
- `out/` - Compiled TypeScript
- `dist/` - Distribution files
- `*.vsix` - Packaged extensions
- IDE and OS generated files

### Generated Files
- `out/` - TypeScript compilation output
- `dist/` - Packaged extension files
- `*.vsix` - VS Code extension packages

## 🔧 Development Workflow

1. **Setup**: `npm install`
2. **Develop**: Edit files in `src/`
3. **Test**: `npm test`
4. **Build**: `npm run build`
5. **Package**: `npm run package`
6. **Publish**: `npm run publish`

## 📝 Maintenance

- Keep `CHANGELOG.md` updated
- Update version in `package.json`
- Test before each release
- Update documentation as needed
