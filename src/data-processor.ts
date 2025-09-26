import { GitHubRepository, GitHubContributor, GitHubIssue, GitHubCommit } from './github-api';

export interface ProcessedRepositoryData {
    repository: {
        name: string;
        fullName: string;
        owner: string;
        description: string;
        stars: number;
        forks: number;
        openIssues: number;
        topics: string[];
        defaultBranch: string;
        language: string;
        createdAt: string;
        updatedAt: string;
        watchers: number;
    };
    commitFrequency: { [date: string]: number };
    issueStats: {
        open: number;
        closed: number;
        averageResolutionTime: number;
    };
    prStats: {
        open: number;
        closed: number;
        merged: number;
        averageReviewTime: number;
    };
    contributorStats: {
        total: number;
        topContributors: Array<{
            login: string;
            contributions: number;
            avatar: string;
        }>;
        busFactor: number;
    };
}

export class DataProcessor {
    static processRepositoryData(
        repo: GitHubRepository,
        contributors: GitHubContributor[],
        issues: GitHubIssue[],
        commits: GitHubCommit[],
        pullRequests: any[]
    ): ProcessedRepositoryData {
        // Process repository info
        const repository = {
            name: repo.name,
            fullName: repo.full_name,
            owner: repo.owner.login,
            description: repo.description || 'No description available',
            stars: repo.stargazers_count,
            forks: repo.forks_count,
            openIssues: repo.open_issues_count,
            topics: repo.topics || [],
            defaultBranch: repo.default_branch,
            language: repo.language || 'Unknown',
            createdAt: repo.created_at,
            updatedAt: repo.updated_at,
            watchers: repo.watchers_count
        };

        // Process commit frequency (last 30 days)
        const commitFrequency = this.calculateCommitFrequency(commits);

        // Process issue stats
        const issueStats = this.calculateIssueStats(issues);

        // Process PR stats
        const prStats = this.calculatePRStats(pullRequests);

        // Process contributor stats
        const contributorStats = this.calculateContributorStats(contributors);

        return {
            repository,
            commitFrequency,
            issueStats,
            prStats,
            contributorStats
        };
    }

    private static calculateCommitFrequency(commits: GitHubCommit[]): { [date: string]: number } {
        const frequency: { [date: string]: number } = {};
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        commits.forEach(commit => {
            const commitDate = new Date(commit.commit.author.date);
            if (commitDate >= thirtyDaysAgo) {
                const dateKey = commitDate.toISOString().split('T')[0];
                frequency[dateKey] = (frequency[dateKey] || 0) + 1;
            }
        });

        return frequency;
    }

    private static calculateIssueStats(issues: GitHubIssue[]): {
        open: number;
        closed: number;
        averageResolutionTime: number;
    } {
        const openIssues = issues.filter(issue => issue.state === 'open');
        const closedIssues = issues.filter(issue => issue.state === 'closed' && issue.closed_at);

        let totalResolutionTime = 0;
        let resolvedCount = 0;

        closedIssues.forEach(issue => {
            if (issue.closed_at) {
                const created = new Date(issue.created_at);
                const closed = new Date(issue.closed_at);
                const resolutionTime = (closed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24); // days
                totalResolutionTime += resolutionTime;
                resolvedCount++;
            }
        });

        const averageResolutionTime = resolvedCount > 0 ? totalResolutionTime / resolvedCount : 0;

        return {
            open: openIssues.length,
            closed: closedIssues.length,
            averageResolutionTime: Math.round(averageResolutionTime * 10) / 10
        };
    }

    private static calculatePRStats(pullRequests: any[]): {
        open: number;
        closed: number;
        merged: number;
        averageReviewTime: number;
    } {
        const openPRs = pullRequests.filter(pr => pr.state === 'open');
        const closedPRs = pullRequests.filter(pr => pr.state === 'closed' && !pr.merged_at);
        const mergedPRs = pullRequests.filter(pr => pr.merged_at);

        let totalReviewTime = 0;
        let reviewedCount = 0;

        [...closedPRs, ...mergedPRs].forEach(pr => {
            const created = new Date(pr.created_at);
            const closed = new Date(pr.closed_at || pr.merged_at);
            const reviewTime = (closed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24); // days
            totalReviewTime += reviewTime;
            reviewedCount++;
        });

        const averageReviewTime = reviewedCount > 0 ? totalReviewTime / reviewedCount : 0;

        return {
            open: openPRs.length,
            closed: closedPRs.length,
            merged: mergedPRs.length,
            averageReviewTime: Math.round(averageReviewTime * 10) / 10
        };
    }

    private static calculateContributorStats(contributors: GitHubContributor[]): {
        total: number;
        topContributors: Array<{
            login: string;
            contributions: number;
            avatar: string;
        }>;
        busFactor: number;
    } {
        const sortedContributors = contributors
            .sort((a, b) => b.contributions - a.contributions)
            .slice(0, 10);

        const topContributors = sortedContributors.map(contrib => ({
            login: contrib.login,
            contributions: contrib.contributions,
            avatar: contrib.avatar_url
        }));

        // Calculate bus factor (number of contributors needed to reach 50% of contributions)
        const totalContributions = contributors.reduce((sum, contrib) => sum + contrib.contributions, 0);
        const targetContributions = totalContributions * 0.5;
        let cumulativeContributions = 0;
        let busFactor = 0;

        for (const contrib of sortedContributors) {
            cumulativeContributions += contrib.contributions;
            busFactor++;
            if (cumulativeContributions >= targetContributions) {
                break;
            }
        }

        return {
            total: contributors.length,
            topContributors,
            busFactor: Math.max(1, busFactor)
        };
    }
}
