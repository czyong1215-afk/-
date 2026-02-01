
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Message, Role, AppMode } from './types';
import { GeminiService } from './services/geminiService';
import ChatMessage from './components/ChatMessage';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [appMode, setAppMode] = useState<AppMode>(AppMode.CODING);
  const [apiError, setApiError] = useState<{ message: string; isKeyError: boolean } | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const geminiService = useRef(new GeminiService());

  useEffect(() => {
    const initApiKey = async () => {
      // @ts-ignore
      if (window.aistudio) {
        try {
          // @ts-ignore
          const hasKey = await window.aistudio.hasSelectedApiKey();
          // @ts-ignore
          if (!hasKey) await window.aistudio.openSelectKey();
        } catch (err) {
          console.error("Auth Fail:", err);
        }
      }
    };
    initApiKey();

    setMessages([
      {
        id: 'welcome',
        role: Role.ASSISTANT,
        content: `**Code Genius Elite: Pro Engineering Station** 已启动。

已激活 **自愈与路径推演 (Self-Healing & Pathfinding)** 系统：
- **智能纠错**：所有生成代码均经过逻辑一致性预检查。
- **专业部署 2.0**：支持生成 Docker、CI/CD 及多端打包指令。
- **重构模式**：您可以粘贴代码并要求“按最优路径重构”或“修复逻辑漏洞”。

请描述您的工程目标。`,
        timestamp: new Date(),
      }
    ]);
  }, []);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const insertTemplate = (template: string) => {
    setInputText(prev => prev + (prev.length > 0 ? '\n' : '') + template);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    setApiError(null);
    const userMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      content: inputText,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const originalInput = inputText;
    setInputText('');
    setIsLoading(true);
    setIsSidebarOpen(false);

    const assistantId = (Date.now() + 1).toString();
    let fullResponse = '';
    let groundingChunks: any[] = [];

    try {
      setMessages(prev => [...prev, { id: assistantId, role: Role.ASSISTANT, content: '', timestamp: new Date() }]);
      const history = messages.slice(-6).map(m => ({ role: m.role, parts: [{ text: m.content }] }));
      const stream = geminiService.current.sendMessageStream(originalInput, appMode, history);

      for await (const chunk of stream) {
        fullResponse += chunk.text;
        if (chunk.groundingMetadata?.groundingChunks) groundingChunks = chunk.groundingMetadata.groundingChunks;
        setMessages(prev => prev.map(msg => msg.id === assistantId ? { ...msg, content: fullResponse, groundingChunks } : msg));
      }
    } catch (error: any) {
      const errorMsg = error.message || String(error);
      const isKeyError = errorMsg.includes("Requested entity") || errorMsg.includes("API_KEY");
      setApiError({ message: isKeyError ? "API Key 校验失败。" : `系统异常: ${errorMsg}`, isKeyError });
      // @ts-ignore
      if (isKeyError && window.aistudio) window.aistudio.openSelectKey();
      setMessages(prev => prev.filter(msg => msg.id !== assistantId));
      setInputText(originalInput);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-full w-full bg-slate-950 text-slate-200 overflow-hidden font-sans">
      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Sidebar - Precision Control Panel */}
      <aside className={`fixed md:relative flex flex-col w-80 h-full bg-slate-900 border-r border-slate-800 z-50 transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 border-b border-slate-800 safe-top">
          <div className="flex items-center gap-4">
            <div className={`h-10 w-10 rounded-xl flex items-center justify-center shadow-2xl transition-all duration-300 ${appMode === AppMode.SECURITY ? 'bg-red-600 rotate-45' : 'bg-indigo-600 hover:rotate-90'}`}>
               <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 text-white ${appMode === AppMode.SECURITY ? '-rotate-45' : ''}`} viewBox="0 0 20 20" fill="currentColor">
                  <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1a1 1 0 112 0v1a1 1 0 11-2 0zM13.536 15.657a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM6.464 13.536a1 1 0 10-1.414-1.414l-.707.707a1 1 0 101.414 1.414l.707-.707z" />
               </svg>
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-white">GENIUS ELITE</h1>
              <div className="text-[9px] font-bold text-slate-500 tracking-[0.2em] uppercase">Pro Edition v2.5</div>
            </div>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-5 space-y-8 scrollbar-hide">
          <section className="space-y-3">
            <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-1">Engine Mode</label>
            <div className="flex bg-slate-950 p-1 rounded-2xl border border-slate-800">
              <button onClick={() => setAppMode(AppMode.CODING)} className={`flex-1 py-2 rounded-xl text-[11px] font-black transition-all ${appMode === AppMode.CODING ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}>DEVELOP</button>
              <button onClick={() => setAppMode(AppMode.SECURITY)} className={`flex-1 py-2 rounded-xl text-[11px] font-black transition-all ${appMode === AppMode.SECURITY ? 'bg-red-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}>AUDIT</button>
            </div>
          </section>

          <section className="space-y-4">
            <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest px-1">Professional Deployment</label>
            <div className="space-y-2">
              <a href="https://github.com/new" target="_blank" className="flex items-center gap-3 p-3 bg-slate-800/40 border border-slate-700/50 rounded-2xl hover:bg-slate-800 hover:border-indigo-500/50 transition-all group">
                <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center group-hover:bg-indigo-900/40"><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg></div>
                <span className="text-xs font-bold text-slate-300">Git Repository (CI/CD)</span>
              </a>
              <a href="https://railway.app/new" target="_blank" className="flex items-center gap-3 p-3 bg-slate-800/40 border border-slate-700/50 rounded-2xl hover:bg-slate-800 hover:border-pink-500/50 transition-all group">
                <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center group-hover:bg-pink-900/40"><span className="text-pink-500 font-bold text-lg">R</span></div>
                <span className="text-xs font-bold text-slate-300">Railway Cloud (Fullstack)</span>
              </a>
            </div>
          </section>

          <section className="space-y-4">
            <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-1">Architectural Presets</label>
            <div className="space-y-2">
              <button onClick={() => insertTemplate("【代码自愈与优化】\n- 检查潜在竞态条件\n- 修复内存管理漏洞\n- 提升算法复杂度至 O(log n) 或 O(n)")} className="w-full text-left p-4 bg-slate-950/50 border border-slate-800 rounded-2xl hover:border-indigo-500/50 transition-all">
                <div className="text-xs font-bold text-slate-200 mb-1">Code Self-Healing</div>
                <div className="text-[10px] text-slate-500">自动检测并修复当前代码中的逻辑缺陷。</div>
              </button>
              <button onClick={() => insertTemplate("【专业级部署审计】\n- 生成生产级 Dockerfile\n- 配置 GitHub Actions 自动化流水线\n- 添加 Nginx 安全头与静态资源缓存")} className="w-full text-left p-4 bg-slate-950/50 border border-slate-800 rounded-2xl hover:border-emerald-500/50 transition-all">
                <div className="text-xs font-bold text-slate-200 mb-1">Production Audit</div>
                <div className="text-[10px] text-slate-500">生成可直接投入生产的容器化与部署配置。</div>
              </button>
              <button onClick={() => insertTemplate("【最优路径推演】\n- 给出现有需求的 3 种架构实现方案\n- 评估各方案的性能与维护成本\n- 执行选定方案的最佳代码实现")} className="w-full text-left p-4 bg-slate-950/50 border border-slate-800 rounded-2xl hover:border-amber-500/50 transition-all">
                <div className="text-xs font-bold text-slate-200 mb-1">Architectural Pathfinding</div>
                <div className="text-[10px] text-slate-500">在多个实现路径中寻找最优的技术平衡点。</div>
              </button>
            </div>
          </section>
        </div>

        <div className="p-6 border-t border-slate-800 safe-bottom">
           <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
              <span className="text-[10px] font-black text-slate-400 tracking-widest uppercase">System Core Active</span>
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative min-w-0 h-full overflow-hidden">
        <header className="h-16 flex items-center justify-between px-6 border-b border-slate-800/50 backdrop-blur-xl bg-slate-950/80 safe-top z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden p-2 -ml-2 text-slate-400 hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <div>
               <h2 className="text-xs font-black tracking-[0.3em] uppercase text-indigo-400">
                {appMode === AppMode.CODING ? 'Precision Engineering' : 'Intelligence Audit'}
               </h2>
               <div className="text-[9px] text-slate-500 font-bold mt-0.5">LATENCY: -- MS | NODES: 24</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex h-8 px-3 items-center rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-500">
               STABLE REPL V1
            </div>
            <button onClick={() => setMessages([])} className="h-8 px-4 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg text-[10px] font-black tracking-widest transition-all">RESET</button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-10 scrollbar-hide">
          <div className="max-w-5xl mx-auto">
            {messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)}
            {isLoading && (
              <div className="flex items-center gap-4 p-5 bg-slate-900/40 border border-slate-800 rounded-3xl w-fit animate-pulse mb-8">
                <div className="flex gap-1.5">
                  <div className="w-1.5 h-4 bg-indigo-500 rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
                  <div className="w-1.5 h-4 bg-indigo-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-1.5 h-4 bg-indigo-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
                <div>
                  <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Self-Healing Audit in Progress</div>
                  <div className="text-[9px] text-slate-600 font-bold">VERIFYING ARCHITECTURAL PATH...</div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} className="h-10" />
          </div>
        </div>

        {/* Dynamic Tool Bar */}
        <div className="px-4 md:px-12 max-w-5xl mx-auto w-full">
           <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
              <button onClick={() => insertTemplate("[Refactor Optimal Path]")} className="flex-none px-4 py-2 bg-indigo-600/10 border border-indigo-500/20 rounded-xl text-[10px] font-black text-indigo-400 whitespace-nowrap hover:bg-indigo-600/20 transition-all">最优重构</button>
              <button onClick={() => insertTemplate("[Add Error Boundaries]")} className="flex-none px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-[10px] font-black text-slate-500 whitespace-nowrap hover:border-slate-600 transition-all">增加容错层</button>
              <button onClick={() => insertTemplate("[Generate Docker/CI]")} className="flex-none px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-[10px] font-black text-slate-500 whitespace-nowrap hover:border-slate-600 transition-all">部署套件</button>
              <button onClick={() => insertTemplate("[Security Hardening]")} className="flex-none px-4 py-2 bg-red-600/10 border border-red-500/20 rounded-xl text-[10px] font-black text-red-400 whitespace-nowrap hover:bg-red-600/20 transition-all">安全加固</button>
           </div>
        </div>

        <footer className="p-6 md:p-10 bg-slate-950/95 border-t border-slate-800/50 backdrop-blur-xl safe-bottom">
          <div className="max-w-5xl mx-auto">
            <form onSubmit={handleSendMessage} className="relative group shadow-[0_-20px_50px_rgba(0,0,0,0.5)]">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && !isLoading && handleSendMessage(e as any)}
                placeholder="在此输入您的代码、错误或重构需求..."
                className="w-full bg-slate-900/50 border border-slate-700/60 rounded-[2.5rem] p-6 pr-20 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/40 resize-none min-h-[100px] transition-all shadow-2xl"
              />
              <button 
                type="submit"
                disabled={isLoading || !inputText.trim()}
                className={`absolute right-4 bottom-4 h-14 w-14 rounded-full flex items-center justify-center transition-all duration-300 ${isLoading || !inputText.trim() ? 'bg-slate-800 text-slate-600' : 'bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)] active:scale-90 hover:scale-105'}`}
              >
                {isLoading ? (
                  <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
                )}
              </button>
            </form>
            <div className="mt-4 flex justify-center">
               <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-1 bg-indigo-500 rounded-full" />
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">AI Self-Correction On</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-1 bg-emerald-500 rounded-full" />
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Pathfinder Optimizing</span>
                  </div>
               </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default App;
