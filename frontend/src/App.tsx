import { Link, useNavigate } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import { Button } from '@/components/ui/button';

const App = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold">
            LeaseFlow
          </Link>

          <div className="flex items-center gap-6">
            {token ? (
              <>
                <Link to="/dashboard" className="text-sm font-medium">
                  Dashboard
                </Link>
                <Button variant="outline" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium">
                  Login
                </Link>
                <Link to="/register">
                  <Button>Sign up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <AppRoutes />
    </div>
  );
};

export default App;