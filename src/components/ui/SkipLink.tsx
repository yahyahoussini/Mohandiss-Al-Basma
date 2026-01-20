/**
 * Skip Link Component
 * 
 * Provides keyboard users a way to skip directly to main content,
 * improving navigation efficiency and accessibility.
 * 
 * @example
 * <SkipLink />
 */
export function SkipLink() {
    return (
        <a
            href="#main-content"
            className="skip-link sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded focus:shadow-lg"
        >
            Skip to main content
        </a>
    );
}
