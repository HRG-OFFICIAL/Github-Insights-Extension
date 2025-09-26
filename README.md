# GitHub Insights Dashboard

A comprehensive VS Code extension that provides GitHub repository analytics and insights directly inside your editor. Get detailed metrics, visualizations, and reports without leaving VS Code.

## 🚀 Features

### 📊 Comprehensive Analytics
- **Repository Overview**: Stars, forks, issues, contributors, and more
- **Commit Activity**: Visual commit frequency charts and activity heatmaps
- **Issue & PR Tracking**: Open/closed statistics with resolution times
- **Contributor Analysis**: Top contributors, bus factor, and contribution patterns
- **Repository Health**: Activity scores and community engagement metrics

### 🎨 Interactive Dashboard
- **Multi-tab Interface**: Organized sections for different metrics
- **Interactive Charts**: Powered by Chart.js with hover effects and drill-down
- **Theme Integration**: Automatically adapts to VS Code's light/dark theme
- **Responsive Design**: Works on different screen sizes and orientations

### 🔐 Secure Authentication
- **GitHub Token Support**: Store tokens securely using VS Code Secrets API
- **Public Repository Access**: Works without authentication for public repos
- **Token Validation**: Automatic validation and error handling
- **Minimal Permissions**: Only requests necessary GitHub API scopes

### 📈 Data Management
- **Smart Caching**: 15-minute TTL with configurable settings
- **Rate Limit Handling**: Graceful handling of GitHub API limits
- **Offline Mode**: Mock data support for development and testing
- **Auto-refresh**: Manual refresh with cache invalidation

### 📤 Export Capabilities
- **CSV Export**: Detailed data export for analysis
- **HTML Reports**: Professional reports with charts and visualizations
- **PDF Generation**: Print-friendly reports via browser
- **Customizable Output**: Configurable export locations and formats

## 🛠️ Installation

### From VS Code Marketplace
1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X)
3. Search for "GitHub Insights Dashboard"
4. Click Install

### From VSIX File
1. Download the latest `.vsix` file from the `dist/` folder
2. Open VS Code
3. Go to Extensions (Ctrl+Shift+X)
4. Click the "..." menu → "Install from VSIX..."
5. Select the downloaded `.vsix` file

**Or from command line (run from project root directory):**
   ```bash
code --install-extension dist/github-insights-dashboard-1.0.0.vsix
```

### From Source
1. Clone this repository
2. Open in VS Code
3. Run `npm install` to install dependencies
4. Press F5 to launch the extension in a new window

## 🚀 Quick Start

### 1. Open a GitHub Repository
- Open a workspace folder that contains a GitHub repository
- The extension will automatically detect the repository from git remote

### 2. Show Dashboard
- Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
- Type "GitHub Insights: Show Dashboard"
- Press Enter

### 3. Set GitHub Token (Optional)
- For private repositories or higher rate limits
- Press `Ctrl+Shift+P` and type "GitHub Insights: Set GitHub Token"
   - Enter your GitHub Personal Access Token

### 4. Test the Extension
- Use "Test with Public Repository" command to test with microsoft/vscode
- Try exporting data with "Export CSV" or "Export HTML Report"
- Use "Refresh Insights" to update data and clear cache

## 📋 Available Commands

| Command | Description |
|---------|-------------|
| `Show GitHub Insights` | Open the main dashboard |
| `Refresh Insights` | Refresh data and reload charts |
| `Set GitHub Token` | Configure GitHub authentication |
| `Test with Public Repository` | Test with microsoft/vscode |
| `Clear Cache` | Clear all cached data |
| `Export CSV` | Export data as CSV file |
| `Export HTML Report` | Generate HTML report |

## ⚙️ Configuration

The extension can be configured through VS Code settings:

```json
{
  "githubInsights.cacheTTL": 900000,
  "githubInsights.exportFolder": "",
  "githubInsights.defaultRangeDays": 30
}
```

