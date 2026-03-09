import * as Tone from 'tone';

class AudioEngine {
  private initialized = false;
  private synth: Tone.PolySynth;
  private filter: Tone.Filter;
  private noise: Tone.Noise;
  private noiseFilter: Tone.Filter;
  private kick: Tone.MembraneSynth;
  private sequence: Tone.Sequence | null = null;
  
  // 16-step sequencer pattern (0 = rest, 1 = play)
  private pattern = [1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1];
  private chords = [
    ["C4", "E4", "G4"],
    ["A3", "C4", "E4"],
    ["F3", "A3", "C4"],
    ["G3", "B3", "D4"]
  ];
  private currentChordIndex = 0;

  constructor() {
    // Setup Synths
    this.synth = new Tone.PolySynth(Tone.Synth).set({
      oscillator: { type: "sawtooth" },
      envelope: { attack: 0.1, decay: 0.2, sustain: 0.5, release: 1 }
    });
    
    this.filter = new Tone.Filter(2000, "lowpass");
    this.synth.connect(this.filter);
    this.filter.toDestination();

    // Setup Noise (Oppression)
    this.noise = new Tone.Noise("white").start();
    this.noiseFilter = new Tone.Filter(1000, "lowpass");
    this.noise.connect(this.noiseFilter);
    this.noiseFilter.toDestination();
    this.noise.volume.value = -Infinity; // Start muted

    // Setup Kick
    this.kick = new Tone.MembraneSynth().toDestination();
  }

  public async initialize() {
    if (this.initialized) return;
    await Tone.start();
    Tone.Transport.start();
    
    this.sequence = new Tone.Sequence((time, step) => {
      // Play kick on every 4th step
      if (step % 4 === 0) {
        this.kick.triggerAttackRelease("C1", "8n", time);
        // Haptic feedback for kick drum
        if (navigator.vibrate) {
          navigator.vibrate(50);
        }
      }

      // Play synth chords based on pattern
      if (this.pattern[step] === 1) {
        const chord = this.chords[this.currentChordIndex];
        this.synth.triggerAttackRelease(chord, "16n", time);
      }
      
      // Change chord every 16 steps
      if (step === 15) {
        this.currentChordIndex = (this.currentChordIndex + 1) % this.chords.length;
      }
    }, Array.from({length: 16}, (_, i) => i), "16n");
    
    this.sequence.start(0);
    this.initialized = true;
  }

  public updateSensors(normalizedGyro: {x: number, y: number, z: number}, bpm: number, oppressionLevel: number) {
    if (!this.initialized) return;

    // BPM = Master Tempo
    Tone.Transport.bpm.rampTo(bpm, 0.5);

    // Gyro controls Filter Cutoff and Resonance
    // Map normalized gyro (0-1) to frequency (200 - 5000Hz)
    const cutoff = 200 + (normalizedGyro.x * 4800);
    this.filter.frequency.rampTo(cutoff, 0.1);
    
    // Map normalized gyro Y to resonance (Q) (0 - 20)
    const resonance = normalizedGyro.y * 20;
    this.filter.Q.rampTo(resonance, 0.1);

    // Oppression Level controls Noise Volume
    // Map oppression (0-1) to decibels (-60 to 0)
    if (oppressionLevel <= 0.05) {
      this.noise.volume.rampTo(-Infinity, 0.5);
    } else {
      const noiseVol = -60 + (oppressionLevel * 60);
      this.noise.volume.rampTo(noiseVol, 0.5);
    }
  }

  public triggerDissonantAlert() {
    if (!this.initialized) return;
    // Play a dissonant chord
    this.synth.triggerAttackRelease(["C4", "C#4", "F#4"], "8n");
  }

  public triggerSonicWeapon() {
    if (!this.initialized) return;
    // Play a resolving, powerful chord
    this.synth.triggerAttackRelease(["C3", "G3", "C4", "E4"], "2n");
  }
}

export const audioEngine = new AudioEngine();
