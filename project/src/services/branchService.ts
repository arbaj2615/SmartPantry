import { Branch, BranchSale, BranchInventory, BranchStaff, BranchPerformance } from '../types/branch';
import { DishService } from './dishService';
import { IngredientService } from './ingredientService';

const BRANCHES_KEY = 'smartpantry_branches';
const BRANCH_SALES_KEY = 'smartpantry_branch_sales';
const BRANCH_INVENTORY_KEY = 'smartpantry_branch_inventory';
const BRANCH_STAFF_KEY = 'smartpantry_branch_staff';

export class BranchService {
  private static getNextId(items: any[]): string {
    const maxId = items.length > 0 ? Math.max(...items.map(item => parseInt(item.id))) : 0;
    return (maxId + 1).toString();
  }

  // Branch Management
  static getAllBranches(): Branch[] {
    const stored = localStorage.getItem(BRANCHES_KEY);
    if (!stored) {
      const sampleBranches: Branch[] = [
        {
          id: '1',
          name: 'Downtown Location',
          location: 'Main Street, Downtown',
          address: '123 Main Street, Downtown, City 12345',
          phone: '+1-555-0101',
          email: 'downtown@smartpantry.com',
          manager: 'Sarah Johnson',
          status: 'active',
          totalSales: 15420.50,
          inventoryValue: 8750.25,
          staffCount: 12,
          lastSync: new Date(Date.now() - 5 * 60 * 1000),
          createdAt: new Date('2024-01-15'),
          openingHours: { open: '08:00', close: '22:00' }
        },
        {
          id: '2',
          name: 'Mall Branch',
          location: 'City Mall, Level 2',
          address: 'City Mall, Level 2, Shop 205, City 12346',
          phone: '+1-555-0102',
          email: 'mall@smartpantry.com',
          manager: 'Mike Chen',
          status: 'active',
          totalSales: 12890.75,
          inventoryValue: 6420.80,
          staffCount: 8,
          lastSync: new Date(Date.now() - 2 * 60 * 1000),
          createdAt: new Date('2024-02-01'),
          openingHours: { open: '10:00', close: '21:00' }
        },
        {
          id: '3',
          name: 'Airport Terminal',
          location: 'International Airport',
          address: 'Terminal 1, Gate Area B, International Airport',
          phone: '+1-555-0103',
          email: 'airport@smartpantry.com',
          manager: 'Lisa Rodriguez',
          status: 'active',
          totalSales: 18750.25,
          inventoryValue: 9850.40,
          staffCount: 15,
          lastSync: new Date(Date.now() - 1 * 60 * 1000),
          createdAt: new Date('2024-01-10'),
          openingHours: { open: '06:00', close: '23:00' }
        }
      ];
      localStorage.setItem(BRANCHES_KEY, JSON.stringify(sampleBranches));
      return sampleBranches;
    }
    return JSON.parse(stored).map((branch: any) => ({
      ...branch,
      lastSync: new Date(branch.lastSync),
      createdAt: new Date(branch.createdAt)
    }));
  }

  static addBranch(branchData: Omit<Branch, 'id' | 'totalSales' | 'inventoryValue' | 'staffCount' | 'lastSync' | 'createdAt'>): Branch {
    const branches = this.getAllBranches();
    const newBranch: Branch = {
      ...branchData,
      id: this.getNextId(branches),
      totalSales: 0,
      inventoryValue: 0,
      staffCount: 0,
      lastSync: new Date(),
      createdAt: new Date()
    };
    branches.push(newBranch);
    localStorage.setItem(BRANCHES_KEY, JSON.stringify(branches));
    return newBranch;
  }

  static updateBranch(branchId: string, updates: Partial<Branch>): boolean {
    const branches = this.getAllBranches();
    const index = branches.findIndex(b => b.id === branchId);
    if (index === -1) return false;

    branches[index] = { ...branches[index], ...updates, lastSync: new Date() };
    localStorage.setItem(BRANCHES_KEY, JSON.stringify(branches));
    return true;
  }

