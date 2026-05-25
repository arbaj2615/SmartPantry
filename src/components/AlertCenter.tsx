import React, { useState, useEffect } from 'react';
import { Bell, X, Check, AlertTriangle, Settings, MessageSquare } from 'lucide-react';
import { Alert } from '../types/alerts';
import { AlertService } from '../services/alertService';

interface AlertCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AlertCenter: React.FC<AlertCenterProps> = ({ isOpen, onClose }) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'critical'>('unread');

  useEffect(() => {
    if (isOpen) {
      loadAlerts();
    }
  }, [isOpen]);

  const loadAlerts = () => {
    setAlerts(AlertService.getAllAlerts().sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
  };

  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'unread') return !alert.isRead;
    if (filter === 'critical') return alert.severity === 'critical';
    return true;
  });

  const handleMarkAsRead = (alertId: number) => {
    AlertService.markAsRead(alertId);
    loadAlerts();
  };

  const handleMarkAllAsRead = () => {
    AlertService.markAllAsRead();
    loadAlerts();
  };

  const handleDeleteAlert = (alertId: number) => {
    AlertService.deleteAlert(alertId);
    loadAlerts();
  };

  const getSeverityColor = (severity: Alert['severity']) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 border-red-300 text-red-800';
      case 'high': return 'bg-orange-100 border-orange-300 text-orange-800';
      case 'medium': return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'low': return 'bg-blue-100 border-blue-300 text-blue-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getSeverityIcon = (severity: Alert['severity']) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'high': return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      default: return <Bell className="w-5 h-5 text-yellow-600" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-6 h-6 text-orange-600" />
              <h2 className="text-xl font-semibold text-gray-800">Alert Center</h2>
              {alerts.filter(a => !a.isRead).length > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                  {alerts.filter(a => !a.isRead).length}
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Filters */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                filter === 'all' ? 'bg-orange-100 text-orange-700' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              All ({alerts.length})
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                filter === 'unread' ? 'bg-orange-100 text-orange-700' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Unread ({alerts.filter(a => !a.isRead).length})
            </button>
            <button
              onClick={() => setFilter('critical')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                filter === 'critical' ? 'bg-orange-100 text-orange-700' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Critical ({alerts.filter(a => a.severity === 'critical').length})
            </button>
          </div>

          {/* Actions */}
          {alerts.filter(a => !a.isRead).length > 0 && (
            <div className="flex gap-2 mt-4">
              <button
                onClick={handleMarkAllAsRead}
                className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors"
              >
                <Check className="w-4 h-4" />
                Mark All Read
              </button>
            </div>
          )}
        </div>

        {/* Alert List */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredAlerts.length === 0 ? (
            <div className="text-center py-8">
              <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-600 mb-2">No alerts</h3>
              <p className="text-gray-500">
                {filter === 'unread' ? 'All alerts have been read' : 'No alerts to display'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAlerts.map(alert => (
                <div
                  key={alert.id}
                  className={`border rounded-lg p-4 ${getSeverityColor(alert.severity)} ${
                    !alert.isRead ? 'border-l-4' : ''
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      {getSeverityIcon(alert.severity)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{alert.ingredientName}</h4>
                          {alert.sentToWhatsApp && (
                            <MessageSquare className="w-4 h-4 text-green-600" title="Sent via WhatsApp" />
                          )}
                        </div>
                        <p className="text-sm mb-2">{alert.message}</p>
                        <div className="flex items-center gap-4 text-xs">
                          <span>Stock: {alert.currentStock}/{alert.initialStock}</span>
                          <span>{alert.createdAt.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      {!alert.isRead && (
                        <button
                          onClick={() => handleMarkAsRead(alert.id)}
                          className="p-1 hover:bg-white hover:bg-opacity-50 rounded transition-colors"
                          title="Mark as read"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteAlert(alert.id)}
                        className="p-1 hover:bg-white hover:bg-opacity-50 rounded transition-colors"
                        title="Delete alert"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};