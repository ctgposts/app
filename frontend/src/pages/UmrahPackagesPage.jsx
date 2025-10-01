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
import { Plus, Package, Calendar, Users, Hotel, Bus } from 'lucide-react';

const UmrahPackagesPage = () => {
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

  useEffect(() => {
    fetchPackages();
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

  const canCreate = user?.role === 'admin';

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
                    <span className={`status-badge ${pkg.status === 'Active' ? 'status-available' : 'status-cancelled'} text-xs`}>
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
                      <span>{pkg.booked}/{pkg.capacity} booked</span>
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
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};

export default UmrahPackagesPage;
