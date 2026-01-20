/**
 * CSRF Protection Utilities
 * 
 * Provides an additional layer of CSRF protection on top of Supabase's JWT-based security.
 * These utilities help validate request origins and add security headers.
 */

/**
 * Validates that a request originated from an allowed origin
 * 
 * @param requestOrigin - The origin header from the request
 * @returns true if the origin is allowed, false otherwise
 */
export function validateRequestOrigin(requestOrigin: string | null): boolean {
    if (!requestOrigin) return false;

    const allowedOrigins = [
        window.location.origin,
        import.meta.env.VITE_SUPABASE_URL,
    ];

    return allowedOrigins.some(origin => requestOrigin.startsWith(origin));
}

/**
 * Returns security headers to be included in fetch requests
 * 
 * @returns Headers object with security headers
 */
export function getSecureHeaders(): HeadersInit {
    return {
        'X-Requested-With': 'XMLHttpRequest',
        'X-Content-Type-Options': 'nosniff',
    };
}
