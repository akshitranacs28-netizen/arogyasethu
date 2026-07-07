import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Trash2, Sparkles, Check, Info } from 'lucide-react';

const ScenarioPresets = [
  {
    title: 'Malaria Clinic Outbreak',
    text: 'Today we treated Rajesh, a 45-year-old male presenting with high fever, severe chills, and headache. Rapid Diagnostic Test confirmed Malaria. Prescribed a full course of Artesunate-mefloquine (ACT) and Paracetamol 500mg. We used 8 paracetamol tablets and 5 Malaria RDT kits. We only have 3 RDT kits left in stock; we need to restock immediately.',
  },
  {
    title: 'Maternal Care & Pediatrics',
    text: 'Sunita Sharma, 28 years old and in her third trimester, came in for a routine antenatal checkup. Checked her blood pressure and it was stable. Gave her a 30-day supply of Iron and Folic Acid tablets. Later, 6-year-old Rahul Patel presented with a continuous cough and wheezing. Diagnosed with acute bronchitis. Gave him salbutamol nebulization and prescribed a bottle of Amoxicillin syrup.',
  },
  {
    title: 'General Respiratory Infection',
    text: 'Saw 3 children presenting with high fever, runny nose, and severe chest congestion today. Used 2 bottles of Amoxicillin syrup and 10 paracetamol tablets. General cough syrup supplies are running critically low; please submit a restock order.',
  }
];

