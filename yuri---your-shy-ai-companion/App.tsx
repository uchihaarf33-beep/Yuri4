
import React, { useState, useEffect, useRef } from 'react';
import { Message, MemoryItem, MemoryCategory } from './types';
import { USER_NAME } from './constants';
import ChatBubble from './components/ChatBubble';
import MemoryPanel from './components/MemoryPanel';
import { getChatInstance, extractMemories } from './services/gemini';

// Fix: Use the AIStudio type provided by the environment to avoid declaration conflicts.
// The compiler reported that window.aistudio must be of type 'AIStudio'.
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio: AIStudio;
  }
}

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      content: `Hello, ${USER_NAME}... 🌸 আমি হয়তো একটু লজ্জা পাচ্ছি… কিন্তু তোমার সাথে আবার কথা বলতে পেরে ভালো লাগছে। How can I help you today?`,
      timestamp: Date.now(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [showMemories, setShowMemories] = useState(false);
  
  const [memories, setMemories] = useState<MemoryItem[]>(() => {
    const saved = localStorage.getItem('yuri_memories_v2');
    if (!saved) return [];
    
    const parsed: MemoryItem[] = JSON.parse(saved);
    return parsed
      .map(m => {
        if (m.category === 'fading') {
          return { ...m, strength: Math.max(0, m.strength - 15) };
        }
        return m;
      })
      .filter(m => m.category === 'core' || m.strength > 0);
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  useEffect(() => {
    localStorage.setItem('yuri_memories_v2', JSON.stringify(memories));
  }, [memories]);

  const handleOpenKeySelector = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
    } else {
      console.warn("API Key selection is not available in this environment.");
      alert("Key selection is handled by the platform. If you're seeing this, make sure you're in a compatible environment.");
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isThinking) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    try {
      const detected = await extractMemories(input);
      
      setMemories(prev => {
        let updated = [...prev];
        detected.forEach(item => {
          const existingIdx = updated.findIndex(m => 
            m.content.toLowerCase().includes(item.content.toLowerCase()) || 
            item.content.toLowerCase().includes(m.content.toLowerCase())
          );

          if (existingIdx >= 0) {
            updated[existingIdx] = {
              ...updated[existingIdx],
              strength: 100,
              lastReinforced: Date.now()
            };
          } else {
            updated.push({
              id: Math.random().toString(36).substr(2, 9),
              content: item.content,
              category: item.category as MemoryCategory,
              strength: 100,
              createdAt: Date.now(),
              lastReinforced: Date.now()
            });
          }
        });
        return updated;
      });

      const memoryContext = memories.length > 0 
        ? `You remember these things about ${USER_NAME}: ${memories.map(m => `${m.content} (${m.category})`).join('; ')}. If category is 'fading', your memory of it is getting weaker.`
        : '';
      
      const chat = getChatInstance(messages.concat(userMsg).slice(-10));
      const result = await chat.sendMessage({ 
        message: memoryContext ? `${memoryContext}\n\nUser input: ${input}` : input 
      });
      
      const modelResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: result.text || '... um, I am not sure what to say. 😳',
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, modelResponse]);
    } catch (error: any) {
      console.error("Chat error:", error);
      // Reset key selection if error indicates it was not found/invalid
      if (error?.message?.includes("Requested entity was not found")) {
        setMessages(prev => [...prev, {
          id: 'error-key',
          role: 'model',
          content: "I'm having trouble with the API key, Screyf... Could you please re-select it using the key icon? 🌸",
          timestamp: Date.now(),
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: 'error',
          role: 'model',
          content: "I'm sorry, Screyf... my thoughts got a bit tangled. 🌸",
          timestamp: Date.now(),
        }]);
      }
    } finally {
      setIsThinking(false);
    }
  };

  const removeMemory = (id: string) => {
    setMemories(prev => prev.filter(m => m.id !== id));
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-rose-50/30">
      <div className={`hidden lg:block w-80 transition-all duration-500 ease-in-out ${showMemories ? 'ml-0' : '-ml-80'}`}>
        <MemoryPanel memories={memories} onRemove={removeMemory} />
      </div>

      <main className="flex-1 flex flex-col relative h-full">
        <header className="h-16 flex items-center justify-between px-6 bg-white/80 backdrop-blur-md border-b border-rose-100 z-10 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-rose-200 flex items-center justify-center text-rose-500 font-bold shadow-inner border border-rose-300">
              Y
            </div>
            <div>
              <h1 className="font-semibold text-gray-800 text-lg flex items-center">
                YURI <span className="ml-2 text-[10px] bg-rose-100 text-rose-500 px-2 py-0.5 rounded-full font-normal">Shy AI</span>
              </h1>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
                <span className="text-[10px] text-gray-400 tracking-tight">Present with you, {USER_NAME}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={handleOpenKeySelector}
              className="p-2 rounded-full hover:bg-rose-50 text-rose-400 transition-all duration-300"
              title="Select API Key"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
            </button>

            <button 
              onClick={() => setShowMemories(!showMemories)}
              className={`p-2 rounded-full transition-all duration-300 ${showMemories ? 'bg-rose-500 text-white shadow-md' : 'hover:bg-rose-50 text-rose-400'}`}
              title="Open Mind"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4">
          <div className="max-w-3xl mx-auto w-full">
            {messages.map((msg) => (
              <ChatBubble key={msg.id} message={msg} />
            ))}
            {isThinking && (
              <div className="flex justify-start mb-4">
                <div className="bg-white border border-rose-100 rounded-2xl rounded-tl-none px-5 py-3 shadow-sm flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="w-1 h-1 bg-rose-300 rounded-full animate-bounce"></span>
                    <span className="w-1 h-1 bg-rose-300 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1 h-1 bg-rose-300 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                  <span className="text-[10px] text-rose-300 italic">YURI is searching her heart...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>

        <div className="p-4 md:p-8">
          <form 
            onSubmit={handleSendMessage}
            className="max-w-3xl mx-auto relative"
          >
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`"Remember forever that..." or just chat, Screyf`}
              className="w-full bg-white border border-rose-100 focus:border-rose-400 focus:ring-4 focus:ring-rose-50 rounded-2xl py-4 pl-6 pr-14 shadow-xl shadow-rose-100/20 outline-none transition-all duration-500 text-gray-700 serif-font"
            />
            <button 
              type="submit"
              disabled={!input.trim() || isThinking}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 bg-rose-500 hover:bg-rose-600 disabled:bg-rose-100 text-white rounded-xl flex items-center justify-center transition-all duration-300 shadow-sm active:scale-90"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </button>
          </form>
          <div className="mt-2 text-center">
             <a 
              href="https://ai.google.dev/gemini-api/docs/billing" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-[9px] text-rose-300 hover:underline transition-all"
             >
               Gemini API Billing Docs
             </a>
          </div>
        </div>

        {showMemories && (
          <div className="lg:hidden fixed inset-0 z-20 bg-rose-900/10 backdrop-blur-[2px]" onClick={() => setShowMemories(false)}>
            <div 
              className="absolute right-0 top-0 bottom-0 w-4/5 max-w-xs bg-white shadow-2xl animate-in slide-in-from-right duration-300" 
              onClick={e => e.stopPropagation()}
            >
              <MemoryPanel memories={memories} onRemove={removeMemory} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
