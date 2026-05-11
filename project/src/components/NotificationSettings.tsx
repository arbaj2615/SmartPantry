import React, { useState, useEffect } from 'react';
import { Settings, MessageSquare, Mail, Monitor, Save } from 'lucide-react';
import { NotificationSettings as NotificationSettingsType } from '../types/alerts';
import { AlertService } from '../services/alertService';

interface NotificationSettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationSettings: React.FC<NotificationSettingsProps> = ({ isOpen, onClose }) => {
  const [settings, setSettings] = useState<NotificationSettingsType>(AlertService.getNotificationSettings());
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSettings(AlertService.getNotificationSettings());
    }
  }, [isOpen]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      AlertService.updateNotificationSettings(settings);
      setTimeout(() => {
        setIsSaving(false);
        onClose();
      }, 1000);
    } catch (error) {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Settings className="w-6 h-6 text-orange-600" />
              <h2 className="text-xl font-semibold text-gray-800">Notification Settings</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Stock Thresholds */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-medium text-gray-800 mb-4">Stock Alert Thresholds</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Low Stock Threshold (%)
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={settings.thresholds.lowStock}
                  onChange={(e) => setSettings({
                    ...settings,
                    thresholds: { ...settings.thresholds, lowStock: parseInt(e.target.value) }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Critical Stock Threshold (%)
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={settings.thresholds.criticalStock}
                  onChange={(e) => setSettings({
                    ...settings,
                    thresholds: { ...settings.thresholds, criticalStock: parseInt(e.target.value) }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>

          {/* WhatsApp Settings */}
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-4">
              <MessageSquare className="w-5 h-5 text-green-600" />
              <h3 className="font-medium text-gray-800">WhatsApp Notifications</h3>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.whatsapp.enabled}
                  onChange={(e) => setSettings({
                    ...settings,
                    whatsapp: { ...settings.whatsapp, enabled: e.target.checked }
                  })}
                  className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                <span className="ml-2 text-sm text-gray-700">Enable</span>
              </label>
            </div>
            
            {settings.whatsapp.enabled && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Twilio Account SID
                  </label>
                  <input
                    type="text"
                    value={settings.whatsapp.accountSid}
                    onChange={(e) => setSettings({
                      ...settings,
                      whatsapp: { ...settings.whatsapp, accountSid: e.target.value }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                    placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Auth Token
                  </label>
                  <input
                    type="password"
                    value={settings.whatsapp.authToken}
                    onChange={(e) => setSettings({
                      ...settings,
                      whatsapp: { ...settings.whatsapp, authToken: e.target.value }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                    placeholder="Your Twilio Auth Token"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      From Number
                    </label>
                    <input
                      type="tel"
                      value={settings.whatsapp.fromNumber}
                      onChange={(e) => setSettings({
                        ...settings,
                        whatsapp: { ...settings.whatsapp, fromNumber: e.target.value }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      placeholder="whatsapp:+1234567890"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      To Number
                    </label>
                    <input
                      type="tel"
                      value={settings.whatsapp.toNumber}
                      onChange={(e) => setSettings({
                        ...settings,
                        whatsapp: { ...settings.whatsapp, toNumber: e.target.value }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      placeholder="whatsapp:+1234567890"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Dashboard Settings */}
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-4">
              <Monitor className="w-5 h-5 text-blue-600" />
              <h3 className="font-medium text-gray-800">Dashboard Notifications</h3>
            </div>
            
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.dashboard.enabled}
                  onChange={(e) => setSettings({
                    ...settings,
                    dashboard: { ...settings.dashboard, enabled: e.target.checked }
                  })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Show alerts on dashboard</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.dashboard.showPopups}
                  onChange={(e) => setSettings({
                    ...settings,
                    dashboard: { ...settings.dashboard, showPopups: e.target.checked }
                  })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Show popup notifications</span>
              </label>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200">
          <div className="flex gap-3 justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};