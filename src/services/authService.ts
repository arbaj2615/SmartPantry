import { User, LoginCredentials, Permission } from '../types/auth';

const STORAGE_KEY = 'smartpantry_auth';
const USERS_KEY = 'smartpantry_users';

export class AuthService {
  private static initializeUsers(): void {
    const stored = localStorage.getItem(USERS_KEY);
    if (!stored) {
      const defaultUsers: User[] = [
        {
          id: 1,
          username: 'admin',
          role: 'admin',
          name: 'Restaurant Manager',
          email: 'manager@restaurant.com',
          phone: '+1234567890',
          createdAt: new Date()
        },
        {
          id: 2,
          username: 'staff',
          role: 'staff',
          name: 'Kitchen Staff',
          email: 'staff@restaurant.com',
          phone: '+1234567891',
          createdAt: new Date()
        }
      ];
      localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
    }
  }

  static login(credentials: LoginCredentials): Promise<User> {
    return new Promise((resolve, reject) => {
      this.initializeUsers();
      
      // Simulate API call delay
      setTimeout(() => {
        const users: User[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
        
        // Simple password check (in production, use proper hashing)
        const defaultPasswords = { admin: 'admin123', staff: 'staff123' };
        
        const user = users.find(u => 
          u.username === credentials.username && 
          defaultPasswords[u.username as keyof typeof defaultPasswords] === credentials.password
        );
        
        if (user) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
          resolve(user);
        } else {
          reject(new Error('Invalid username or password'));
        }
      }, 1000);
    });
  }

  static logout(): void {
    localStorage.removeItem(STORAGE_KEY);
  }

  static getCurrentUser(): User | null {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const user = JSON.parse(stored);
      return {
        ...user,
        createdAt: new Date(user.createdAt)
      };
    }
    return null;
  }

  static isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  static getPermissions(role: 'admin' | 'staff'): Permission {
    if (role === 'admin') {
      return {
        canViewDashboard: true,
        canManageDishes: true,
        canManageIngredients: true,
        canManageMappings: true,
        canManageInventory: true,
        canRecordSales: true,
        canViewForecasting: true,
        canManageUsers: true,
        canViewReports: true
      };
    } else {
      return {
        canViewDashboard: false,
        canManageDishes: false,
        canManageIngredients: false,
        canManageMappings: false,
        canManageInventory: false,
        canRecordSales: true,
        canViewForecasting: false,
        canManageUsers: false,
        canViewReports: false
      };
    }
  }

  static hasPermission(permission: keyof Permission): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    
    const permissions = this.getPermissions(user.role);
    return permissions[permission];
  }
}