export default function AudioRecorder({ onExtractionComplete, apiKey, isMockMode }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState('');
  const [transcript, setTranscript] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [showStatus, setShowStatus] = useState(null); // { type: 'success' | 'error', message: '' }

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const canvasRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  const recognitionRef = useRef(null);

  // Initialize Speech Recognition on Mount
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
          setTranscript((prev) => prev + (prev ? ' ' : '') + finalTranscript);
        }
      };

      rec.onerror = (err) => {
        console.error('Speech recognition error:', err);
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Visualizer Animation Loop
  const drawWaveform = () => {
    if (!analyserRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (!isRecording) return;
      animationFrameRef.current = requestAnimationFrame(draw);
      analyser.getByteTimeDomainData(dataArray);

      // Canvas properties
      const width = canvas.width;
      const height = canvas.height;
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg-page').trim() || '#f4f4f5';
      ctx.fillRect(0, 0, width, height);

      // Line properties
      ctx.lineWidth = 2;
      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#2563eb';
      ctx.beginPath();

      const sliceWidth = width / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * height) / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      ctx.lineTo(width, height / 2);
      ctx.stroke();
    };

    draw();
  };

  // Start Recording
  const startRecording = async () => {
    audioChunksRef.current = [];
    setAudioBlob(null);
    setAudioUrl('');
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((track) => track.stop());
      };

      // Waveform audio analysis
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 254;
      source.connect(analyserRef.current);

      setIsRecording(true);
      mediaRecorderRef.current.start();
      
      // Start Live Speech to Text if supported
      if (recognitionRef.current) {
        recognitionRef.current.start();
      }

      // Draw Wave
      setTimeout(drawWaveform, 100);
    } catch (err) {
      console.error('Failed to get media devices:', err);
      setShowStatus({ type: 'error', message: 'Could not access your microphone. Please check permissions.' });
    }
  };

  // Stop Recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }
  };

  // Clear Audio / Transcript
  const clearRecorder = () => {
    stopRecording();
    setAudioBlob(null);
    setAudioUrl('');
    setTranscript('');
    setShowStatus(null);
  };

  // Trigger Extraction
  const handleExtract = async () => {
    // We prefer using the transcript text. If we have audioBlob and are in non-mock mode, we can send the audio file.
    // However, to ensure maximum reliability and accuracy, sending the clean transcript text is the most robust method.
    const inputPayload = transcript.trim() || audioBlob;
    
    if (!inputPayload) {
      setShowStatus({ type: 'error', message: 'Please record clinical logs, select a scenario preset, or enter summary text.' });
      return;
    }

    setIsExtracting(true);
    setShowStatus(null);
    
    try {
      const { extractStructuredData } = await import('../services/gemini');
      const response = await extractStructuredData(inputPayload, apiKey, isMockMode);
      onExtractionComplete(response);
      setShowStatus({ type: 'success', message: 'Clinical logs and inventory updates successfully parsed!' });
    } catch (error) {
      console.error(error);
      setShowStatus({ 
        type: 'error', 
        message: `Failed to extract data: ${error.message || 'Gemini API Error. Please verify your API Key.'}` 
      });
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className={`card recorder-card ${isRecording ? 'recording' : ''}`} id="audio-recorder-section">
      <div className="recorder-layout">
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Mic className="text-secondary" style={{ width: '1.25rem', height: '1.25rem' }} />
            Capture End-of-Day Speech Summary
          </h2>
          <p className="text-muted" style={{ marginTop: '0.25rem' }}>
            Speak summary of patients seen, diagnoses, and medical supplies used. Live waveform and transcription will render below.
          </p>
        </div>

        {/* Real-time Waveform Canvas */}
        {isRecording && (
          <canvas
            ref={canvasRef}
            className="visualizer-canvas"
            width={800}
            height={60}
          />
        )}

        {/* Live / Editable Transcript Output */}
        <div className="form-group">
          <label className="form-label" htmlFor="speech-transcript-box">
            Summary Transcript (Edit to refine)
          </label>
          <textarea
            id="speech-transcript-box"
            className="transcript-area"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder={
              isRecording 
                ? "Listening... speak into your microphone..." 
                : "Record your voice, select a preset scenario below, or type your clinic log here..."
            }
            disabled={isExtracting}
          />
        </div>

        {/* Audio Playback & Actions */}
        <div className="recorder-controls">
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {!isRecording ? (
              <button
                id="start-record-btn"
                className="btn-primary"
                onClick={startRecording}
                disabled={isExtracting}
                style={{ backgroundColor: 'var(--danger)' }}
              >
                <Mic style={{ width: '1.125rem', height: '1.125rem' }} />
                Record Voice
              </button>
            ) : (
              <button
                id="stop-record-btn"
                className="btn-primary"
                onClick={stopRecording}
                style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-page)' }}
              >
                <Square style={{ width: '1.125rem', height: '1.125rem' }} />
                Stop Recording
                <span className="recording-pulse"></span>
              </button>
            )}

            {audioUrl && !isRecording && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <audio src={audioUrl} controls style={{ height: '36px', maxWidth: '180px' }} />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {(transcript || audioBlob) && (
              <button
                id="clear-record-btn"
                className="btn-secondary"
                onClick={clearRecorder}
                disabled={isExtracting || isRecording}
              >
                <Trash2 style={{ width: '1.125rem', height: '1.125rem' }} />
                Clear
              </button>
            )}

            <button
              id="analyze-summary-btn"
              className="btn-primary"
              onClick={handleExtract}
              disabled={isExtracting || isRecording || (!transcript && !audioBlob)}
            >
              {isExtracting ? (
                <>
                  <div className="animate-pulse" style={{ width: '1rem', height: '1rem', borderRadius: '50%', backgroundColor: 'white' }} />
                  Extracting Logs...
                </>
              ) : (
                <>
                  <Sparkles style={{ width: '1.125rem', height: '1.125rem' }} />
                  AI Process via Gemini
                </>
              )}
            </button>
          </div>
        </div>

        {/* Scenario Presets for Easy Demo */}
        <div style={{ marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
          <p className="text-secondary" style={{ fontSize: '0.75rem', fontWeight: '600', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
            Demonstration Scenario Presets (Quick Speech Simulation)
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {ScenarioPresets.map((preset, index) => (
              <button
                key={index}
                className="btn-secondary"
                style={{ fontSize: '0.75rem', padding: '0.375rem 0.75rem' }}
                onClick={() => {
                  setTranscript(preset.text);
                  setAudioBlob(null);
                  setAudioUrl('');
                  setShowStatus(null);
                }}
                disabled={isRecording || isExtracting}
              >
                {preset.title}
              </button>
            ))}
          </div>
        </div>

        {/* Speech Recognition Browser Status Info */}
        {!speechSupported && !isRecording && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-page)', padding: '0.5rem', borderRadius: 'var(--radius-sm)' }}>
            <Info style={{ width: '1rem', height: '1rem', flexShrink: 0 }} />
            <span>SpeechRecognition API is not native in this browser. You can still type clinic summaries directly or use the quick presets.</span>
          </div>
        )}

        {/* Status notification */}
        {showStatus && (
          <div
            className={`badge ${showStatus.type === 'success' ? 'badge-low' : 'badge-high'}`}
            style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', justifyContent: 'center', boxSizing: 'border-box' }}
          >
            {showStatus.type === 'success' && <Check style={{ width: '1.125rem', height: '1.125rem', marginRight: '0.25rem' }} />}
            {showStatus.message}
          </div>
        )}
      </div>
    </div>
  );
}
