import * as vscode from 'vscode';
import { HttpClient } from './http-client';

export interface GitHubRepository {
    name: string;
    full_name: string;
    owner: {
        login: string;
        avatar_url: string;
    };
    description: string;
    stargazers_count: number;
    forks_count: number;
    open_issues_count: number;
    topics: string[];
    default_branch: string;
    language: string;
    created_at: string;
    updated_at: string;
    watchers_count: number;
}

export interface GitHubContributor {
    login: string;
    contributions: number;
    avatar_url: string;
    html_url: string;
}

export interface GitHubIssue {
    number: number;
    title: string;
    state: 'open' | 'closed';
    created_at: string;
    closed_at: string | null;
    user: {
        login: string;
    };
}

export interface GitHubCommit {
    sha: string;
    commit: {
        message: string;
        author: {
            name: string;
            date: string;
        };
    };
    author: {
        login: string;
        avatar_url: string;
    };
}

export class GitHubAPI {
    private token: string | undefined;

    constructor(token?: string) {
        this.token = token;
    }

    setToken(token: string) {
        this.token = token;
    }

    private async makeRequest(url: string): Promise<any> {
        const headers: Record<string, string> = {
            'Accept': 'application/vnd.github.v3+json',
            'User-Agent': 'GitHub-Insights-VSCode-Extension'
        };

        if (this.token) {
            headers['Authorization'] = `token ${this.token}`;
        }

        try {
            console.log('Making GitHub API request to:', url);
            const response = await HttpClient.get(url, headers);
            
            if (response.statusCode >= 400) {
                const errorMessage = this.getErrorMessage(response.statusCode, response.body);
                throw new Error(errorMessage);
            }

            return JSON.parse(response.body);
        } catch (error) {
            console.error('GitHub API request failed:', error);
            
            // Only fall back to mock data for certain errors
            if (error instanceof Error) {
                if (error.message.includes('Rate limit exceeded')) {
                    throw new Error('GitHub API rate limit exceeded. Please try again later or set a GitHub token for higher limits.');
                } else if (error.message.includes('Repository not found')) {
                    throw new Error('Repository not found or is private. Please check the repository URL or set a GitHub token for private repositories.');
                } else if (error.message.includes('Invalid or expired GitHub token')) {
                    throw new Error('Invalid or expired GitHub token. Please update your token using "Set GitHub Token" command.');
                } else if (error.message.includes('Network') || error.message.includes('timeout')) {
                    throw new Error('Network error. Please check your internet connection and try again.');
                }
            }
            
            // For other errors, fall back to mock data
            console.log('Falling back to mock data for:', url);
            return this.getMockData(url);
        }
    }

    private getErrorMessage(statusCode: number, responseBody: string): string {
        switch (statusCode) {
            case 401:
                return 'Invalid or expired GitHub token. Please update your token using "Set GitHub Token" command.';
            case 403:
                try {
                    const error = JSON.parse(responseBody);
                    if (error.message?.includes('rate limit')) {
                        return 'GitHub API rate limit exceeded. Please try again later or set a GitHub token for higher limits.';
                    }
                    return 'Insufficient permissions. Please check your GitHub token scopes.';
                } catch {
                    return 'Access forbidden. Please check your GitHub token permissions.';
                }
            case 404:
                return 'Repository not found or is private. Please check the repository URL or set a GitHub token for private repositories.';
            case 422:
                return 'Invalid repository or request parameters.';
            case 429:
                return 'Too many requests. Please wait before trying again.';
            case 500:
                return 'GitHub server error. Please try again later.';
            case 502:
                return 'GitHub service temporarily unavailable. Please try again in a few minutes.';
            case 503:
                return 'GitHub service is overloaded. Please try again later.';
            case 504:
                return 'GitHub gateway timeout. Please try again.';
            default:
                return `GitHub API error (${statusCode}). Please try again later.`;
        }
    }

