import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ErrorFallback } from './ErrorFallback';

describe('ErrorFallback', () => {
    it('should render error message', () => {
        const error = new Error('Test error message');
        const resetMock = () => { };

        render(<ErrorFallback error={error} resetErrorBoundary={resetMock} />);

        expect(screen.getByText('Something went wrong')).toBeInTheDocument();
        expect(screen.getByText('Test error message')).toBeInTheDocument();
    });

    it('should render refresh button', () => {
        const error = new Error('Test error');
        const resetMock = () => { };

        render(<ErrorFallback error={error} resetErrorBoundary={resetMock} />);

        expect(screen.getByText('Refresh Page')).toBeInTheDocument();
        expect(screen.getByText('Try Again')).toBeInTheDocument();
    });

    it('should handle unknown error type', () => {
        const error = 'String error';
        const resetMock = () => { };

        render(<ErrorFallback error={error} resetErrorBoundary={resetMock} />);

        expect(screen.getByText('An unexpected error occurred')).toBeInTheDocument();
    });
});
