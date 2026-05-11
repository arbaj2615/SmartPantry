import React from 'react';
import { DollarSign } from 'lucide-react';
import { Currency } from '../types/currency';
import { CurrencyService } from '../services/currencyService';

interface CurrencySelectorProps {
  value: Currency;
  onChange: (currency: Currency) => void;
  className?: string;
}

export const CurrencySelector: React.FC<CurrencySelectorProps> = ({ 
  value, 
  onChange, 
  className = '' 
}) => {
  const currencies = CurrencyService.getAllCurrencies();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <DollarSign className="w-4 h-4 text-gray-500" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Currency)}
        className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
      >
        {currencies.map(currency => (
          <option key={currency.code} value={currency.code}>
            {currency.symbol} {currency.code}
          </option>
        ))}
      </select>
    </div>
  );
};