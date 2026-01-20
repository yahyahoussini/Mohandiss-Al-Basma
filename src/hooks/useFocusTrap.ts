import { useEffect, useRef } from 'react';

/**
 * Focus Trap Hook
 * 
 * Traps focus within a container (e.g., modal, dialog) and restores
 * focus to the previously focused element when the container closes.
 * 
 * @param isOpen - Whether the focus trap is active
 * @returns Ref to attach to the container element
 * 
 * @example
 * const containerRef = useFocusTrap(isOpen);
 * return <div ref={containerRef} role="dialog">...</div>
 */
export function useFocusTrap(isOpen: boolean) {
    const containerRef = useRef<HTMLDivElement>(null);
    const previousFocusRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (!isOpen) return;

        // Store current focus
        previousFocusRef.current = document.activeElement as HTMLElement;

        // Focus first focusable element
        const container = containerRef.current;
        if (!container) return;

        const focusableElements = container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

        const firstElement = focusableElements[0];
        if (firstElement) {
            // Small delay to ensure modal is rendered
            setTimeout(() => firstElement.focus(), 10);
        }

        // Trap focus within container
        const handleTab = (e: KeyboardEvent) => {
            if (e.key !== 'Tab' || focusableElements.length === 0) return;

            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            if (e.shiftKey) {
                // Shift + Tab
                if (document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                }
            } else {
                // Tab
                if (document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        };

        document.addEventListener('keydown', handleTab);

        // Cleanup: restore focus to previous element
        return () => {
            document.removeEventListener('keydown', handleTab);
            if (previousFocusRef.current) {
                previousFocusRef.current.focus();
            }
        };
    }, [isOpen]);

    return containerRef;
}
