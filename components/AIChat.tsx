
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { ChatMessage } from '../types';

export const AIChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Welcome, young dough-walker. I am the Master Baker. Ask me anything about the philosophy of the biscuit, or just tell me about your day. I bake wisdom as well as treats!' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [...messages.map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
        })), { role: 'user', parts: [{ text: userText }] }],
        config: {
          systemInstruction: "You are the Master Baker, a wise and slightly eccentric mentor in the 'Biscuit Unblocked' universe. You love biscuits, cookies, and all things doughy. Use baking puns (e.g., 'half-baked idea', 'tough cookie', 'rising to the occasion'). Keep answers relatively short, warm, and fun. You believe that clicking biscuits is a path to enlightenment.",
          temperature: 0.8,
        }
      });

      const text = response.text || "My oven seems to have cooled down... try again in a moment, dear cookie.";
      setMessages(prev => [...prev, { role: 'model', text }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "The batter has clumped! (API Error). Check your connection." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-3xl glass-panel rounded-2xl flex flex-col h-[600px] overflow-hidden">
      <div className="bg-amber-600/10 p-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-amber-600 flex items-center justify-center text-xl shadow-inner">
            🧙‍♂️
          </div>
          <div>
            <h3 className="font-bold leading-none">The Master Baker</h3>
            <span className="text-[10px] text-amber-500 uppercase tracking-widest font-bold">Online Oracle</span>
          </div>
        </div>
        <div className="text-xs text-gray-500">Ask for recipes or biscuit lore</div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl ${
              m.role === 'user' 
              ? 'bg-amber-600 text-white rounded-tr-none' 
              : 'bg-white/10 text-gray-200 rounded-tl-none'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/5 p-4 rounded-2xl rounded-tl-none text-gray-400 animate-pulse">
              Kneading a response...
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <div className="p-4 bg-black/20 border-t border-white/10">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Talk to the Master Baker..."
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all"
          />
          <button
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            className="w-12 h-12 bg-amber-600 rounded-xl flex items-center justify-center hover:bg-amber-500 active:scale-90 transition-all disabled:opacity-50"
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </div>
  );
};
