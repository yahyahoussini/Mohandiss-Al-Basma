// This file prepares for Sentry integration
// To enable: npm install @sentry/react

export interface MonitoringConfig {
    enabled: boolean;
    dsn?: string;
    environment: string;
}

export function initMonitoring(config: MonitoringConfig) {
    if (!config.enabled) {
        console.log('📊 Monitoring disabled (development mode)');
        return;
    }

    // Uncomment when ready to use Sentry:
    /*
    import * as Sentry from '@sentry/react';
    
    Sentry.init({
      dsn: config.dsn,
      environment: config.environment,
      integrations: [
        new Sentry.BrowserTracing(),
        new Sentry.Replay(),
      ],
      tracesSampleRate: 1.0,
      replaysSessionSampleRate: 0.1,
      replaysOnErrorSampleRate: 1.0,
    });
    */

    console.log('📊 Monitoring initialized');
}

export function logError(error: Error, context?: Record<string, unknown>) {
    // In production, this would send to Sentry
    console.error('Error logged:', error, context);

    // Uncomment for Sentry:
    // Sentry.captureException(error, { extra: context });
}

export function logEvent(eventName: string, data?: Record<string, unknown>) {
    console.log(`📍 Event: ${eventName}`, data);

    // Uncomment for Sentry:
    // Sentry.captureMessage(eventName, { level: 'info', extra: data });
}
