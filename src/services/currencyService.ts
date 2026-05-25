import { Currency, CurrencyConfig, CURRENCIES } from '../types/currency';

const CURRENCY_KEY = 'smartpantry_currency';

export class CurrencyService {
  static getCurrentCurrency(): Currency {
    const stored = localStorage.getItem(CURRENCY_KEY);
    return (stored as Currency) || 'USD';
  }

  static setCurrency(currency: Currency): void {
    localStorage.setItem(CURRENCY_KEY, currency);
  }

  static getCurrencyConfig(currency?: Currency): CurrencyConfig {
    const currentCurrency = currency || this.getCurrentCurrency();
    return CURRENCIES[currentCurrency];
  }

  static formatPrice(amount: number, currency?: Currency): string {
    const config = this.getCurrencyConfig(currency);
    const convertedAmount = this.convertFromUSD(amount, config.code);
    
    if (config.code === 'INR') {
      return `${config.symbol}${convertedAmount.toLocaleString('en-IN', { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: 2 
      })}`;
    } else {
      return `${config.symbol}${convertedAmount.toLocaleString('en-US', { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: 2 
      })}`;
    }
  }

  static convertToUSD(amount: number, fromCurrency: Currency): number {
    const config = CURRENCIES[fromCurrency];
    return amount / config.exchangeRate;
  }

  static convertFromUSD(amount: number, toCurrency: Currency): number {
    const config = CURRENCIES[toCurrency];
    return amount * config.exchangeRate;
  }

  static convertBetweenCurrencies(amount: number, from: Currency, to: Currency): number {
    const usdAmount = this.convertToUSD(amount, from);
    return this.convertFromUSD(usdAmount, to);
  }

  static getAllCurrencies(): CurrencyConfig[] {
    return Object.values(CURRENCIES);
  }
}