let currentUtterance = null;

// Voice Synthesis - Text to Speech (Hindi)
export const speakHindi = (text, hindiText, isQuiet = false) => {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      console.warn('📢 Speech synthesis not supported');
      resolve();
      return;
    }

    // Function to actually speak
    const performSpeak = () => {
      try {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();
        
        // Small delay after cancel to let the engine clear
        setTimeout(() => {
          const utterance = new SpeechSynthesisUtterance(hindiText || text);
          currentUtterance = utterance; // Keep reference to prevent GC
          
          utterance.lang = 'hi-IN';
          utterance.rate = 0.9;
          utterance.pitch = 1.0;
          utterance.volume = isQuiet ? 0.01 : 1.0;

          const voices = window.speechSynthesis.getVoices();
          console.log('📢 Available voices count:', voices.length);
          
          // Improved Voice Selection
          let selectedVoice = null;
          
          // 1. Try for Google Hindi
          selectedVoice = voices.find(v => v.name.includes('Google') && v.lang.startsWith('hi'));
          
          // 2. Any Hindi voice
          if (!selectedVoice) {
            selectedVoice = voices.find(v => v.lang.startsWith('hi'));
          }
          
          // 3. Any India voice
          if (!selectedVoice) {
            selectedVoice = voices.find(v => v.lang.includes('IN'));
          }
          
          // 4. Default to first available if desperate
          if (!selectedVoice && voices.length > 0) {
            selectedVoice = voices[0];
          }

          if (selectedVoice) {
            utterance.voice = selectedVoice;
            console.log('📢 Speaking with voice:', selectedVoice.name);
          }

          const timeout = setTimeout(() => {
            console.log('📢 Speech timeout');
            resolve();
          }, 15000);

          utterance.onstart = () => {
            console.log('📢 Speech started');
          };

          utterance.onend = () => {
            console.log('📢 Speech ended');
            clearTimeout(timeout);
            currentUtterance = null;
            resolve();
          };

          utterance.onerror = (event) => {
            console.error('📢 Speech error:', event.error);
            clearTimeout(timeout);
            currentUtterance = null;
            resolve(); // Resolve anyway to not break the flow
          };

          window.speechSynthesis.speak(utterance);
          
          // Chrome "kick"
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }
        }, 200); // Slightly longer delay
      } catch (err) {
        console.error('📢 Speak error:', err);
        resolve();
      }
    };

    // Chrome requires getVoices() to be called
    window.speechSynthesis.getVoices();

    if (window.speechSynthesis.getVoices().length > 0) {
      performSpeak();
    } else {
      const voicesChanged = () => {
        window.speechSynthesis.removeEventListener('voiceschanged', voicesChanged);
        performSpeak();
      };
      window.speechSynthesis.addEventListener('voiceschanged', voicesChanged);
      
      // Fallback if event never fires
      setTimeout(() => {
        performSpeak();
      }, 1000);
    }
  });
};

// Voice Recognition - Speech to Text (Hindi)
export const listenHindi = () => {
  return new Promise((resolve, reject) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      reject(new Error('Speech recognition not supported'));
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'hi-IN';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      clearTimeout(endTimeout);
      const transcript = event.results[0][0].transcript;
      resolve(transcript);
    };

    recognition.onerror = (event) => {
      clearTimeout(endTimeout);
      reject(new Error(event.error));
    };

    let endTimeout;
    recognition.onend = () => {
      // If no result was captured, reject after a short delay
      endTimeout = setTimeout(() => {
        reject(new Error('No speech detected'));
      }, 500);
    };

    recognition.start();
  });
};

// Check browser support
export const checkVoiceSupport = () => {
  const hasSpeechSynthesis = 'speechSynthesis' in window;
  const hasSpeechRecognition = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;

  return {
    supported: hasSpeechSynthesis && hasSpeechRecognition,
    synthesis: hasSpeechSynthesis,
    recognition: hasSpeechRecognition
  };
};

// Stop any ongoing speech
export const stopSpeaking = () => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};
