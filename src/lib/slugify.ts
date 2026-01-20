/**
 * Slugify Utility
 * 
 * Converts text into URL-friendly slugs.
 * Handles special characters, accents, and ensures SEO-friendly format.
 * 
 * @param text - The text to convert to a slug
 * @returns URL-friendly slug
 * 
 * @example
 * slugify('Caravane Médicale 2026!') // 'caravane-medicale-2026'
 * slugify('À propos de nous') // 'a-propos-de-nous'
 */
export function slugify(text: string): string {
    return text
        .toString()
        .toLowerCase()
        .trim()
        // Replace accented characters
        .replace(/[àáâãäå]/g, 'a')
        .replace(/[èéêë]/g, 'e')
        .replace(/[ìíîï]/g, 'i')
        .replace(/[òóôõö]/g, 'o')
        .replace(/[ùúûü]/g, 'u')
        .replace(/[ç]/g, 'c')
        .replace(/[ñ]/g, 'n')
        .replace(/æ/g, 'ae')
        .replace(/œ/g, 'oe')
        // Remove special characters
        .replace(/[^a-z0-9\s-]/g, '')
        // Replace spaces with hyphens
        .replace(/\s+/g, '-')
        // Replace multiple hyphens with single hyphen
        .replace(/-+/g, '-')
        // Trim hyphens from start and end
        .replace(/^-+/, '')
        .replace(/-+$/, '');
}

/**
 * Generate a unique slug by appending a number if needed
 * 
 * @param baseSlug - The base slug
 * @param existingSlugs - Array of existing slugs to check against
 * @returns Unique slug
 */
export function generateUniqueSlug(
    baseSlug: string,
    existingSlugs: string[]
): string {
    let slug = baseSlug;
    let counter = 1;

    while (existingSlugs.includes(slug)) {
        slug = `${baseSlug}-${counter}`;
        counter++;
    }

    return slug;
}
