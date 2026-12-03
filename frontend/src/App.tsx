import type {ReactNode} from 'react';
import {BrowserRouter, Routes, Route, Navigate, useLocation} from 'react-router-dom';
import {AuthProvider, useAuth} from './contexts/AuthContext';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import AdoptionDetailPage from './pages/AdoptionDetailPage';
import CreateAdoptionPage from './pages/CreateAdoptionPage';
import MyAdoptionsPage from './pages/MyAdoptionsPage';
import EditAdoptionPage from './pages/EditAdoptionPage';
import ShelterProfilePage from './pages/ShelterProfilePage';
import AdminVaccinesPage from './pages/AdminVacinesPage';
import MyAdoptionRequestsPage from './pages/MyAdoptionRequestsPage';

function PrivateRoute({children}: { children: ReactNode }) {
    const {isAuthenticated} = useAuth();
    const location = useLocation();
    return isAuthenticated ? (
        <>{children}</>
    ) : (
        <Navigate to="/auth" state={{from: location.pathname}} replace/>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<HomePage/>}/>
                    <Route path="/auth" element={<AuthPage/>}/>
                    <Route path="/adoptions/:id" element={<AdoptionDetailPage/>}/>
                    <Route path="/shelters/:id" element={<ShelterProfilePage/>}/>
                    <Route
                        path="/adoptions/new"
                        element={
                            <PrivateRoute>
                                <CreateAdoptionPage/>
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/adoptions/:id/edit"
                        element={
                            <PrivateRoute>
                                <EditAdoptionPage/>
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/my-adoptions"
                        element={
                            <PrivateRoute>
                                <MyAdoptionsPage/>
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/admin/vaccines"
                        element={
                            <PrivateRoute>
                                <AdminVaccinesPage/>
                            </PrivateRoute>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace/>}/>
                    <Route
                        path="/my-adoption-requests"
                        element={
                            <PrivateRoute>
                                <MyAdoptionRequestsPage/>
                            </PrivateRoute>
                        }
                    />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}