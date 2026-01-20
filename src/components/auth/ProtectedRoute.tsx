import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Loading } from '@/components/ui/Loading';
import { ReactNode } from 'react';

interface ProtectedRouteProps {
    children: ReactNode;
    requireRole?: 'bureau' | 'admin' | 'respo';
    requireAuth?: boolean;
}

export function ProtectedRoute({
    children,
    requireRole,
    requireAuth = true
}: ProtectedRouteProps) {
    const { user, role, isLoading, hasElevatedRole } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return <Loading />;
    }

    if (requireAuth && !user) {
        return <Navigate to="/auth" state={{ from: location }} replace />;
    }

    if (requireRole && (!role || !hasElevatedRole)) {
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
}
