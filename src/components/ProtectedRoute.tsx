import { FC, PropsWithChildren } from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/reduxToolkitHooks';
import { RoutesPaths } from '../constants/commonConstants';

interface ProtectedRouteProps extends PropsWithChildren {
  allowedRoles?: Array<'admin' | 'manager' | 'viewer'>;
}

export const ProtectedRoute: FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { accessToken, role } = useAppSelector((state) => state.user);

  if (!accessToken) {
    return <Navigate to={`/${RoutesPaths.Login}`} replace />;
  }

  if (allowedRoles && role && !allowedRoles.includes(role as any)) {
    return <Navigate to={`/${RoutesPaths.NoPermissions}`} replace />;
  }

  return <>{children}</>;
};