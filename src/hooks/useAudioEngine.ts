import { useEffect, useRef, useState } from 'react';
import * as Tone from 'tone';
import { SensorData } from './useSensors';

// Markov Chain for Procedural "Resistance Folk" Score
const markovChain: Record<string, string[]> = {
  "C4": ["E4", "G4", "F4"],
  "D4": ["F4", "A4", "G4"],
  "E4": ["G4", "C5", "A4"],
  "F4": ["A4", "C5", "D4"],
  "G4": ["B4", "C5", "E4"],
  "A4": ["C5", "E4", "D4"],
  "B4": ["D5", "G4", "C5"],
  "C5": ["A4", "G4", "E4"]
};

export function useAudioEngine(sensorData: SensorData, gameState: string) {
  const [isReady, setIsReady] = useState(false);
  const synthRef = useRef<Tone.PolySynth | null>(null);
  const filterRef = useRef<Tone.Filter | null>(null);
  const noiseRef = useRef<Tone.Noise | null>(null);
  const loopRef = useRef<Tone.Loop | null>(null);
  const currentNoteRef = useRef("C4");

  const [currentStep, setCurrentStep] = useState(0);

  const startAudio = async () => {
    if (isReady) return;
    await Tone.start();
    
    // Setup Filter (Controlled by Gyro)
    const filter = new Tone.Filter(400, "lowpass").toDestination();
    filterRef.current = filter;

    // Setup Synth (Resistance Music)
    const synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "triangle" },
      envelope: { attack: 0.1, decay: 0.2, sustain: 0.5, release: 1 }
    }).connect(filter);
    synth.volume.value = -20;
    synthRef.current = synth;

    // Setup Noise (Oppression/Static)
    const noise = new Tone.Noise("white").connect(filter);
    noise.volume.value = -60;
    noise.start();
    noiseRef.current = noise;

    // Setup 16-step Sequencer (DAW Loop Interface)
    let step = 0;
    const loop = new Tone.Loop((time) => {
      // Generate next note via Markov Chain
      const options = markovChain[currentNoteRef.current] || markovChain["C4"];
      currentNoteRef.current = options[Math.floor(Math.random() * options.length)];
      
      // Play note
      synth.triggerAttackRelease(currentNoteRef.current, "8n", time);
      
      // Haptic Feedback (Kick drum simulation on downbeats)
      if (step % 4 === 0 && typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(50);
      }
      
      // Update step state for UI
      // Use Tone.Draw to sync state update with audio
      Tone.Draw.schedule(() => {
        setCurrentStep(step);
      }, time);
      
      step = (step + 1) % 16;
    }, "8n");
    
    loopRef.current = loop;
    Tone.Transport.start();
    setIsReady(true);
  };

  useEffect(() => {
    if (!isReady) return;

    // 1. Heart Rate (BPM) = Master Tempo
    // Clamp BPM to reasonable musical values (60 - 180)
    const targetBpm = Math.max(60, Math.min(180, sensorData.bpm));
    Tone.Transport.bpm.rampTo(targetBpm, 0.5);
    
    // 2. Gyroscope = Filter Cutoff & Resonance
    if (filterRef.current) {
      // Beta (tilt front/back) controls cutoff frequency (100Hz to 5000Hz)
      const cutoff = Math.max(100, Math.min(5000, Math.abs(sensorData.gyro.beta) * 55 + 200));
      filterRef.current.frequency.rampTo(cutoff, 0.1);
      
      // Gamma (tilt left/right) controls resonance (Q factor)
      filterRef.current.Q.value = Math.max(0.1, Math.min(20, Math.abs(sensorData.gyro.gamma) / 5));
    }

    // 3. Oppression Meter & Sonic Warfare Logic
    // When scanning/sampling, The Overseer's noise increases.
    // When sequencing/attacking, the Resistance Synth overtakes the noise.
    if (noiseRef.current && synthRef.current) {
       if (gameState === 'SCANNING' || gameState === 'SAMPLING') {
           // High Oppression
           noiseRef.current.volume.rampTo(-10, 1);
           synthRef.current.volume.rampTo(-30, 1);
           if (loopRef.current?.state === 'started') loopRef.current.stop();
       } else if (gameState === 'SEQUENCING' || gameState === 'ATTACKING') {
           // Resistance pushes back (Sonic Weaponry)
           noiseRef.current.volume.rampTo(-50, 0.5);
           synthRef.current.volume.rampTo(-10, 0.5);
           if (loopRef.current?.state !== 'started') loopRef.current?.start();
       } else {
           // IDLE / SUCCESS
           noiseRef.current.volume.rampTo(-40, 2);
           synthRef.current.volume.rampTo(-20, 2);
           if (loopRef.current?.state === 'started') loopRef.current.stop();
       }
    }

    // 4. Environmental Stealth & Obstacle Proximity
    // If proximity is high (drone nearby), trigger dissonant alerts
    if (sensorData.proximity > 80 && synthRef.current && gameState === 'IDLE') {
       // Play a dissonant chord to warn player
       // Debounce this so it doesn't trigger every frame
       if (Math.random() < 0.05) {
         synthRef.current.triggerAttackRelease(["C4", "C#4", "F#4"], "16n");
       }
    }

  }, [sensorData, gameState, isReady]);

  // Handle one-shot triggers on state change
  const prevGameState = useRef(gameState);
  useEffect(() => {
    if (!isReady || !synthRef.current) return;
    
    if (gameState === 'ATTACKING' && prevGameState.current !== 'ATTACKING') {
      synthRef.current.triggerAttackRelease(["C3", "G3", "C4", "E4"], "2n");
    }
    
    prevGameState.current = gameState;
  }, [gameState, isReady]);

  return { startAudio, isReady, currentStep };
}
