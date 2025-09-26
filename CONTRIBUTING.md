# Contributing to GitHub Insights Dashboard

Thank you for your interest in contributing to GitHub Insights Dashboard! We welcome contributions from the community and are grateful for your help in making this extension better.

## 🤝 How to Contribute

### Reporting Issues
- Use the [GitHub Issues](https://github.com/github-insights/github-insights-dashboard/issues) page
- Check existing issues before creating a new one
- Provide detailed information about the problem
- Include steps to reproduce the issue

### Suggesting Features
- Use the [GitHub Discussions](https://github.com/github-insights/github-insights-dashboard/discussions) page
- Describe the feature and its benefits
- Consider the impact on existing users
- Provide use cases and examples

### Code Contributions
- Fork the repository
- Create a feature branch from `main`
- Make your changes
- Add tests if applicable
- Submit a pull request

## 🛠️ Development Setup

### Prerequisites
- Node.js 16.x or higher
- VS Code 1.104.0 or higher
- Git

### Installation
```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/github-insights-dashboard.git
cd github-insights-dashboard

# Install dependencies
npm install

# Install development tools
npm install -g @vscode/vsce typescript
```

### Building
```bash
# Compile TypeScript
npm run compile

# Package extension
npm run package
```

### Testing
```bash
# Run tests
npm test

# Test extension in VS Code
code --extensionDevelopmentPath=. --new-window
```

## 📝 Code Style

### TypeScript
- Use strict TypeScript configuration
- Prefer explicit types over `any`
- Use meaningful variable and function names
- Add JSDoc comments for public APIs

### Code Formatting
- Use 4 spaces for indentation
- Use single quotes for strings
- Add trailing commas in objects and arrays
- Use semicolons

### File Organization
- Keep files focused and single-purpose
- Use descriptive file names
- Group related functionality together
- Follow the existing project structure

## 🧪 Testing

### Unit Tests
- Write tests for new functionality
- Aim for good test coverage
- Use descriptive test names
- Test both success and error cases

### Integration Tests
- Test extension commands
- Verify webview communication
- Test with different VS Code versions
- Test with different GitHub repositories

### Manual Testing
- Test with public repositories
- Test with private repositories (with token)
- Test export functionality
- Test caching behavior

## 📋 Pull Request Process

### Before Submitting
1. **Fork and clone** the repository
2. **Create a feature branch** from `main`
3. **Make your changes** following the code style
4. **Add tests** for new functionality
5. **Test thoroughly** with different scenarios
6. **Update documentation** if needed

### Pull Request Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

### Review Process
1. **Automated checks** must pass
2. **Code review** by maintainers
3. **Testing** on different environments
4. **Approval** and merge

## 🐛 Bug Reports

### Required Information
- **VS Code version**
- **Extension version**
- **Operating system**
- **Steps to reproduce**
- **Expected behavior**
- **Actual behavior**
- **Screenshots** (if applicable)

### Bug Report Template
```markdown
**Describe the bug**
A clear description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '....'
3. See error

**Expected behavior**
What you expected to happen.

**Screenshots**
If applicable, add screenshots.

**Environment**
- OS: [e.g. Windows 10]
- VS Code: [e.g. 1.104.0]
- Extension: [e.g. 1.0.0]

**Additional context**
Any other context about the problem.
```

## ✨ Feature Requests

### Required Information
- **Use case** and motivation
- **Proposed solution**
- **Alternatives considered**
- **Additional context**

### Feature Request Template
```markdown
**Is your feature request related to a problem?**
A clear description of what the problem is.

**Describe the solution you'd like**
A clear description of what you want to happen.

**Describe alternatives you've considered**
A clear description of any alternative solutions.

**Additional context**
Add any other context or screenshots about the feature request.
```

## 📚 Documentation

### Code Documentation
- Add JSDoc comments for public APIs
- Document complex algorithms
- Explain non-obvious code
- Keep comments up-to-date

### User Documentation
- Update README.md for user-facing changes
- Add screenshots for UI changes
- Document new configuration options
- Update command descriptions

## 🔒 Security

### Security Considerations
- Never log sensitive information
- Use VS Code Secrets API for tokens
- Validate all user inputs
- Follow secure coding practices

### Reporting Security Issues
- Use [GitHub Security Advisories](https://github.com/github-insights/github-insights-dashboard/security/advisories)
- Do not create public issues for security problems
- Provide detailed information about the vulnerability

## 🏷️ Release Process

### Version Numbering
- **Major** (1.0.0): Breaking changes
- **Minor** (1.1.0): New features, backward compatible
- **Patch** (1.0.1): Bug fixes, backward compatible

### Release Checklist
- [ ] All tests pass
- [ ] Documentation updated
- [ ] Changelog updated
- [ ] Version bumped
- [ ] Extension packaged
- [ ] Marketplace published

## 💬 Community Guidelines

### Be Respectful
- Use welcoming and inclusive language
- Be respectful of differing viewpoints
- Accept constructive criticism gracefully
- Focus on what's best for the community

### Be Constructive
- Provide helpful feedback
- Suggest improvements
- Share knowledge and experience
- Help others learn and grow

## 📞 Getting Help

### Resources
- **Documentation**: [README.md](README.md)
- **Issues**: [GitHub Issues](https://github.com/github-insights/github-insights-dashboard/issues)
- **Discussions**: [GitHub Discussions](https://github.com/github-insights/github-insights-dashboard/discussions)
- **Wiki**: [Project Wiki](https://github.com/github-insights/github-insights-dashboard/wiki)

### Contact
- **Maintainers**: [@github-insights](https://github.com/github-insights)
- **Email**: [Contact us](mailto:github-insights@example.com)

## 🙏 Recognition

Contributors will be recognized in:
- **README.md** contributors section
- **Release notes** for significant contributions
- **GitHub** contributor statistics

Thank you for contributing to GitHub Insights Dashboard! 🎉