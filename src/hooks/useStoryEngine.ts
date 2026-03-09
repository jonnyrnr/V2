import { useState, useEffect } from 'react';

const events = [
  "Corporate patrol detected near District 09 perimeter.",
  "Solar interference disrupting Unity network.",
  "Resistance convoy reached underground tunnel.",
  "Encrypted archive fragment recovered.",
  "Signal anomaly detected at 440Hz.",
  "Gilded Protocol prose layer intercepted.",
  "Hardened Kernel sequence initiated.",
  "Storm anomaly approaching northern grid.",
  "Corporate patrol detected near refugee corridor.",
  "Underground hospital requesting supplies.",
  "Drone swarm spotted over Sector 4.",
  "Scavenger team returned with pre-collapse tech."
];

const locations = [
  "The Spire",
  "Abandoned data center",
  "Underground metro tunnel",
  "Solar farm sector",
  "District 09 market",
  "Spring Valley Streets",
  "Refugee Corridor",
  "Northern Grid"
];

const sarahLines = [
  "The signal isn't machine generated.",
  "You built the network.",
  "The Spire only listens.",
  "The resonance is human.",
  "They think they control the static. They don't."
];

export type ArchiveEntry = {
  id: number;
  type: 'EVENT' | 'SARAH';
  text: string;
  timestamp: string;
};

export function useStoryEngine() {
  const [archive, setArchive] = useState<ArchiveEntry[]>([]);

  useEffect(() => {
    const generateEvent = () => {
      const isSarah = Math.random() > 0.75;
      const loc = locations[Math.floor(Math.random() * locations.length)];
      const evt = events[Math.floor(Math.random() * events.length)];
      const sarah = sarahLines[Math.floor(Math.random() * sarahLines.length)];
      
      const now = new Date();
      const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;

      const newEntry: ArchiveEntry = {
        id: Date.now(),
        type: isSarah ? 'SARAH' : 'EVENT',
        text: isSarah 
          ? `SARAH MESSAGE: ${sarah}` 
          : `ARCHIVE [${loc}]: ${evt}`,
        timestamp: timeString
      };

      setArchive(prev => [newEntry, ...prev].slice(0, 50));
    };

    // Initial event
    generateEvent();

    // Generate new events every 8-12 seconds
    const interval = setInterval(generateEvent, 8000 + Math.random() * 4000);
    
    return () => clearInterval(interval);
  }, []);

  return archive;
}
