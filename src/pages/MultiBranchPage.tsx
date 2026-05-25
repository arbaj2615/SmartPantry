import React, { useState, useEffect } from 'react';
import { Building2, MapPin, TrendingUp, Users, Plus, Edit2, Trash2, Search, Calendar, Phone, Mail, Clock, Package, ShoppingCart, DollarSign } from 'lucide-react';
import { Branch, BranchSale, BranchInventory, BranchStaff, BranchFormData } from '../types/branch';
import { BranchService } from '../services/branchService';
import { DishService } from '../services/dishService';
import { IngredientService } from '../services/ingredientService';
import { CurrencyService } from '../services/currencyService';
import { toast } from 'react-toastify';

export const MultiBranchPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'branches' | 'sales' | 'inventory' | 'staff'>('overview');
  const [branches, setBranches] = useState<Branch[]>([]);
  const [sales, setSales] = useState<BranchSale[]>([]);
  const [inventory, setInventory] = useState<BranchInventory[]>([]);
  const [staff, setStaff] = useState<BranchStaff[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showBranchForm, setShowBranchForm] = useState(false);
  const [showSaleForm, setShowSaleForm] = useState(false);
  const [showInventoryForm, setShowInventoryForm] = useState(false);
  const [showStaffForm, setShowStaffForm] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [editingSale, setEditingSale] = useState<BranchSale | null>(null);
  const [editingInventory, setEditingInventory] = useState<BranchInventory | null>(null);
  const [editingStaff, setEditingStaff] = useState<BranchStaff | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: string; id: string; name: string } | null>(null);

  const [branchForm, setBranchForm] = useState<BranchFormData>({
    name: '',
    location: '',
    address: '',
    phone: '',
    email: '',
    manager: '',
    openingHours: { open: '09:00', close: '21:00' }
  });

  const [saleForm, setSaleForm] = useState({
    branchId: '',
    dishId: '',
    quantity: '',
    date: new Date().toISOString().split('T')[0]
  });

  const [inventoryForm, setInventoryForm] = useState({
    branchId: '',
    ingredientId: '',
    quantity: '',
    pricePerUnit: ''
  });

  const [staffForm, setStaffForm] = useState({
    branchId: '',
    name: '',
    position: '',
    email: '',
    phone: '',
    salary: '',
    hireDate: new Date().toISOString().split('T')[0]
  });

  const dishes = DishService.getAllDishes();
  const ingredients = IngredientService.getAllIngredients();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setBranches(BranchService.getAllBranches());
    setSales(BranchService.getBranchSales());
    setInventory(BranchService.getBranchInventory());
    setStaff(BranchService.getBranchStaff());
  };

  const handleAddBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await BranchService.addBranch({
        ...branchForm,
        status: 'active'
      });
      loadData();
      resetBranchForm();
      toast.success('Branch added successfully!');
    } catch (error) {
      toast.error('Failed to add branch');
    }
  };

  const handleUpdateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBranch) return;
    
    try {
      await BranchService.updateBranch(editingBranch.id, branchForm);
      loadData();
      resetBranchForm();
      toast.success('Branch updated successfully!');
    } catch (error) {
      toast.error('Failed to update branch');
    }
  };

  const handleDeleteBranch = async (branchId: string) => {
    try {
      await BranchService.deleteBranch(branchId);
      loadData();
      setDeleteConfirm(null);
      toast.success('Branch deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete branch');
    }
  };

  const handleToggleBranchStatus = async (branchId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      await BranchService.updateBranch(branchId, { status: newStatus });
      loadData();
      toast.success(`Branch ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully!`);
    } catch (error) {
      toast.error('Failed to update branch status');
    }
  };

  const handleAddSale = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const dish = dishes.find(d => d.dishId.toString() === saleForm.dishId);
      if (!dish) {
        toast.error('Please select a valid dish');
        return;
      }

      const quantity = parseInt(saleForm.quantity);
      const totalAmount = dish.price * quantity;

      await BranchService.addBranchSale({
        branchId: saleForm.branchId,
        dishId: dish.dishId,
        dishName: dish.dishName,
        quantity,
        unitPrice: dish.price,
        totalAmount,
        date: saleForm.date
      });
      
      loadData();
      resetSaleForm();
      toast.success('Sale added successfully!');
    } catch (error) {
      toast.error('Failed to add sale');
    }
  };

  const handleUpdateSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSale) return;
    
    try {
      const dish = dishes.find(d => d.dishId.toString() === saleForm.dishId);
      if (!dish) {
        toast.error('Please select a valid dish');
        return;
      }

      const quantity = parseInt(saleForm.quantity);
      const totalAmount = dish.price * quantity;

      await BranchService.updateBranchSale(editingSale.id, {
        branchId: saleForm.branchId,
        dishId: dish.dishId,
        dishName: dish.dishName,
        quantity,
        unitPrice: dish.price,
        totalAmount,
        date: saleForm.date
      });
      
      loadData();
      resetSaleForm();
      toast.success('Sale updated successfully!');
    } catch (error) {
      toast.error('Failed to update sale');
    }
  };

  const handleDeleteSale = async (saleId: string) => {
    try {
      await BranchService.deleteBranchSale(saleId);
      loadData();
      setDeleteConfirm(null);
      toast.success('Sale deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete sale');
    }
  };

  const handleAddInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const ingredient = ingredients.find(i => i.ingredientId.toString() === inventoryForm.ingredientId);
      if (!ingredient) {
        toast.error('Please select a valid ingredient');
        return;
      }

      await BranchService.addBranchInventory({
        branchId: inventoryForm.branchId,
        ingredientId: ingredient.ingredientId,
        ingredientName: ingredient.name,
        quantity: parseFloat(inventoryForm.quantity),
        unit: ingredient.unit,
        pricePerUnit: parseFloat(inventoryForm.pricePerUnit)
      });
      
      loadData();
      resetInventoryForm();
      toast.success('Inventory item added successfully!');
    } catch (error) {
      toast.error('Failed to add inventory item');
    }
  };

  const handleUpdateInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInventory) return;
    
    try {
      const ingredient = ingredients.find(i => i.ingredientId.toString() === inventoryForm.ingredientId);
      if (!ingredient) {
        toast.error('Please select a valid ingredient');
        return;
      }

      await BranchService.updateBranchInventory(editingInventory.id, {
        branchId: inventoryForm.branchId,
        ingredientId: ingredient.ingredientId,
        ingredientName: ingredient.name,
        quantity: parseFloat(inventoryForm.quantity),
        unit: ingredient.unit,
        pricePerUnit: parseFloat(inventoryForm.pricePerUnit)
      });
      
      loadData();
      resetInventoryForm();
      toast.success('Inventory item updated successfully!');
    } catch (error) {
      toast.error('Failed to update inventory item');
    }
  };

  const handleDeleteInventory = async (inventoryId: string) => {
    try {
      await BranchService.deleteBranchInventory(inventoryId);
      loadData();
      setDeleteConfirm(null);
      toast.success('Inventory item deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete inventory item');
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await BranchService.addBranchStaff({
        branchId: staffForm.branchId,
        name: staffForm.name,
        position: staffForm.position,
        email: staffForm.email,
        phone: staffForm.phone,
        salary: parseFloat(staffForm.salary),
        hireDate: new Date(staffForm.hireDate),
        status: 'active'
      });
      
      loadData();
      resetStaffForm();
      toast.success('Staff member added successfully!');
    } catch (error) {
      toast.error('Failed to add staff member');
    }
  };

  const handleUpdateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;
    
    try {
      await BranchService.updateBranchStaff(editingStaff.id, {
        branchId: staffForm.branchId,
        name: staffForm.name,
        position: staffForm.position,
        email: staffForm.email,
        phone: staffForm.phone,
        salary: parseFloat(staffForm.salary),
        hireDate: new Date(staffForm.hireDate),
        status: editingStaff.status
      });
      
      loadData();
      resetStaffForm();
      toast.success('Staff member updated successfully!');
    } catch (error) {
      toast.error('Failed to update staff member');
    }
  };

  const handleDeleteStaff = async (staffId: string) => {
    try {
      await BranchService.deleteBranchStaff(staffId);
      loadData();
      setDeleteConfirm(null);
      toast.success('Staff member deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete staff member');
    }
  };

  const resetBranchForm = () => {
    setBranchForm({
      name: '',
      location: '',
      address: '',
      phone: '',
      email: '',
      manager: '',
      openingHours: { open: '09:00', close: '21:00' }
    });
    setEditingBranch(null);
    setShowBranchForm(false);
  };

  const resetSaleForm = () => {
    setSaleForm({
      branchId: '',
      dishId: '',
      quantity: '',
      date: new Date().toISOString().split('T')[0]
    });
    setEditingSale(null);
    setShowSaleForm(false);
  };

  const resetInventoryForm = () => {
    setInventoryForm({
      branchId: '',
      ingredientId: '',
      quantity: '',
      pricePerUnit: ''
    });
    setEditingInventory(null);
    setShowInventoryForm(false);
  };

  const resetStaffForm = () => {
    setStaffForm({
      branchId: '',
      name: '',
      position: '',
      email: '',
      phone: '',
      salary: '',
      hireDate: new Date().toISOString().split('T')[0]
    });
    setEditingStaff(null);
    setShowStaffForm(false);
  };

  const openEditBranch = (branch: Branch) => {
    setEditingBranch(branch);
    setBranchForm({
      name: branch.name,
      location: branch.location,
      address: branch.address,
      phone: branch.phone,
      email: branch.email,
      manager: branch.manager,
      openingHours: branch.openingHours
    });
    setShowBranchForm(true);
  };

  const openEditSale = (sale: BranchSale) => {
    setEditingSale(sale);
    setSaleForm({
      branchId: sale.branchId,
      dishId: sale.dishId.toString(),
      quantity: sale.quantity.toString(),
      date: sale.date
    });
    setShowSaleForm(true);
  };

  const openEditInventory = (item: BranchInventory) => {
    setEditingInventory(item);
    setInventoryForm({
      branchId: item.branchId,
      ingredientId: item.ingredientId.toString(),
      quantity: item.quantity.toString(),
      pricePerUnit: item.pricePerUnit.toString()
    });
    setShowInventoryForm(true);
  };

  const openEditStaff = (member: BranchStaff) => {
    setEditingStaff(member);
    setStaffForm({
      branchId: member.branchId,
      name: member.name,
      position: member.position,
      email: member.email,
      phone: member.phone,
      salary: member.salary.toString(),
      hireDate: member.hireDate.toISOString().split('T')[0]
    });
    setShowStaffForm(true);
  };

  const getFilteredData = (data: any[]) => {
    let filtered = data;
    
    if (selectedBranch !== 'all') {
      filtered = filtered.filter(item => item.branchId === selectedBranch);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(item => 
        Object.values(item).some(value => 
          value && value.toString().toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }
    
    return filtered;
  };

  const activeBranches = branches.filter(b => b.status === 'active');
  const totalSales = activeBranches.reduce((sum, b) => sum + b.totalSales, 0);
  const totalInventoryValue = branches.reduce((sum, b) => sum + b.inventoryValue, 0);
  const totalStaff = branches.reduce((sum, b) => sum + b.staffCount, 0);

  const getStatusColor = (status: string) => {
    return status === 'active' 
      ? 'text-green-600 bg-green-100' 
      : 'text-gray-600 bg-gray-100';
  };

  const getLastSyncText = (lastSync: Date) => {
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - lastSync.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    return `${diffHours}h ago`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Building2 className="w-8 h-8 text-blue-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Multi-Branch Management</h1>
          <p className="text-gray-600">Manage multiple restaurant locations from a single dashboard</p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Branches</p>
              <p className="text-2xl font-bold text-blue-600">{activeBranches.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Sales</p>
              <p className="text-2xl font-bold text-green-600">{CurrencyService.formatPrice(totalSales)}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Inventory Value</p>
              <p className="text-2xl font-bold text-purple-600">{CurrencyService.formatPrice(totalInventoryValue)}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <MapPin className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Staff</p>
              <p className="text-2xl font-bold text-orange-600">{totalStaff}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'overview', label: 'Overview', icon: Building2 },
              { id: 'branches', label: 'Branches', icon: MapPin },
              { id: 'sales', label: 'Sales', icon: ShoppingCart },
              { id: 'inventory', label: 'Inventory', icon: Package },
              { id: 'staff', label: 'Staff', icon: Users }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {/* Filters */}
          {activeTab !== 'overview' && activeTab !== 'branches' && (
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Branches</option>
                {branches.map(branch => (
                  <option key={branch.id} value={branch.id}>{branch.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {branches.map((branch) => (
                <div key={branch.id} className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800 mb-1">{branch.name}</h3>
                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                        <MapPin className="w-4 h-4" />
                        <span>{branch.location}</span>
                      </div>
                      <p className="text-sm text-gray-600">Manager: {branch.manager}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(branch.status)}`}>
                        {branch.status.charAt(0).toUpperCase() + branch.status.slice(1)}
                      </span>
                      <button
                        onClick={() => handleToggleBranchStatus(branch.id, branch.status)}
                        className="p-1 text-gray-500 hover:text-blue-600 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Sales</p>
                      <p className="font-semibold text-green-600">{CurrencyService.formatPrice(branch.totalSales)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Inventory</p>
                      <p className="font-semibold text-purple-600">{CurrencyService.formatPrice(branch.inventoryValue)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Staff</p>
                      <p className="font-semibold text-blue-600">{branch.staffCount}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <div className={`w-2 h-2 rounded-full ${
                        branch.status === 'active' ? 'bg-green-500' : 'bg-gray-400'
                      }`}></div>
                      <span>Last sync: {getLastSyncText(branch.lastSync)}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditBranch(branch)}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteConfirm({ type: 'branch', id: branch.id, name: branch.name })}
                        className="text-sm text-red-600 hover:text-red-700 font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Branches Tab */}
          {activeTab === 'branches' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-800">Branch Management</h3>
                <button
                  onClick={() => setShowBranchForm(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Branch
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Branch</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Manager</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Contact</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Performance</th>
                      <th className="px-6 py-4 text-right text-sm font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {branches.map((branch) => (
                      <tr key={branch.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <div className="font-medium text-gray-800">{branch.name}</div>
                            <div className="text-sm text-gray-600">{branch.location}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-800">{branch.manager}</td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {branch.phone}
                            </div>
                            <div className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {branch.email}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(branch.status)}`}>
                            {branch.status.charAt(0).toUpperCase() + branch.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm">
                            <div>Sales: {CurrencyService.formatPrice(branch.totalSales)}</div>
                            <div>Staff: {branch.staffCount}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openEditBranch(branch)}
                              className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm({ type: 'branch', id: branch.id, name: branch.name })}
                              className="p-1 text-red-600 hover:bg-red-100 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sales Tab */}
          {activeTab === 'sales' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-800">Sales Management</h3>
                <button
                  onClick={() => setShowSaleForm(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Sale
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Date</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Branch</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Dish</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Quantity</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Unit Price</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Total</th>
                      <th className="px-6 py-4 text-right text-sm font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {getFilteredData(sales).map((sale) => {
                      const branch = branches.find(b => b.id === sale.branchId);
                      return (
                        <tr key={sale.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm text-gray-800">
                            {new Date(sale.date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-800">{branch?.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-800">{sale.dishName}</td>
                          <td className="px-6 py-4 text-sm text-gray-800">{sale.quantity}</td>
                          <td className="px-6 py-4 text-sm text-gray-800">{CurrencyService.formatPrice(sale.unitPrice)}</td>
                          <td className="px-6 py-4 text-sm font-semibold text-green-600">
                            {CurrencyService.formatPrice(sale.totalAmount)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => openEditSale(sale)}
                                className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeleteConfirm({ type: 'sale', id: sale.id, name: sale.dishName })}
                                className="p-1 text-red-600 hover:bg-red-100 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Inventory Tab */}
          {activeTab === 'inventory' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-800">Inventory Management</h3>
                <button
                  onClick={() => setShowInventoryForm(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Inventory
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Branch</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Ingredient</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Quantity</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Price per Unit</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Total Value</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Last Updated</th>
                      <th className="px-6 py-4 text-right text-sm font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {getFilteredData(inventory).map((item) => {
                      const branch = branches.find(b => b.id === item.branchId);
                      const totalValue = item.quantity * item.pricePerUnit;
                      return (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm text-gray-800">{branch?.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-800">{item.ingredientName}</td>
                          <td className="px-6 py-4 text-sm text-gray-800">{item.quantity} {item.unit}</td>
                          <td className="px-6 py-4 text-sm text-gray-800">{CurrencyService.formatPrice(item.pricePerUnit)}</td>
                          <td className="px-6 py-4 text-sm font-semibold text-purple-600">
                            {CurrencyService.formatPrice(totalValue)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {item.lastUpdated.toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => openEditInventory(item)}
                                className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeleteConfirm({ type: 'inventory', id: item.id, name: item.ingredientName })}
                                className="p-1 text-red-600 hover:bg-red-100 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Staff Tab */}
          {activeTab === 'staff' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-800">Staff Management</h3>
                <button
                  onClick={() => setShowStaffForm(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Staff
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Branch</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Name</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Position</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Contact</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Salary</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Hire Date</th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Status</th>
                      <th className="px-6 py-4 text-right text-sm font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {getFilteredData(staff).map((member) => {
                      const branch = branches.find(b => b.id === member.branchId);
                      return (
                        <tr key={member.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm text-gray-800">{branch?.name}</td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-800">{member.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-800">{member.position}</td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-600">
                              <div>{member.email}</div>
                              <div>{member.phone}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-800">
                            {CurrencyService.formatPrice(member.salary)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {member.hireDate.toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(member.status)}`}>
                              {member.status.charAt(0).toUpperCase() + member.status.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => openEditStaff(member)}
                                className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeleteConfirm({ type: 'staff', id: member.id, name: member.name })}
                                className="p-1 text-red-600 hover:bg-red-100 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Branch Form Modal */}
      {showBranchForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              {editingBranch ? 'Edit Branch' : 'Add New Branch'}
            </h2>

            <form onSubmit={editingBranch ? handleUpdateBranch : handleAddBranch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Branch Name</label>
                  <input
                    type="text"
                    value={branchForm.name}
                    onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={branchForm.location}
                    onChange={(e) => setBranchForm({ ...branchForm, location: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <textarea
                  value={branchForm.address}
                  onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={2}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={branchForm.phone}
                    onChange={(e) => setBranchForm({ ...branchForm, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={branchForm.email}
                    onChange={(e) => setBranchForm({ ...branchForm, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Manager</label>
                <input
                  type="text"
                  value={branchForm.manager}
                  onChange={(e) => setBranchForm({ ...branchForm, manager: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Opening Time</label>
                  <input
                    type="time"
                    value={branchForm.openingHours.open}
                    onChange={(e) => setBranchForm({ 
                      ...branchForm, 
                      openingHours: { ...branchForm.openingHours, open: e.target.value }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Closing Time</label>
                  <input
                    type="time"
                    value={branchForm.openingHours.close}
                    onChange={(e) => setBranchForm({ 
                      ...branchForm, 
                      openingHours: { ...branchForm.openingHours, close: e.target.value }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={resetBranchForm}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingBranch ? 'Update' : 'Add'} Branch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sale Form Modal */}
      {showSaleForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              {editingSale ? 'Edit Sale' : 'Add New Sale'}
            </h2>

            <form onSubmit={editingSale ? handleUpdateSale : handleAddSale} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
                <select
                  value={saleForm.branchId}
                  onChange={(e) => setSaleForm({ ...saleForm, branchId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                >
                  <option value="">Select branch...</option>
                  {branches.map(branch => (
                    <option key={branch.id} value={branch.id}>{branch.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dish</label>
                <select
                  value={saleForm.dishId}
                  onChange={(e) => setSaleForm({ ...saleForm, dishId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                >
                  <option value="">Select dish...</option>
                  {dishes.map(dish => (
                    <option key={dish.dishId} value={dish.dishId}>
                      {dish.dishName} - {CurrencyService.formatPrice(dish.price)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={saleForm.quantity}
                  onChange={(e) => setSaleForm({ ...saleForm, quantity: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={saleForm.date}
                  onChange={(e) => setSaleForm({ ...saleForm, date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={resetSaleForm}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  {editingSale ? 'Update' : 'Add'} Sale
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inventory Form Modal */}
      {showInventoryForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              {editingInventory ? 'Edit Inventory' : 'Add Inventory Item'}
            </h2>

            <form onSubmit={editingInventory ? handleUpdateInventory : handleAddInventory} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
                <select
                  value={inventoryForm.branchId}
                  onChange={(e) => setInventoryForm({ ...inventoryForm, branchId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                >
                  <option value="">Select branch...</option>
                  {branches.map(branch => (
                    <option key={branch.id} value={branch.id}>{branch.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ingredient</label>
                <select
                  value={inventoryForm.ingredientId}
                  onChange={(e) => setInventoryForm({ ...inventoryForm, ingredientId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                >
                  <option value="">Select ingredient...</option>
                  {ingredients.map(ingredient => (
                    <option key={ingredient.ingredientId} value={ingredient.ingredientId}>
                      {ingredient.name} ({ingredient.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={inventoryForm.quantity}
                  onChange={(e) => setInventoryForm({ ...inventoryForm, quantity: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price per Unit</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={inventoryForm.pricePerUnit}
                  onChange={(e) => setInventoryForm({ ...inventoryForm, pricePerUnit: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={resetInventoryForm}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  {editingInventory ? 'Update' : 'Add'} Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Staff Form Modal */}
      {showStaffForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              {editingStaff ? 'Edit Staff Member' : 'Add Staff Member'}
            </h2>

            <form onSubmit={editingStaff ? handleUpdateStaff : handleAddStaff} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
                <select
                  value={staffForm.branchId}
                  onChange={(e) => setStaffForm({ ...staffForm, branchId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                >
                  <option value="">Select branch...</option>
                  {branches.map(branch => (
                    <option key={branch.id} value={branch.id}>{branch.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={staffForm.name}
                  onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
                <input
                  type="text"
                  value={staffForm.position}
                  onChange={(e) => setStaffForm({ ...staffForm, position: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={staffForm.email}
                  onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={staffForm.phone}
                  onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Salary</label>
                <input
                  type="number"
                  min="0"
                  value={staffForm.salary}
                  onChange={(e) => setStaffForm({ ...staffForm, salary: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hire Date</label>
                <input
                  type="date"
                  value={staffForm.hireDate}
                  onChange={(e) => setStaffForm({ ...staffForm, hireDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={resetStaffForm}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                >
                  {editingStaff ? 'Update' : 'Add'} Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Confirm Delete</h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "{deleteConfirm.name}"? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (deleteConfirm.type === 'branch') {
                    handleDeleteBranch(deleteConfirm.id);
                  } else if (deleteConfirm.type === 'sale') {
                    handleDeleteSale(deleteConfirm.id);
                  } else if (deleteConfirm.type === 'inventory') {
                    handleDeleteInventory(deleteConfirm.id);
                  } else if (deleteConfirm.type === 'staff') {
                    handleDeleteStaff(deleteConfirm.id);
                  }
                }}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};