import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";
import type { FallbackProps } from "react-error-boundary";

export const ErrorFallback = ({ error, resetErrorBoundary }: FallbackProps) => {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20">
                <AlertTriangle className="h-8 w-8 text-red-600 dark:text-red-500" />
            </div>
            <h1 className="mb-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Something went wrong
            </h1>
            <p className="mb-6 max-w-md text-muted-foreground">
                We apologize for the inconvenience. An unexpected error has occurred.
                <br />
                <span className="font-mono text-xs opacity-75">{errorMessage}</span>
            </p>
            <div className="flex gap-4">
                <Button onClick={() => window.location.reload()} variant="outline">
                    Refresh Page
                </Button>
                <Button onClick={resetErrorBoundary}>Try Again</Button>
            </div>
        </div>
    );
};
