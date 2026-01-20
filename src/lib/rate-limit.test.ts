import { describe, it, expect } from 'vitest';
import { RateLimiter } from './rate-limit';

describe('RateLimiter', () => {
    it('should allow attempts within the limit', () => {
        const limiter = new RateLimiter();

        expect(limiter.canAttempt('test-key', 3, 1000)).toBe(true);
        expect(limiter.canAttempt('test-key', 3, 1000)).toBe(true);
        expect(limiter.canAttempt('test-key', 3, 1000)).toBe(true);
    });

    it('should block attempts exceeding the limit', () => {
        const limiter = new RateLimiter();

        limiter.canAttempt('test-key', 2, 1000);
        limiter.canAttempt('test-key', 2, 1000);

        expect(limiter.canAttempt('test-key', 2, 1000)).toBe(false);
    });

    it('should reset attempts after window expires', async () => {
        const limiter = new RateLimiter();

        limiter.canAttempt('test-key', 2, 100);
        limiter.canAttempt('test-key', 2, 100);

        // Wait for window to expire
        await new Promise(resolve => setTimeout(resolve, 150));

        expect(limiter.canAttempt('test-key', 2, 100)).toBe(true);
    });

    it('should track different keys separately', () => {
        const limiter = new RateLimiter();

        limiter.canAttempt('key1', 1, 1000);
        expect(limiter.canAttempt('key1', 1, 1000)).toBe(false);
        expect(limiter.canAttempt('key2', 1, 1000)).toBe(true);
    });

    it('should reset a specific key', () => {
        const limiter = new RateLimiter();

        limiter.canAttempt('test-key', 1, 1000);
        expect(limiter.canAttempt('test-key', 1, 1000)).toBe(false);

        limiter.reset('test-key');
        expect(limiter.canAttempt('test-key', 1, 1000)).toBe(true);
    });
});
