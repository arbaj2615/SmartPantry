import React, { useState, useEffect } from 'react';
import { ShoppingCart, Save, Mic, MicOff, Volume2, CheckCircle, AlertCircle } from 'lucide-react';
import { SalesFormData } from '../types/mapping';
import { DishService } from '../services/dishService';
import { VoiceService } from '../services/voiceService';
import { toast } from 'react-toastify';

interface SalesFormProps {
  onSubmit: (date: string, dishId: number, quantitySold: number) => void;
  editingSale?: any;
}

export const SalesForm: React.FC<SalesFormProps> = ({ onSubmit, editingSale }) => {
  const [formData, setFormData] = useState<SalesFormData>({
    date: new Date().toISOString().split('T')[0],
    dishId: '',
    quantitySold: ''
  });
  const [errors, setErrors] = useState<Partial<SalesFormData>>({});
  const [dishes] = useState(() => DishService.getAllDishes());
  const [showVoiceCommands, setShowVoiceCommands] = useState(false);
  
  // Voice command states
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lastCommand, setLastCommand] = useState<{ dish: string; quantity: number } | null>(null);
  const [stopRecognition, setStopRecognition] = useState<(() => void) | null>(null);

  useEffect(() => {
    if (editingSale) {
      setFormData({
        date: editingSale.date,
        dishId: editingSale.dishId.toString(),
        quantitySold: editingSale.quantitySold.toString()
      });
    }
  }, [editingSale]);

  const validateForm = (): boolean => {
    const newErrors: Partial<SalesFormData> = {};
    
    if (!formData.date) {
      newErrors.date = 'Date is required';
    }
    
    if (!formData.dishId) {
      newErrors.dishId = 'Please select a dish';
    }
    
    if (!formData.quantitySold.trim()) {
      newErrors.quantitySold = 'Quantity sold is required';
    } else {
      const quantity = parseInt(formData.quantitySold);
      if (isNaN(quantity) || quantity <= 0) {
        newErrors.quantitySold = 'Quantity must be a positive number';
      } else if (quantity > 1000) {
        newErrors.quantitySold = 'Quantity must be less than 1,000';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData.date, parseInt(formData.dishId), parseInt(formData.quantitySold));
      if (!editingSale) {
        setFormData({
          date: new Date().toISOString().split('T')[0],
          dishId: '',
          quantitySold: ''
        });
      }
      setErrors({});
    }
  };

  // Voice command functions
  const startListening = () => {
    if (isListening) {
      // Stop current recognition
      if (stopRecognition) {
        stopRecognition();
      }
      setIsListening(false);
      setStopRecognition(null);
      return;
    }

    setIsListening(true);
    setTranscript('');
    setLastCommand(null);

    const stopFn = VoiceService.startVoiceRecognition(
      (transcript) => {
        setTranscript(transcript);
        processVoiceCommand(transcript);
        setIsListening(false);
        setStopRecognition(null);
      },
      (error) => {
        console.error('Voice recognition error:', error);
        toast.error('Voice recognition failed. Please try again.');
        setIsListening(false);
        setStopRecognition(null);
      }
    );

    setStopRecognition(() => stopFn);

    // Auto-stop after 10 seconds
    setTimeout(() => {
      if (isListening) {
        stopFn();
        setIsListening(false);
        setStopRecognition(null);
        toast.info('Voice recognition timed out');
      }
    }, 10000);
  };

  const processVoiceCommand = (transcript: string) => {
    const command = VoiceService.parseVoiceCommand(transcript);
    
    if (!command) {
      toast.error('Could not understand the command. Try saying "Add 5 Pizza" or "2 Butter Chicken"');
      return;
    }

    const matchedDish = VoiceService.findBestDishMatch(command.dishName, dishes);
    
    if (!matchedDish) {
      toast.error(`Could not find dish "${command.dishName}". Please check the menu.`);
      return;
    }

    // Set the command for confirmation
    setLastCommand({
      dish: matchedDish.dishName,
      quantity: command.quantity
    });

    // Auto-fill the form with voice command data
    setFormData({
      date: new Date().toISOString().split('T')[0],
      dishId: matchedDish.dishId.toString(),
      quantitySold: command.quantity.toString()
    });
    
    // Auto-submit the form
    onSubmit(new Date().toISOString().split('T')[0], matchedDish.dishId, command.quantity);
    
    // Success feedback
    toast.success(`Added ${command.quantity} ${matchedDish.dishName} to sales!`);
    
    // Optional: Speak confirmation
    VoiceService.generateSpeech(`Added ${command.quantity} ${matchedDish.dishName} to sales`);
    
    // Reset form
    setFormData({
      date: new Date().toISOString().split('T')[0],
      dishId: '',
      quantitySold: ''
    });
  };

  return (
    <div className="space-y-6">
      {/* Manual Sales Form */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-6 h-6 text-green-600" />
            <h2 className="text-xl font-semibold text-gray-800">Record Sales</h2>
          </div>
          
          <button
            type="button"
            onClick={() => setShowVoiceCommands(!showVoiceCommands)}
            className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Mic className="w-4 h-4" />
            Voice Commands
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
              Sale Date
            </label>
            <input
              type="date"
              id="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                errors.date ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
            />
            {errors.date && (
              <p className="mt-1 text-sm text-red-600">{errors.date}</p>
            )}
          </div>

          <div>
            <label htmlFor="dishId" className="block text-sm font-medium text-gray-700 mb-2">
              Select Dish
            </label>
            <select
              id="dishId"
              value={formData.dishId}
              onChange={(e) => setFormData({ ...formData, dishId: e.target.value })}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                errors.dishId ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
            >
              <option value="">Choose a dish...</option>
              {dishes.map(dish => (
                <option key={dish.dishId} value={dish.dishId}>
                  {dish.dishName} - ${dish.price.toFixed(2)}
                </option>
              ))}
            </select>
            {errors.dishId && (
              <p className="mt-1 text-sm text-red-600">{errors.dishId}</p>
            )}
          </div>

          <div>
            <label htmlFor="quantitySold" className="block text-sm font-medium text-gray-700 mb-2">
              Quantity Sold
            </label>
            <input
              type="number"
              id="quantitySold"
              min="1"
              max="1000"
              value={formData.quantitySold}
              onChange={(e) => setFormData({ ...formData, quantitySold: e.target.value })}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                errors.quantitySold ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="Enter number of dishes sold"
            />
            {errors.quantitySold && (
              <p className="mt-1 text-sm text-red-600">{errors.quantitySold}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 focus:ring-4 focus:ring-green-200 transition-all"
          >
            <Save className="w-4 h-4" />
            {editingSale ? 'Update Sale' : 'Record Sale'}
          </button>
        </form>
      </div>

      {/* Voice Commands Section */}
      {showVoiceCommands && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <Volume2 className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Voice Commands</h3>
              <p className="text-sm text-gray-600">Say "Add 5 Pizza" or "2 Butter Chicken"</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Voice Button */}
            <button
              onClick={startListening}
              className={`w-full flex items-center justify-center gap-3 px-6 py-4 rounded-lg font-medium transition-all ${
                isListening
                  ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-5 h-5" />
                  Stop Listening
                </>
              ) : (
                <>
                  <Mic className="w-5 h-5" />
                  Start Voice Command
                </>
              )}
            </button>

            {/* Status Display */}
            {isListening && (
              <div className="bg-white rounded-lg p-4 border border-green-200">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-gray-700">Listening... Speak now</span>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Say something like "Add 3 Margherita Pizza" or "5 Caesar Salad"
                </p>
              </div>
            )}

            {/* Transcript Display */}
            {transcript && (
              <div className="bg-white rounded-lg p-4 border border-blue-200">
                <div className="flex items-start gap-3">
                  <Volume2 className="w-4 h-4 text-blue-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-700">You said:</p>
                    <p className="text-gray-600 italic">"{transcript}"</p>
                  </div>
                </div>
              </div>
            )}

            {/* Last Command Confirmation */}
            {lastCommand && (
              <div className="bg-white rounded-lg p-4 border border-green-200">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-700">Command executed:</p>
                    <p className="text-green-600 font-medium">
                      Added {lastCommand.quantity} × {lastCommand.dish}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Help Text */}
            <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-blue-700">
                  <p className="font-medium mb-1">Voice Command Examples:</p>
                  <ul className="space-y-1">
                    <li>• "Add 5 Margherita Pizza"</li>
                    <li>• "2 Caesar Salad"</li>
                    <li>• "Add 3 Grilled Salmon"</li>
                    <li>• "10 Pasta Carbonara"</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};