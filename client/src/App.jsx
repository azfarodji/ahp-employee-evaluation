import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import EmployeePage from './pages/EmployeePage';
import CriteriaPage from './pages/CriteriaPage';
import PairwisePage from './pages/PairwisePage';
import EvaluationPage from './pages/EvaluationPage';
import ReportPage from './pages/ReportPage';

// Layouts
import MainLayout from './components/Layout/MainLayout';
import ProtectedRoute from './components/Layout/ProtectedRoute';

function App() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-primary">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" />} />
      <Route path="/register" element={!isAuthenticated ? <RegisterPage /> : <Navigate to="/" />} />
      
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/employees" element={<EmployeePage />} />
        <Route path="/criteria" element={<CriteriaPage />} />
        <Route path="/ahp" element={<PairwisePage />} />
        <Route path="/evaluations" element={<EvaluationPage />} />
        <Route path="/reports" element={<ReportPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
