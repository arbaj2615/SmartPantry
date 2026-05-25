import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { ForecastData } from '../types/forecasting';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

interface ForecastChartProps {
  forecasts: ForecastData[];
  selectedIngredients: number[];
}

export const ForecastChart: React.FC<ForecastChartProps> = ({ forecasts, selectedIngredients }) => {
  const filteredForecasts = forecasts.filter(f => 
    selectedIngredients.length === 0 || selectedIngredients.includes(f.ingredientId)
  );

  const labels = filteredForecasts.map(f => f.ingredientName);
  const currentStockData = filteredForecasts.map(f => f.currentStock);
  const predictedUsageData = filteredForecasts.map(f => f.totalPredicted);
  const recommendedOrderData = filteredForecasts.map(f => f.recommendedOrder);

  const data = {
    labels,
    datasets: [
      {
        label: 'Current Stock',
        data: currentStockData,
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
      },
      {
        label: 'Predicted Usage (7 days)',
        data: predictedUsageData,
        backgroundColor: 'rgba(245, 158, 11, 0.8)',
        borderColor: 'rgba(245, 158, 11, 1)',
        borderWidth: 1,
      },
      {
        label: 'Recommended Order',
        data: recommendedOrderData,
        backgroundColor: 'rgba(239, 68, 68, 0.8)',
        borderColor: 'rgba(239, 68, 68, 1)',
        borderWidth: 1,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Ingredient Forecasting - Next 7 Days',
        font: {
          size: 16,
          weight: 'bold'
        }
      },
      tooltip: {
        callbacks: {
          afterLabel: (context) => {
            const forecast = filteredForecasts[context.dataIndex];
            return [
              `Unit: ${forecast.unit}`,
              `Confidence: ${(forecast.confidence * 100).toFixed(1)}%`
            ];
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Quantity'
        }
      },
      x: {
        title: {
          display: true,
          text: 'Ingredients'
        }
      }
    },
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="h-96">
        <Bar data={data} options={options} />
      </div>
    </div>
  );
};