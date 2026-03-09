import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSensors } from '../hooks/useSensors';
import { useStoryEngine } from '../hooks/useStoryEngine';
import { useAudioEngine } from '../hooks/useAudioEngine';
import { useResistanceEngine } from '../hooks/useResistanceEngine';
import { Activity, Radio, Zap, Shield, Terminal as TerminalIcon, Music, Heart, Volume2, Users, Package } from 'lucide-react';

type GameState = 'BOOT' | 'IDLE' | 'SCANNING' | 'SAMPLING' | 'SEQUENCING' | 'ATTACKING' | 'SUCCESS';

export default function Combat() {
  const { data, isSupported, setBPM } = useSensors();
  const [gameState, setGameState] = useState<GameState>('BOOT');
  const [resistanceLevel, setResistanceLevel] = useState(0);
  const [droneIntegrity, setDroneIntegrity] = useState(100);
  const [sampleProgress, setSampleProgress] = useState(0);
  const [sequenceProgress, setSequenceProgress] = useState(0);
  
  const archive = useStoryEngine();
  const { startAudio, isReady: audioReady, currentStep } = useAudioEngine(data, gameState);
  const { inventory, survivors, population, craftItem, spawnSurvivor, growSettlement } = useResistanceEngine();
  const [tacticalLogs, setTacticalLogs] = useState<{id: number, text: string, type: 'TACTICAL', timestamp: string}[]>([]);

  const addLog = (msg: string) => {
    const now = new Date();
    const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    setTacticalLogs(prev => [{id: Date.now(), text: `> ${msg}`, type: 'TACTICAL', timestamp: timeString}, ...prev].slice(0, 5));
  };

  // Calculate Oppression Level (0-100) based on Orwellian Resistance Logic
  const oppressionLevel = gameState === 'SCANNING' || gameState === 'SAMPLING' 
    ? Math.min(100, 50 + data.proximity + (data.micLevel / 2))
    : Math.max(0, 50 - resistanceLevel);

  const handleBoot = async () => {
    await startAudio();

    // Request DeviceOrientation permission for iOS
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const permissionState = await (DeviceOrientationEvent as any).requestPermission();
        if (permissionState === 'granted') {
          addLog("GYRO PERMISSION GRANTED.");
        }
      } catch (e) {
        addLog("GYRO PERMISSION DENIED.");
      }
    }
    
    setGameState('IDLE');
    addLog("SYSTEM BOOT COMPLETE. STANDBY...");
  };

  // Game Loop Logic
  useEffect(() => {
    if (gameState === 'IDLE' && Math.random() < 0.01) {
      setGameState('SCANNING');
      addLog("WARNING: STATIC DRONE DETECTED IN PROXIMITY.");
    }

    if (gameState === 'SCANNING') {
      // Use Gyro to "lock on"
      const isLocked = Math.abs(data.gyro.beta) < 10 && Math.abs(data.gyro.gamma) < 10;
      if (isLocked) {
        setGameState('SAMPLING');
        addLog("SIGNAL LOCKED. COMMENCING SONIC SAMPLING...");
      }
    }

    if (gameState === 'SAMPLING') {
      // Use Mic level to sample
      if (data.micLevel > 20) {
        setSampleProgress(prev => Math.min(100, prev + 0.5));
      }
      if (sampleProgress >= 100) {
        setGameState('SEQUENCING');
        addLog("SAMPLE CAPTURED. INITIATING BIO-METRIC SEQUENCING...");
      }
    }

    if (gameState === 'SEQUENCING') {
      // Use BPM to sequence (higher BPM = faster sequencing)
      const speed = (data.bpm / 60) * 0.5;
      setSequenceProgress(prev => Math.min(100, prev + speed));
      
      if (sequenceProgress >= 100) {
        setGameState('ATTACKING');
        addLog("BEAT WEAPONIZED. EXECUTING COUNTER-STATIC PULSE.");
      }
    }

    if (gameState === 'ATTACKING') {
      setDroneIntegrity(prev => Math.max(0, prev - 2));
      if (droneIntegrity <= 0) {
        setGameState('SUCCESS');
        setResistanceLevel(prev => prev + 10);
        addLog("DRONE NEUTRALIZED. RESISTANCE GAINS GROUND.");

        // Trigger RPG Mechanics
        if (Math.random() > 0.5) {
          const item = craftItem();
          addLog(`SCAVENGED: ${item}`);
        }
        if (Math.random() > 0.6) {
          const survivor = spawnSurvivor();
          addLog(`RECRUITED: ${survivor}`);
        }
        const growth = growSettlement();
        addLog(`SETTLEMENT POPULATION +${growth}`);

        setTimeout(() => {
          setGameState('IDLE');
          setSampleProgress(0);
          setSequenceProgress(0);
          setDroneIntegrity(100);
        }, 3000);
      }
    }
  }, [gameState, data, sampleProgress, sequenceProgress, droneIntegrity]);

  return (
    <div className="flex flex-col h-full p-4 gap-4 relative overflow-hidden crt">
      {/* Header Stats */}
      <div className="flex justify-between items-start z-10">
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold glow-text flex items-center gap-2">
            <TerminalIcon className="w-6 h-6" /> SONIC INSURGENCY
          </h1>
          <p className="text-xs opacity-70 italic">ARTIST-SOLDIER UNIT: 0x{Math.random().toString(16).slice(2, 8).toUpperCase()}</p>
        </div>
        <div className="flex gap-6 text-right">
          <div>
            <div className="text-[10px] opacity-50 flex items-center justify-end gap-1"><Users className="w-3 h-3" /> POPULATION</div>
            <div className="text-xl font-bold">{population}</div>
          </div>
          <div>
            <div className="text-[10px] opacity-50 flex items-center justify-end gap-1"><Package className="w-3 h-3" /> INVENTORY</div>
            <div className="text-xl font-bold">{inventory.length}</div>
          </div>
          <div>
            <div className="text-[10px] opacity-50">RESISTANCE CONTROL</div>
            <div className="text-xl font-bold">{resistanceLevel}%</div>
            <div className="w-32 h-1 bg-terminal-green/20 mt-1">
              <motion.div 
                className="h-full bg-terminal-green" 
                initial={{ width: 0 }}
                animate={{ width: `${resistanceLevel}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Combat Area */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 z-10">
        {/* Left: Sensor Feeds */}
        <div className="terminal-border p-4 bg-black/40 flex flex-col gap-4">
          <h2 className="text-xs uppercase tracking-widest border-b border-terminal-green/30 pb-1 mb-2">Sensor Feeds</h2>
          
          <div className="flex items-center gap-4">
            <Radio className={`w-5 h-5 ${isSupported.gyro ? 'text-terminal-green' : 'text-red-500'}`} />
            <div className="flex-1">
              <div className="text-[10px] uppercase opacity-50">Gyro-Stabilizer (α/β/γ)</div>
              <div className="text-sm font-mono">
                {data.gyro.alpha.toFixed(1)} / {data.gyro.beta.toFixed(1)} / {data.gyro.gamma.toFixed(1)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Heart className="w-5 h-5 text-red-500 animate-pulse" />
            <div className="flex-1">
              <div className="text-[10px] uppercase opacity-50">Bio-Metric Pulse (BPM)</div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono">{data.bpm.toFixed(0)}</span>
                <button 
                  onClick={() => setBPM(data.bpm + 5)}
                  className="text-[10px] border border-terminal-green px-1 hover:bg-terminal-green hover:text-black transition-colors"
                >
                  OVERRIDE
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Music className={`w-5 h-5 ${data.micLevel > 10 ? 'text-terminal-green' : 'text-terminal-green/30'}`} />
            <div className="flex-1">
              <div className="text-[10px] uppercase opacity-50">Sonic Amplitude</div>
              <div className="h-2 bg-terminal-green/10 mt-1 overflow-hidden">
                <motion.div 
                  className="h-full bg-terminal-green"
                  animate={{ width: `${(data.micLevel / 255) * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-auto">
            <div className="flex justify-between items-end mb-1">
              <div className="text-[10px] uppercase opacity-50">District 09 Archive / Tactical</div>
              <div className="text-[10px] flex items-center gap-1 text-red-500">
                <Volume2 className="w-3 h-3" /> OPPRESSION: {oppressionLevel.toFixed(0)}%
              </div>
            </div>
            <div className="text-[10px] font-mono h-32 overflow-hidden flex flex-col gap-1 overflow-y-auto pr-2">
              {[...archive, ...tacticalLogs].sort((a, b) => b.id - a.id).slice(0, 15).map((log) => (
                <div key={log.id} className={`border-l-2 pl-2 py-0.5 ${
                  log.type === 'SARAH' ? 'border-purple-500 text-purple-400' :
                  log.type === 'TACTICAL' ? 'border-terminal-green text-terminal-green' :
                  'border-gray-600 text-gray-400'
                }`}>
                  <span className="opacity-50 mr-2">[{log.timestamp}]</span>
                  {log.text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Tactical Display */}
        <div className="terminal-border p-4 bg-black/40 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-2 left-2 text-[10px] uppercase opacity-50">Tactical Overlay</div>
          
          <AnimatePresence mode="wait">
            {gameState === 'BOOT' && (
              <motion.div 
                key="boot"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="text-center"
              >
                <TerminalIcon className="w-16 h-16 mx-auto mb-6 text-terminal-green animate-pulse" />
                <h2 className="text-xl font-bold mb-2 glow-text tracking-widest">SONIC INSURGENCY</h2>
                <p className="text-xs opacity-70 mb-8 max-w-xs mx-auto">
                  WARNING: THIS UNIT REQUIRES GYRO, MIC, AND BIO-METRIC ACCESS TO WEAPONIZE STATIC.
                </p>
                <button 
                  onClick={handleBoot}
                  className="px-8 py-3 border-2 border-terminal-green text-terminal-green hover:bg-terminal-green hover:text-black transition-all font-bold tracking-widest"
                >
                  INITIALIZE BOOT SEQUENCE
                </button>
              </motion.div>
            )}

            {gameState === 'IDLE' && (
              <motion.div 
                key="idle"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="text-center"
              >
                <Activity className="w-12 h-12 mx-auto mb-4 opacity-20 animate-pulse" />
                <p className="text-sm">SCANNING FOR HOSTILE FREQUENCIES...</p>
              </motion.div>
            )}

            {gameState === 'SCANNING' && (
              <motion.div 
                key="scanning"
                initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.2, opacity: 0 }}
                className="text-center w-full"
              >
                <div className="relative w-32 h-32 mx-auto mb-4">
                  <div className="absolute inset-0 border-2 border-dashed border-terminal-green rounded-full animate-spin" />
                  <div className="absolute inset-4 border border-terminal-green/30 rounded-full" />
                  <motion.div 
                    className="absolute top-1/2 left-1/2 w-2 h-2 bg-red-500 rounded-full"
                    animate={{ 
                      x: data.gyro.gamma * 2, 
                      y: data.gyro.beta * 2 
                    }}
                  />
                </div>
                <p className="text-sm font-bold">DRONE DETECTED</p>
                <p className="text-[10px]">ALIGN GYRO TO LOCK SIGNAL</p>
              </motion.div>
            )}

            {gameState === 'SAMPLING' && (
              <motion.div 
                key="sampling"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="text-center w-full px-8"
              >
                <div className="flex items-end justify-center gap-1 h-16 mb-4">
                  {[...Array(12)].map((_, i) => (
                    <motion.div 
                      key={i}
                      className="w-2 bg-terminal-green"
                      animate={{ height: `${Math.random() * data.micLevel}%` }}
                    />
                  ))}
                </div>
                <p className="text-sm font-bold mb-2">SAMPLING STATIC</p>
                <div className="w-full h-4 border border-terminal-green p-0.5">
                  <div className="h-full bg-terminal-green" style={{ width: `${sampleProgress}%` }} />
                </div>
                <p className="text-[10px] mt-1">EMIT SOUND TO CAPTURE DATA</p>
              </motion.div>
            )}

            {gameState === 'SEQUENCING' && (
              <motion.div 
                key="sequencing"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="text-center w-full px-8"
              >
                <Zap className="w-12 h-12 mx-auto mb-4 text-terminal-green animate-bounce" />
                <p className="text-sm font-bold mb-2">SEQUENCING BEAT</p>
                <div className="w-full h-4 border border-terminal-green p-0.5">
                  <div className="h-full bg-terminal-green" style={{ width: `${sequenceProgress}%` }} />
                </div>
                <p className="text-[10px] mt-1">BPM SYNC: {data.bpm.toFixed(0)} | STRESS LEVEL HIGH</p>
              </motion.div>
            )}

            {gameState === 'ATTACKING' && (
              <motion.div 
                key="attacking"
                initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}
                className="text-center w-full"
              >
                <div className="text-4xl font-black mb-4 animate-ping">PULSE</div>
                <p className="text-sm font-bold">DRONE INTEGRITY</p>
                <div className="w-full h-4 border border-red-500 p-0.5 mt-2">
                  <div className="h-full bg-red-500" style={{ width: `${droneIntegrity}%` }} />
                </div>
              </motion.div>
            )}

            {gameState === 'SUCCESS' && (
              <motion.div 
                key="success"
                initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                className="text-center"
              >
                <Shield className="w-16 h-16 mx-auto mb-4 text-terminal-green" />
                <h3 className="text-xl font-bold">SECTOR SECURED</h3>
                <p className="text-sm opacity-70">STATIC CLEARED. MUSIC RESTORED.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="flex justify-between items-center text-[10px] opacity-50 z-10">
        <div>v1.0.4-BETA // DISTRIBUTED BY THE UNDERGROUND</div>
        
        {/* Invisible DAW Loop Interface */}
        <div className="flex gap-1 opacity-30">
          {[...Array(16)].map((_, i) => (
            <div 
              key={i} 
              className={`w-2 h-2 border border-terminal-green transition-all duration-75 ${
                i === currentStep ? 'bg-terminal-green scale-150' : 'bg-transparent'
              } ${i % 4 === 0 ? 'opacity-100' : 'opacity-50'}`}
            />
          ))}
        </div>

        <div className="flex gap-4">
          <span>LAT: {Math.random().toFixed(4)}</span>
          <span>LNG: {Math.random().toFixed(4)}</span>
          <span>SIGNAL: STABLE</span>
        </div>
      </div>

      {/* Background Grid/Scanline Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="w-full h-full animate-scanline bg-gradient-to-b from-transparent via-terminal-green to-transparent h-1" />
      </div>
    </div>
  );
}
