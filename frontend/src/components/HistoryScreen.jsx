import React from 'react';
import { ArrowLeft, Clock, ShieldCheck, ShieldAlert } from 'lucide-react';

const HistoryScreen = ({ onBack }) => {
  // Mock data for history
  const history = [
    { id: 'GB-10293', date: '2026-04-24 14:20', status: 'Verified', confidence: 0.98 },
    { id: 'GB-88271', date: '2026-04-23 09:15', status: 'Not Authentic', confidence: 0.62 },
    { id: 'GB-44521', date: '2026-04-22 18:45', status: 'Verified', confidence: 0.94 },
    { id: 'GB-90123', date: '2026-04-21 11:30', status: 'Uncertain', confidence: 0.88 },
  ];

  return (
    <div className="min-h-screen flex flex-col p-6 bg-zinc-950">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-full transition">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-bold">Verification History</h1>
      </div>

      <div className="space-y-4">
        {history.map((item, index) => (
          <div key={index} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${item.status === 'Verified' ? 'bg-green-500/10' : item.status === 'Uncertain' ? 'bg-yellow-500/10' : 'bg-red-500/10'}`}>
                {item.status === 'Verified' ? (
                  <ShieldCheck className="text-green-500" />
                ) : (
                  <ShieldAlert className={item.status === 'Uncertain' ? 'text-yellow-500' : 'text-red-500'} />
                )}
              </div>
              <div>
                <h3 className="font-bold text-zinc-200">{item.id}</h3>
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <Clock size={12} />
                  {item.date}
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className={`text-sm font-bold ${item.status === 'Verified' ? 'text-green-500' : item.status === 'Uncertain' ? 'text-yellow-500' : 'text-red-500'}`}>
                {item.status}
              </p>
              <p className="text-[10px] text-zinc-500">
                {(item.confidence * 100).toFixed(1)}% match
              </p>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-auto pt-8 text-center text-zinc-600 text-xs">
        All verification logs are secured with end-to-end encryption.
      </div>
    </div>
  );
};

export default HistoryScreen;
