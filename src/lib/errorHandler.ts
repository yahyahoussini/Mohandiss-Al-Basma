import { toast } from '@/hooks/use-toast';

export interface ErrorContext {
    operation: string;
    details?: Record<string, unknown>;
}

export class AppError extends Error {
    constructor(
        message: string,
        public code: string,
        public context?: ErrorContext
    ) {
        super(message);
        this.name = 'AppError';
    }
}

// Error code mappings
const ERROR_MESSAGES: Record<string, string> = {
    // Authentication
    'auth/invalid-credentials': 'Email ou mot de passe incorrect',
    'auth/email-not-confirmed': 'Veuillez confirmer votre email',
    'auth/user-banned': 'Votre compte a été suspendu',

    // Network
    'network/offline': 'Pas de connexion Internet',
    'network/timeout': 'La requête a expiré. Veuillez réessayer.',

    // Database
    'db/duplicate': 'Cet élément existe déjà',
    'db/not-found': 'Élément introuvable',
    'db/permission-denied': "Vous n'avez pas la permission",

    // Validation
    'validation/required': 'Ce champ est requis',
    'validation/invalid-format': 'Format invalide',

    // Generic
    'unknown': 'Une erreur inattendue est survenue',
};

export function handleError(error: unknown, context?: ErrorContext): void {
    let errorCode = 'unknown';
    let message = ERROR_MESSAGES['unknown'];
    let details: Record<string, unknown> = {};

    if (error instanceof AppError) {
        errorCode = error.code;
        message = ERROR_MESSAGES[error.code] || error.message;
        details = error.context?.details || {};
    } else if (error instanceof Error) {
        // Parse common error patterns
        if (error.message.includes('Invalid login credentials')) {
            errorCode = 'auth/invalid-credentials';
            message = ERROR_MESSAGES[errorCode];
        } else if (error.message.includes('duplicate')) {
            errorCode = 'db/duplicate';
            message = ERROR_MESSAGES[errorCode];
        } else if (error.message.includes('not found')) {
            errorCode = 'db/not-found';
            message = ERROR_MESSAGES[errorCode];
        } else if (error.message.includes('permission')) {
            errorCode = 'db/permission-denied';
            message = ERROR_MESSAGES[errorCode];
        } else {
            message = error.message;
        }
    }

    // Only log to console in development mode
    // In production, errors should be sent to a monitoring service (e.g., Sentry, LogRocket)
    if (import.meta.env.DEV) {
        console.error(`[${errorCode}]`, {
            message,
            context: context?.operation,
            details,
            timestamp: new Date().toISOString(),
        });
    }

    // TODO: Send to monitoring service in production
    // if (import.meta.env.PROD) {
    //     sendToMonitoringService({ errorCode, message, context, details });
    // }

    // Show user-friendly toast
    toast({
        title: 'Erreur',
        description: message,
        variant: 'destructive',
    });
}

// Specific error factory functions
export function createAuthError(message: string, code: string = 'auth/invalid-credentials') {
    return new AppError(message, code);
}

export function createValidationError(message: string) {
    return new AppError(message, 'validation/invalid-format');
}

export function createPermissionError() {
    return new AppError('Access denied', 'db/permission-denied');
}
