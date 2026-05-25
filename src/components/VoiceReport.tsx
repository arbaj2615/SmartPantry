import React, { useState } from 'react';
import { Volume2, Loader, AlertCircle } from 'lucide-react';
import { VoiceService } from '../services/voiceService';
import { InventoryService } from '../services/inventoryService';
import { CurrencyService } from '../services/currencyService';
import { toast } from 'react-toastify';

export const VoiceReport: React.FC = () => {
  const [isGenerating, setIsGenerating] = useState(false);

  const generateReport = async () => {
    setIsGenerating(true);
    
    try {
      // Get dashboard stats
      const stats = InventoryService.getDashboardStats();
      
      // Generate report text
      const reportText = `
        Good day! Here's your SmartPantry report.
        
        You currently have ${stats.totalIngredients} ingredients in stock.
        
        Today's sales are ${stats.totalSalesToday} items, generating ${CurrencyService.formatPrice(stats.totalRevenueToday)} in revenue.
        
        ${stats.lowStockCount > 0 
          ? `You have ${stats.lowStockCount} ingredients running low in stock: ${stats.lowStockIngredients.slice(0, 3).map(ing => ing.name).join(', ')}${stats.lowStockIngredients.length > 3 ? ' and others' : ''}. Please consider restocking these items soon.`
          : 'All ingredients are well stocked.'
        }
        
        ${stats.topDishes.length > 0 
          ? `Your top selling dish today is ${stats.topDishes[0]?.dish_name} with ${stats.topDishes[0]?.total_sold} orders.`
          : 'No sales recorded yet today.'
        }
        
        Have a great day managing your restaurant!
      `.trim();

      // Generate speech using ElevenLabs or fallback to browser TTS
      await VoiceService.generateSpeech(reportText);
      
      toast.success('Voice report generated successfully!');
      
    } catch (error) {
      console.error('Error generating voice report:', error);
      toast.error('Failed to generate voice report. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6 mb-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <Volume2 className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Get Report</h2>
            <p className="text-sm text-gray-600">Listen to your daily restaurant summary</p>
          </div>
        </div>
        
        <button
          onClick={generateReport}
          disabled={isGenerating}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Volume2 className="w-5 h-5" />
              Play Report
            </>
          )}
        </button>
      </div>
      
      {isGenerating && (
        <div className="mt-4 p-4 bg-white rounded-lg border border-blue-200">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-600">Generating voice report with AI...</span>
          </div>
        </div>
      )}

      <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-blue-700">
            <p className="font-medium">Voice Report Features:</p>
            <ul className="mt-1 space-y-1">
              <li>• Daily sales and revenue summary</li>
              <li>• Inventory status and low stock alerts</li>
              <li>• Top performing dishes</li>
              <li>• AI-powered voice generation</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};