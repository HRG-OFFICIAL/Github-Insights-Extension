import * as vscode from 'vscode';
import * as path from 'path';
import { GitHubAPI } from './github-api';
import { CacheManager } from './cache-manager';
import { DataProcessor, ProcessedRepositoryData } from './data-processor';
import { ExportManager } from './export-manager';
import { generateEnhancedDashboardHTML } from './enhanced-dashboard';

export class GitHubInsightsExtension {
    private context: vscode.ExtensionContext;
    private cacheManager: CacheManager;
    private githubAPI: GitHubAPI;
    private currentPanel: vscode.WebviewPanel | undefined;
    private statusBarItem: vscode.StatusBarItem;
    private mockMode: boolean = false;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.cacheManager = new CacheManager(context);
        this.githubAPI = new GitHubAPI();
        this.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
        this.setupStatusBar();
        this.setupCommands();
    }

    private setupStatusBar() {
        this.statusBarItem.text = "$(repo) GitHub Insights";
        this.statusBarItem.command = 'githubInsights.showDashboard';
        this.statusBarItem.tooltip = 'Show GitHub Insights Dashboard';
        this.statusBarItem.show();
    }

    private setupCommands() {
    const commands = [
            vscode.commands.registerCommand('githubInsights.showDashboard', () => this.showDashboard()),
            vscode.commands.registerCommand('githubInsights.refresh', () => this.refreshDashboard()),
            vscode.commands.registerCommand('githubInsights.setToken', () => this.setGitHubToken()),
            vscode.commands.registerCommand('githubInsights.clearCache', () => this.clearCache()),
            vscode.commands.registerCommand('githubInsights.exportCsv', () => this.exportCsv()),
            vscode.commands.registerCommand('githubInsights.exportHtml', () => this.exportHtml())
        ];

        this.context.subscriptions.push(...commands);
    }


    private async setGitHubToken() {
        try {
            const token = await vscode.window.showInputBox({
                prompt: 'Enter your GitHub Personal Access Token',
                placeHolder: 'ghp_xxxxxxxxxxxxxxxxxxxx',
                password: true,
                ignoreFocusOut: true,
                validateInput: (value) => {
                    if (!value || value.trim().length === 0) {
                        return 'Please enter a valid GitHub token';
                    }
                    if (!value.startsWith('ghp_') && !value.startsWith('gho_') && !value.startsWith('ghu_') && !value.startsWith('ghs_') && !value.startsWith('ghr_')) {
                        return 'Please enter a valid GitHub token format';
                    }
                    return null;
                }
            });

            if (token) {
                // Store token securely
                await this.context.secrets.store('githubToken', token);
                this.githubAPI.setToken(token);
                
                // Test the token
                const isValid = await this.githubAPI.validateToken();
                if (isValid) {
                    vscode.window.showInformationMessage('GitHub token saved and validated successfully!');
                    this.updateStatusBar('Token set');
                } else {
                    vscode.window.showErrorMessage('Invalid GitHub token. Please check your token and try again.');
                }
            }
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to set GitHub token: ${error}`);
        }
    }

    private async getGitHubToken(): Promise<string | undefined> {
        try {
            return await this.context.secrets.get('githubToken');
        } catch (error) {
            console.error('Failed to retrieve GitHub token:', error);
            return undefined;
        }
    }

    private async showDashboard() {
        try {
            // Check if we have a workspace folder
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            if (!workspaceFolder) {
                vscode.window.showErrorMessage('Please open a workspace folder first.');
                return;
            }

            // Try to detect repository from git remote
            const repoInfo = await this.detectRepository(workspaceFolder.uri.fsPath);
            if (!repoInfo) {
                vscode.window.showErrorMessage('No GitHub repository detected. Please open a GitHub repository or set one manually.');
                return;
            }

            // Load token if available
            const token = await this.getGitHubToken();
            if (token) {
                this.githubAPI.setToken(token);
            }

            // Show loading message
            vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: "GitHub Insights Dashboard",
                cancellable: false
            }, async (progress) => {
                progress.report({ message: "Detecting repository..." });
                
                try {
                    progress.report({ message: "Fetching repository data..." });
                    const data = await this.fetchRepositoryData(repoInfo.owner, repoInfo.name);
                    
                    progress.report({ message: "Generating interactive dashboard..." });
                    this.createWebviewPanel(repoInfo.owner, repoInfo.name, data);
                    
                    progress.report({ message: "Dashboard ready!" });
                } catch (error) {
                    vscode.window.showErrorMessage(`Failed to load dashboard: ${error}`);
                }
            });
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to show dashboard: ${error}`);
        }
    }

    private async detectRepository(workspacePath: string): Promise<{ owner: string; name: string } | null> {
        try {
            const gitPath = path.join(workspacePath, '.git', 'config');
            const fs = require('fs');
            
            if (!fs.existsSync(gitPath)) {
                return null;
            }

            const config = fs.readFileSync(gitPath, 'utf8');
            const remoteMatch = config.match(/\[remote "origin"\]\s*\n\s*url = (.*)/);
            
            if (remoteMatch) {
                const url = remoteMatch[1];
                // Handle both HTTPS and SSH URLs
                const httpsMatch = url.match(/github\.com[:/]([^/]+)\/([^/]+?)(?:\.git)?$/);
                const sshMatch = url.match(/git@github\.com:([^/]+)\/([^/]+?)(?:\.git)?$/);
                
                if (httpsMatch) {
                    return { owner: httpsMatch[1], name: httpsMatch[2] };
                } else if (sshMatch) {
                    return { owner: sshMatch[1], name: sshMatch[2] };
                }
            }
            
            return null;
        } catch (error) {
            console.error('Failed to detect repository:', error);
            return null;
        }
    }

    private async fetchRepositoryData(owner: string, repo: string): Promise<ProcessedRepositoryData> {
        const cacheKey = `repo_${owner}_${repo}`;
        
        // Check cache first
        const cachedData = await this.cacheManager.get<ProcessedRepositoryData>(cacheKey);
        if (cachedData && !this.mockMode) {
            console.log('Using cached data');
            return cachedData;
        }

        // Fetch fresh data
        console.log('Fetching fresh data from GitHub API...');
        
        try {
            const [repository, contributors, issues, commits, pullRequests] = await Promise.all([
                this.githubAPI.getRepository(owner, repo),
                this.githubAPI.getContributors(owner, repo),
                this.githubAPI.getIssues(owner, repo),
                this.githubAPI.getCommits(owner, repo, new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),
                this.githubAPI.getPullRequests(owner, repo)
            ]);

            const processedData = DataProcessor.processRepositoryData(
                repository,
                contributors,
                issues,
                commits,
                pullRequests
            );

            // Cache the data
            await this.cacheManager.set(cacheKey, processedData);
            
            return processedData;
        } catch (error) {
            console.error('Failed to fetch repository data:', error);
            
            // Fall back to mock data if available
            if (this.mockMode) {
                return this.getMockData();
            }
            
            throw error;
        }
    }

    private getMockData(): ProcessedRepositoryData {
        const mockData = require('../fixtures/mock-data.json');
        return {
            repository: {
                name: mockData.repository.name,
                fullName: mockData.repository.fullName,
                owner: mockData.repository.owner,
                description: mockData.repository.description,
                stars: mockData.repository.stars,
                forks: mockData.repository.forks,
                openIssues: mockData.repository.openIssues,
                topics: mockData.repository.topics,
                defaultBranch: mockData.repository.defaultBranch,
                language: mockData.repository.language,
                createdAt: mockData.repository.createdAt,
                updatedAt: mockData.repository.updatedAt,
                watchers: mockData.repository.watchers || 0
            },
            commitFrequency: mockData.commitFrequency,
            issueStats: mockData.issueStats,
            prStats: mockData.prStats,
            contributorStats: {
                total: mockData.contributorStats.total,
                topContributors: mockData.contributorStats.topContributors.map((c: any) => ({
                    login: c.login,
                    contributions: c.contributions,
                    avatar: c.avatarUrl
                })),
                busFactor: mockData.contributorStats.busFactor
            }
        };
    }

    private createWebviewPanel(owner: string, repo: string, data: ProcessedRepositoryData) {
        if (this.currentPanel) {
            this.currentPanel.reveal();
            return;
        }

        this.currentPanel = vscode.window.createWebviewPanel(
            'githubInsights',
            `GitHub Insights: ${owner}/${repo}`,
            vscode.ViewColumn.One,
            {
                enableScripts: true,
                localResourceRoots: [
                    vscode.Uri.file(path.join(this.context.extensionPath, 'media'))
                ]
            }
        );

        // Generate HTML content
        const html = generateEnhancedDashboardHTML(data, owner, repo);
        this.currentPanel.webview.html = html;

        // Handle messages from webview
        this.currentPanel.webview.onDidReceiveMessage(
            async (message) => {
                try {
                    switch (message.command) {
                        case 'refresh':
                            await this.refreshDashboard();
                            this.currentPanel?.webview.postMessage({ command: 'success', message: 'Dashboard refreshed successfully!' });
                            break;
                        case 'exportCsv':
                            await this.exportCsv();
                            this.currentPanel?.webview.postMessage({ command: 'success', message: 'CSV exported successfully!' });
                            break;
                        case 'exportHtml':
                            await this.exportHtml();
                            this.currentPanel?.webview.postMessage({ command: 'success', message: 'HTML report exported successfully!' });
                            break;
                        case 'clearCache':
                            await this.clearCache();
                            this.currentPanel?.webview.postMessage({ command: 'success', message: 'Cache cleared successfully!' });
                            break;
                    }
                } catch (error) {
                    console.error('Error handling webview message:', error);
                    this.currentPanel?.webview.postMessage({ 
                        command: 'error', 
                        message: error instanceof Error ? error.message : 'An error occurred' 
                    });
                }
            },
            undefined,
            this.context.subscriptions
        );

        // Clean up when panel is closed
        this.currentPanel.onDidDispose(
            () => {
                this.currentPanel = undefined;
            },
            null,
            this.context.subscriptions
        );
    }

    private async refreshDashboard() {
        if (!this.currentPanel) {
            vscode.window.showInformationMessage('No dashboard open to refresh.');
            return;
        }

        try {
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            if (!workspaceFolder) {
                throw new Error('No workspace folder found');
            }

            const repoInfo = await this.detectRepository(workspaceFolder.uri.fsPath);
            if (!repoInfo) {
                throw new Error('No GitHub repository detected');
            }

            // Clear cache and fetch fresh data with progress
            const data = await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: "Refreshing Dashboard",
                cancellable: false
            }, async (progress) => {
                progress.report({ message: "Clearing cache..." });
                const cacheKey = `repo_${repoInfo.owner}_${repoInfo.name}`;
                await this.cacheManager.delete(cacheKey);

                progress.report({ message: "Fetching fresh data..." });
                const data = await this.fetchRepositoryData(repoInfo.owner, repoInfo.name);
                
                progress.report({ message: "Updating dashboard..." });
                return data;
            });
            
            // Update webview
            const html = generateEnhancedDashboardHTML(data, repoInfo.owner, repoInfo.name);
            this.currentPanel.webview.html = html;

        } catch (error) {
            console.error('Failed to refresh dashboard:', error);
            throw error; // Re-throw to be handled by the webview message handler
        }
    }


    private async clearCache() {
        try {
            await this.cacheManager.clear();
            // Show VS Code notification
            vscode.window.showInformationMessage('Cache cleared successfully!');
        } catch (error) {
            console.error('Failed to clear cache:', error);
            throw error; // Re-throw to be handled by the webview message handler
        }
    }

    private async exportCsv() {
        try {
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            if (!workspaceFolder) {
                throw new Error('Please open a workspace folder first.');
            }

            const repoInfo = await this.detectRepository(workspaceFolder.uri.fsPath);
            if (!repoInfo) {
                throw new Error('No GitHub repository detected.');
            }

            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: "Exporting CSV",
                cancellable: false
            }, async (progress) => {
                progress.report({ message: "Detecting repository..." });
                
                progress.report({ message: "Fetching data..." });
                const data = await this.fetchRepositoryData(repoInfo.owner, repoInfo.name);
                
                progress.report({ message: "Generating CSV..." });
                const filePath = await ExportManager.exportToCSV(data, repoInfo.owner, repoInfo.name);
                
                progress.report({ message: "Export complete!" });
                vscode.window.showInformationMessage(`CSV exported to: ${filePath}`);
            });
        } catch (error) {
            console.error('Failed to export CSV:', error);
            throw error; // Re-throw to be handled by the webview message handler
        }
    }

    private async exportHtml() {
        try {
            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            if (!workspaceFolder) {
                throw new Error('Please open a workspace folder first.');
            }

            const repoInfo = await this.detectRepository(workspaceFolder.uri.fsPath);
            if (!repoInfo) {
                throw new Error('No GitHub repository detected.');
            }

            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: "Exporting HTML Report",
                cancellable: false
            }, async (progress) => {
                progress.report({ message: "Detecting repository..." });
                
                progress.report({ message: "Fetching data..." });
                const data = await this.fetchRepositoryData(repoInfo.owner, repoInfo.name);
                
                progress.report({ message: "Generating HTML report..." });
                const filePath = await ExportManager.exportToHTML(data, repoInfo.owner, repoInfo.name);
                
                progress.report({ message: "Report ready!" });
                vscode.window.showInformationMessage(`HTML report exported to: ${filePath}`);
            });
        } catch (error) {
            console.error('Failed to export HTML:', error);
            throw error; // Re-throw to be handled by the webview message handler
        }
    }

    private updateStatusBar(text: string) {
        this.statusBarItem.text = `$(repo) ${text}`;
    }

    public dispose() {
        this.statusBarItem.dispose();
        if (this.currentPanel) {
            this.currentPanel.dispose();
        }
    }

    /**
     * Get extension health metrics
     */
    public async getHealthMetrics(): Promise<{
        cacheSize: number;
        cacheEntries: number;
        lastRefresh: number;
        isTokenSet: boolean;
        currentRepo: string | null;
    }> {
        try {
            const cacheStats = await this.cacheManager.getStats();
            const isTokenSet = !!(await this.context.secrets.get('githubToken'));
            
            // Get current repository info
            let currentRepo: string | null = null;
            try {
                const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
                if (workspaceFolder) {
                    const repoInfo = await this.detectRepository(workspaceFolder.uri.fsPath);
                    if (repoInfo) {
                        currentRepo = `${repoInfo.owner}/${repoInfo.name}`;
                    }
                }
            } catch (error) {
                // Repository detection failed, currentRepo remains null
            }
            
            return {
                cacheSize: cacheStats.totalSize,
                cacheEntries: cacheStats.totalEntries,
                lastRefresh: cacheStats.newestEntry,
                isTokenSet,
                currentRepo
            };
        } catch (error) {
            console.error('Error getting health metrics:', error);
            return {
                cacheSize: 0,
                cacheEntries: 0,
                lastRefresh: 0,
                isTokenSet: false,
                currentRepo: null
            };
        }
    }
}

let extension: GitHubInsightsExtension;

export function activate(context: vscode.ExtensionContext) {
    console.log('GitHub Insights Dashboard extension activated!');
    extension = new GitHubInsightsExtension(context);
}

export function deactivate() {
    console.log('GitHub Insights Dashboard extension deactivated!');
    if (extension) {
        extension.dispose();
    }
}
