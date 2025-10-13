# Support

## Getting Help

If you're having trouble with the GitHub Insights Dashboard extension, here are some ways to get help:

### 1. Check the Documentation

- Read the [README.md](README.md) for basic usage instructions
- Check the [troubleshooting section](README.md#troubleshooting) for common issues

### 2. Search Existing Issues

- Look through [existing issues](https://github.com/github-insights/github-insights-dashboard/issues) to see if your problem has been reported
- Use the search functionality to find relevant discussions

### 3. Create a New Issue

If you can't find an existing issue that matches your problem:

- Use the [bug report template](.github/ISSUE_TEMPLATE/bug_report.md) for bugs
- Use the [feature request template](.github/ISSUE_TEMPLATE/feature_request.md) for new features

### 4. Community Support

- Join our [Discord server](https://discord.gg/github-insights) for real-time help
- Follow us on [Twitter](https://twitter.com/github_insights) for updates

## Common Issues

### Extension Not Loading

- Ensure you're using VS Code 1.70 or later
- Check that the extension is properly installed
- Try reloading the VS Code window (Ctrl+Shift+P → "Developer: Reload Window")

### Repository Not Detected

- Make sure you're in a Git repository folder
- Check that the repository has a remote origin pointing to GitHub
- Try using the "Test with Public Repository" command

### API Rate Limits

- Set up a GitHub Personal Access Token for higher rate limits
- Check your current rate limit status in the dashboard
- Wait for the rate limit to reset before trying again

### Charts Not Displaying

- Check your internet connection (Charts.js is loaded from CDN)
- Try refreshing the dashboard
- Check the browser console for any JavaScript errors

## Reporting Issues

When reporting an issue, please include:

1. **Environment Information**:
   - Operating System
   - VS Code Version
   - Extension Version
   - Node.js Version (if applicable)

2. **Repository Information**:
   - Repository name (e.g., microsoft/vscode)
   - Whether it's public or private
   - Whether you have a GitHub token set

3. **Steps to Reproduce**:
   - Clear, numbered steps
   - Expected vs actual behavior
   - Screenshots if helpful

4. **Console Output**:
   - Open Developer Tools (Help > Toggle Developer Tools)
   - Copy any error messages from the Console tab

## Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

## Contact

- **Email**: support@github-insights.com
- **GitHub**: [@github-insights-team](https://github.com/github-insights-team)
- **Discord**: [Join our server](https://discord.gg/github-insights)
- **Twitter**: [@github_insights](https://twitter.com/github_insights)

## Response Times

- **Bug Reports**: 1-3 business days
- **Feature Requests**: 1-2 weeks for initial response
- **Security Issues**: 24-48 hours
- **General Questions**: 2-5 business days

Thank you for using GitHub Insights Dashboard!
