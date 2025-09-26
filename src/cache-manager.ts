import * as vscode from 'vscode';

export interface CacheEntry<T> {
    data: T;
    timestamp: number;
    ttl: number;
}

export class CacheManager {
    private context: vscode.ExtensionContext;
    private defaultTTL: number;

    constructor(context: vscode.ExtensionContext, defaultTTL: number = 15 * 60 * 1000) { // 15 minutes default
        this.context = context;
        this.defaultTTL = defaultTTL;
    }

    async get<T>(key: string): Promise<T | null> {
        try {
            const cached = this.context.workspaceState.get<CacheEntry<T>>(`cache_${key}`);
            if (!cached) {
                return null;
            }

            const now = Date.now();
            if (now - cached.timestamp > cached.ttl) {
                // Cache expired
                await this.delete(key);
                return null;
            }

            console.log(`Cache hit for key: ${key}`);
            return cached.data;
        } catch (error) {
            console.error('Cache get error:', error);
            return null;
        }
    }

    async set<T>(key: string, data: T, ttl?: number): Promise<void> {
        try {
            const entry: CacheEntry<T> = {
                data,
                timestamp: Date.now(),
                ttl: ttl || this.defaultTTL
            };

            await this.context.workspaceState.update(`cache_${key}`, entry);
            console.log(`Cache set for key: ${key}, TTL: ${entry.ttl}ms`);
        } catch (error) {
            console.error('Cache set error:', error);
        }
    }

    async delete(key: string): Promise<void> {
        try {
            await this.context.workspaceState.update(`cache_${key}`, undefined);
            console.log(`Cache deleted for key: ${key}`);
        } catch (error) {
            console.error('Cache delete error:', error);
        }
    }

    async clear(): Promise<void> {
        try {
            const keys = this.context.workspaceState.keys();
            const cacheKeys = keys.filter(key => key.startsWith('cache_'));
            
            for (const key of cacheKeys) {
                await this.context.workspaceState.update(key, undefined);
            }
            
            console.log(`Cleared ${cacheKeys.length} cache entries`);
        } catch (error) {
            console.error('Cache clear error:', error);
        }
    }

    async getStats(): Promise<{ totalEntries: number; totalSize: number; oldestEntry: number; newestEntry: number }> {
        try {
            const keys = this.context.workspaceState.keys();
            const cacheKeys = keys.filter(key => key.startsWith('cache_'));
            
            let totalSize = 0;
            let oldestEntry = Date.now();
            let newestEntry = 0;

            for (const key of cacheKeys) {
                const entry = this.context.workspaceState.get<CacheEntry<any>>(key);
                if (entry) {
                    totalSize += JSON.stringify(entry.data).length;
                    oldestEntry = Math.min(oldestEntry, entry.timestamp);
                    newestEntry = Math.max(newestEntry, entry.timestamp);
                }
            }

            return {
                totalEntries: cacheKeys.length,
                totalSize,
                oldestEntry,
                newestEntry
            };
        } catch (error) {
            console.error('Cache stats error:', error);
            return { totalEntries: 0, totalSize: 0, oldestEntry: 0, newestEntry: 0 };
        }
    }

    async isExpired(key: string): Promise<boolean> {
        try {
            const cached = this.context.workspaceState.get<CacheEntry<any>>(`cache_${key}`);
            if (!cached) {
                return true;
            }

            const now = Date.now();
            return now - cached.timestamp > cached.ttl;
        } catch (error) {
            console.error('Cache expiry check error:', error);
            return true;
        }
    }

    /**
     * Get cache size in bytes (approximate)
     */
    async getCacheSize(): Promise<number> {
        try {
            const stats = await this.getStats();
            return stats.totalSize;
        } catch (error) {
            console.error('Cache size calculation error:', error);
            return 0;
        }
    }

    /**
     * Clean expired entries without clearing all cache
     */
    async cleanExpired(): Promise<number> {
        try {
            const keys = this.context.workspaceState.keys();
            const cacheKeys = keys.filter(key => key.startsWith('cache_'));
            let cleanedCount = 0;

            for (const key of cacheKeys) {
                const isExpired = await this.isExpired(key.replace('cache_', ''));
                if (isExpired) {
                    await this.context.workspaceState.update(key, undefined);
                    cleanedCount++;
                }
            }

            console.log(`Cleaned ${cleanedCount} expired cache entries`);
            return cleanedCount;
        } catch (error) {
            console.error('Cache cleanup error:', error);
            return 0;
        }
    }

    /**
     * Get cache health metrics
     */
    async getHealthMetrics(): Promise<{
        totalEntries: number;
        totalSize: number;
        averageEntrySize: number;
        hitRate: number;
        oldestEntryAge: number;
        newestEntryAge: number;
    }> {
        try {
            const stats = await this.getStats();
            const now = Date.now();
            
            return {
                totalEntries: stats.totalEntries,
                totalSize: stats.totalSize,
                averageEntrySize: stats.totalEntries > 0 ? stats.totalSize / stats.totalEntries : 0,
                hitRate: 0, // Would need to track hits/misses for this
                oldestEntryAge: now - stats.oldestEntry,
                newestEntryAge: now - stats.newestEntry
            };
        } catch (error) {
            console.error('Cache health metrics error:', error);
            return {
                totalEntries: 0,
                totalSize: 0,
                averageEntrySize: 0,
                hitRate: 0,
                oldestEntryAge: 0,
                newestEntryAge: 0
            };
        }
    }
}
