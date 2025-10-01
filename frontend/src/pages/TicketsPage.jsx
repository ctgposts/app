import { useState, useEffect, useContext } from 'react';
import { AuthContext, API } from '@/App';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { Plus, Plane, ShoppingCart } from 'lucide-react';

const TicketsPage = () => {
  const { user } = useContext(AuthContext);
  const [tickets, setTickets] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [sellDialogOpen, setSellDialogOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  const [purchaseForm, setPurchaseForm] = useState({
    airline: '',
    route: '',
    pnr: '',
    supplier_name: '',
    supplier_contact: '',
    purchase_price: '',
    commission: '',
    markup: '',
    quantity: '',
    flight_date: '',
    notes: ''
  });

  const [saleForm, setSaleForm] = useState({
    customer_id: '',
    quantity: 1,
    actual_selling_price: ''
  });

  useEffect(() => {
    fetchTickets();
    fetchCustomers();
  }, [filterStatus]);

  const fetchTickets = async () => {
    try {
      const url = filterStatus === 'all' ? `${API}/tickets` : `${API}/tickets?status=${filterStatus}`;
      const response = await axios.get(url);
      setTickets(response.data);
    } catch (error) {
      toast.error('Failed to fetch tickets');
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

  const handlePurchase = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/tickets/purchase`, {
        ...purchaseForm,
        purchase_price: parseFloat(purchaseForm.purchase_price),
        commission: parseFloat(purchaseForm.commission),
        markup: parseFloat(purchaseForm.markup),
        quantity: parseInt(purchaseForm.quantity)
      });
      toast.success('Ticket purchased successfully!');
      setPurchaseDialogOpen(false);
      setPurchaseForm({
        airline: '',
        route: '',
        pnr: '',
        supplier_name: '',
        supplier_contact: '',
        purchase_price: '',
        commission: '',
        markup: '',
        quantity: '',
        flight_date: '',
        notes: ''
      });
      fetchTickets();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to purchase ticket');
    }
  };

  const handleSell = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/tickets/sell`, {
        ticket_id: selectedTicket.id,
        customer_id: saleForm.customer_id,
        quantity: parseInt(saleForm.quantity),
        actual_selling_price: saleForm.actual_selling_price ? parseFloat(saleForm.actual_selling_price) : null
      });
      toast.success('Ticket sold successfully!');
      setSellDialogOpen(false);
      setSaleForm({ customer_id: '', quantity: 1, actual_selling_price: '' });
      fetchTickets();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to sell ticket');
    }
  };

  const canPurchase = user?.role === 'admin';
  const canSell = user?.role === 'admin' || user?.role === 'manager';

  const filteredTickets = tickets;

  return (
    <Layout>
      <div className="animate-luxury-fade" data-testid="tickets-page">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold gold-gradient-text mb-2">Ticket Management</h1>
            <p className="text-amber-800">Manage flight ticket inventory</p>
          </div>
          {canPurchase && (
            <Dialog open={purchaseDialogOpen} onOpenChange={setPurchaseDialogOpen}>
              <DialogTrigger asChild>
                <Button className="luxury-button" data-testid="purchase-ticket-button">
                  <Plus className="w-5 h-5 mr-2" />
                  Purchase Ticket
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl gold-gradient-text">Purchase New Ticket</DialogTitle>
                </DialogHeader>
                <form onSubmit={handlePurchase} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Airline *</Label>
                      <Input
                        data-testid="purchase-airline-input"
                        value={purchaseForm.airline}
                        onChange={(e) => setPurchaseForm({ ...purchaseForm, airline: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label>Route *</Label>
                      <Input
                        data-testid="purchase-route-input"
                        placeholder="e.g., Dhaka to Dubai"
                        value={purchaseForm.route}
                        onChange={(e) => setPurchaseForm({ ...purchaseForm, route: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label>PNR *</Label>
                      <Input
                        data-testid="purchase-pnr-input"
                        value={purchaseForm.pnr}
                        onChange={(e) => setPurchaseForm({ ...purchaseForm, pnr: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label>Supplier Name *</Label>
                      <Input
                        data-testid="purchase-supplier-input"
                        value={purchaseForm.supplier_name}
                        onChange={(e) => setPurchaseForm({ ...purchaseForm, supplier_name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label>Supplier Contact</Label>
                      <Input
                        value={purchaseForm.supplier_contact}
                        onChange={(e) => setPurchaseForm({ ...purchaseForm, supplier_contact: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Flight Date *</Label>
                      <Input
                        type="date"
                        data-testid="purchase-flight-date-input"
                        value={purchaseForm.flight_date}
                        onChange={(e) => setPurchaseForm({ ...purchaseForm, flight_date: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label>Purchase Price (৳) *</Label>
                      <Input
                        type="number"
                        data-testid="purchase-price-input"
                        value={purchaseForm.purchase_price}
                        onChange={(e) => setPurchaseForm({ ...purchaseForm, purchase_price: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label>Commission (৳) *</Label>
                      <Input
                        type="number"
                        value={purchaseForm.commission}
                        onChange={(e) => setPurchaseForm({ ...purchaseForm, commission: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label>Markup (৳) *</Label>
                      <Input
                        type="number"
                        value={purchaseForm.markup}
                        onChange={(e) => setPurchaseForm({ ...purchaseForm, markup: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label>Quantity *</Label>
                      <Input
                        type="number"
                        data-testid="purchase-quantity-input"
                        min="1"
                        value={purchaseForm.quantity}
                        onChange={(e) => setPurchaseForm({ ...purchaseForm, quantity: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Notes</Label>
                    <Textarea
                      value={purchaseForm.notes}
                      onChange={(e) => setPurchaseForm({ ...purchaseForm, notes: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                    <p className="text-sm font-semibold text-amber-900 mb-1">Calculated Selling Price:</p>
                    <p className="text-2xl font-bold gold-gradient-text">
                      ৳{(
                        parseFloat(purchaseForm.purchase_price || 0) +
                        parseFloat(purchaseForm.commission || 0) +
                        parseFloat(purchaseForm.markup || 0)
                      ).toFixed(2)}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <Button type="submit" className="luxury-button flex-1" data-testid="submit-purchase-button">
                      <Plane className="w-4 h-4 mr-2" />
                      Purchase Ticket
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setPurchaseDialogOpen(false)} className="flex-1">
                      Cancel
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>

        <Card className="luxury-card mb-6">
          <CardHeader>
            <CardTitle className="text-xl">Filter Tickets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 flex-wrap">
              {['all', 'Available', 'Booked', 'Sold', 'Cancelled'].map((status) => (
                <Button
                  key={status}
                  variant={filterStatus === status ? 'default' : 'outline'}
                  onClick={() => setFilterStatus(status)}
                  className={filterStatus === status ? 'luxury-button' : ''}
                  data-testid={`filter-${status.toLowerCase()}`}
                >
                  {status === 'all' ? 'All Tickets' : status}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="luxury-card">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Airline</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>PNR</TableHead>
                    <TableHead>Flight Date</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead className="text-right">Purchase Price</TableHead>
                    <TableHead className="text-right">Selling Price</TableHead>
                    <TableHead className="text-center">Available</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-8">
                        Loading tickets...
                      </TableCell>
                    </TableRow>
                  ) : filteredTickets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-8">
                        No tickets found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTickets.map((ticket) => (
                      <TableRow key={ticket.id} data-testid={`ticket-row-${ticket.id}`}>
                        <TableCell className="font-semibold">{ticket.airline}</TableCell>
                        <TableCell>{ticket.route}</TableCell>
                        <TableCell className="font-mono text-sm">{ticket.pnr}</TableCell>
                        <TableCell>{new Date(ticket.flight_date).toLocaleDateString()}</TableCell>
                        <TableCell>{ticket.supplier_name}</TableCell>
                        <TableCell className="text-right">৳{ticket.purchase_price.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-semibold">৳{ticket.selling_price.toFixed(2)}</TableCell>
                        <TableCell className="text-center">{ticket.available_quantity}/{ticket.quantity}</TableCell>
                        <TableCell>
                          <span className={`status-badge status-${ticket.status.toLowerCase()}`}>
                            {ticket.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          {canSell && (ticket.status === 'Available' || ticket.status === 'Booked') && (
                            <Button
                              size="sm"
                              className="luxury-button"
                              data-testid={`sell-ticket-${ticket.id}`}
                              onClick={() => {
                                setSelectedTicket(ticket);
                                setSellDialogOpen(true);
                              }}
                            >
                              <ShoppingCart className="w-4 h-4 mr-1" />
                              Sell
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Sell Dialog */}
        <Dialog open={sellDialogOpen} onOpenChange={setSellDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-2xl gold-gradient-text">Sell Ticket</DialogTitle>
            </DialogHeader>
            {selectedTicket && (
              <form onSubmit={handleSell} className="space-y-4">
                <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                  <p className="font-semibold text-amber-900">{selectedTicket.airline}</p>
                  <p className="text-sm text-amber-700">{selectedTicket.route}</p>
                  <p className="text-lg font-bold gold-gradient-text mt-2">
                    ৳{selectedTicket.selling_price} per ticket
                  </p>
                  <p className="text-sm text-amber-700">
                    Available: {selectedTicket.available_quantity} tickets
                  </p>
                </div>
                <div>
                  <Label>Customer *</Label>
                  <Select
                    value={saleForm.customer_id}
                    onValueChange={(value) => setSaleForm({ ...saleForm, customer_id: value })}
                    required
                  >
                    <SelectTrigger data-testid="sell-customer-select">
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
                  <Label>Quantity *</Label>
                  <Input
                    type="number"
                    min="1"
                    max={selectedTicket.available_quantity}
                    data-testid="sell-quantity-input"
                    value={saleForm.quantity}
                    onChange={(e) => setSaleForm({ ...saleForm, quantity: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Actual Selling Price (Optional)</Label>
                  <Input
                    type="number"
                    placeholder={`Default: ৳${selectedTicket.selling_price}`}
                    value={saleForm.actual_selling_price}
                    onChange={(e) => setSaleForm({ ...saleForm, actual_selling_price: e.target.value })}
                  />
                </div>
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm font-semibold text-green-900 mb-1">Total Amount:</p>
                  <p className="text-2xl font-bold" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    ৳{(
                      (saleForm.actual_selling_price ? parseFloat(saleForm.actual_selling_price) : selectedTicket.selling_price) *
                      parseInt(saleForm.quantity || 1)
                    ).toFixed(2)}
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button type="submit" className="luxury-button flex-1" data-testid="submit-sell-button">
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Confirm Sale
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setSellDialogOpen(false)} className="flex-1">
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default TicketsPage;
