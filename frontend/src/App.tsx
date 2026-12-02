import type { ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';

function PrivateRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/auth" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/adoptions/:id"
            element={<div className="p-8">Detalhes do Anúncio (Tela 2)</div>}
          />
          <Route
            path="/adoptions/new"
            element={
              <PrivateRoute>
                <div className="p-8">Publicar Anúncio (Tela 4)</div>
              </PrivateRoute>
            }
          />
          <Route
            path="/my-adoptions"
            element={
              <PrivateRoute>
                <div className="p-8">Meus Anúncios (Tela 5)</div>
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}