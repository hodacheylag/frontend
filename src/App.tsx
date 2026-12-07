import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { LoginPage } from './pages/login';
import { RegistrationPage } from './pages/registration';
import { NoPermissionsPage } from './pages/noPermissions';
import { ClientsPage } from './pages/clients';
import { ClientDetailPage } from './pages/clientDetail';
import { AdministrationPage } from './pages/administration';
import { RoutesPaths } from './constants/commonConstants';
import { ProtectedRoute } from './components/ProtectedRoute';
import './styles/globalStyles.scss';

export const App: React.FC = () => {
  return (
    <Routes>
      <Route path={RoutesPaths.Login} element={<LoginPage />} />
      <Route path={RoutesPaths.Registration} element={<RegistrationPage />} />
      
      {/* Клиенты — доступны всем авторизованным ролям */}
      <Route 
        path={RoutesPaths.Clients} 
        element={
          <ProtectedRoute allowedRoles={['admin', 'manager', 'viewer']}>
            <ClientsPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path={`${RoutesPaths.Clients}/:id`} 
        element={
          <ProtectedRoute allowedRoles={['admin', 'manager', 'viewer']}>
            <ClientDetailPage />
          </ProtectedRoute>
        } 
      />
      
      {/* Администрирование — только admin */}
      <Route 
        path={RoutesPaths.Administration} 
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdministrationPage />
          </ProtectedRoute>
        } 
      />
      
      <Route path={RoutesPaths.NoPermissions} element={<NoPermissionsPage />} />
      <Route path="*" element={<LoginPage />} />
    </Routes>
  );
};

export default App;