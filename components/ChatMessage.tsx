
import React from 'react';
import { Message, Role } from '../types';
import CodeBlock from './CodeBlock';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isAssistant = message.role === Role.ASSISTANT;

  const renderContent = () => {
    // 自动识别代码块
    const parts = message.content.split(/```(\w*)\n([\s\S]*?)```/);
    return parts.map((part, index) => {
      if (index % 3 === 0) {
        return <p key={index} className="whitespace-pre-wrap mb-4 last:mb-0 leading-relaxed">{part}</p>;
      } else if (index % 3 === 1) {
        return null;
      } else {
        const language = parts[index - 1] || 'plaintext';
        return <CodeBlock key={index} language={language} code={part} />;
      }
    });
  };

  const renderGrounding = () => {
    if (!message.groundingChunks || message.groundingChunks.length === 0) return null;
    
    return (
      <div className="mt-6 pt-4 border-t border-slate-700/50">
        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
          </svg>
          ENGINEERING REFERENCES / AUDIT SOURCES
        </h4>
        <div className="flex flex-wrap gap-2">
          {message.groundingChunks.map((chunk, idx) => {
            if (chunk.web) {
              return (
                <a 
                  key={idx} 
                  href={chunk.web.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[10px] font-bold bg-slate-900 border border-slate-800 hover:border-indigo-500/50 px-3 py-1.5 rounded-xl transition-all text-slate-500 hover:text-indigo-400 inline-flex items-center gap-2 max-w-xs truncate"
                >
                  <span className="w-1 h-1 bg-indigo-500 rounded-full"></span>
                  {chunk.web.title || chunk.web.uri}
                </a>
              );
            }
            return null;
          })}
        </div>
      </div>
    );
  };

  return (
    <div className={`flex w-full mb-10 ${isAssistant ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[95%] md:max-w-[85%] ${isAssistant ? 'flex-row' : 'flex-row-reverse'}`}>
        <div className={`flex-shrink-0 h-10 w-10 md:h-12 md:w-12 rounded-2xl flex items-center justify-center text-white font-black shadow-2xl transition-transform hover:scale-110
          ${isAssistant ? 'bg-gradient-to-br from-indigo-600 to-indigo-800 mr-4' : 'bg-slate-700 ml-4'}`}>
          {isAssistant ? (
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          ) : 'U'}
        </div>
        <div className={`rounded-[2rem] px-6 py-5 shadow-2xl border ${
          isAssistant 
            ? 'bg-slate-900/60 border-slate-800 text-slate-200 backdrop-blur-md relative overflow-hidden' 
            : 'bg-indigo-600 border-indigo-500 text-white'
        }`}>
          {isAssistant && (
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500/0 via-indigo-500 to-indigo-500/0 opacity-30" />
          )}
          
          <div className="flex items-center justify-between mb-4">
             <div className="text-[10px] font-black tracking-widest uppercase opacity-40">
              {isAssistant ? 'Elite Reasoning Engine' : 'Project Lead'}
            </div>
            {isAssistant && (
              <div className="flex gap-2">
                 <div className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[8px] font-black text-emerald-500 tracking-tighter uppercase flex items-center gap-1">
                   <svg className="w-2 h-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                   Verified
                 </div>
                 <div className="px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[8px] font-black text-indigo-400 tracking-tighter uppercase flex items-center gap-1">
                   <svg className="w-2 h-2" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"/></svg>
                   Optimal Path
                 </div>
              </div>
            )}
          </div>

          <div className="text-sm md:text-base leading-[1.7] font-medium">
            {renderContent()}
          </div>
          {isAssistant && renderGrounding()}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
