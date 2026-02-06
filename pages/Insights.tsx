
import React, { useState, useEffect, useCallback } from 'react';
import { geminiService } from '../services/geminiService';
import { BrainCircuit, Sparkles, Send, Loader2, Info, AlertCircle, RefreshCw } from 'lucide-react';

const Insights: React.FC = () => {
  const [summary, setSummary] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [question, setQuestion] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', content: string}[]>([]);
  const [isAsking, setIsAsking] = useState<boolean>(false);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const mockStats = {
        attendance: "94.2%",
        avgGpa: 3.62,
        unfilledTeacherPositions: 2,
        studentGrowth: "+12% YoY",
        behavioralIncidents: "Decreased by 15%"
      };
      const result = await geminiService.generateSchoolSummary(mockStats);
      setSummary(result || "Insight summary is currently unavailable.");
    } catch (err) {
      console.error("Failed to fetch summary:", err);
      setError("Failed to generate AI summary. Please check your connection or try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    const userMsg = question;
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
    setQuestion('');
    setIsAsking(true);

    try {
      const aiResponse = await geminiService.askQuestion(userMsg);
      setChatHistory(prev => [...prev, { role: 'ai', content: aiResponse || "Sorry, I couldn't process that." }]);
    } catch (err) {
      console.error("Failed to ask question:", err);
      setChatHistory(prev => [...prev, { role: 'ai', content: "Error: I encountered a problem reaching the AI service. This may be due to a transient error or project configuration." }]);
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="bg-black text-white p-8 rounded-2xl shadow-xl flex flex-col md:flex-row items-center gap-6 border border-gray-800">
        <div className="p-4 bg-blue-600 rounded-2xl">
          <BrainCircuit size={48} />
        </div>
        <div>
          <h2 className="text-3xl font-bold mb-2">EduControl Intelligence</h2>
          <p className="text-gray-400 max-w-xl">
            Powered by Gemini, our AI analyzed your school's current performance metrics to provide real-time strategic insights.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm min-h-[200px] flex flex-col">
            <div className="flex items-center gap-2 mb-4 text-blue-600 font-bold">
              <Sparkles size={18} />
              <h3>AI Executive Summary</h3>
            </div>
            {loading ? (
              <div className="flex-1 flex flex-col items-center justify-center py-10 gap-3">
                <Loader2 className="animate-spin text-blue-600" />
                <p className="text-xs text-gray-400 font-medium tracking-wide">ANALYZING DATA...</p>
              </div>
            ) : error ? (
              <div className="flex-1 flex flex-col items-center justify-center py-10 text-center space-y-3">
                <AlertCircle className="text-red-500" size={32} />
                <p className="text-sm text-gray-600 px-4">{error}</p>
                <button 
                  onClick={fetchSummary}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-sm font-bold transition-colors"
                >
                  <RefreshCw size={14} /> Retry Analysis
                </button>
              </div>
            ) : (
              <div className="prose prose-sm text-gray-700">
                <p className="whitespace-pre-wrap leading-relaxed">
                  {summary}
                </p>
              </div>
            )}
          </div>

          <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
            <div className="flex items-start gap-3">
              <Info className="text-blue-600 mt-0.5" size={20} />
              <div>
                <h4 className="font-bold text-blue-900 mb-1">How it works</h4>
                <p className="text-sm text-blue-800">
                  Our model processes attendance, academic, and behavioral data to identify patterns humans might miss. Ask questions to dig deeper into specific datasets.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col h-[600px]">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              Admin AI Consultant
            </h3>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {chatHistory.length === 0 && (
              <div className="text-center py-20 text-gray-400">
                <p>No messages yet. Ask something about school management!</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button onClick={() => setQuestion("How can we improve teacher retention?")} className="px-3 py-1 bg-gray-100 rounded-full text-xs hover:bg-gray-200 transition-colors">"How to improve teacher retention?"</button>
                  <button onClick={() => setQuestion("Analyze our 94% attendance rate.")} className="px-3 py-1 bg-gray-100 rounded-full text-xs hover:bg-gray-200 transition-colors">"Analyze attendance trends"</button>
                </div>
              </div>
            )}
            {chatHistory.map((chat, idx) => (
              <div key={idx} className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-4 rounded-2xl ${
                  chat.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-br-none shadow-md' 
                    : 'bg-gray-100 text-gray-800 rounded-bl-none'
                }`}>
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{chat.content}</p>
                </div>
              </div>
            ))}
            {isAsking && (
              <div className="flex justify-start">
                <div className="bg-gray-100 p-4 rounded-2xl rounded-bl-none">
                  <Loader2 className="animate-spin text-blue-600" size={18} />
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleAsk} className="p-4 border-t border-gray-100">
            <div className="relative">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about curriculum, operations, or performance..."
                className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              />
              <button 
                type="submit"
                disabled={isAsking || !question.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <Send size={18} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Insights;
