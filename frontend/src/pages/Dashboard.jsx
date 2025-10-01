import { useState, useEffect, useContext } from 'react';
import { AuthContext, API } from '@/App';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Ticket, Users, Package, FileText, TrendingUp, Plane } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Tickets',
      value: stats?.total_tickets || 0,
      icon: Ticket,
      color: 'from-blue-500 to-blue-600',
    },
    {
      title: 'Available Tickets',
      value: stats?.available_tickets || 0,
      icon: Plane,
      color: 'from-green-500 to-green-600',
    },
    {
      title: 'Sold Tickets',
      value: stats?.sold_tickets || 0,
      icon: TrendingUp,
      color: 'from-purple-500 to-purple-600',
    },
    {
      title: 'Total Customers',
      value: stats?.total_customers || 0,
      icon: Users,
      color: 'from-orange-500 to-orange-600',
    },
    {
      title: 'Umrah Packages',
      value: stats?.total_packages || 0,
      icon: Package,
      color: 'from-amber-500 to-amber-600',
    },
    {
      title: 'Pending Visas',
      value: stats?.pending_visas || 0,
      icon: FileText,
      color: 'from-red-500 to-red-600',
    },
  ];

  return (
    <Layout>
      <div className="animate-luxury-fade" data-testid="dashboard">
        <div className="mb-8">
          <h1 className="text-4xl font-bold gold-gradient-text mb-2">
            Welcome back, {user?.username}!
          </h1>
          <p className="text-amber-800 text-lg">Role: <span className="font-semibold capitalize">{user?.role}</span></p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="text-xl text-amber-800">Loading statistics...</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {statCards.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card
                  key={index}
                  className="luxury-card hover:scale-105"
                  style={{ animationDelay: `${index * 0.1}s` }}
                  data-testid={`stat-card-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-amber-900">
                      {stat.title}
                    </CardTitle>
                    <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold gold-gradient-text">{stat.value}</div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {stats && (
          <Card className="luxury-card mt-8" data-testid="revenue-card">
            <CardHeader>
              <CardTitle className="text-2xl gold-gradient-text flex items-center gap-3">
                <TrendingUp className="w-8 h-8" />
                Total Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-5xl font-bold gold-gradient-text">
                ৳{stats.total_revenue?.toLocaleString() || 0}
              </div>
              <p className="text-amber-700 mt-2">From sold tickets</p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;
