import { useState, useCallback } from 'react';

const TOOLS = [
  "Signal Jammer",
  "Portable Radio",
  "Drone Disruptor",
  "Med Kit",
  "Solar Battery",
  "EMP Grenade",
  "Scrap Metal"
];

const SURVIVOR_TYPES = [
  "Engineer",
  "Medic",
  "Radio Operator",
  "Mechanic",
  "Data Analyst",
  "Scavenger"
];

export function useResistanceEngine() {
  const [inventory, setInventory] = useState<string[]>([]);
  const [survivors, setSurvivors] = useState<Record<string, number>>({});
  const [population, setPopulation] = useState(0);

  const craftItem = useCallback(() => {
    const tool = TOOLS[Math.floor(Math.random() * TOOLS.length)];
    setInventory(prev => [...prev, tool]);
    return tool;
  }, []);

  const spawnSurvivor = useCallback(() => {
    const type = SURVIVOR_TYPES[Math.floor(Math.random() * SURVIVOR_TYPES.length)];
    setSurvivors(prev => ({ ...prev, [type]: (prev[type] || 0) + 1 }));
    return type;
  }, []);

  const growSettlement = useCallback(() => {
    const growth = Math.floor(Math.random() * 5) + 1;
    setPopulation(prev => prev + growth);
    return growth;
  }, []);

  return { 
    inventory, 
    survivors, 
    population, 
    craftItem, 
    spawnSurvivor, 
    growSettlement 
  };
}
