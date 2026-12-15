import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../components/Card';
import Button from '../components/Button';
import { 
  Users,
  Settings
} from 'lucide-react';
import { authService } from '../api/authService';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const HomeAdmin = () => {
  const navigate = useNavigate();
  const [userData] = useState(() => authService.getUserData());

  useEffect(() => {
    if (!userData) {
      navigate('/login');
      return;
    }
    if (userData.tipo_usuario !== 'admin') {
      navigate('/');
      return;
    }
  }, [navigate, userData]);

  if (!userData) {
    return null;
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col text-ink">
      
      <Navbar />
      
      {/* Header with User Info */}
      <header className="px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-semibold text-ink">
                Panel de administración
              </h1>
              <p className="text-ink-3 mt-1 text-sm">
                Bienvenido, {userData.first_name} {userData.last_name}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          
          {/* Menú principal */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Gestionar Odontólogos */}
            <Card 
              className="hover:shadow-sm transition-all duration-300 cursor-pointer group"
              onClick={() => navigate('/admin/odontologos')}
            >
              <CardContent className="p-8">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="p-4 bg-accent-soft rounded-full group-hover:bg-accent-soft transition-colors">
                    <Users className="w-12 h-12 text-accent-ink" />
                  </div>
                  <h2 className="text-2xl font-semibold text-ink">
                    Gestionar odontólogos
                  </h2>
                  <p className="text-ink-3">
                    Aprobar, suspender o reactivar odontólogos registrados
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Configuración del Sistema */}
            <Card 
              className="hover:shadow-sm transition-all duration-300 cursor-pointer group opacity-50"
            >
              <CardContent className="p-8">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="p-4 bg-subtle rounded-full group-hover:bg-hover transition-colors">
                    <Settings className="w-12 h-12 text-ink-3" />
                  </div>
                  <h2 className="text-2xl font-semibold text-ink">
                    Configuración
                  </h2>
                  <p className="text-ink-3">
                    Próximamente...
                  </p>
                </div>
              </CardContent>
            </Card>

          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default HomeAdmin;
