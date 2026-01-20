import { describe, it, expect, beforeEach, vi } from 'vitest';
import { validateRequestOrigin, getSecureHeaders } from './csrf';

describe('CSRF Protection', () => {
    beforeEach(() => {
        // Reset environment
        vi.stubGlobal('window', {
            location: {
                origin: 'https://example.com',
            },
        });
    });

    describe('validateRequestOrigin', () => {
        it('should accept requests from same origin', () => {
            expect(validateRequestOrigin('https://example.com')).toBe(true);
        });

        it('should accept requests from same origin with path', () => {
            expect(validateRequestOrigin('https://example.com/some/path')).toBe(true);
        });

        it('should reject requests from different origins', () => {
            expect(validateRequestOrigin('https://malicious-site.com')).toBe(false);
        });

        it('should reject null origin', () => {
            expect(validateRequestOrigin(null)).toBe(false);
        });

        it('should reject empty string', () => {
            expect(validateRequestOrigin('')).toBe(false);
        });
    });

    describe('getSecureHeaders', () => {
        it('should return security headers', () => {
            const headers = getSecureHeaders();

            expect(headers).toHaveProperty('X-Requested-With', 'XMLHttpRequest');
            expect(headers).toHaveProperty('X-Content-Type-Options', 'nosniff');
        });

        it('should return a new object each time', () => {
            const headers1 = getSecureHeaders();
            const headers2 = getSecureHeaders();

            expect(headers1).not.toBe(headers2);
            expect(headers1).toEqual(headers2);
        });
    });
});
