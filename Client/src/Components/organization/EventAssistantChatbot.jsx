import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  Bot,
  X,
  Send,
  Loader2,
  Trash2,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  TrendingUp,
  Calendar,
  Ticket,
  Users,
  ScanLine,
  ChevronRight
} from 'lucide-react';

const SUGGESTED_QUESTIONS = [
  { icon: Calendar, label: "Live events now", query: "Which events are live right now?" },
  { icon: Ticket, label: "Today's ticket sales", query: "Show today's ticket sales." },
  { icon: Users, label: "Attendee check-ins", query: "How many attendees have checked in?" },
  { icon: Calendar, label: "Events tomorrow", query: "Which events are happening tomorrow?" },
  { icon: ScanLine, label: "Scanner stats", query: "Show my scanner count for each event." },
  { icon: TrendingUp, label: "Top selling event", query: "Which event has the highest ticket sales?" }
];

export const EventAssistantChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text: "Welcome to your **EventCRM Intelligence Assistant**.\n\nI monitor verified real-time database records for your organization. Ask me anything about:\n- **Live & Upcoming Events** (statuses, venues, schedules)\n- **Ticket Sales & Revenue** (by date, period, or category)\n- **Attendee Check-ins** (turnout rate, scan activity, duplicate attempts)\n- **Scanners & Staff Deployment** (gate assignments & approved personnel)",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [context, setContext] = useState({});
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [isOpen, messages, isLoading]);

  const handleCopy = async (text, id) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        // Fallback for non-secure HTTP contexts or older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      }
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const handleSendMessage = async (customText = null) => {
    const textToSend = (customText || inputMessage).trim();
    if (!textToSend || isLoading) return;

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!customText) setInputMessage('');
    setIsLoading(true);

    try {
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';

      const response = await axios.post(
        `${baseUrl}/api/ai/event-assistant/chat`,
        {
          message: textToSend,
          context: context
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        const { answer, context: updatedContext, metrics } = response.data.data;
        if (updatedContext) {
          setContext(prev => ({ ...prev, ...updatedContext }));
        }

        const assistantMsg = {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: answer || "I've processed your question.",
          metrics: metrics,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, assistantMsg]);
      } else {
        throw new Error(response.data.message || 'Failed to fetch response');
      }
    } catch (err) {
      console.error('Chatbot error:', err);
      const errorMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        isError: true,
        text: err.response?.data?.message || 'Sorry, I encountered an issue processing your request. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome-cleared',
        sender: 'assistant',
        text: "Conversation cleared. What event or attendance statistics would you like to review?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setContext({});
  };

  return (
    <>
      {/* Floating Launcher Button */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            aria-label="Open EventCRM AI Assistant"
            title="Open EventCRM Intelligence Assistant"
            className="group relative flex items-center justify-center w-14 h-14 rounded-2xl bg-[#1F2328] hover:bg-[#2b3138] text-[#F7A23B] shadow-2xl hover:shadow-[#F7A23B]/20 transition-all duration-300 transform hover:scale-105 active:scale-95 border border-white/10"
          >
            <Bot className="w-7 h-7 group-hover:scale-110 transition-transform duration-300" />
          </button>
        )}
      </div>

      {/* Floating Chat Modal / Panel */}
      {isOpen && (
        <div
          className={`fixed z-50 bg-white rounded-3xl shadow-2xl border border-[#1F2328]/10 flex flex-col overflow-hidden animate-fade-in-up font-outfit transition-all duration-300 ${isExpanded
            ? 'bottom-4 right-4 w-[95vw] sm:w-[680px] h-[88vh]'
            : 'bottom-6 right-6 w-[92vw] sm:w-[460px] h-[640px] max-h-[86vh]'
            }`}
        >
          {/* SaaS Header with EventCRM Branding */}
          <div className="bg-[#1F2328] px-5 py-4 text-white flex items-center justify-between border-b border-white/10 select-none relative shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#F7A23B] shadow-inner">
                <Bot className="w-5 h-5 text-[#F7A23B]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                    Event<span className="text-[#F7A23B]">CRM</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#F7A23B]/20 text-[#F7A23B] border border-[#F7A23B]/30 tracking-wide">
                      AI ASSISTANT
                    </span>
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-[11px] text-gray-300 font-medium">Grounded in MongoDB Verified Records</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                title={isExpanded ? "Collapse window" : "Expand window"}
                className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                onClick={handleClearChat}
                title="Clear conversation"
                className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close assistant"
                className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Context Banner */}
          {context.eventTitle && (
            <div className="bg-[#FEF0D1] px-4 py-2 border-b border-[#F7A23B]/30 text-xs flex items-center justify-between text-[#1F2328] shrink-0">
              <div className="flex items-center gap-2 truncate">
                <Calendar className="w-3.5 h-3.5 text-[#1F2328]/70 shrink-0" />
                <span className="truncate">
                  Event Scope: <strong className="font-bold text-[#1F2328]">{context.eventTitle}</strong>
                </span>
              </div>
              <button
                onClick={() => setContext(prev => ({ ...prev, eventId: null, eventTitle: null }))}
                className="text-[11px] font-bold text-[#F7A23B] hover:text-[#e08f2a] underline shrink-0 ml-2 cursor-pointer"
              >
                Reset Scope
              </button>
            </div>
          )}

          {/* Conversation Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-gray-50/60 text-sm">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} group`}
                >
                  <div className="flex items-end gap-2 max-w-[90%] sm:max-w-[85%]">
                    {!isUser && (
                      <div className="w-7 h-7 rounded-lg bg-[#1F2328] flex items-center justify-center shrink-0 mb-1 text-[#F7A23B]">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}

                    <div
                      className={`relative rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm transition-all ${isUser
                        ? 'bg-[#1F2328] text-white rounded-br-xs'
                        : msg.isError
                          ? 'bg-red-50 text-red-800 border border-red-200 rounded-bl-xs'
                          : 'bg-white text-[#1F2328] border border-gray-200/80 rounded-bl-xs'
                        }`}
                    >
                      {/* Message Content Parser */}
                      <div className="space-y-1.5">
                        {msg.text
                          .split('\n')
                          .filter((line, _, arr) => line.trim() !== '' || arr.length === 1)
                          .map((rawLine, idx) => {
                            const trimmed = rawLine.trim();
                            if (trimmed === '•' || trimmed === '-') return null;

                            const isNested = rawLine.startsWith('  -') || rawLine.startsWith('    -') || rawLine.startsWith('  •');
                            const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ');

                            if (isBullet) {
                              const content = trimmed.replace(/^[-•*]\s*/, '');
                              return (
                                <div key={idx} className={`flex items-start gap-2 my-1 ${isNested ? 'pl-4 text-xs text-[#1F2328]/80' : 'pl-0.5'}`}>
                                  <ChevronRight className="w-3.5 h-3.5 text-[#F7A23B] shrink-0 mt-0.5" />
                                  <span
                                    className="leading-relaxed"
                                    dangerouslySetInnerHTML={{
                                      __html: content.replace(/\*\*(.*?)\*\*/g, '<strong class="text-[#1F2328] font-bold">$1</strong>')
                                    }}
                                  />
                                </div>
                              );
                            }

                            // Clean heading lines (e.g. **Ticket Sales (Today):** or clean header titles)
                            const isHeader = (trimmed.startsWith('**') && trimmed.endsWith('**')) || (trimmed.startsWith('**') && trimmed.includes(':**'));
                            if (isHeader) {
                              return (
                                <div
                                  key={idx}
                                  className="font-bold text-[#1F2328] text-[14px] pt-1.5 pb-0.5 border-b border-gray-100 flex items-center gap-1.5"
                                  dangerouslySetInnerHTML={{
                                    __html: trimmed.replace(/\*\*(.*?)\*\*/g, '<strong class="text-[#1F2328] font-bold">$1</strong>')
                                  }}
                                />
                              );
                            }

                            return (
                              <p
                                key={idx}
                                className="leading-relaxed"
                                dangerouslySetInnerHTML={{
                                  __html: trimmed.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-inherit">$1</strong>')
                                }}
                              />
                            );
                          })}
                      </div>

                      {/* Copy action for assistant responses */}
                      {!isUser && !msg.isError && (
                        <div className="mt-2.5 pt-2 border-t border-gray-100/80 flex items-center justify-between text-[11px] text-gray-400">
                          <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Verified Metric
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopy(msg.text, msg.id);
                            }}
                            className="flex items-center gap-1.5 text-gray-400 hover:text-[#1F2328] hover:bg-gray-100 px-2 py-1 transition-colors rounded cursor-pointer select-none active:scale-95"
                            title="Copy response to clipboard"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" />
                                <span className="text-emerald-600 text-[10px]">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span className="text-[10px]">Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <span className="text-[10px] text-gray-400 mt-1 px-1">
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-3 text-xs text-[#1F2328] bg-white p-3.5 rounded-2xl border border-gray-200/80 shadow-xs w-fit animate-pulse">
                <div className="w-6 h-6 rounded-lg bg-[#FEF0D1] flex items-center justify-center text-[#F7A23B]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                </div>
                <div>
                  <p className="font-semibold text-xs text-[#1F2328]">Querying verified metrics...</p>
                  <p className="text-[10px] text-gray-400">Aggregating live events, sales & check-ins</p>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick-Action Topic Chips */}
          <div className="px-4 py-2.5 bg-white border-t border-gray-100/90 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider shrink-0 flex items-center gap-1">
              <Bot className="w-3 h-3 text-[#F7A23B]" /> Quick:
            </span>
            {SUGGESTED_QUESTIONS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(item.query)}
                  disabled={isLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-50 hover:bg-[#FEF0D1] hover:text-[#1F2328] hover:border-[#F7A23B]/40 border border-gray-200/80 text-[11px] font-semibold text-[#1F2328]/80 transition-all shrink-0 active:scale-95 disabled:opacity-50"
                >
                  <Icon className="w-3 h-3 text-[#F7A23B]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Premium Input Composer */}
          <div className="p-3.5 bg-white border-t border-gray-200/80 shrink-0">
            <div className="relative flex items-center gap-2 bg-gray-50/80 rounded-2xl border border-gray-200 focus-within:border-[#F7A23B] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#F7A23B]/20 transition-all p-1.5">
              <textarea
                ref={inputRef}
                rows={1}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                placeholder="Ask about live events, sales, check-in turnout, scanners..."
                className="flex-1 resize-none py-1.5 px-3 text-sm bg-transparent border-0 focus:outline-none text-[#1F2328] placeholder:text-gray-400 disabled:opacity-50 max-h-24 overflow-y-auto"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={!inputMessage.trim() || isLoading}
                className="w-10 h-10 rounded-xl bg-[#1F2328] hover:bg-[#F7A23B] text-white hover:text-[#1F2328] flex items-center justify-center transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed shrink-0 shadow-sm"
                title="Send message (Enter)"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between px-1 text-[10px] text-gray-400">
              <span>Press <kbd className="px-1.5 py-0.5 rounded bg-gray-100 font-mono text-[9px] text-gray-600 border border-gray-200">Enter</kbd> to send</span>
              <span className="flex items-center gap-1 text-[#F7A23B] font-semibold">
                EventCRM Enterprise AI
              </span>
            </div>
          </div>

        </div>
      )}
    </>
  );
};
