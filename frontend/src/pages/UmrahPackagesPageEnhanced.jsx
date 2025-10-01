import { useState, useEffect, useContext } from 'react';
import { AuthContext, API } from '@/App';
import axios from 'axios';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Package, Calendar, Users, Hotel, Bus, ShoppingCart } from 'lucide-react';

const UmrahPackagesPageEnhanced = () => {
  const { user } = useContext(AuthContext);
  const [packages, setPackages] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);

  const [form, setForm] = useState({
    package_name: '',
    package_type: 'Package',
    price: '',
    duration_days: '',
    departure_date: '',
    return_date: '',
    hotel_makkah: '',
    hotel_madinah: '',
    transportation: '',
    meals_included: false,
    capacity: ''
  });

  const [bookingForm, setBookingForm] = useState({
    customer_id: '',
    num_people: 1,
    amount_paid: 0,
    notes: ''
  });

  useEffect(() => {
    fetchPackages();
    fetchCustomers();
  }, []);

  const fetchPackages = async () => {
    try {
      const response = await axios.get(`${API}/umrah-packages`);
      setPackages(response.data);
    } catch (error) {
      toast.error('Failed to fetch packages');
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
      await axios.post(`${API}/umrah-packages`, {
        ...form,
        price: parseFloat(form.price),
        duration_days: parseInt(form.duration_days),
        capacity: parseInt(form.capacity)
      });
      toast.success('Package created successfully!');
      setDialogOpen(false);
      setForm({
        package_name: '',
        package_type: 'Package',
        price: '',
        duration_days: '',
        departure_date: '',
        return_date: '',
        hotel_makkah: '',
        hotel_madinah: '',
        transportation: '',
        meals_included: false,
        capacity: ''
      });
      fetchPackages();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create package');
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/umrah-packages/book`, {
        package_id: selectedPackage.id,
        customer_id: bookingForm.customer_id,
        num_people: parseInt(bookingForm.num_people),
        amount_paid: parseFloat(bookingForm.amount_paid || 0),
        notes: bookingForm.notes
      });
      toast.success('Package booked successfully!');
      setBookingDialogOpen(false);
      setBookingForm({
        customer_id: '',
        num_people: 1,
        amount_paid: 0,
        notes: ''
      });
      setSelectedPackage(null);
      fetchPackages();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to book package');
    }
  };

  const canCreate = user?.role === 'admin';
  const canBook = user?.role === 'admin' || user?.role === 'manager' || user?.role === 'staff';

  return (
    <Layout>
      <div className="animate-luxury-fade" data-testid="umrah-packages-page">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold gold-gradient-text mb-2">Umrah Packages</h1>
            <p className="text-amber-800">Manage Umrah travel packages</p>
          </div>
          {canCreate && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="luxury-button" data-testid="create-package-button">
                  <Plus className="w-5 h-5 mr-2" />
                  Create Package
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl gold-gradient-text">Create Umrah Package</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <Label>Package Name *</Label>
                      <Input
                        data-testid="package-name-input"
                        value={form.package_name}
                        onChange={(e) => setForm({ ...form, package_name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label>Package Type *</Label>
                      <Select
                        value={form.package_type}
                        onValueChange={(value) => setForm({ ...form, package_type: value })}
                      >
                        <SelectTrigger data-testid="package-type-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Package">Package</SelectItem>
                          <SelectItem value="Non-Package">Non-Package</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Price (৳) *</Label>
                      <Input
                        type="number"
                        data-testid="package-price-input"
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label>Duration (Days) *</Label>
                      <Input
                        type="number"
                        value={form.duration_days}
                        onChange={(e) => setForm({ ...form, duration_days: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label>Capacity *</Label>
                      <Input
                        type="number"
                        data-testid="package-capacity-input"
                        value={form.capacity}
                        onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label>Departure Date *</Label>
                      <Input
                        type="date"
                        data-testid="package-departure-input"
                        value={form.departure_date}
                        onChange={(e) => setForm({ ...form, departure_date: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label>Return Date *</Label>
                      <Input
                        type="date"
                        value={form.return_date}
                        onChange={(e) => setForm({ ...form, return_date: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label>Hotel (Makkah)</Label>
                      <Input
                        value={form.hotel_makkah}
                        onChange={(e) => setForm({ ...form, hotel_makkah: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Hotel (Madinah)</Label>
                      <Input
                        value={form.hotel_madinah}
                        onChange={(e) => setForm({ ...form, hotel_madinah: e.target.value })}
                      />
                    </div>
                    <div className="col-span-2">
                      <Label>Transportation</Label>
                      <Input
                        value={form.transportation}
                        onChange={(e) => setForm({ ...form, transportation: e.target.value })}
                      />
                    </div>
                    <div className="col-span-2">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="meals"
                          checked={form.meals_included}
                          onChange={(e) => setForm({ ...form, meals_included: e.target.checked })}
                          className="w-4 h-4"
                        />
                        <Label htmlFor="meals" className="cursor-pointer">Meals Included</Label>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button type="submit" className="luxury-button flex-1" data-testid="submit-package-button">
                      <Package className="w-4 h-4 mr-2" />
                      Create Package
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="flex-1">
                      Cancel
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full text-center py-12">
              <p className="text-xl text-amber-800">Loading packages...</p>
            </div>
          ) : packages.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-xl text-amber-800">No packages found</p>
            </div>
          ) : (
            packages.map((pkg) => (
              <Card key={pkg.id} className="luxury-card" data-testid={`package-card-${pkg.id}`}>
                <CardHeader>
                  <CardTitle className="gold-gradient-text text-xl">{pkg.package_name}</CardTitle>
                  <div className="flex gap-2 mt-2">
                    <span className="status-badge status-available text-xs">{pkg.package_type}</span>
                    <span className={`status-badge ${pkg.status === 'Active' ? 'status-available' : pkg.status === 'Full' ? 'status-booked' : 'status-cancelled'} text-xs`}>
                      {pkg.status}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-3xl font-bold gold-gradient-text">
                    ৳{pkg.price.toLocaleString()}
                  </div>
                  <div className="space-y-2 text-sm text-amber-800">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>{pkg.duration_days} days</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(pkg.departure_date).toLocaleDateString()} - {new Date(pkg.return_date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      <span>{pkg.available}/{pkg.capacity} available</span>
                    </div>
                    {pkg.hotel_makkah && (
                      <div className="flex items-center gap-2">
                        <Hotel className="w-4 h-4" />
                        <span>Makkah: {pkg.hotel_makkah}</span>
                      </div>
                    )}
                    {pkg.hotel_madinah && (
                      <div className="flex items-center gap-2">
                        <Hotel className="w-4 h-4" />
                        <span>Madinah: {pkg.hotel_madinah}</span>
                      </div>
                    )}
                    {pkg.transportation && (
                      <div className="flex items-center gap-2">
                        <Bus className="w-4 h-4" />
                        <span>{pkg.transportation}</span>
                      </div>
                    )}
                    {pkg.meals_included && (
                      <div className="text-green-600 font-semibold">
                        ✓ Meals Included
                      </div>
                    )}
                  </div>
                  {canBook && pkg.status === 'Active' && pkg.available > 0 && (
                    <Button
                      className="w-full luxury-button mt-4"
                      onClick={() => {
                        setSelectedPackage(pkg);
                        setBookingDialogOpen(true);
                      }}
                      data-testid={`book-package-${pkg.id}`}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Book Package
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Booking Dialog */}
        <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-2xl gold-gradient-text">Book Package</DialogTitle>
            </DialogHeader>
            {selectedPackage && (
              <form onSubmit={handleBooking} className="space-y-4">
                <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                  <p className="font-semibold text-amber-900 text-lg">{selectedPackage.package_name}</p>
                  <p className="text-sm text-amber-700">{selectedPackage.package_type}</p>
                  <p className="text-2xl font-bold gold-gradient-text mt-2">
                    ৳{selectedPackage.price.toLocaleString()} per person
                  </p>
                  <p className="text-sm text-amber-700 mt-1">
                    Available: {selectedPackage.available} slots
                  </p>
                </div>
                <div>
                  <Label>Customer *</Label>
                  <Select
                    value={bookingForm.customer_id}
                    onValueChange={(value) => setBookingForm({ ...bookingForm, customer_id: value })}
                    required
                  >
                    <SelectTrigger data-testid="booking-customer-select">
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
                  <Label>Number of People *</Label>
                  <Input
                    type="number"
                    min="1"
                    max={selectedPackage.available}
                    data-testid="booking-num-people-input"
                    value={bookingForm.num_people}
                    onChange={(e) => setBookingForm({ ...bookingForm, num_people: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Amount Paid (৳)</Label>
                  <Input
                    type="number"
                    min="0"
                    data-testid="booking-amount-paid-input"
                    value={bookingForm.amount_paid}
                    onChange={(e) => setBookingForm({ ...bookingForm, amount_paid: e.target.value })}
                  />
                  <p className="text-xs text-amber-700 mt-1">Leave 0 for later payment</p>
                </div>
                <div>
                  <Label>Notes</Label>
                  <Input
                    value={bookingForm.notes}
                    onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                  />
                </div>
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-sm text-blue-900">Total Amount:</span>
                      <span className="font-bold text-blue-900">
                        ৳{(selectedPackage.price * parseInt(bookingForm.num_people || 1)).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-blue-900">Paying Now:</span>
                      <span className="font-bold text-green-600">
                        ৳{parseFloat(bookingForm.amount_paid || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-blue-300 pt-1">
                      <span className="text-sm font-semibold text-blue-900">Remaining:</span>
                      <span className="font-bold text-red-600">
                        ৳{((selectedPackage.price * parseInt(bookingForm.num_people || 1)) - parseFloat(bookingForm.amount_paid || 0)).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button type="submit" className="luxury-button flex-1" data-testid="confirm-booking-button">
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Confirm Booking
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setBookingDialogOpen(false)} className="flex-1">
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

export default UmrahPackagesPageEnhanced;