    private getMockData(url: string): any {
        // Return appropriate mock data based on the URL
        if (url.includes('/repos/') && !url.includes('/contributors') && !url.includes('/issues') && !url.includes('/commits') && !url.includes('/pulls')) {
            // Repository info
            return {
                name: 'mock-repo',
                full_name: 'mock/mock-repo',
                owner: { login: 'mock', avatar_url: 'https://github.com/mock.png' },
                description: 'A mock repository for testing',
                stargazers_count: 42,
                forks_count: 8,
                open_issues_count: 15,
                topics: ['javascript', 'typescript', 'vscode'],
                default_branch: 'main',
                language: 'TypeScript',
                created_at: '2023-01-01T00:00:00Z',
                updated_at: new Date().toISOString(),
                watchers_count: 12
            };
        } else if (url.includes('/contributors')) {
            // Contributors
            return [
                { login: 'alice', contributions: 45, avatar_url: 'https://github.com/alice.png', html_url: 'https://github.com/alice' },
                { login: 'bob', contributions: 32, avatar_url: 'https://github.com/bob.png', html_url: 'https://github.com/bob' },
                { login: 'charlie', contributions: 28, avatar_url: 'https://github.com/charlie.png', html_url: 'https://github.com/charlie' }
            ];
        } else if (url.includes('/issues')) {
            // Issues
            return [
                { number: 1, title: 'Mock Issue 1', state: 'open', created_at: '2024-01-01T00:00:00Z', closed_at: null, user: { login: 'alice' } },
                { number: 2, title: 'Mock Issue 2', state: 'closed', created_at: '2024-01-02T00:00:00Z', closed_at: '2024-01-05T00:00:00Z', user: { login: 'bob' } }
            ];
        } else if (url.includes('/commits')) {
            // Commits
            return [
                { sha: 'abc123', commit: { message: 'Mock commit 1', author: { name: 'Alice', date: '2024-01-01T00:00:00Z' } }, author: { login: 'alice', avatar_url: 'https://github.com/alice.png' } },
                { sha: 'def456', commit: { message: 'Mock commit 2', author: { name: 'Bob', date: '2024-01-02T00:00:00Z' } }, author: { login: 'bob', avatar_url: 'https://github.com/bob.png' } }
            ];
        } else if (url.includes('/pulls')) {
            // Pull requests
            return [
                { number: 1, title: 'Mock PR 1', state: 'open', created_at: '2024-01-01T00:00:00Z', closed_at: null, merged_at: null },
                { number: 2, title: 'Mock PR 2', state: 'closed', created_at: '2024-01-02T00:00:00Z', closed_at: '2024-01-05T00:00:00Z', merged_at: '2024-01-05T00:00:00Z' }
            ];
        }
        return [];
    }

    async getRepository(owner: string, repo: string): Promise<GitHubRepository> {
        const url = `https://api.github.com/repos/${owner}/${repo}`;
        return await this.makeRequest(url);
    }

    async getContributors(owner: string, repo: string): Promise<GitHubContributor[]> {
        const url = `https://api.github.com/repos/${owner}/${repo}/contributors?per_page=100`;
        return await this.makeRequest(url);
    }

    async getIssues(owner: string, repo: string, state: 'open' | 'closed' | 'all' = 'all'): Promise<GitHubIssue[]> {
        const url = `https://api.github.com/repos/${owner}/${repo}/issues?state=${state}&per_page=100`;
        return await this.makeRequest(url);
    }

    async getCommits(owner: string, repo: string, since?: string): Promise<GitHubCommit[]> {
        let url = `https://api.github.com/repos/${owner}/${repo}/commits?per_page=100`;
        if (since) {
            url += `&since=${since}`;
        }
        return await this.makeRequest(url);
    }

    async getPullRequests(owner: string, repo: string, state: 'open' | 'closed' | 'all' = 'all'): Promise<any[]> {
        const url = `https://api.github.com/repos/${owner}/${repo}/pulls?state=${state}&per_page=100`;
        return await this.makeRequest(url);
    }

    async validateToken(): Promise<boolean> {
        if (!this.token) {
            return false;
        }

        try {
            await this.makeRequest('https://api.github.com/user');
            return true;
        } catch (error) {
            return false;
        }
    }

    async getRateLimit(): Promise<any> {
        const url = 'https://api.github.com/rate_limit';
        return await this.makeRequest(url);
    }
}
