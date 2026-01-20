import { z } from 'zod';

const envSchema = z.object({
    VITE_SUPABASE_URL: z.string().url('Invalid Supabase URL'),
    VITE_SUPABASE_PUBLISHABLE_KEY: z.string().min(1, 'Supabase key is required'),
    VITE_SUPABASE_PROJECT_ID: z.string().min(1, 'Project ID is required'),
});

function validateEnv() {
    const env = {
        VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
        VITE_SUPABASE_PUBLISHABLE_KEY: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        VITE_SUPABASE_PROJECT_ID: import.meta.env.VITE_SUPABASE_PROJECT_ID,
    };

    const result = envSchema.safeParse(env);

    if (!result.success) {
        console.error('❌ Environment validation failed:');
        result.error.issues.forEach(issue => {
            console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
        });
        throw new Error('Missing or invalid environment variables. Check console for details.');
    }

    return result.data;
}

export const env = validateEnv();