  static deleteBranch(branchId: string): boolean {
    const branches = this.getAllBranches();
    const filteredBranches = branches.filter(b => b.id !== branchId);
    if (filteredBranches.length === branches.length) return false;

    // Also delete related data
    this.deleteBranchSales(branchId);
    this.deleteAllBranchInventory(branchId);
    this.deleteAllBranchStaff(branchId);

    localStorage.setItem(BRANCHES_KEY, JSON.stringify(filteredBranches));
    return true;
  }

  static getBranchById(branchId: string): Branch | undefined {
    return this.getAllBranches().find(b => b.id === branchId);
  }

  // Sales Management
  static getBranchSales(branchId?: string): BranchSale[] {
    const stored = localStorage.getItem(BRANCH_SALES_KEY);
    if (!stored) {
      const sampleSales: BranchSale[] = [
        {
          id: '1',
          branchId: '1',
          dishId: 1,
          dishName: 'Margherita Pizza',
          quantity: 5,
          unitPrice: 18.99,
          totalAmount: 94.95,
          date: new Date().toISOString().split('T')[0],
          createdAt: new Date()
        },
        {
          id: '2',
          branchId: '1',
          dishId: 3,
          dishName: 'Grilled Salmon',
          quantity: 3,
          unitPrice: 26.99,
          totalAmount: 80.97,
          date: new Date().toISOString().split('T')[0],
          createdAt: new Date()
        },
        {
          id: '3',
          branchId: '2',
          dishId: 2,
          dishName: 'Caesar Salad',
          quantity: 8,
          unitPrice: 12.99,
          totalAmount: 103.92,
          date: new Date().toISOString().split('T')[0],
          createdAt: new Date()
        }
      ];
      localStorage.setItem(BRANCH_SALES_KEY, JSON.stringify(sampleSales));
      return branchId ? sampleSales.filter(s => s.branchId === branchId) : sampleSales;
    }
    
    const sales = JSON.parse(stored).map((sale: any) => ({
      ...sale,
      createdAt: new Date(sale.createdAt)
    }));
    
    return branchId ? sales.filter((s: BranchSale) => s.branchId === branchId) : sales;
  }

  static addBranchSale(saleData: Omit<BranchSale, 'id' | 'createdAt'>): BranchSale {
    const sales = this.getBranchSales();
    const newSale: BranchSale = {
      ...saleData,
      id: this.getNextId(sales),
      createdAt: new Date()
    };
    sales.push(newSale);
    localStorage.setItem(BRANCH_SALES_KEY, JSON.stringify(sales));
    
    // Update branch total sales
    this.updateBranchTotals(saleData.branchId);
    return newSale;
  }

  static updateBranchSale(saleId: string, updates: Partial<BranchSale>): boolean {
    const sales = this.getBranchSales();
    const index = sales.findIndex(s => s.id === saleId);
    if (index === -1) return false;

    const oldBranchId = sales[index].branchId;
    sales[index] = { ...sales[index], ...updates };
    localStorage.setItem(BRANCH_SALES_KEY, JSON.stringify(sales));
    
    // Update totals for both old and new branches if branch changed
    this.updateBranchTotals(oldBranchId);
    if (updates.branchId && updates.branchId !== oldBranchId) {
      this.updateBranchTotals(updates.branchId);
    }
    return true;
  }

  static deleteBranchSale(saleId: string): boolean {
    const sales = this.getBranchSales();
    const sale = sales.find(s => s.id === saleId);
    if (!sale) return false;

    const filteredSales = sales.filter(s => s.id !== saleId);
    localStorage.setItem(BRANCH_SALES_KEY, JSON.stringify(filteredSales));
    
    // Update branch totals
    this.updateBranchTotals(sale.branchId);
    return true;
  }

  private static deleteBranchSales(branchId: string): void {
    const sales = this.getBranchSales();
    const filteredSales = sales.filter(s => s.branchId !== branchId);
    localStorage.setItem(BRANCH_SALES_KEY, JSON.stringify(filteredSales));
  }

