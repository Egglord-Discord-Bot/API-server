import { LRUCache } from 'lru-cache';

interface CacheOptions {
	max?: number;
	ttl?: number;
}

export default class CacheHandler<T extends {}> {
	private cache: LRUCache<string, T>;

	/**
	  * Creates a new CacheHandler instance.
	  * @param options - Optional cache configuration.
	  * @param options.max - Maximum number of entries to store. Defaults to 100.
	  * @param options.ttl - Expiration time for entries in milliseconds. Defaults to 1 hour.
	*/
	constructor(options: CacheOptions = {}) {
		this.cache = new LRUCache<string, T>({
			max: options.max ?? 100,
			ttl: options.ttl ?? 1000 * 60 * 60,
		});
	}

	/**
	  * Retrieves an item from the cache.
	  *
	  * @param key - The key associated with the cached item.
	  * @returns The cached value, or undefined if the key does not exist or has expired.
	*/
	get(key: string): T | undefined {
		return this.cache.get(key);
	}

	/**
	  * Stores an item in the cache.
	  * @param key - The key to associate with the cached item.
	  * @param value - The value to store.
	*/
	set(key: string, value: T): void {
		this.cache.set(key, value);
	}

	/**
	  * Checks whether an item exists in the cache.
	  * @param key - The key associated with the cached item.
	  * @returns True if the item exists and has not expired; otherwise, false.
	*/
	has(key: string): boolean {
		return this.cache.has(key);
	}

	/**
	  * Removes an item from the cache.
	  * @param key - The key associated with the item to remove.
	  * @returns True if an item was removed; otherwise, false.
	*/
	delete(key: string): boolean {
		return this.cache.delete(key);
	}

	/**
	  * Removes all items from the cache.
	*/
	clear(): void {
		this.cache.clear();
	}
}