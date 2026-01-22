
import React from 'react';
import { MemoryItem } from '../types';

interface MemoryPanelProps {
  memories: MemoryItem[];
  onRemove: (id: string) => void;
}

const MemoryPanel: React.FC<MemoryPanelProps> = ({ memories, onRemove }) => {
  const coreMemories = memories.filter(m => m.category === 'core');
  const fadingMemories = memories.filter(m => m.category === 'fading');

  return (
    <div className="h-full bg-rose-50 p-6 overflow-y-auto border-l border-rose-100">
      <h2 className="text-xl font-semibold text-rose-800 mb-2 flex items-center">
        <span className="mr-2">🧠</span> YURI's Mind
      </h2>
      <p className="text-[10px] text-rose-400 mb-6 italic leading-tight">
        "Some things I hold close to my heart... others might fade like a dream, Screyf."
      </p>
      
      {memories.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-rose-300 text-sm">My mind is quiet right now...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {coreMemories.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-rose-400 uppercase tracking-widest mb-3 flex items-center">
                <span className="mr-1 text-rose-500">❤️</span> Core Memories
              </h3>
              <div className="space-y-2">
                {coreMemories.map((m) => (
                  <MemoryCard key={m.id} memory={m} onRemove={onRemove} />
                ))}
              </div>
            </div>
          )}

          {fadingMemories.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-rose-400 uppercase tracking-widest mb-3 flex items-center">
                <span className="mr-1 text-blue-300">🍃</span> Fading Impressions
              </h3>
              <div className="space-y-2">
                {fadingMemories.map((m) => (
                  <MemoryCard key={m.id} memory={m} onRemove={onRemove} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Fixed: Correctly type props and use React.FC to allow 'key' prop in JSX usage
interface MemoryCardProps {
  memory: MemoryItem;
  onRemove: (id: string) => void;
}

const MemoryCard: React.FC<MemoryCardProps> = ({ memory, onRemove }) => {
  const opacity = memory.category === 'fading' ? Math.max(0.4, memory.strength / 100) : 1;
  
  return (
    <div 
      className="bg-white p-3 rounded-lg shadow-sm border border-rose-100 group relative transition-opacity duration-500"
      style={{ opacity }}
    >
      <p className="text-sm text-gray-700 pr-6 serif-font">{memory.content}</p>
      <button 
        onClick={() => onRemove(memory.id)}
        className="absolute top-2 right-2 text-rose-200 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
      {memory.category === 'fading' && (
        <div className="mt-1 h-0.5 w-full bg-gray-50 rounded-full overflow-hidden">
          <div 
            className="h-full bg-rose-200 transition-all duration-1000" 
            style={{ width: `${memory.strength}%` }}
          />
        </div>
      )}
    </div>
  );
}

export default MemoryPanel;