  // Inventory Management
  static getBranchInventory(branchId?: string): BranchInventory[] {
    const stored = localStorage.getItem(BRANCH_INVENTORY_KEY);
    if (!stored) {
      const sampleInventory: BranchInventory[] = [
        {
          id: '1',
          branchId: '1',
          ingredientId: 1,
          ingredientName: 'Paneer',
          quantity: 2500,
          unit: 'g',
          pricePerUnit: 0.0085,
          lastUpdated: new Date()
        },
        {
          id: '2',
          branchId: '1',
          ingredientId: 2,
          ingredientName: 'Basmati Rice',
          quantity: 8000,
          unit: 'g',
          pricePerUnit: 0.0032,
          lastUpdated: new Date()
        },
        {
          id: '3',
          branchId: '2',
          ingredientId: 1,
          ingredientName: 'Paneer',
          quantity: 1800,
          unit: 'g',
          pricePerUnit: 0.0085,
          lastUpdated: new Date()
        }
      ];
      localStorage.setItem(BRANCH_INVENTORY_KEY, JSON.stringify(sampleInventory));
      return branchId ? sampleInventory.filter(i => i.branchId === branchId) : sampleInventory;
    }
    
    const inventory = JSON.parse(stored).map((item: any) => ({
      ...item,
      lastUpdated: new Date(item.lastUpdated)
    }));
    
    return branchId ? inventory.filter((i: BranchInventory) => i.branchId === branchId) : inventory;
  }

  static addBranchInventory(inventoryData: Omit<BranchInventory, 'id' | 'lastUpdated'>): BranchInventory {
    const inventory = this.getBranchInventory();
    const newItem: BranchInventory = {
      ...inventoryData,
      id: this.getNextId(inventory),
      lastUpdated: new Date()
    };
    inventory.push(newItem);
    localStorage.setItem(BRANCH_INVENTORY_KEY, JSON.stringify(inventory));
    
    // Update branch inventory value
    this.updateBranchTotals(inventoryData.branchId);
    return newItem;
  }

  static updateBranchInventory(itemId: string, updates: Partial<BranchInventory>): boolean {
    const inventory = this.getBranchInventory();
    const index = inventory.findIndex(i => i.id === itemId);
    if (index === -1) return false;

    const oldBranchId = inventory[index].branchId;
    inventory[index] = { ...inventory[index], ...updates, lastUpdated: new Date() };
    localStorage.setItem(BRANCH_INVENTORY_KEY, JSON.stringify(inventory));
    
    // Update totals for both old and new branches if branch changed
    this.updateBranchTotals(oldBranchId);
    if (updates.branchId && updates.branchId !== oldBranchId) {
      this.updateBranchTotals(updates.branchId);
    }
    return true;
  }

  static deleteBranchInventory(itemId: string): boolean {
    const inventory = this.getBranchInventory();
    const item = inventory.find(i => i.id === itemId);
    if (!item) return false;

    const filteredInventory = inventory.filter(i => i.id !== itemId);
    localStorage.setItem(BRANCH_INVENTORY_KEY, JSON.stringify(filteredInventory));
    
    // Update branch totals
    this.updateBranchTotals(item.branchId);
    return true;
  }

  private static deleteAllBranchInventory(branchId: string): void {
    const inventory = this.getBranchInventory();
    const filteredInventory = inventory.filter(i => i.branchId !== branchId);
    localStorage.setItem(BRANCH_INVENTORY_KEY, JSON.stringify(filteredInventory));
  }

  // Staff Management
  static getBranchStaff(branchId?: string): BranchStaff[] {
    const stored = localStorage.getItem(BRANCH_STAFF_KEY);
    if (!stored) {
      const sampleStaff: BranchStaff[] = [
        {
          id: '1',
          branchId: '1',
          name: 'John Smith',
          position: 'Head Chef',
          email: 'john.smith@smartpantry.com',
          phone: '+1-555-1001',
          salary: 55000,
          hireDate: new Date('2024-01-20'),
          status: 'active'
        },
        {
          id: '2',
          branchId: '1',
          name: 'Emily Davis',
          position: 'Server',
          email: 'emily.davis@smartpantry.com',
          phone: '+1-555-1002',
          salary: 35000,
          hireDate: new Date('2024-02-15'),
          status: 'active'
        },
        {
          id: '3',
          branchId: '2',
          name: 'Carlos Rodriguez',
          position: 'Kitchen Assistant',
          email: 'carlos.rodriguez@smartpantry.com',
          phone: '+1-555-1003',
          salary: 32000,
          hireDate: new Date('2024-01-25'),
          status: 'active'
        }
      ];
      localStorage.setItem(BRANCH_STAFF_KEY, JSON.stringify(sampleStaff));
      return branchId ? sampleStaff.filter(s => s.branchId === branchId) : sampleStaff;
    }
    
    const staff = JSON.parse(stored).map((member: any) => ({
      ...member,
      hireDate: new Date(member.hireDate)
    }));
    
    return branchId ? staff.filter((s: BranchStaff) => s.branchId === branchId) : staff;
  }

