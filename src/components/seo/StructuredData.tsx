/**
 * Structured Data Component
 * 
 * Generates JSON-LD structured data for SEO and rich snippets in search results.
 * Supports Organization, Article, Event, FAQPage, and BreadcrumbList schemas.
 * 
 * @example
 * // Organization schema for homepage
 * <StructuredData
 *   type="Organization"
 *   data={{
 *     name: 'Company Name',
 *     url: 'https://example.com',
 *     logo: 'https://example.com/logo.png',
 *   }}
 * />
 * 
 * // Article schema for blog posts
 * <StructuredData
 *   type="Article"
 *   data={{
 *     headline: 'Article Title',
 *     author: { '@type': 'Person', name: 'Author Name' },
 *     datePublished: '2026-01-19',
 *   }}
 * />
 */

import { Helmet } from 'react-helmet-async';

type SchemaType = 'Organization' | 'Article' | 'Event' | 'FAQPage' | 'BreadcrumbList';

interface StructuredDataProps {
    type: SchemaType;
    data: Record<string, unknown>;
}

export function StructuredData({ type, data }: StructuredDataProps) {
    const schema = {
        '@context': 'https://schema.org',
        '@type': type,
        ...data,
    };

    return (
        <Helmet>
            <script type="application/ld+json">
                {JSON.stringify(schema)}
            </script>
        </Helmet>
    );
}
