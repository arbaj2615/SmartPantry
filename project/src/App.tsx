import React, { useState, useEffect } from 'react';
import { ChefHat, Bell, Settings, LogOut } from 'lucide-react';
import { Navigation } from './components/Navigation';
import { DashboardPage } from './pages/DashboardPage';
import { DishesPage } from './pages/DishesPage';
import { IngredientsPage } from './pages/IngredientsPage';
import { MappingsPage } from './pages/MappingsPage';
import { InventoryPage } from './pages/InventoryPage';
import { SalesPage } from './pages/SalesPage';
import { ForecastingPage } from './pages/ForecastingPage';
import { AIMealPlanningPage } from './pages/AIMealPlanningPage';
import { MultiBranchPage } from './pages/MultiBranchPage';
import { StaffDashboard } from './components/StaffDashboard';
import { AlertCenter } from './components/AlertCenter';
import { NotificationSettings } from './components/NotificationSettings';
import { CurrencySelector } from './components/CurrencySelector';
import { AuthService } from './services/authService';
import { AlertService } from './services/alertService';
import { User } from './types/auth';
import { Currency } from './types/currency';
import { CurrencyService } from './services/currencyService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

type ActiveTab = 'dashboard' | 'dishes' | 'ingredients' | 'mappings' | 'inventory' | 'sales' | 'forecasting' | 'ai-meal-planning' | 'multi-branch';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [showLogin, setShowLogin] = useState(true);
  const [showAlerts, setShowAlerts] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [currency, setCurrency] = useState<Currency>(CurrencyService.getCurrentCurrency());
  const [loginForm, setLoginForm] = useState({
    username: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    const currentUser = AuthService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      setShowLogin(false);
    }
    
    // Check for alerts periodically
    const alertInterval = setInterval(() => {
      AlertService.checkStockLevels();
      setUnreadAlerts(AlertService.getUnreadCount());
    }, 30000); // Check every 30 seconds

    // Initial alert check
    AlertService.checkStockLevels();
    setUnreadAlerts(AlertService.getUnreadCount());

    return () => clearInterval(alertInterval);
  }, []);

  useEffect(() => {
    CurrencyService.setCurrency(currency);
  }, [currency]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError('');

    try {
      const loggedInUser = await AuthService.login(loginForm);
      setUser(loggedInUser);
      setShowLogin(false);
      
      toast.success(`Welcome back, ${loggedInUser.name}!`);
    } catch (error: any) {
      setLoginError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    AuthService.logout();
    setUser(null);
    setShowLogin(true);
    setActiveTab('dashboard');
    toast.info('Logged out successfully');
  };

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
  };

  const renderContent = () => {
    if (user?.role === 'staff') {
      return <StaffDashboard />;
    }

    switch (activeTab) {
      case 'dishes':
        return <DishesPage />;
      case 'ingredients':
        return <IngredientsPage />;
      case 'mappings':
        return <MappingsPage />;
      case 'inventory':
        return <InventoryPage />;
      case 'sales':
        return <SalesPage />;
      case 'forecasting':
        return <ForecastingPage />;
      case 'ai-meal-planning':
        return <AIMealPlanningPage />;
      case 'multi-branch':
        return <MultiBranchPage />;
      case 'dashboard':
      default:
        return <DashboardPage />;
    }
  };

  if (showLogin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <ChefHat className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">SmartPantry</h1>
            <p className="text-gray-600">Restaurant Management System</p>
          </div>

          {/* Demo Credentials */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-medium text-blue-800 mb-2">Demo Credentials:</h3>
            <div className="text-sm text-blue-700 space-y-1">
              <div><strong>Admin:</strong> admin / admin123</div>
              <div><strong>Staff:</strong> staff / staff123</div>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                Username
              </label>
              <input
                type="text"
                id="username"
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                placeholder="Enter your username"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                placeholder="Enter your password"
                required
              />
            </div>

            {loginError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-700 text-sm">{loginError}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg font-medium hover:from-orange-600 hover:to-red-700 focus:ring-4 focus:ring-orange-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <LogOut className="w-5 h-5 rotate-180" />
              )}
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-8 text-center text-sm text-gray-500">
            <p>Secure restaurant management system</p>
          </div>
        </div>
        <ToastContainer position="top-right" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                <ChefHat className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">SmartPantry</h1>
                <p className="text-gray-600">Restaurant Management System</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Currency Selector */}
              <CurrencySelector value={currency} onChange={setCurrency} />

              {/* Alerts */}
              <button
                onClick={() => setShowAlerts(true)}
                className="relative p-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                title="View alerts"
              >
                <Bell className="w-6 h-6" />
                {unreadAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadAlerts}
                  </span>
                )}
              </button>

              {/* Settings */}
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                title="Settings"
              >
                <Settings className="w-6 h-6" />
              </button>

              {/* User Info */}
              <div className="flex items-center gap-3 px-3 py-2 bg-gray-100 rounded-lg">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {user?.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="text-sm">
                  <p className="font-medium text-gray-800">{user?.name}</p>
                  <p className="text-gray-600 capitalize">{user?.role}</p>
                </div>
              </div>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation - Only for Admin */}
      {user?.role === 'admin' && (
        <Navigation activeTab={activeTab} onTabChange={handleTabChange} />
      )}

      {/* Page Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Settings</h2>
              <button
                onClick={() => setShowSettings(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5 rotate-90" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Application Settings</h3>
                <p className="text-sm text-gray-600">Manage your restaurant settings and preferences.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alert Center Modal */}
      <AlertCenter isOpen={showAlerts} onClose={() => setShowAlerts(false)} />

      {/* Notification Settings Modal */}
      <NotificationSettings isOpen={showSettings && false} onClose={() => setShowSettings(false)} />

      {/* Toast Notifications */}
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  );
}

export default App;