### Settings Description

- **`cacheTTL`**: Cache time-to-live in milliseconds (default: 15 minutes)
- **`exportFolder`**: Default folder for exports (uses workspace folder if empty)
- **`defaultRangeDays`**: Default date range for analytics (7-365 days)

## 🔑 GitHub Token Setup

### Required Scopes
For public repositories, no token is required. For private repositories or higher rate limits:

- **`public_repo`**: Access to public repositories
- **`repo`**: Full access to private repositories (if needed)
- **`read:org`**: Read organization membership (if needed)

### Creating a Token
1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Click "Generate new token"
3. Select the required scopes
4. Copy the token and use "Set GitHub Token" command

## 🎯 Usage Examples

### Basic Usage
```bash
# Open a GitHub repository in VS Code
cd /path/to/your/github/repo
code .

# Open Command Palette (Ctrl+Shift+P)
# Type: "GitHub Insights: Show Dashboard"
# Press Enter
```

### With Authentication
```bash
# Set up GitHub token
# Command Palette → "GitHub Insights: Set GitHub Token"
# Enter your token

# Show dashboard
# Command Palette → "GitHub Insights: Show Dashboard"
```

### Export Data
```bash
# Export as CSV
# Command Palette → "GitHub Insights: Export CSV"

# Export as HTML report
# Command Palette → "GitHub Insights: Export HTML Report"
```

## 🧪 Development

### Prerequisites
- Node.js 16+ 
- VS Code 1.104+
- TypeScript 5.9+
- Git (for version control)

### Setup
```bash
# Clone the repository
git clone <repository-url>
cd github-insights-dashboard

# Install dependencies
npm install

# Build the project
npm run build

# Run tests
npm test

# Start development
npm run dev
```

### Development Workflow
1. Make changes to TypeScript files in `src/`
2. Run `npm run build` to clean and compile changes
3. Press F5 in VS Code to launch extension in new window
4. Test your changes in the new window
5. Run `npm test` to verify all functionality

### Building and Packaging
```bash
# Clean and compile TypeScript
npm run build

# Package extension (creates .vsix in dist/ folder)
npm run package

# Available scripts:
npm run clean      # Clean build artifacts
npm run compile    # Compile TypeScript
npm run build      # Clean + compile
npm run package    # Build + package + move to dist/
npm run test       # Run extension tests
npm run dev        # Start development mode
```

### Project Organization

The project follows a clean, professional structure:

- **`src/`** - All TypeScript source code (8 core files)
- **`dist/`** - Packaged extension files (.vsix)
- **`out/`** - Compiled JavaScript output
- **`scripts/`** - Build and development scripts
- **`media/`** - Static assets for the webview
- **`fixtures/`** - Mock data for testing
- **`.github/`** - CI/CD workflows

### Build System

The project uses a modern build system with the following commands:

| Command | Description |
|---------|-------------|
| `npm run clean` | Remove all build artifacts |
| `npm run compile` | Compile TypeScript to JavaScript |
| `npm run build` | Clean + compile (recommended) |
| `npm run package` | Build + package + move to dist/ |
| `npm run test` | Run comprehensive tests |
| `npm run dev` | Start development mode |

## 📁 Project Structure

