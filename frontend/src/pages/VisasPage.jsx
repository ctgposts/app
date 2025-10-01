import { useState, useEffect, useContext } from 'react';
import { AuthContext, API } from '@/App';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { Plus, FileText, RefreshCw } from 'lucide-react';

const VisasPage = () => {
  const [visas, setVisas] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedVisa, setSelectedVisa] = useState(null);
  const [newStatus, setNewStatus] = useState('');

  const [form, setForm] = useState({
    customer_id: '',
    visa_type: 'Tourist',
    country: '',
    processing_fee: '',
    government_fee: '',
    notes: ''
  });

  useEffect(() => {
    fetchVisas();
    fetchCustomers();
  }, []);

  const fetchVisas = async () => {
    try {
      const response = await axios.get(`${API}/visas`);
      setVisas(response.data);
    } catch (error) {
      toast.error('Failed to fetch visas');
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await axios.get(`${API}/customers`);
      setCustomers(response.data);
    } catch (error) {
      console.error('Failed to fetch customers');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/visas`, {
        ...form,
        processing_fee: parseFloat(form.processing_fee),
        government_fee: parseFloat(form.government_fee)
      });
      toast.success('Visa application created successfully!');
      setDialogOpen(false);
      setForm({
        customer_id: '',
        visa_type: 'Tourist',
        country: '',
        processing_fee: '',
        government_fee: '',
        notes: ''
      });
      fetchVisas();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create visa application');
    }
  };

  const handleStatusUpdate = async () => {
    try {
      await axios.patch(`${API}/visas/${selectedVisa.id}/status?status=${newStatus}`);
      toast.success('Visa status updated successfully!');
      setStatusDialogOpen(false);
      setSelectedVisa(null);
      setNewStatus('');
      fetchVisas();
    } catch (error) {
      toast.error('Failed to update visa status');
    }
  };

  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.id === customerId);
    return customer ? customer.name : 'Unknown';
  };

  const getStatusColor = (status) => {
    const colors = {
      'Applied': 'status-purchased',
      'Processing': 'status-booked',
      'Approved': 'status-available',
      'Rejected': 'status-cancelled',
      'Delivered': 'status-sold'
    };
    return colors[status] || 'status-purchased';
  };

  return (
    <Layout>
      <div className="animate-luxury-fade" data-testid="visas-page">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold gold-gradient-text mb-2">Visa Management</h1>
            <p className="text-amber-800">Manage visa applications and processing</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="luxury-button" data-testid="create-visa-button">
                <Plus className="w-5 h-5 mr-2" />
                New Visa Application
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-2xl gold-gradient-text">New Visa Application</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Customer *</Label>
                  <Select
                    value={form.customer_id}
                    onValueChange={(value) => setForm({ ...form, customer_id: value })}
                    required
                  >
                    <SelectTrigger data-testid="visa-customer-select">
                      <SelectValue placeholder="Select customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.name} - {customer.phone}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Visa Type *</Label>
                  <Select
                    value={form.visa_type}
                    onValueChange={(value) => setForm({ ...form, visa_type: value })}
                  >
                    <SelectTrigger data-testid="visa-type-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Tourist">Tourist</SelectItem>
                      <SelectItem value="Business">Business</SelectItem>
                      <SelectItem value="Umrah">Umrah</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Country *</Label>
                  <Input
                    data-testid="visa-country-input"
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Processing Fee (৳) *</Label>
                  <Input
                    type="number"
                    data-testid="visa-processing-fee-input"
                    value={form.processing_fee}
                    onChange={(e) => setForm({ ...form, processing_fee: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Government Fee (৳) *</Label>
                  <Input
                    type="number"
                    value={form.government_fee}
                    onChange={(e) => setForm({ ...form, government_fee: e.target.value })}
                    required
                  />
                </div>
                <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                  <p className="text-sm font-semibold text-amber-900 mb-1">Total Fee:</p>
                  <p className="text-2xl font-bold gold-gradient-text">
                    ৳{(parseFloat(form.processing_fee || 0) + parseFloat(form.government_fee || 0)).toFixed(2)}
                  </p>
                </div>
                <div>
                  <Label>Notes</Label>
                  <Textarea
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    rows={3}
                  />
                </div>
                <div className="flex gap-3">
                  <Button type="submit" className="luxury-button flex-1" data-testid="submit-visa-button">
                    <FileText className="w-4 h-4 mr-2" />
                    Submit Application
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="flex-1">
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="luxury-card">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Visa Type</TableHead>
                    <TableHead>Country</TableHead>
                    <TableHead>Applied Date</TableHead>
                    <TableHead className="text-right">Processing Fee</TableHead>
                    <TableHead className="text-right">Government Fee</TableHead>
                    <TableHead className="text-right">Total Fee</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        Loading visas...
                      </TableCell>
                    </TableRow>
                  ) : visas.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        No visa applications found
                      </TableCell>
                    </TableRow>
                  ) : (
                    visas.map((visa) => (
                      <TableRow key={visa.id} data-testid={`visa-row-${visa.id}`}>
                        <TableCell className="font-semibold">{getCustomerName(visa.customer_id)}</TableCell>
                        <TableCell>{visa.visa_type}</TableCell>
                        <TableCell>{visa.country}</TableCell>
                        <TableCell>{new Date(visa.applied_date).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">৳{visa.processing_fee.toFixed(2)}</TableCell>
                        <TableCell className="text-right">৳{visa.government_fee.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-semibold">৳{visa.total_fee.toFixed(2)}</TableCell>
                        <TableCell>
                          <span className={`status-badge ${getStatusColor(visa.status)}`}>
                            {visa.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedVisa(visa);
                              setNewStatus(visa.status);
                              setStatusDialogOpen(true);
                            }}
                            data-testid={`update-visa-status-${visa.id}`}
                          >
                            <RefreshCw className="w-4 h-4 mr-1" />
                            Update
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Status Update Dialog */}
        <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-2xl gold-gradient-text">Update Visa Status</DialogTitle>
            </DialogHeader>
            {selectedVisa && (
              <div className="space-y-4">
                <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                  <p className="font-semibold text-amber-900">{getCustomerName(selectedVisa.customer_id)}</p>
                  <p className="text-sm text-amber-700">{selectedVisa.visa_type} - {selectedVisa.country}</p>
                </div>
                <div>
                  <Label>New Status</Label>
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    <SelectTrigger data-testid="update-visa-status-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Applied">Applied</SelectItem>
                      <SelectItem value="Processing">Processing</SelectItem>
                      <SelectItem value="Approved">Approved</SelectItem>
                      <SelectItem value="Rejected">Rejected</SelectItem>
                      <SelectItem value="Delivered">Delivered</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleStatusUpdate} className="luxury-button flex-1" data-testid="confirm-status-update-button">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Update Status
                  </Button>
                  <Button variant="outline" onClick={() => setStatusDialogOpen(false)} className="flex-1">
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default VisasPage;
