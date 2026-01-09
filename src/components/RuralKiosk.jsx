import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Mic, Check, Camera, RotateCcw } from 'lucide-react';
import { speakHindi, listenHindi, checkVoiceSupport, stopSpeaking } from '../utils/voiceUtils';
import { detectCategory } from '../utils/categoryDetection';

const RuralKiosk = ({ onBack, onSubmitComplaint }) => {
  const [step, setStep] = useState(0); // 0: welcome, 1-3: voice steps, 4: review
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isVoiceReady, setIsVoiceReady] = useState(false);
  const [capturedData, setCapturedData] = useState({
    name: '',
    issue: '',
    address: ''
  });
  const [error, setError] = useState('');
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stream, setStream] = useState(null);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const steps = [
    {
      question: 'Please tell your name',
      questionHindi: 'कृपया अपना नाम बताएं',
      field: 'name'
    },
    {
      question: 'Please describe your problem',
      questionHindi: 'कृपया अपनी समस्या बताएं',
      field: 'issue'
    },
    {
      question: 'Please tell your address',
      questionHindi: 'कृपया अपना पता बताएं',
      field: 'address'
    }
  ];

  useEffect(() => {
    const support = checkVoiceSupport();
    setVoiceSupported(support.supported);

    if (!support.supported) {
      setError('आपका ब्राउज़र वॉइस रिकग्निशन सपोर्ट नहीं करता। कृपया Chrome या Edge का उपयोग करें।');
    }

    // Start webcam when conversation starts
    if (step > 0 && !stream) {
      startWebcam();
    }

    return () => {
      stopSpeaking();
      stopWebcam();
    };
  }, [step]);

  const startWebcam = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 1280, height: 720 },
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing webcam:", err);
    }
  };

  const stopWebcam = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Ensure video has dimensions
      if (video.videoWidth === 0 || video.videoHeight === 0) {
        console.warn('Video not ready for capture');
        return null;
      }

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg', 0.8);
    }
    return null;
  };

  const startVoiceFlow = async () => {
    if (!voiceSupported) return;
    
    // Unlock speech synthesis on user gesture with a real utterance
    if (!isVoiceReady) {
      console.log('📢 Unlocking voice engine...');
      await speakHindi('Voice Activated', 'आवाज सक्रिय', true);
      setIsVoiceReady(true);
    }

    setStep(1);
    await askQuestion(0);
  };

  const askQuestion = async (stepIndex) => {
    try {
      setIsSpeaking(true);
      setError('');
      try {
        await speakHindi(
          steps[stepIndex].question,
          steps[stepIndex].questionHindi
        );
      } catch (speechErr) {
        console.warn('Speech synthesis failed, continuing to listening:', speechErr);
        // Continue even if speaking fails
      }
      setIsSpeaking(false);

      // Start listening after speaking
      setTimeout(() => {
        startListening(stepIndex);
      }, 500);
    } catch (err) {
      setIsSpeaking(false);
      setError('Voice error occurred. Please try again.');
      console.error('Speech error:', err);
    }
  };

  const startListening = async (stepIndex) => {
    try {
      setIsListening(true);
      setError('');

      const transcript = await listenHindi();
      setIsListening(false);

      if (transcript) {
        // Save captured data
        const field = steps[stepIndex].field;
        setCapturedData(prev => ({
          ...prev,
          [field]: transcript
        }));

        // Move to next step
        if (stepIndex < 2) {
          setStep(stepIndex + 2);
          await askQuestion(stepIndex + 1);
        } else {
          // All steps completed
          setStep(4);
        }
      }
    } catch (err) {
      setIsListening(false);
      setError('Could not capture voice. Click to retry.');
      console.error('Recognition error:', err);
    }
  };

  const retryCurrentStep = () => {
    const currentStepIndex = step - 1;
    if (currentStepIndex >= 0 && currentStepIndex < 3) {
      askQuestion(currentStepIndex);
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    // Detect category and create complaint
    const detection = await detectCategory(capturedData.issue, capturedData.address);
    const photoData = capturePhoto();

    const newComplaint = {
      title: capturedData.issue.substring(0, 50) + (capturedData.issue.length > 50 ? '...' : ''),
      category: detection.category,
      status: 'pending',
      user: capturedData.name,
      location: capturedData.address,
      timestamp: new Date().toISOString(),
      priority: detection.priority,
      assignedTo: detection.dept,
      synced: true,
      remarks: [],
      categoryChangeRequest: null,
      photo: photoData || 'captured'
    };

    onSubmitComplaint(newComplaint);

    // Show success message
    speakHindi('Thank you! Your complaint has been registered', 'धन्यवाद! आपकी शिकायत दर्ज की गई है');

    // Reset after 4 seconds to allow voice to finish
    setTimeout(() => {
      setCapturedData({ name: '', issue: '', address: '' });
      setStep(0);
      setIsSubmitting(false);
    }, 4000);
  };

  const restart = () => {
    stopSpeaking();
    setCapturedData({ name: '', issue: '', address: '' });
    setStep(0);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center p-6 font-sans overflow-hidden relative">
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-emerald-500/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-500/10 rounded-full blur-[120px]"></div>
      </div>

      {/* Camera Preview */}
      <div className={`fixed transition-all duration-700 z-50 ${
        step > 0 && step < 4 
          ? 'bottom-8 right-8 w-64 h-48 opacity-100 scale-100' 
          : 'opacity-0 scale-90 pointer-events-none'
      }`}>
        <div className="relative group w-full h-full rounded-3xl overflow-hidden border-4 border-white/10 shadow-2xl">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className="w-full h-full object-cover grayscale-[0.2]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          <div className="absolute bottom-4 left-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
            <span className="text-[10px] font-bold text-white uppercase tracking-widest">Live Monitoring</span>
          </div>
        </div>
      </div>

      {step === 0 && (
        <div className="max-w-5xl w-full relative z-10">
          <button
            onClick={onBack}
            className="absolute top-0 left-0 group flex items-center gap-3 text-slate-400 hover:text-white transition-colors"
          >
            <div className="bg-slate-800 p-2 rounded-xl group-hover:bg-slate-700">
              <ArrowLeft size={20} />
            </div>
            <span className="font-bold text-sm tracking-widest uppercase">Back to Portal</span>
          </button>

          <div className="text-center mt-20 mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-[0.2em] mb-8">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
              Voice-Enabled Terminal
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-white mb-6 tracking-tight">
              Rural <span className="text-emerald-400">Kiosk</span>
            </h1>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-400 mb-8 font-hindi">
              ग्रामीण किओस्क आवाज प्रणाली
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {[
              { icon: '👤', title: 'Identity', hindi: 'पहचान', desc: 'Tell us your name', hDesc: 'अपना नाम बताएं' },
              { icon: '🗣️', title: 'Problem', hindi: 'समस्या', desc: 'Describe the issue', hDesc: 'समस्या का वर्णन करें' },
              { icon: '📍', title: 'Location', hindi: 'स्थान', desc: 'Tell your address', hDesc: 'अपना पता बताएं' }
            ].map((s, idx) => (
              <div key={idx} className="bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-[2rem] p-8 hover:bg-slate-800/50 transition-colors">
                <div className="text-5xl mb-6">{s.icon}</div>
                <h3 className="text-xl font-bold text-white mb-1">{s.title}</h3>
                <p className="text-emerald-400 font-hindi mb-4">{s.hindi}</p>
                <p className="text-slate-400 text-sm mb-1">{s.desc}</p>
                <p className="text-slate-500 text-xs font-hindi">{s.hDesc}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center">
            {voiceSupported ? (
              <button
                onClick={startVoiceFlow}
                className="group relative bg-emerald-500 hover:bg-emerald-400 text-white px-16 py-8 rounded-[2.5rem] text-4xl font-black shadow-[0_20px_50px_rgba(16,185,129,0.3)] transition-all active:scale-95 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                <div className="flex items-center gap-6">
                  <Mic size={48} className="group-hover:scale-110 transition-transform" />
                  <div className="text-left">
                    <div className="leading-none mb-1">START</div>
                    <div className="text-xl font-hindi opacity-80 leading-none">शुरू करें</div>
                  </div>
                </div>
              </button>
            ) : (
              <div className="bg-rose-500/20 border border-rose-500/50 text-rose-400 px-12 py-6 rounded-3xl text-xl font-bold backdrop-blur-xl">
                {error}
              </div>
            )}
            
            <p className="text-slate-500 font-bold mt-12 tracking-widest uppercase text-xs">
              Press Start and Speak Clearly • बटन दबाएं और स्पष्ट बोलें
            </p>
          </div>
        </div>
      )}

      {step >= 1 && step <= 3 && (
        <div className="max-w-4xl w-full relative z-10">
          <div className="mb-12">
            <div className="flex justify-between items-end mb-4">
              <div>
                <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest block mb-2">Step {step} of 3</span>
                <h3 className="text-white text-3xl font-black uppercase">Process Active</h3>
              </div>
              <div className="text-right">
                <span className="text-slate-500 text-xs font-bold uppercase tracking-widest block mb-2">Progress</span>
                <span className="text-white text-3xl font-black">{Math.round((step / 3) * 100)}%</span>
              </div>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 to-blue-500 h-full rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${(step / 3) * 100}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-2xl border border-white/5 rounded-[3rem] p-16 text-center relative overflow-hidden">
            {/* Ambient Pulse Effect */}
            {(isListening || isSpeaking) && (
              <div className={`absolute inset-0 opacity-20 pointer-events-none transition-colors duration-500 ${isListening ? 'bg-rose-500' : 'bg-emerald-500'}`}></div>
            )}

            <h2 className="text-5xl md:text-6xl font-black text-white mb-6 font-hindi leading-tight">
              {steps[step - 1].questionHindi}
            </h2>
            <p className="text-2xl text-slate-400 mb-16 tracking-wide">
              {steps[step - 1].question}
            </p>

            <div className="min-h-[200px] flex flex-col items-center justify-center">
              {isSpeaking && (
                <div className="flex flex-col items-center gap-8">
                  <div className="flex items-end gap-1.5 h-16">
                    {[...Array(12)].map((_, i) => (
                      <div
                        key={i}
                        className="w-1.5 bg-emerald-500 rounded-full animate-sound-wave"
                        style={{ 
                          height: '20%',
                          animationDelay: `${i * 0.1}s`,
                          animationDuration: '0.8s'
                        }}
                      />
                    ))}
                  </div>
                  <div className="bg-emerald-500/10 px-6 py-2 rounded-full border border-emerald-500/20">
                    <span className="text-emerald-400 text-sm font-bold uppercase tracking-[0.3em]">AI Speaking...</span>
                  </div>
                </div>
              )}

              {isListening && (
                <div className="flex flex-col items-center gap-10">
                  <div className="relative">
                    <div className="absolute inset-0 bg-rose-500 rounded-full animate-ping opacity-20"></div>
                    <div className="relative bg-rose-500 p-8 rounded-full shadow-[0_0_50px_rgba(244,63,94,0.5)]">
                      <Mic size={64} className="text-white animate-pulse" />
                    </div>
                  </div>
                  <div className="bg-rose-500/10 px-8 py-3 rounded-full border border-rose-500/20">
                    <span className="text-rose-400 text-xl font-bold uppercase tracking-[0.2em] animate-pulse">Listening...</span>
                  </div>
                </div>
              )}

              {!isSpeaking && !isListening && capturedData[steps[step - 1].field] && (
                <div className="flex flex-col items-center gap-6 animate-in zoom-in duration-500">
                  <div className="bg-emerald-500 p-6 rounded-full shadow-[0_0_40px_rgba(16,185,129,0.3)]">
                    <Check size={48} className="text-white" />
                  </div>
                  <p className="text-emerald-400 text-2xl font-black uppercase tracking-widest">Information Captured</p>
                </div>
              )}

              {error && !isListening && !isSpeaking && (
                <div className="flex flex-col items-center gap-8">
                  <p className="text-rose-400 text-xl font-medium">{error}</p>
                  <button
                    onClick={retryCurrentStep}
                    className="bg-white text-slate-900 px-10 py-4 rounded-2xl text-xl font-black hover:bg-slate-100 transition-all active:scale-95 flex items-center gap-3"
                  >
                    <RotateCcw size={24} />
                    RETRY
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-12 flex justify-between items-center">
            <button
              onClick={restart}
              className="group flex items-center gap-3 text-slate-500 hover:text-white transition-colors"
            >
              <RotateCcw size={20} className="group-hover:rotate-[-45deg] transition-transform" />
              <span className="font-bold text-xs uppercase tracking-widest">Restart Session</span>
            </button>
            <div className="flex gap-2">
              {[1, 2, 3].map(i => (
                <div key={i} className={`w-2 h-2 rounded-full transition-colors duration-500 ${i <= step ? 'bg-emerald-500' : 'bg-slate-800'}`}></div>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="max-w-4xl w-full">
          <h1 className="text-5xl font-bold text-white text-center mb-8">
            Review Your Complaint
          </h1>
          <h2 className="text-4xl font-semibold text-white/90 text-center mb-12">
            अपनी शिकायत की समीक्षा करें
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-8 shadow-2xl">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="text-5xl">👤</div>
                  <div>
                    <div className="text-gray-600 text-xl">Name • नाम</div>
                    <div className="text-3xl font-bold text-gray-900">{capturedData.name}</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-2xl">
                <div className="flex items-start space-x-4 mb-4">
                  <div className="text-5xl">🗣️</div>
                  <div>
                    <div className="text-gray-600 text-xl">Problem • समस्या</div>
                    <div className="text-2xl font-bold text-gray-900">{capturedData.issue}</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-2xl">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="text-5xl">📍</div>
                  <div>
                    <div className="text-gray-600 text-xl">Address • पता</div>
                    <div className="text-3xl font-bold text-gray-900">{capturedData.address}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white/20 backdrop-blur-md rounded-2xl p-8 border-2 border-white flex flex-col items-center justify-center text-center">
              <div className="w-full aspect-video bg-black rounded-xl mb-4 overflow-hidden border-4 border-white/50 shadow-2xl relative">
                <video 
                  autoPlay 
                  playsInline 
                  muted 
                  ref={(el) => {
                    if (el) {
                      if (stream) el.srcObject = stream;
                      videoRef.current = el;
                    }
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold animate-pulse flex items-center space-x-2">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                  <span>LIVE</span>
                </div>
              </div>
              <Camera size={48} className="text-white mb-2" />
              <div className="text-white">
                <div className="text-2xl font-bold">Auto-Capture Active</div>
                <div className="text-lg opacity-80 text-white/90">
                  A photo will be captured upon submission
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center space-x-6">
            <button
              onClick={restart}
              disabled={isSubmitting}
              className="bg-white/20 text-white px-12 py-6 rounded-full text-3xl font-bold hover:bg-white/30 transition-all border-2 border-white disabled:opacity-50"
            >
              RESTART • फिर से
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`bg-white text-green-600 px-12 py-6 rounded-full text-3xl font-bold shadow-2xl transform transition-all flex items-center space-x-4 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
            >
              {isSubmitting ? (
                <div className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Check size={40} />
              )}
              <span>{isSubmitting ? 'SUBMITTING...' : 'SUBMIT • जमा करें'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RuralKiosk;
