import { useState, useEffect, useContext } from 'react';
import { AuthContext, API } from '@/App';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, DollarSign, Ticket, Package, BarChart } from 'lucide-react';
import { toast } from 'sonner';

const ReportsPage = () => {
  const [stats, setStats] = useState(null);
  const [revenueReport, setRevenueReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const [statsRes, revenueRes] = await Promise.all([
        axios.get(`${API}/dashboard/stats`),
        axios.get(`${API}/reports/revenue`)
      ]);
      setStats(statsRes.data);
      setRevenueReport(revenueRes.data);
    } catch (error) {
      toast.error('Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-xl text-amber-800">Loading reports...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="animate-luxury-fade" data-testid="reports-page">
        <div className="mb-8">
          <h1 className="text-4xl font-bold gold-gradient-text mb-2">Reports & Analytics</h1>
          <p className="text-amber-800">Business insights and financial reports</p>
        </div>

        {/* Revenue Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="luxury-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-amber-900">Total Revenue</CardTitle>
              <DollarSign className="w-5 h-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold gold-gradient-text">
                ৳{revenueReport?.total_revenue?.toLocaleString() || 0}
              </div>
              <p className="text-xs text-amber-700 mt-1">All time</p>
            </CardContent>
          </Card>

          <Card className="luxury-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-amber-900">Ticket Revenue</CardTitle>
              <Ticket className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                ৳{revenueReport?.ticket_revenue?.toLocaleString() || 0}
              </div>
              <p className="text-xs text-amber-700 mt-1">{revenueReport?.total_tickets_sold || 0} tickets sold</p>
            </CardContent>
          </Card>

          <Card className="luxury-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-amber-900">Package Revenue</CardTitle>
              <Package className="w-5 h-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                ৳{revenueReport?.package_revenue?.toLocaleString() || 0}
              </div>
              <p className="text-xs text-amber-700 mt-1">{revenueReport?.total_packages_booked || 0} packages booked</p>
            </CardContent>
          </Card>

          <Card className="luxury-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-amber-900">Ticket Profit</CardTitle>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                ৳{revenueReport?.ticket_profit?.toLocaleString() || 0}
              </div>
              <p className="text-xs text-amber-700 mt-1">Net profit</p>
            </CardContent>
          </Card>
        </div>

        {/* Business Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="luxury-card">
            <CardHeader>
              <CardTitle className="text-xl gold-gradient-text flex items-center gap-3">
                <BarChart className="w-6 h-6" />
                Ticket Statistics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-amber-50 rounded-lg">
                <span className="text-amber-900">Total Tickets</span>
                <span className="text-2xl font-bold gold-gradient-text">{stats?.total_tickets || 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-green-900">Available</span>
                <span className="text-2xl font-bold text-green-600">{stats?.available_tickets || 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                <span className="text-purple-900">Sold/Booked</span>
                <span className="text-2xl font-bold text-purple-600">{stats?.sold_tickets || 0}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="luxury-card">
            <CardHeader>
              <CardTitle className="text-xl gold-gradient-text flex items-center gap-3">
                <Package className="w-6 h-6" />
                Package Statistics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-amber-50 rounded-lg">
                <span className="text-amber-900">Total Packages</span>
                <span className="text-2xl font-bold gold-gradient-text">{stats?.total_packages || 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="text-blue-900">Total Bookings</span>
                <span className="text-2xl font-bold text-blue-600">{stats?.total_bookings || 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-green-900">Confirmed</span>
                <span className="text-2xl font-bold text-green-600">{stats?.confirmed_bookings || 0}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payments Summary */}
        <Card className="luxury-card">
          <CardHeader>
            <CardTitle className="text-2xl gold-gradient-text flex items-center gap-3">
              <DollarSign className="w-7 h-7" />
              Payment Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200">
                <p className="text-sm text-green-700 mb-2">Total Collected</p>
                <p className="text-4xl font-bold text-green-600">
                  ৳{revenueReport?.total_payments_collected?.toLocaleString() || 0}
                </p>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-700 mb-2">From Tickets</p>
                <p className="text-4xl font-bold text-blue-600">
                  ৳{stats?.ticket_revenue?.toLocaleString() || 0}
                </p>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg border border-orange-200">
                <p className="text-sm text-orange-700 mb-2">From Packages</p>
                <p className="text-4xl font-bold text-orange-600">
                  ৳{stats?.package_revenue?.toLocaleString() || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Customer & Service Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <Card className="luxury-card text-center">
            <CardContent className="pt-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                <span className="text-3xl">👥</span>
              </div>
              <p className="text-sm text-amber-700 mb-2">Total Customers</p>
              <p className="text-4xl font-bold gold-gradient-text">{stats?.total_customers || 0}</p>
            </CardContent>
          </Card>

          <Card className="luxury-card text-center">
            <CardContent className="pt-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-red-400 to-red-500 flex items-center justify-center">
                <span className="text-3xl">📄</span>
              </div>
              <p className="text-sm text-amber-700 mb-2">Pending Visas</p>
              <p className="text-4xl font-bold" style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {stats?.pending_visas || 0}
              </p>
            </CardContent>
          </Card>

          <Card className="luxury-card text-center">
            <CardContent className="pt-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-green-400 to-green-500 flex items-center justify-center">
                <span className="text-3xl">💰</span>
              </div>
              <p className="text-sm text-amber-700 mb-2">Average Revenue per Customer</p>
              <p className="text-4xl font-bold" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                ৳{stats?.total_customers > 0 ? Math.round((revenueReport?.total_revenue || 0) / stats.total_customers).toLocaleString() : 0}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default ReportsPage;
