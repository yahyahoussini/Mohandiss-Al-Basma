import DOMPurify from 'dompurify';

/**
 * Sanitize HTML content to prevent XSS
 * Use for rendering user-generated content
 */
export function sanitizeHtml(dirty: string): string {
    return DOMPurify.sanitize(dirty, {
        ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br'],
        ALLOWED_ATTR: ['href', 'target'],
    });
}

/**
 * Strip all HTML tags - use for plain text inputs
 */
export function stripHtml(dirty: string): string {
    return DOMPurify.sanitize(dirty, { ALLOWED_TAGS: [] });
}

/**
 * Sanitize URLs to prevent javascript: protocol
 */
export function sanitizeUrl(url: string): string {
    const cleaned = url.trim();
    if (cleaned.startsWith('javascript:') || cleaned.startsWith('data:')) {
        return '#';
    }
    return cleaned;
}

/**
 * Validate and sanitize text input
 */
export function sanitizeInput(input: string, maxLength: number = 5000): string {
    const stripped = stripHtml(input);
    return stripped.slice(0, maxLength).trim();
}
