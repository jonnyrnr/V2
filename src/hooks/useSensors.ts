import { useState, useEffect, useCallback } from 'react';

export interface SensorData {
  gyro: {
    alpha: number;
    beta: number;
    gamma: number;
  };
  bpm: number;
  proximity: number;
  micLevel: number;
  normalized: {
    gyro: { x: number, y: number, z: number };
    bpm: number;
    proximity: number;
    micLevel: number;
  };
}

export function useSensors() {
  const [data, setData] = useState<SensorData>({
    gyro: { alpha: 0, beta: 0, gamma: 0 },
    bpm: 72,
    proximity: 0,
    micLevel: 0,
    normalized: {
      gyro: { x: 0, y: 0, z: 0 },
      bpm: 0,
      proximity: 0,
      micLevel: 0
    }
  });

  const [isSupported, setIsSupported] = useState({
    gyro: false,
    mic: false,
  });

  // Handle Gyro
  useEffect(() => {
    const handleOrientation = (event: DeviceOrientationEvent) => {
      const alpha = event.alpha || 0;
      const beta = event.beta || 0;
      const gamma = event.gamma || 0;

      // Normalize Gyro (0 to 1)
      // Alpha: 0-360 -> 0-1
      // Beta: -180 to 180 -> 0-1
      // Gamma: -90 to 90 -> 0-1
      const normAlpha = alpha / 360;
      const normBeta = (beta + 180) / 360;
      const normGamma = (gamma + 90) / 180;

      setData(prev => ({
        ...prev,
        gyro: { alpha, beta, gamma },
        normalized: {
          ...prev.normalized,
          gyro: { x: normAlpha, y: normBeta, z: normGamma }
        }
      }));
      if (!isSupported.gyro) setIsSupported(s => ({ ...s, gyro: true }));
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [isSupported.gyro]);

  // Handle Mic (for Sonic Sampling)
  useEffect(() => {
    let audioContext: AudioContext;
    let analyser: AnalyserNode;
    let dataArray: Uint8Array;
    let animationFrame: number;

    const startMic = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioContext = new AudioContext();
        const source = audioContext.createMediaStreamSource(stream);
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        dataArray = new Uint8Array(analyser.frequencyBinCount);
        setIsSupported(s => ({ ...s, mic: true }));

        const updateMic = () => {
          analyser.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
          
          setData(prev => ({ 
            ...prev, 
            micLevel: average,
            normalized: {
              ...prev.normalized,
              micLevel: Math.min(1, average / 255)
            }
          }));
          animationFrame = requestAnimationFrame(updateMic);
        };
        updateMic();
      } catch (err) {
        console.error("Mic access denied", err);
      }
    };

    startMic();
    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      if (audioContext) audioContext.close();
    };
  }, []);

  // Simulate BPM (Heart Rate) based on "Stress" (game state)
  const setBPM = useCallback((newBpm: number) => {
    setData(prev => ({ 
      ...prev, 
      bpm: newBpm,
      normalized: {
        ...prev.normalized,
        bpm: Math.min(1, Math.max(0, (newBpm - 40) / 160)) // Normalize 40-200 BPM to 0-1
      }
    }));
  }, []);

  // Simulate Proximity based on Geolocation or just random noise for now
  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => {
        const newProx = Math.max(0, Math.min(100, prev.proximity + (Math.random() - 0.5) * 10));
        return {
          ...prev,
          proximity: newProx,
          normalized: {
            ...prev.normalized,
            proximity: newProx / 100
          }
        };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Phase 3: Hardware & Wearable Integration (Mock WebSocket)
  useEffect(() => {
    // In a real scenario, this would connect to an ESP32/Arduino via WebSockets or Web Serial API
    console.log("[WEARABLE] Attempting to connect to hardware sensor suite...");
    
    let wsMockInterval: number;
    const connectWearable = () => {
      console.log("[WEARABLE] Connected to Resistance Wearable v1.0");
      
      // Simulate receiving hardware sensor data occasionally overriding local sensors
      wsMockInterval = window.setInterval(() => {
        if (Math.random() > 0.95) {
          console.log("[WEARABLE] Received burst data from external hardware");
          // Simulate a sudden spike in BPM from a wearable heart rate monitor
          setBPM(120 + Math.random() * 40);
        }
      }, 5000);
    };

    // Simulate connection delay
    const timeout = setTimeout(connectWearable, 2000);

    return () => {
      clearTimeout(timeout);
      clearInterval(wsMockInterval);
      console.log("[WEARABLE] Disconnected");
    };
  }, [setBPM]);

  return { data, isSupported, setBPM };
}
