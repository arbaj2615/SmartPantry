import React, { useState } from 'react';
import { Mic, MicOff, Volume2, CheckCircle, AlertCircle } from 'lucide-react';
import { VoiceService } from '../services/voiceService';
import { DishService } from '../services/dishService';
import { toast } from 'react-toastify';

interface VoiceCommandSalesProps {
  onSaleAdded: (dishId: number, quantity: number) => void;
}

export const VoiceCommandSales: React.FC<VoiceCommandSalesProps> = ({ onSaleAdded }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lastCommand, setLastCommand] = useState<{ dish: string; quantity: number } | null>(null);
  const [stopRecognition, setStopRecognition] = useState<(() => void) | null>(null);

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
    const dishes = DishService.getAllDishes();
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

    // Confirm the command
    setLastCommand({
      dish: matchedDish.dishName,
      quantity: command.quantity
    });

    // Add the sale
    onSaleAdded(matchedDish.dishId, command.quantity);
    
    // Success feedback
    toast.success(`Added ${command.quantity} ${matchedDish.dishName} to sales!`);
    
    // Optional: Speak confirmation
    VoiceService.generateSpeech(`Added ${command.quantity} ${matchedDish.dishName} to sales`);
  };

  return (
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
  );
};