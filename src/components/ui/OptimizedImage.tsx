import { useState, ImgHTMLAttributes } from 'react';

interface OptimizedImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
    src: string;
    alt: string;
    priority?: boolean; // For above-the-fold images
}

/**
 * Optimized Image Component
 * 
 * Features:
 * - Lazy loading for better performance
 * - WebP format with automatic fallback
 * - Async decoding
 * - Error handling
 * 
 * @example
 * // Priority image (above the fold)
 * <OptimizedImage src="/logo.png" alt="Logo" priority width={200} height={60} />
 * 
 * // Lazy loaded image
 * <OptimizedImage src={user.avatar} alt={user.name} className="rounded-full" />
 */
export function OptimizedImage({
    src,
    alt,
    priority = false,
    className,
    width,
    height,
    ...props
}: OptimizedImageProps) {
    const [error, setError] = useState(false);

    // Try to convert to WebP, fallback to original if conversion fails
    const webpSrc = !error && src ? src.replace(/\.(png|jpg|jpeg)$/i, '.webp') : undefined;
    const shouldUseWebP = webpSrc && webpSrc !== src;

    return (
        <picture>
            {shouldUseWebP && !error && (
                <source srcSet={webpSrc} type="image/webp" />
            )}
            <img
                src={src}
                alt={alt}
                className={className}
                width={width}
                height={height}
                loading={priority ? 'eager' : 'lazy'}
                decoding="async"
                onError={() => setError(true)}
                {...props}
            />
        </picture>
    );
}
