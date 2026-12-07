import { FC, PropsWithChildren } from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/reduxToolkitHooks';
import { RoutesPaths } from '../constants/commonConstants';

interface ProtectedRouteProps extends PropsWithChildren {
  allowedRoles?: Array<'admin' | 'manager' | 'viewer'>;
}

export const ProtectedRoute: FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { accessToken, role } = useAppSelector((state) => state.user);

  // Если нет токена — на страницу "Нет прав" (или на логин)
  if (!accessToken) {
    return <Navigate to={`/${RoutesPaths.NoPermissions}`} replace />;
  }

  // Если роль не входит в разрешённые — на страницу "Нет прав"
  if (allowedRoles && role && !allowedRoles.includes(role as any)) {
    return <Navigate to={`/${RoutesPaths.NoPermissions}`} replace />;
  }

  return <>{children}</>;
};