  static addBranchStaff(staffData: Omit<BranchStaff, 'id'>): BranchStaff {
    const staff = this.getBranchStaff();
    const newStaff: BranchStaff = {
      ...staffData,
      id: this.getNextId(staff)
    };
    staff.push(newStaff);
    localStorage.setItem(BRANCH_STAFF_KEY, JSON.stringify(staff));
    
    // Update branch staff count
    this.updateBranchTotals(staffData.branchId);
    return newStaff;
  }

  static updateBranchStaff(staffId: string, updates: Partial<BranchStaff>): boolean {
    const staff = this.getBranchStaff();
    const index = staff.findIndex(s => s.id === staffId);
    if (index === -1) return false;

    const oldBranchId = staff[index].branchId;
    staff[index] = { ...staff[index], ...updates };
    localStorage.setItem(BRANCH_STAFF_KEY, JSON.stringify(staff));
    
    // Update totals for both old and new branches if branch changed
    this.updateBranchTotals(oldBranchId);
    if (updates.branchId && updates.branchId !== oldBranchId) {
      this.updateBranchTotals(updates.branchId);
    }
    return true;
  }

  static deleteBranchStaff(staffId: string): boolean {
    const staff = this.getBranchStaff();
    const member = staff.find(s => s.id === staffId);
    if (!member) return false;

    const filteredStaff = staff.filter(s => s.id !== staffId);
    localStorage.setItem(BRANCH_STAFF_KEY, JSON.stringify(filteredStaff));
    
    // Update branch totals
    this.updateBranchTotals(member.branchId);
    return true;
  }

  private static deleteAllBranchStaff(branchId: string): void {
    const staff = this.getBranchStaff();
    const filteredStaff = staff.filter(s => s.branchId !== branchId);
    localStorage.setItem(BRANCH_STAFF_KEY, JSON.stringify(filteredStaff));
  }

  // Update branch totals
  private static updateBranchTotals(branchId: string): void {
    const sales = this.getBranchSales(branchId);
    const inventory = this.getBranchInventory(branchId);
    const staff = this.getBranchStaff(branchId);

    const totalSales = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
    const inventoryValue = inventory.reduce((sum, item) => sum + (item.quantity * item.pricePerUnit), 0);
    const staffCount = staff.filter(s => s.status === 'active').length;

    this.updateBranch(branchId, {
      totalSales,
      inventoryValue,
      staffCount
    });
  }

  // Performance Analysis
  static getBranchPerformance(period: string = 'month'): BranchPerformance[] {
    const branches = this.getAllBranches();
    const sales = this.getBranchSales();
    const staff = this.getBranchStaff();

    return branches.map(branch => {
      const branchSales = sales.filter(s => s.branchId === branch.id);
      const branchStaff = staff.filter(s => s.branchId === branch.id && s.status === 'active');
      
      const totalRevenue = branchSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
      const totalOrders = branchSales.length;
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
      const staffProductivity = branchStaff.length > 0 ? totalRevenue / branchStaff.length : 0;
      
      // Mock calculations for demo
      const inventoryTurnover = Math.random() * 5 + 2; // 2-7 times
      const profitMargin = Math.random() * 30 + 15; // 15-45%
      const customerSatisfaction = Math.random() * 20 + 80; // 80-100%

      return {
        branchId: branch.id,
        branchName: branch.name,
        totalSales: totalOrders,
        totalRevenue,
        averageOrderValue,
        staffProductivity,
        inventoryTurnover,
        profitMargin,
        customerSatisfaction,
        period
      };
    });
  }
}