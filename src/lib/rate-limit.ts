export class RateLimiter {
    private attempts: Map<string, number[]> = new Map();

    canAttempt(key: string, maxAttempts: number, windowMs: number): boolean {
        const now = Date.now();
        const attempts = this.attempts.get(key) || [];

        // Remove old attempts outside window
        const recentAttempts = attempts.filter(time => now - time < windowMs);

        if (recentAttempts.length >= maxAttempts) {
            return false;
        }

        recentAttempts.push(now);
        this.attempts.set(key, recentAttempts);
        return true;
    }

    getRemainingTime(key: string, maxAttempts: number, windowMs: number): number {
        const attempts = this.attempts.get(key) || [];
        if (attempts.length < maxAttempts) {
            return 0;
        }

        const oldestAttempt = attempts[0];
        const now = Date.now();
        const timeElapsed = now - oldestAttempt;
        return Math.max(0, windowMs - timeElapsed);
    }

    reset(key: string): void {
        this.attempts.delete(key);
    }
}

// Singleton instances for different use cases
export const authRateLimiter = new RateLimiter();
export const apiRateLimiter = new RateLimiter();
