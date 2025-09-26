export interface ChartData {
    labels: string[];
    datasets: {
        label: string;
        data: number[];
        backgroundColor?: string | string[];
        borderColor?: string | string[];
        borderWidth?: number;
        fill?: boolean;
    }[];
}

export interface CommitFrequencyData {
    dates: string[];
    counts: number[];
}

export class ChartManager {
    static generateCommitFrequencyChart(commitFrequency: { [date: string]: number }): ChartData {
        const sortedEntries = Object.entries(commitFrequency)
            .sort(([a], [b]) => a.localeCompare(b));
        
        return {
            labels: sortedEntries.map(([date]) => date),
            datasets: [{
                label: 'Commits',
                data: sortedEntries.map(([, count]) => count),
                backgroundColor: 'rgba(0, 122, 204, 0.2)',
                borderColor: 'rgba(0, 122, 204, 1)',
                borderWidth: 2,
                fill: true
            }]
        };
    }

    static generateIssuePRChart(issueStats: any, prStats: any): ChartData {
        return {
            labels: ['Open Issues', 'Closed Issues', 'Open PRs', 'Merged PRs'],
            datasets: [{
                label: 'Count',
                data: [
                    issueStats.open,
                    issueStats.closed,
                    prStats.open,
                    prStats.merged
                ],
                backgroundColor: [
                    'rgba(255, 99, 132, 0.6)',
                    'rgba(75, 192, 192, 0.6)',
                    'rgba(255, 205, 86, 0.6)',
                    'rgba(54, 162, 235, 0.6)'
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(255, 205, 86, 1)',
                    'rgba(54, 162, 235, 1)'
                ],
                borderWidth: 1
            }]
        };
    }

    static generateContributorChart(contributors: Array<{ login: string; contributions: number }>): ChartData {
        const top10 = contributors.slice(0, 10);
        
        return {
            labels: top10.map(c => c.login),
            datasets: [{
                label: 'Contributions',
                data: top10.map(c => c.contributions),
                backgroundColor: 'rgba(0, 122, 204, 0.6)',
                borderColor: 'rgba(0, 122, 204, 1)',
                borderWidth: 1
            }]
        };
    }

    static generateLanguageChart(language: string, stars: number, forks: number): ChartData {
        return {
            labels: ['Stars', 'Forks'],
            datasets: [{
                label: 'Count',
                data: [stars, forks],
                backgroundColor: [
                    'rgba(255, 215, 0, 0.6)',
                    'rgba(0, 122, 204, 0.6)'
                ],
                borderColor: [
                    'rgba(255, 215, 0, 1)',
                    'rgba(0, 122, 204, 1)'
                ],
                borderWidth: 1
            }]
        };
    }

    static generateActivityHeatmap(commitFrequency: { [date: string]: number }): { 
        data: Array<{ date: string; count: number; level: number }>;
        maxCount: number;
    } {
        const sortedEntries = Object.entries(commitFrequency)
            .sort(([a], [b]) => a.localeCompare(b));
        
        const maxCount = Math.max(...Object.values(commitFrequency));
        
        return {
            data: sortedEntries.map(([date, count]) => ({
                date,
                count,
                level: Math.ceil((count / maxCount) * 4) // 0-4 levels
            })),
            maxCount
        };
    }
}
