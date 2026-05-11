export interface User {
  id: number;
  username: string;
  role: 'admin' | 'staff';
  name: string;
  email?: string;
  phone?: string;
  createdAt: Date;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface Permission {
  canViewDashboard: boolean;
  canManageDishes: boolean;
  canManageIngredients: boolean;
  canManageMappings: boolean;
  canManageInventory: boolean;
  canRecordSales: boolean;
  canViewForecasting: boolean;
  canManageUsers: boolean;
  canViewReports: boolean;
}