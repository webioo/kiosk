export class KioskPage {
  constructor(page) {
    this.page = page;
    this.startButton = page.getByRole('button', { name: 'START शुरू करें' });
    this.submitButton = page.getByRole('button', { name: 'SUBMIT • जमा करें' });
    this.nameInput = page.getByRole('heading', { name: 'कृपया अपना नाम बताएं' });
  }

  async goto() {
    await this.page.goto('/kiosk');
  }

  async mockVoiceAndCamera() {
    await this.page.addInitScript(() => {
      // Mock SpeechSynthesis
      const mockSpeechSynthesis = {
        speak: (utterance) => {
          setTimeout(() => {
            if (utterance.onend) {
              utterance.onend({ type: 'end', utterance });
            }
          }, 50);
        },
        cancel: () => {},
        pause: () => {},
        resume: () => {},
        getVoices: () => [],
        speaking: false,
        pending: false,
        paused: false
      };

      Object.defineProperty(window, 'speechSynthesis', {
        value: mockSpeechSynthesis,
        configurable: true
      });

      window.SpeechSynthesisUtterance = function SpeechSynthesisUtterance(text) {
        this.text = text;
        this.lang = 'hi-IN';
        this.volume = 1;
        this.rate = 1;
        this.pitch = 1;
        this.onstart = null;
        this.onend = null;
        this.onerror = null;
        this.onpause = null;
        this.onresume = null;
        this.onmark = null;
        this.onboundary = null;
      };

      // Mock SpeechRecognition
      const MockRecognition = function() {
        this.lang = 'hi-IN';
        this.continuous = false;
        this.interimResults = false;
        this.maxAlternatives = 1;
        this.onresult = null;
        this.onerror = null;
        this.onend = null;
        this.onstart = null;
      };

      MockRecognition.prototype.start = function() {
        if (this.onstart) this.onstart();
        setTimeout(() => {
          if (this.onresult) {
            this.onresult({
              results: [[{ transcript: window.__MOCK_TRANSCRIPT || 'Test' }]]
            });
          }
          if (this.onend) this.onend();
        }, 200);
      };

      MockRecognition.prototype.stop = function() {};
      MockRecognition.prototype.abort = function() {};

      window.SpeechRecognition = MockRecognition;
      window.webkitSpeechRecognition = MockRecognition;

      // Mock Camera
      navigator.mediaDevices.getUserMedia = async () => {
        const stream = new MediaStream();
        // Mock getTracks to avoid errors when stopping
        stream.getTracks = () => [{ stop: () => {}, enabled: true }];
        return stream;
      };
    });
  }

  async setTranscript(text) {
    await this.page.evaluate((t) => { window.__MOCK_TRANSCRIPT = t; }, text);
  }

  async submitComplaint(name, issue, address) {
    await this.setTranscript(name);
    await this.startButton.click();
    
    await this.page.waitForSelector('text=Step 2 of 3');
    await this.setTranscript(issue);
    
    await this.page.waitForSelector('text=Step 3 of 3');
    await this.setTranscript(address);
    
    await this.page.waitForSelector('text=Review Your Complaint');
    await this.submitButton.click();
    
    // Wait for reset to step 0
    await this.startButton.waitFor({ state: 'visible', timeout: 10000 });
  }
}
