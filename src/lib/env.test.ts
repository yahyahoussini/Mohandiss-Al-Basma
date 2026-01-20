import { describe, it, expect } from 'vitest';
import { env } from './env';

describe('Environment Validation', () => {
    it('should export validated environment variables', () => {
        expect(env).toBeDefined();
        expect(env.VITE_SUPABASE_URL).toBeDefined();
        expect(env.VITE_SUPABASE_PUBLISHABLE_KEY).toBeDefined();
        expect(env.VITE_SUPABASE_PROJECT_ID).toBeDefined();
    });

    it('should have valid Supabase URL format', () => {
        expect(env.VITE_SUPABASE_URL).toMatch(/^https:\/\/.+\.supabase\.co$/);
    });

    it('should have non-empty keys', () => {
        expect(env.VITE_SUPABASE_PUBLISHABLE_KEY.length).toBeGreaterThan(0);
        expect(env.VITE_SUPABASE_PROJECT_ID.length).toBeGreaterThan(0);
    });
});
