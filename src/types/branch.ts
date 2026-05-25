export interface Branch {
  id: string;
  name: string;
  location: string;
  address: string;
  phone: string;
  email: string;
  manager: string;
  status: 'active' | 'inactive';
  totalSales: number;
  inventoryValue: number;
  staffCount: number;
  lastSync: Date;
  createdAt: Date;
  openingHours: {
    open: string;
    close: string;
  };
}

export interface BranchSale {
  id: string;
  branchId: string;
  dishId: number;
  dishName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  date: string;
  createdAt: Date;
}

export interface BranchInventory {
  id: string;
  branchId: string;
  ingredientId: number;
  ingredientName: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  lastUpdated: Date;
}

export interface BranchStaff {
  id: string;
  branchId: string;
  name: string;
  position: string;
  email: string;
  phone: string;
  salary: number;
  hireDate: Date;
  status: 'active' | 'inactive';
}

export interface BranchFormData {
  name: string;
  location: string;
  address: string;
  phone: string;
  email: string;
  manager: string;
  openingHours: {
    open: string;
    close: string;
  };
}

export interface BranchPerformance {
  branchId: string;
  branchName: string;
  totalSales: number;
  totalRevenue: number;
  averageOrderValue: number;
  staffProductivity: number;
  inventoryTurnover: number;
  profitMargin: number;
  customerSatisfaction: number;
  period: string;
}