```
github-insights-dashboard/
├── .github/                      # GitHub Actions CI/CD
│   └── workflows/
│       └── ci.yml               # Continuous Integration pipeline
├── dist/                         # Distribution files
│   └── *.vsix                   # Packaged extension files
├── fixtures/                     # Mock data for testing
│   └── mock-data.json           # Sample repository data
├── media/                        # Static assets for webview
│   ├── chart.min.js             # Chart.js library
│   ├── dashboard.css            # Dashboard styles
│   └── dashboard.js             # Dashboard scripts
├── out/                          # Compiled TypeScript output
├── scripts/                      # Development and build scripts
│   ├── dev.js                   # Development helper
│   ├── test-extension.js        # Extension tester
│   └── package.js               # Packaging script
├── src/                          # TypeScript source code
│   ├── extension.ts              # Main extension entry point
│   ├── github-api.ts             # GitHub API client
│   ├── cache-manager.ts          # Caching system
│   ├── data-processor.ts         # Data processing logic
│   ├── export-manager.ts         # Export functionality
│   ├── enhanced-dashboard.ts     # Dashboard HTML generator
│   ├── chart-manager.ts          # Chart generation
│   └── http-client.ts            # HTTP client utilities
├── .gitignore                    # Git ignore rules
├── .vscodeignore                # Extension ignore rules
├── CHANGELOG.md                  # Version history
├── CONTRIBUTING.md               # Contribution guidelines
├── LICENSE                       # MIT License
├── package.json                  # Extension manifest
├── PROJECT_STRUCTURE.md          # Detailed project documentation
├── README.md                     # This file
└── tsconfig.json                # TypeScript configuration
```

## 🐛 Troubleshooting

### Common Issues

#### "ENOENT: no such file or directory" when installing VSIX
- **Solution**: Run the installation command from the project root directory, not from the `dist/` folder
- **Correct command**: `code --install-extension dist/github-insights-dashboard-1.0.0.vsix`
- **Wrong location**: Don't run from inside the `dist/` folder
- **Alternative**: Use VS Code UI: Extensions → "..." → "Install from VSIX..."

#### "No GitHub repository detected"
- Ensure you're in a workspace folder with a git repository
- Check that the repository has a GitHub remote origin
- Verify the remote URL is correctly formatted

#### "Rate limit exceeded"
- Set up a GitHub token for higher rate limits
- Wait for the rate limit to reset
- Use the "Clear Cache" command to free up API calls

#### "Failed to load dashboard"
- Check your internet connection
- Verify the repository exists and is accessible
- Try the "Test with Public Repository" command

#### "Invalid GitHub token"
- Ensure the token is valid and not expired
- Check that the token has the required scopes
- Generate a new token if necessary

### Debug Mode
Enable debug logging by opening VS Code Developer Tools:
1. Help → Toggle Developer Tools
2. Go to Console tab
3. Look for GitHub Insights logs

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Chart.js](https://www.chartjs.org/) for beautiful charts
- [VS Code Extension API](https://code.visualstudio.com/api) for the extension framework
- [GitHub API](https://docs.github.com/en/rest) for repository data
- The open source community for inspiration and feedback

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/github-insights/github-insights-dashboard/issues)
- **Discussions**: [GitHub Discussions](https://github.com/github-insights/github-insights-dashboard/discussions)
- **Email**: support@github-insights.com

## ✨ Recent Improvements

### v1.0.0 - Production Ready
- ✅ **Fixed loading states** - Resolved stuck "Exporting CSV..." and other loading indicators
- ✅ **Improved error handling** - Better error messages and timeout handling
- ✅ **Project organization** - Clean, professional directory structure
- ✅ **Build system** - Automated packaging with proper dist/ folder
- ✅ **Documentation** - Comprehensive README and project structure docs
- ✅ **Security** - Updated dependencies and removed vulnerabilities
- ✅ **Testing** - Comprehensive test suite with mock data support

### Key Features
- 🚀 **Zero-config setup** - Works out of the box with public repositories
- 🔐 **Secure authentication** - GitHub token stored in VS Code Secrets API
- 📊 **Rich visualizations** - Interactive charts with Chart.js
- 📤 **Export capabilities** - CSV and HTML report generation
- ⚡ **Smart caching** - 15-minute TTL with configurable settings
- 🎨 **Theme integration** - Automatically adapts to VS Code themes

## 🔄 Changelog

See [CHANGELOG.md](CHANGELOG.md) for a detailed list of changes.

---

**Made with ❤️ for the developer community**