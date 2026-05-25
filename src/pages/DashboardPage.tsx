import React, { useState, useEffect } from 'react';
import { DashboardStats } from '../components/DashboardStats';
import { VoiceReport } from '../components/VoiceReport';
import { InventoryService } from '../services/inventoryService';
import { DashboardStats as DashboardStatsType } from '../types/mapping';

export const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStatsType>({
    totalIngredients: 0,
    lowStockCount: 0,
    totalSalesToday: 0,
    totalRevenueToday: 0,
    totalIngredientsConsumedToday: 0,
    topDishes: [],
    lowStockIngredients: []
  });

  useEffect(() => {
    setStats(InventoryService.getDashboardStats());
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
          <p className="text-gray-600">Monitor your restaurant's inventory and sales performance</p>
        </div>
        
        {/* Voice Report Section */}
        <VoiceReport />
        
        <DashboardStats stats={stats} />
      </div>
    </div>
  );
};