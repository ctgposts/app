import { useContext } from 'react';
import { AuthContext } from '@/App';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, Ticket, Users, Package, FileText, LogOut, Plane, BarChart3 } from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'manager', 'staff'] },
    { path: '/tickets', icon: Ticket, label: 'Tickets', roles: ['admin', 'manager'] },
    { path: '/customers', icon: Users, label: 'Customers', roles: ['admin', 'manager', 'staff'] },
    { path: '/umrah-packages', icon: Package, label: 'Umrah Packages', roles: ['admin', 'manager', 'staff'] },
    { path: '/visas', icon: FileText, label: 'Visas', roles: ['admin', 'manager', 'staff'] },
    { path: '/reports', icon: BarChart3, label: 'Reports', roles: ['admin', 'manager'] },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredMenuItems = menuItems.filter(item => item.roles.includes(user?.role));

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 glass-effect border-r border-amber-200 p-6 animate-velvet-slide">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center animate-glow">
              <Plane className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold gold-gradient-text">Premium Travel</h2>
            </div>
          </div>
          <p className="text-sm text-amber-700 ml-15">Luxury Ticketing System</p>
        </div>

        <div className="mb-6 p-4 bg-amber-50/50 rounded-lg border border-amber-200">
          <p className="text-sm text-amber-700">Logged in as</p>
          <p className="font-semibold text-amber-900">{user?.username}</p>
          <p className="text-xs text-amber-600 capitalize mt-1">{user?.role}</p>
        </div>

        <nav className="space-y-2 mb-8">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-lg'
                    : 'text-amber-800 hover:bg-amber-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <Button
          onClick={handleLogout}
          variant="outline"
          className="w-full border-amber-300 hover:bg-red-50 hover:border-red-300 hover:text-red-600"
          data-testid="logout-button"
        >
          <LogOut className="w-5 h-5 mr-2" />
          Logout
        </Button>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-8">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
