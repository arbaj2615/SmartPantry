import { Alert, NotificationSettings } from '../types/alerts';
import { InventoryService } from './inventoryService';
import { IngredientService } from './ingredientService';

const ALERTS_KEY = 'smartpantry_alerts';
const SETTINGS_KEY = 'smartpantry_notification_settings';

export class AlertService {
  private static getNextId(): number {
    const alerts = this.getAllAlerts();
    return alerts.length > 0 ? Math.max(...alerts.map(a => a.id)) + 1 : 1;
  }

  static getNotificationSettings(): NotificationSettings {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (!stored) {
      const defaultSettings: NotificationSettings = {
        whatsapp: {
          accountSid: '',
          authToken: '',
          fromNumber: '',
          toNumber: '',
          enabled: false
        },
        email: {
          enabled: false,
          recipients: []
        },
        dashboard: {
          enabled: true,
          showPopups: true
        },
        thresholds: {
          lowStock: 20,
          criticalStock: 10
        }
      };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(defaultSettings));
      return defaultSettings;
    }
    return JSON.parse(stored);
  }

  static updateNotificationSettings(settings: NotificationSettings): void {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }

  static getAllAlerts(): Alert[] {
    const stored = localStorage.getItem(ALERTS_KEY);
    if (!stored) return [];
    
    return JSON.parse(stored).map((alert: any) => ({
      ...alert,
      createdAt: new Date(alert.createdAt)
    }));
  }

  static checkStockLevels(): Alert[] {
    const inventory = InventoryService.getInventoryWithDetails();
    const settings = this.getNotificationSettings();
    const newAlerts: Alert[] = [];

    inventory.forEach(item => {
      const stockPercentage = (item.quantityAvailable / item.initialStock) * 100;
      
      if (stockPercentage <= settings.thresholds.criticalStock) {
        newAlerts.push(this.createAlert(
          'critical_stock',
          item.ingredientId,
          item.ingredientName || '',
          item.quantityAvailable,
          item.initialStock,
          settings.thresholds.criticalStock,
          `CRITICAL: ${item.ingredientName} is critically low (${stockPercentage.toFixed(1)}%). Immediate restocking required!`,
          'critical'
        ));
      } else if (stockPercentage <= settings.thresholds.lowStock) {
        newAlerts.push(this.createAlert(
          'low_stock',
          item.ingredientId,
          item.ingredientName || '',
          item.quantityAvailable,
          item.initialStock,
          settings.thresholds.lowStock,
          `${item.ingredientName} is running low (${stockPercentage.toFixed(1)}%). Consider restocking soon.`,
          'medium'
        ));
      }
    });

    if (newAlerts.length > 0) {
      this.saveAlerts(newAlerts);
      this.sendNotifications(newAlerts);
    }

    return newAlerts;
  }

  private static createAlert(
    type: Alert['type'],
    ingredientId: number,
    ingredientName: string,
    currentStock: number,
    initialStock: number,
    threshold: number,
    message: string,
    severity: Alert['severity']
  ): Alert {
    return {
      id: this.getNextId(),
      type,
      ingredientId,
      ingredientName,
      currentStock,
      initialStock,
      threshold,
      message,
      severity,
      isRead: false,
      createdAt: new Date(),
      sentToWhatsApp: false
    };
  }

  private static saveAlerts(newAlerts: Alert[]): void {
    const existingAlerts = this.getAllAlerts();
    
    // Remove duplicate alerts for the same ingredient
    const filteredExisting = existingAlerts.filter(existing => 
      !newAlerts.some(newAlert => 
        newAlert.ingredientId === existing.ingredientId && 
        newAlert.type === existing.type &&
        !existing.isRead
      )
    );
    
    const allAlerts = [...filteredExisting, ...newAlerts];
    localStorage.setItem(ALERTS_KEY, JSON.stringify(allAlerts));
  }

  private static async sendNotifications(alerts: Alert[]): Promise<void> {
    const settings = this.getNotificationSettings();
    
    for (const alert of alerts) {
      if (settings.whatsapp.enabled && !alert.sentToWhatsApp) {
        try {
          await this.sendWhatsAppNotification(alert, settings);
          alert.sentToWhatsApp = true;
        } catch (error) {
          console.error('Failed to send WhatsApp notification:', error);
        }
      }
    }
    
    // Update alerts with WhatsApp status
    localStorage.setItem(ALERTS_KEY, JSON.stringify(this.getAllAlerts()));
  }

  private static async sendWhatsAppNotification(alert: Alert, settings: NotificationSettings): Promise<void> {
    // In a real implementation, this would call Twilio API
    // For demo purposes, we'll simulate the API call
    
    const message = `🚨 SmartPantry Alert 🚨\n\n${alert.message}\n\nCurrent Stock: ${alert.currentStock}\nRecommended Action: Restock immediately\n\nTime: ${alert.createdAt.toLocaleString()}`;
    
    // Simulate Twilio API call
    const response = await fetch('/api/send-whatsapp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: settings.whatsapp.toNumber,
        from: settings.whatsapp.fromNumber,
        body: message,
        accountSid: settings.whatsapp.accountSid,
        authToken: settings.whatsapp.authToken
      })
    }).catch(() => {
      // Simulate successful send for demo
      return { ok: true };
    });

    if (!response.ok) {
      throw new Error('Failed to send WhatsApp message');
    }
  }

  static markAsRead(alertId: number): void {
    const alerts = this.getAllAlerts();
    const alert = alerts.find(a => a.id === alertId);
    if (alert) {
      alert.isRead = true;
      localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
    }
  }

  static markAllAsRead(): void {
    const alerts = this.getAllAlerts();
    alerts.forEach(alert => alert.isRead = true);
    localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
  }

  static deleteAlert(alertId: number): void {
    const alerts = this.getAllAlerts();
    const filteredAlerts = alerts.filter(a => a.id !== alertId);
    localStorage.setItem(ALERTS_KEY, JSON.stringify(filteredAlerts));
  }

  static getUnreadCount(): number {
    return this.getAllAlerts().filter(a => !a.isRead).length;
  }
}