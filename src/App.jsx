import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

// Páginas e o Layout
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MainLayout from './layouts/MainLayout';
import MinhasTurmas from './pages/MinhasTurmas';
import DetalhesTurma from './pages/DetalhesTurma';
import BoletimAluno from './pages/BoletimAluno';
import BoletimResponsavel from './pages/BoletimResponsavel'; // <-- 1. IMPORTE A NOVA PÁGINA

// guarda de rotas fixo
function ProtectedRoute() {
  const auth = useAuth();
  return auth.isAuthenticated ? <Outlet /> : <Navigate to="/" replace />;
}

function App() {
  // Guarda por papel simples
  const RequireRole = ({ allowed, children }) => {
    const auth = useAuth();
    if (!auth?.user?.role) return <Navigate to="/dashboard" replace />;
    return allowed.includes(auth.user.role)
      ? children
      : <Navigate to="/dashboard" replace />;
  };

  return (
    <Routes>
      {/* Rota pública */}
      <Route path="/" element={<Login />} />
      
      {/* Rotas privadas (dentro do MainLayout) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
        
          <Route path="/dashboard" element={<Dashboard />} />
          <Route
            path="/turmas"
            element={
              <RequireRole allowed={["professor"]}>
                <MinhasTurmas />
              </RequireRole>
            }
          />
          <Route
            path="/turmas/:id"
            element={
              <RequireRole allowed={["professor"]}>
                <DetalhesTurma />
              </RequireRole>
            }
          />
          <Route
            path="/boletim"
            element={
              <RequireRole allowed={["aluno"]}>
                <BoletimAluno />
              </RequireRole>
            }
          />
          
          {/* 2. ADICIONE A NOVA ROTA PARA O RESPONSÁVEL */}
          <Route
            path="/boletim-aluno"
            element={
              <RequireRole allowed={["responsavel"]}>
                <BoletimResponsavel />
              </RequireRole>
            }
          />
          
          {/* <Route path="/notas" element={<LancarNotasPage />} /> */}
          
        </Route>
      </Route>
      
      {/* Rota "Não Encontrada" */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
