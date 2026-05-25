export class VoiceService {
  private static readonly ELEVENLABS_API_KEY = ''; // Removed invalid API key
  private static readonly ELEVENLABS_VOICE_ID = '1zUSi8LeHs9M2mV8X6YS';
  private static readonly ELEVENLABS_API_URL = 'https://api.elevenlabs.io/v1/text-to-speech';

  static async generateSpeech(text: string): Promise<void> {
    if (!this.ELEVENLABS_API_KEY) {
      console.warn('ElevenLabs API key not found, falling back to browser TTS');
      this.fallbackToWebSpeech(text);
      return;
    }

    try {
      const response = await fetch(`${this.ELEVENLABS_API_URL}/${this.ELEVENLABS_VOICE_ID}`, {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': this.sk_708e3e9d8f39a24bbbca360d8868e73349b78d01101ede42 
        },
        body: JSON.stringify({
          text: text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5,
            style: 0.0,
            use_speaker_boost: true
          }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`ElevenLabs API error: ${response.status} - ${errorText}`);
        
        // If API fails, fallback to browser TTS
        this.fallbackToWebSpeech(text);
        return;
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      // Play the audio immediately
      await this.playAudio(audioUrl);
      
    } catch (error) {
      console.error('Error generating speech:', error);
      // Fallback to browser TTS
      this.fallbackToWebSpeech(text);
    }
  }

  private static fallbackToWebSpeech(text: string): void {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      // Wait for voices to load if they haven't already
      const setVoiceAndSpeak = () => {
        const voices = speechSynthesis.getVoices();
        
        // Try to find a female voice
        const femaleVoice = voices.find(voice => 
          voice.name.toLowerCase().includes('female') || 
          voice.name.toLowerCase().includes('woman') ||
          voice.name.toLowerCase().includes('samantha') ||
          voice.name.toLowerCase().includes('karen') ||
          voice.name.toLowerCase().includes('zira') ||
          voice.name.toLowerCase().includes('susan') ||
          voice.name.toLowerCase().includes('victoria')
        );
        
        if (femaleVoice) {
          utterance.voice = femaleVoice;
        } else {
          // Fallback to any English voice
          const englishVoice = voices.find(voice => 
            voice.lang.startsWith('en')
          );
          if (englishVoice) {
            utterance.voice = englishVoice;
          }
        }

        speechSynthesis.speak(utterance);
      };

      // Check if voices are already loaded
      if (speechSynthesis.getVoices().length > 0) {
        setVoiceAndSpeak();
      } else {
        // Wait for voices to load
        speechSynthesis.addEventListener('voiceschanged', setVoiceAndSpeak, { once: true });
      }
    } else {
      console.error('Speech synthesis not supported');
      throw new Error('Speech synthesis not supported in this browser');
    }
  }

  static async playAudio(audioUrl: string): Promise<void> {
    if (!audioUrl) return;
    
    try {
      const audio = new Audio(audioUrl);
      audio.volume = 0.8;
      
      return new Promise((resolve, reject) => {
        audio.addEventListener('ended', () => {
          URL.revokeObjectURL(audioUrl);
          resolve();
        });
        
        audio.addEventListener('error', (e) => {
          URL.revokeObjectURL(audioUrl);
          reject(e);
        });
        
        audio.play().catch(reject);
      });
    } catch (error) {
      console.error('Error playing audio:', error);
      URL.revokeObjectURL(audioUrl);
    }
  }

  // Voice recognition for sales commands
  static startVoiceRecognition(
    onResult: (transcript: string) => void,
    onError: (error: string) => void
  ): () => void {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      onError('Speech recognition not supported in this browser');
      return () => {};
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
    };

    recognition.onerror = (event) => {
      onError(`Speech recognition error: ${event.error}`);
    };

    recognition.onend = () => {
      // Recognition ended
    };

    try {
      recognition.start();
    } catch (error) {
      onError(`Failed to start speech recognition: ${error}`);
    }

    // Return stop function
    return () => {
      try {
        recognition.stop();
      } catch (error) {
        console.warn('Error stopping recognition:', error);
      }
    };
  }

  static parseVoiceCommand(transcript: string): { dishName: string; quantity: number } | null {
    const text = transcript.toLowerCase().trim();
    
    // Common patterns for voice commands
    const patterns = [
      /add (\d+) (.+)/,           // "add 5 pizza"
      /(\d+) (.+)/,               // "5 pizza"
      /add (.+) (\d+)/,           // "add pizza 5"
      /(.+) (\d+)/                // "pizza 5"
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        let quantity: number;
        let dishName: string;

        if (pattern.source.includes('add \\d+')) {
          // Pattern: "add 5 pizza"
          quantity = parseInt(match[1]);
          dishName = match[2];
        } else if (pattern.source === '(\\d+) (.+)') {
          // Pattern: "5 pizza"
          quantity = parseInt(match[1]);
          dishName = match[2];
        } else {
          // Pattern: "add pizza 5" or "pizza 5"
          dishName = match[1].replace('add ', '');
          quantity = parseInt(match[2]);
        }

        if (!isNaN(quantity) && quantity > 0 && dishName) {
          return { dishName: dishName.trim(), quantity };
        }
      }
    }

    return null;
  }

  static findBestDishMatch(voiceDishName: string, availableDishes: any[]): any | null {
    const searchName = voiceDishName.toLowerCase().trim();
    
    // Exact match first
    let match = availableDishes.find(dish => 
      dish.dishName.toLowerCase() === searchName ||
      dish.name?.toLowerCase() === searchName
    );
    
    if (match) return match;

    // Partial match
    match = availableDishes.find(dish => {
      const dishName = (dish.dishName || dish.name || '').toLowerCase();
      return dishName.includes(searchName) || searchName.includes(dishName);
    });
    
    if (match) return match;

    // Common variations and synonyms
    const variations: Record<string, string[]> = {
      'pizza': ['margherita pizza', 'pizza margherita'],
      'margherita': ['margherita pizza'],
      'salmon': ['grilled salmon'],
      'pasta': ['pasta carbonara', 'carbonara'],
      'carbonara': ['pasta carbonara'],
      'salad': ['caesar salad'],
      'caesar': ['caesar salad'],
      'paneer': ['paneer butter masala', 'butter masala'],
      'butter': ['paneer butter masala', 'butter masala'],
      'masala': ['paneer butter masala', 'butter masala'],
      'chicken': ['butter chicken', 'chicken breast'],
      'grilled': ['grilled salmon']
    };

    for (const [key, variants] of Object.entries(variations)) {
      if (searchName.includes(key)) {
        for (const variant of variants) {
          match = availableDishes.find(dish => 
            (dish.dishName || dish.name || '').toLowerCase().includes(variant)
          );
          if (match) return match;
        }
      }
    }

    // Fuzzy matching for common misspellings
    const fuzzyMatches = availableDishes.filter(dish => {
      const dishName = (dish.dishName || dish.name || '').toLowerCase();
      const words = dishName.split(' ');
      const searchWords = searchName.split(' ');
      
      return searchWords.some(searchWord => 
        words.some(word => 
          word.includes(searchWord) || 
          searchWord.includes(word) ||
          this.levenshteinDistance(word, searchWord) <= 2
        )
      );
    });

    return fuzzyMatches.length > 0 ? fuzzyMatches[0] : null;
  }

  private static levenshteinDistance(str1: string, str2: string): number {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}