import React, { useState, useEffect } from 'react';
import { Mail, ShieldAlert, ShieldCheck, Activity, ChevronRight, AlertTriangle } from 'lucide-react';

export default function App() {
  const [history, setHistory] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
        try {
            const res = await fetch('http://localhost:8000/api/v1/history');
            const data = await res.json();
            setHistory(data);
            if (data.length > 0 && !selectedEmail) {
                setSelectedEmail(data[0]);
            }
        } catch (e) { console.error(e); }
    };

    fetchHistory();
    const interval = setInterval(fetchHistory, 3000);
    return () => clearInterval(interval);
  }, []);

  const renderEmailBody = (body, highlightedSentences) => {
      let htmlBody = body;
      highlightedSentences.forEach(sentence => {
          // Very naive highlighting for demo purposes
          htmlBody = htmlBody.replace(sentence, `<span class="bg-rose-900/50 text-rose-300 font-bold border-b-2 border-rose-500">${sentence}</span>`);
      });
      return <div dangerouslySetInnerHTML={{ __html: htmlBody }} className="leading-relaxed" />;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 p-8 font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-12 gap-8 h-[800px]">
          
          {/* Header */}
          <div className="col-span-12 flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                  <Activity className="w-10 h-10 text-rose-500"/>
                  <h1 className="text-3xl font-bold text-white">Threat Intel: Phishing Benchmark</h1>
              </div>
          </div>

          {/* Left Column: Live Inbox Feed */}
          <div className="col-span-4 bg-slate-900 rounded-xl border border-slate-800 overflow-hidden flex flex-col">
              <div className="p-4 bg-slate-950 border-b border-slate-800 font-bold text-white flex items-center gap-2">
                  <Mail className="w-5 h-5 text-indigo-400"/> Live Traffic
              </div>
              <div className="flex-1 overflow-y-auto">
                  {history.length === 0 ? (
                      <div className="p-8 text-center text-slate-600">Waiting for email simulator...</div>
                  ) : history.map((item, i) => (
                      <div 
                          key={i} 
                          onClick={() => setSelectedEmail(item)}
                          className={`p-4 border-b border-slate-800/50 cursor-pointer transition-colors ${selectedEmail?.raw_email.id === item.raw_email.id ? 'bg-indigo-900/20 border-l-4 border-l-indigo-500' : 'hover:bg-slate-800/50 border-l-4 border-l-transparent'}`}
                      >
                          <div className="flex justify-between items-start mb-1">
                              <span className="font-bold text-slate-200 truncate pr-4">{item.raw_email.subject}</span>
                              {item.analysis.is_phishing ? (
                                  <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0"/>
                              ) : (
                                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0"/>
                              )}
                          </div>
                          <div className="text-xs text-slate-500 truncate">{item.raw_email.sender_name} ({item.raw_email.sender_email})</div>
                      </div>
                  ))}
              </div>
          </div>

          {/* Right Column: Deep Analysis View */}
          <div className="col-span-8 bg-slate-900 rounded-xl border border-slate-800 overflow-hidden flex flex-col">
              <div className="p-4 bg-slate-950 border-b border-slate-800 font-bold text-white flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-500"/> NLP Deep Analysis View
              </div>
              
              {selectedEmail ? (
                  <div className="p-8 overflow-y-auto flex-1">
                      
                      {/* Score Header */}
                      <div className={`p-6 rounded-xl border mb-8 flex items-center justify-between ${selectedEmail.analysis.is_phishing ? 'bg-rose-950/20 border-rose-900/50' : 'bg-emerald-950/20 border-emerald-900/50'}`}>
                          <div>
                              <div className={`text-sm font-bold uppercase tracking-widest mb-1 ${selectedEmail.analysis.is_phishing ? 'text-rose-500' : 'text-emerald-500'}`}>
                                  {selectedEmail.analysis.is_phishing ? 'CRITICAL THREAT DETECTED' : 'BENIGN TRAFFIC'}
                              </div>
                              <div className="text-white font-mono text-xs">ID: {selectedEmail.raw_email.id}</div>
                          </div>
                          <div className="text-right">
                              <div className={`text-4xl font-bold ${selectedEmail.analysis.is_phishing ? 'text-rose-500' : 'text-emerald-500'}`}>
                                  {selectedEmail.analysis.probability_score}%
                              </div>
                              <div className="text-xs text-slate-500 uppercase tracking-widest font-bold">Phishing Probability</div>
                          </div>
                      </div>

                      {/* Raw Email Context */}
                      <div className="bg-slate-950 rounded-xl border border-slate-800 p-6 mb-8">
                          <div className="grid grid-cols-[100px_1fr] gap-2 text-sm mb-6">
                              <div className="text-slate-500 font-bold">From:</div>
                              <div className="text-slate-300">{selectedEmail.raw_email.sender_name} &lt;<span className="text-indigo-400">{selectedEmail.raw_email.sender_email}</span>&gt;</div>
                              <div className="text-slate-500 font-bold">Subject:</div>
                              <div className="text-white font-bold">{selectedEmail.raw_email.subject}</div>
                          </div>
                          
                          <div className="border-t border-slate-800 pt-6 text-slate-300">
                              {renderEmailBody(selectedEmail.raw_email.body, selectedEmail.analysis.highlighted_sentences)}
                          </div>
                      </div>

                      {/* Engine Rules Triggered */}
                      {selectedEmail.analysis.flags.length > 0 && (
                          <div>
                              <h3 className="font-bold text-white mb-4 uppercase tracking-wider text-sm flex items-center gap-2">
                                  <ShieldAlert className="w-4 h-4 text-orange-500"/> Engine Heuristics Triggered
                              </h3>
                              <div className="space-y-3">
                                  {selectedEmail.analysis.flags.map((flag, i) => (
                                      <div key={i} className="bg-slate-950 border border-slate-800 p-4 rounded-lg flex items-start gap-3">
                                          <ChevronRight className="w-5 h-5 text-orange-500 shrink-0"/>
                                          <span className="text-sm text-slate-300">{flag}</span>
                                      </div>
                                  ))}
                              </div>
                          </div>
                      )}

                  </div>
              ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-600">
                      Select an email from the live feed to view NLP analysis.
                  </div>
              )}
          </div>

      </div>
    </div>
  );
}
