import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title: string;
    description?: string;
    keywords?: string;
    image?: string;
    url?: string;
    type?: 'website' | 'article';
    author?: string;
    publishedTime?: string;
    noIndex?: boolean;
    canonical?: string;
}

export const SEO = ({
    title,
    description = "Plateforme de gestion du club Mohandiss Al Basma - FST Béni Mellal.",
    keywords = "Mohandiss Al Basma, FST Béni Mellal, club étudiant, bénévolat, humanitaire",
    image = "/logo.png",
    url = window.location.href,
    type = 'website',
    author,
    publishedTime,
    noIndex = false,
    canonical
}: SEOProps) => {
    const siteTitle = "Mohandiss Al Basma";
    const fullTitle = `${title} | ${siteTitle}`;

    return (
        <Helmet>
            <title>{fullTitle}</title>
            <meta name="description" content={description} />
            <meta name="keywords" content={keywords} />
            {noIndex && <meta name="robots" content="noindex,nofollow" />}
            {canonical && <link rel="canonical" href={canonical} />}

            {/* Open Graph / Facebook */}
            <meta property="og:type" content={type} />
            <meta property="og:url" content={url} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={image} />
            {type === 'article' && author && <meta property="article:author" content={author} />}
            {type === 'article' && publishedTime && <meta property="article:published_time" content={publishedTime} />}

            {/* Twitter */}
            <meta property="twitter:card" content="summary_large_image" />
            <meta property="twitter:url" content={url} />
            <meta property="twitter:title" content={fullTitle} />
            <meta property="twitter:description" content={description} />
            <meta property="twitter:image" content={image} />
        </Helmet>
    );
};
