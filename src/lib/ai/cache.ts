/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - AI Response Cache
 * =============================================================================
 * 
 * FILE PATH:    src/lib/ai/cache.ts
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Caching layer for AI responses to reduce API costs and latency.
 * Supports TTL-based expiration, LRU eviction, and cache statistics
 * for monitoring usage patterns.
 * 
 * DEPENDENCIES:
 * - None (standalone utility)
 * 
 * =============================================================================
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
  accessCount: number;
  lastAccessed: number;
}

interface CacheStats {
  size: number;
  maxSize: number;
  hits: number;
  misses: number;
  hitRate: number;
  oldestEntry: number;
  totalEvictions: number;
}

export class AICache<T = unknown> {
  private cache: Map<string, CacheEntry<T>>;
  private maxSize: number;
  private defaultTTL: number;
  private hits: number = 0;
  private misses: number = 0;
  private evictions: number = 0;

  constructor(maxSize: number = 100, defaultTTLMs: number = 3600000) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.defaultTTL = defaultTTLMs; // 1 hour default
  }

  /**
   * Get a cached value by key
   */
  get(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      this.misses++;
      return null;
    }

    // Check if expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      this.misses++;
      this.evictions++;
      return null;
    }

    // Update access metadata
    entry.accessCount++;
    entry.lastAccessed = Date.now();
    this.hits++;

    return entry.data;
  }

  /**
   * Set a cached value
   */
  set(key: string, data: T, ttl?: number): void {
    // Evict oldest if at capacity
    if (this.cache.size >= this.maxSize) {
      this.evictOldest();
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.defaultTTL,
      accessCount: 0,
      lastAccessed: Date.now(),
    });
  }

  /**
   * Check if key exists and is valid
   */
  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return false;
    }
    return true;
  }

  /**
   * Delete a specific key
   */
  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  /**
   * Clear all cached entries
   */
  clear(): void {
    this.cache.clear();
    this.hits = 0;
    this.misses = 0;
    this.evictions = 0;
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    const total = this.hits + this.misses;
    let oldest = Date.now();

    for (const [, entry] of this.cache) {
      if (entry.timestamp < oldest) {
        oldest = entry.timestamp;
      }
    }

    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? Math.round((this.hits / total) * 100) : 0,
      oldestEntry: oldest,
      totalEvictions: this.evictions,
    };
  }

  /**
   * Get keys for cache management
   */
  getKeys(): string[] {
    return Array.from(this.cache.keys());
  }

  /**
   * Evict the least recently used entry
   */
  private evictOldest(): void {
    let oldestKey: string | null = null;
    let oldestTime = Date.now();

    for (const [key, entry] of this.cache) {
      if (entry.lastAccessed < oldestTime) {
        oldestTime = entry.lastAccessed;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey);
      this.evictions++;
    }
  }
}

// ============================================================================
// SINGLETON INSTANCES
// ============================================================================

/** Cache for Gemini narrative responses (longer TTL) */
export const narrativeCache = new AICache<string>(50, 24 * 60 * 60 * 1000); // 24 hours

/** Cache for AI analysis results (medium TTL) */
export const analysisCache = new AICache<unknown>(100, 6 * 60 * 60 * 1000); // 6 hours

/** Cache for AI commentary (shorter TTL - more dynamic) */
export const commentaryCache = new AICache<string>(200, 30 * 60 * 1000); // 30 minutes

/** Cache for code generation (long TTL - same prompt = same code) */
export const codeGenCache = new AICache<string>(50, 7 * 24 * 60 * 60 * 1000); // 7 days