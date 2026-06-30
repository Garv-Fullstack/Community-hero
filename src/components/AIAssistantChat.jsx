// src/components/AIAssistantChat.jsx
import React, { useState, useRef, useEffect } from 'react';
import { api } from '../backend/api';
import { Sparkles, Send, Bot, User, Trash2, X } from 'lucide-react';

export default function AIAssistantChat({ onClose }) {

  const [messages, setMessages] = useState([
    {
      id: 'm1',
      sender: 'bot',
      text: "Hello! I am your Community Hero AI assistant. You can ask me questions about Indore's civic reports, your point balance, rewards, or how to report new issues. How can I help you today?",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  const suggestionChips = [
    "What is the status of the pothole on Main St?",
    "How do I earn points?",
    "What rewards can I redeem?",
    "Tell me about local Indore analytics."
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (text) => {
    if (!text.trim()) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: text,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const responseText = await api.askAIAssistant(text);
      
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: `b-${Date.now()}`,
        sender: 'bot',
        text: responseText,
        timestamp: new Date()
      }]);
    } catch (e) {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: `b-${Date.now()}`,
        sender: 'bot',
        text: "Apologies, I encountered an error connecting to my core brain. Please try again in a moment.",
        timestamp: new Date()
      }]);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'm1',
        sender: 'bot',
        text: "Chat cleared. Ask me anything about Community Hero!",
        timestamp: new Date()
      }
    ]);
  };

  return (
    <div className="w-full h-full bg-white flex flex-col text-left">
      
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 backdrop-blur shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-xl shadow-inner animate-pulse">
            <Sparkles size={18} />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-slate-900">Community AI Assistant</h3>
            <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block animate-ping"></span>
              Online • AI Model calibrated
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleClearChat}
            className="px-3 py-2 text-xs font-semibold text-slate-505 hover:text-white hover:bg-red-650 border border-slate-200 hover:border-transparent rounded-xl transition-all flex items-center gap-1"
            title="Clear Conversation"
          >
            <Trash2 size={12} />
            Clear
          </button>
          
          {onClose && (
            <button 
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-650 hover:bg-slate-100 rounded-xl transition-all"
              title="Close Chat"
            >
              <X size={16} />
            </button>
          )}
        </div>

      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-slate-50/20">
        {messages.map((msg) => {
          const isBot = msg.sender === 'bot';
          return (
            <div 
              key={msg.id} 
              className={`flex gap-3 max-w-[85%] ${isBot ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
            >
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center border shrink-0 shadow-sm ${
                isBot 
                  ? 'bg-blue-50 border-blue-100 text-blue-600' 
                  : 'bg-blue-600 border-blue-600 text-white'
              }`}>
                {isBot ? <Bot size={16} /> : <User size={16} />}
              </div>

              {/* Text balloon */}
              <div className={`p-3.5 rounded-2xl text-xs leading-normal font-semibold ${
                isBot 
                  ? 'bg-white text-slate-800 border border-slate-150 rounded-tl-sm' 
                  : 'bg-blue-600 text-white rounded-tr-sm'
              }`}>
                <p className="whitespace-pre-line font-medium">
                  {msg.text}
                </p>
                <span className={`block text-[9px] mt-1.5 text-right ${
                  isBot ? 'text-slate-400' : 'text-blue-200'
                }`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          );
        })}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex gap-3 max-w-[85%] mr-auto">
            <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <Bot size={16} />
            </div>
            <div className="p-3.5 bg-white text-slate-500 rounded-2xl rounded-tl-sm border border-slate-150 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
          </div>
        )}

        <div ref={scrollRef}></div>
      </div>

      {/* Suggested Prompt Chips */}
      {messages.length === 1 && (
        <div className="px-4 py-2 border-t border-slate-100 flex items-center gap-2 overflow-x-auto shrink-0 bg-white">
          {suggestionChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(chip)}
              className="text-xs font-semibold text-blue-650 bg-blue-50 hover:bg-blue-100 border border-blue-100 px-3 py-2 rounded-xl transition-all shrink-0"
            >
              {chip}
            </button>
          ))}
        </div>
      )}

      {/* Chat Input */}
      <form 
        onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputValue); }}
        className="p-4 border-t border-slate-100 bg-white flex gap-2 shrink-0"
      >
        <input
          type="text"
          placeholder="Ask AI about community issues, locations, or points..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={isTyping}
          className="flex-1 px-4 py-3 text-xs bg-slate-50 border border-slate-205 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!inputValue.trim() || isTyping}
          className="px-4 py-3 bg-blue-600 hover:bg-blue-750 text-white rounded-xl shadow shadow-blue-500/10 flex items-center justify-center transition-colors disabled:opacity-50"
        >
          <Send size={15} />
        </button>
      </form>

    </div>
  );
}
