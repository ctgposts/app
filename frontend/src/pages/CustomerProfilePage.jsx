import { useState, useEffect, useContext } from 'react';
import { AuthContext, API } from '@/App';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, User, Ticket, Package, FileText, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

const CustomerProfilePage = () => {
  const { customerId } = useParams();
  const navigate = useNavigate();
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomerHistory();
  }, [customerId]);

  const fetchCustomerHistory = async () => {
    try {
      const response = await axios.get(`${API}/customers/${customerId}/history`);
      setHistory(response.data);
    } catch (error) {
      toast.error('Failed to fetch customer history');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-xl text-amber-800">Loading customer profile...</p>
        </div>
      </Layout>
    );
  }

  if (!history) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-xl text-red-800">Customer not found</p>
        </div>
      </Layout>
    );
  }

  const customer = history.customer;

  return (
    <Layout>
      <div className="animate-luxury-fade" data-testid="customer-profile-page">
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => navigate('/customers')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Customers
          </Button>

          <Card className="luxury-card">
            <CardHeader>
              <CardTitle className="text-3xl gold-gradient-text flex items-center gap-3">
                <User className="w-8 h-8" />
                {customer.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-amber-700">Email</p>
                  <p className="font-semibold text-amber-900">{customer.email || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-amber-700">Phone</p>
                  <p className="font-semibold text-amber-900">{customer.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-amber-700">Passport</p>
                  <p className="font-semibold text-amber-900">{customer.passport_number || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-amber-700">Total Spent</p>
                  <p className="text-2xl font-bold gold-gradient-text">৳{history.total_spent.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="tickets" className="space-y-4">
          <TabsList className="bg-amber-100">
            <TabsTrigger value="tickets" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-400 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              <Ticket className="w-4 h-4 mr-2" />
              Tickets ({history.tickets.length})
            </TabsTrigger>
            <TabsTrigger value="packages" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-400 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              <Package className="w-4 h-4 mr-2" />
              Packages ({history.package_bookings.length})
            </TabsTrigger>
            <TabsTrigger value="visas" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-400 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              <FileText className="w-4 h-4 mr-2" />
              Visas ({history.visas.length})
            </TabsTrigger>
            <TabsTrigger value="payments" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-400 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              <DollarSign className="w-4 h-4 mr-2" />
              Payments ({history.payments.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tickets">
            <Card className="luxury-card">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Airline</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>PNR</TableHead>
                      <TableHead>Flight Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.tickets.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          No tickets purchased
                        </TableCell>
                      </TableRow>
                    ) : (
                      history.tickets.map((ticket) => (
                        <TableRow key={ticket.id}>
                          <TableCell className="font-semibold">{ticket.airline}</TableCell>
                          <TableCell>{ticket.route}</TableCell>
                          <TableCell className="font-mono text-sm">{ticket.pnr}</TableCell>
                          <TableCell>{new Date(ticket.flight_date).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <span className={`status-badge status-${ticket.status.toLowerCase()}`}>
                              {ticket.status}
                            </span>
                          </TableCell>
                          <TableCell className="text-right font-semibold">৳{ticket.selling_price.toFixed(2)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="packages">
            <Card className="luxury-card">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Package Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>People</TableHead>
                      <TableHead>Booking Date</TableHead>
                      <TableHead>Payment Status</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="text-right">Paid</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.package_bookings.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          No package bookings
                        </TableCell>
                      </TableRow>
                    ) : (
                      history.package_bookings.map((booking) => (
                        <TableRow key={booking.id}>
                          <TableCell className="font-semibold">{booking.package_name}</TableCell>
                          <TableCell>{booking.package_type}</TableCell>
                          <TableCell>{booking.num_people}</TableCell>
                          <TableCell>{new Date(booking.booking_date).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <span className={`status-badge ${
                              booking.payment_status === 'Paid' ? 'status-available' :
                              booking.payment_status === 'Partial' ? 'status-booked' : 'status-cancelled'
                            }`}>
                              {booking.payment_status}
                            </span>
                          </TableCell>
                          <TableCell className="text-right font-semibold">৳{booking.total_amount.toFixed(2)}</TableCell>
                          <TableCell className="text-right">৳{booking.amount_paid.toFixed(2)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="visas">
            <Card className="luxury-card">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Country</TableHead>
                      <TableHead>Applied Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Total Fee</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.visas.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          No visa applications
                        </TableCell>
                      </TableRow>
                    ) : (
                      history.visas.map((visa) => (
                        <TableRow key={visa.id}>
                          <TableCell className="font-semibold">{visa.visa_type}</TableCell>
                          <TableCell>{visa.country}</TableCell>
                          <TableCell>{new Date(visa.applied_date).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <span className={`status-badge ${
                              visa.status === 'Approved' || visa.status === 'Delivered' ? 'status-available' :
                              visa.status === 'Processing' ? 'status-booked' :
                              visa.status === 'Rejected' ? 'status-cancelled' : 'status-purchased'
                            }`}>
                              {visa.status}
                            </span>
                          </TableCell>
                          <TableCell className="text-right font-semibold">৳{visa.total_fee.toFixed(2)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments">
            <Card className="luxury-card">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.payments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          No payments recorded
                        </TableCell>
                      </TableRow>
                    ) : (
                      history.payments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell>{new Date(payment.payment_date).toLocaleDateString()}</TableCell>
                          <TableCell className="capitalize">{payment.reference_type}</TableCell>
                          <TableCell>{payment.payment_method}</TableCell>
                          <TableCell>{payment.notes || '-'}</TableCell>
                          <TableCell className="text-right font-bold text-green-600">৳{payment.amount.toFixed(2)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default CustomerProfilePage;
