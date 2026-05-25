export interface Alert {
  id: number;
  type: 'low_stock' | 'critical_stock' | 'out_of_stock' | 'forecast_warning';
  ingredientId: number;
  ingredientName: string;
  currentStock: number;
  initialStock: number;
  threshold: number;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  isRead: boolean;
  createdAt: Date;
  sentToWhatsApp: boolean;
}

export interface WhatsAppConfig {
  accountSid: string;
  authToken: string;
  fromNumber: string;
  toNumber: string;
  enabled: boolean;
}

export interface NotificationSettings {
  whatsapp: WhatsAppConfig;
  email: {
    enabled: boolean;
    recipients: string[];
  };
  dashboard: {
    enabled: boolean;
    showPopups: boolean;
  };
  thresholds: {
    lowStock: number;
    criticalStock: number;
  };
}