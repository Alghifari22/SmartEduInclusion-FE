import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();
    if (loading) return <main className="app-shell"><p className="panel">Memuat sesi...</p></main>;
    return isAuthenticated ? children : <Navigate to="/login" replace />;
}
