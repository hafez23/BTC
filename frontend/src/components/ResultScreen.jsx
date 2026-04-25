import React from 'react';
import { CheckCircle, XCircle, AlertTriangle, ArrowLeft, Download, Share2 } from 'lucide-react';
import { motion } from 'framer-motion';

const ResultScreen = ({ result, onBack }) => {
  const isVerified = result?.result === 'Verified';
  const isUncertain = result?.result === 'Uncertain';
  
  const getStatusColor = () => {
    if (isVerified) return 'text-green-500';
    if (isUncertain) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getStatusIcon = () => {
    if (isVerified) return <CheckCircle size={80} className="text-green-500" />;
    if (isUncertain) return <AlertTriangle size={80} className="text-yellow-500" />;
    return <XCircle size={80} className="text-red-500" />;
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-6 bg-gradient-to-b from-zinc-900 to-black">
      <div className="w-full flex justify-start mb-8">
        <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-full transition">
          <ArrowLeft size={24} />
        </button>
      </div>

      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex flex-col items-center text-center max-w-md w-full"
      >
        <div className="mb-6 relative">
          <div className={`absolute inset-0 blur-3xl opacity-20 ${isVerified ? 'bg-green-500' : isUncertain ? 'bg-yellow-500' : 'bg-red-500'}`} />
          {getStatusIcon()}
        </div>

        <h1 className={`text-4xl font-bold mb-2 ${getStatusColor()}`}>
          {result?.result || 'Not Authentic'}
        </h1>
        
        <p className="text-zinc-400 mb-8">
          Confidence Score: {(result?.confidence * 100).toFixed(2)}%
        </p>

        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 w-full mb-8 backdrop-blur-sm">
          <div className="flex justify-between items-center mb-4 pb-4 border-b border-zinc-800">
            <span className="text-zinc-500">Gold Bar ID</span>
            <span className="font-mono font-medium">{result?.gold_bar_id || 'UNKNOWN-DNA'}</span>
          </div>
          <div className="flex justify-between items-center mb-4 pb-4 border-b border-zinc-800">
            <span className="text-zinc-500">Timestamp</span>
            <span>{new Date().toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-zinc-500">Status</span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${isVerified ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
              {isVerified ? 'Certified' : 'Failed'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full">
          <button className="flex items-center justify-center gap-2 py-4 bg-zinc-800 hover:bg-zinc-700 rounded-xl transition font-medium">
            <Download size={20} /> Certificate
          </button>
          <button className="flex items-center justify-center gap-2 py-4 bg-zinc-800 hover:bg-zinc-700 rounded-xl transition font-medium">
            <Share2 size={20} /> Share
          </button>
        </div>

        <button 
          onClick={onBack}
          className="mt-8 w-full py-4 bg-gold-500 hover:bg-gold-600 text-black font-bold rounded-xl transition shadow-[0_0_30px_rgba(241,157,20,0.2)]"
        >
          Verify Another Bar
        </button>
      </motion.div>
    </div>
  );
};

export default ResultScreen;
