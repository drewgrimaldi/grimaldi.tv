import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import Login from './pages/Login';
// Add page imports here
import Dashboard from './pages/Dashboard';
import Layout from './components/Layout';
import Settings from './pages/Settings';
import Blog from './pages/Blog';
import FunnyPhotos from './pages/FunnyPhotos';
import Notes from './pages/Notes';
import Live from './pages/Live';
import Guests from './pages/Guests';
// NOT ROUTED YET — need StreamForm + ui/button,card,input,textarea,select
// ported first (phase 2). Uncomment once those land:
// import Schedule from './pages/Schedule';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isAuthenticated } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-red-900 border-t-red-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <Routes>
      {/* Add your page Route elements here */}
      <Route path="/" element={<Navigate to="/Dashboard" replace />} />
      <Route element={<Layout />}>
        <Route path="/Dashboard" element={<Dashboard />} />
        <Route path="/Guests" element={<Guests />} />
        <Route path="/Guest" element={<Navigate to="/Guests" replace />} />
        <Route path="/Settings" element={<Settings />} />
        <Route path="/Blog" element={<Blog />} />
        <Route path="/FunnyPhotos" element={<FunnyPhotos />} />
        <Route path="/Notes" element={<Notes />} />
        <Route path="/Live" element={<Live />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
