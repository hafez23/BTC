import React, { useState, useRef } from 'react';
import { ArrowLeft, ShieldCheck, Upload, Database, Loader2 } from 'lucide-react';
import axios from 'axios';

const AdminPanel = ({ onBack }) => {
  const [goldBarId, setGoldBarId] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleEnroll = async (e) => {
    e.preventDefault();
    if (!image || !goldBarId || !adminKey) {
      setStatus({ type: 'error', message: 'Please fill all fields and select an image.' });
      return;
    }

    setLoading(true);
    setStatus({ type: '', message: '' });

    const formData = new FormData();
    formData.append('file', image);
    formData.append('gold_bar_id', goldBarId);
    formData.append('admin_key', adminKey);

    try {
      const response = await axios.post('/api/enroll', formData);
      setStatus({ type: 'success', message: `Successfully enrolled Gold Bar: ${goldBarId}` });
      setGoldBarId('');
      setImage(null);
      setPreview(null);
    } catch (err) {
      setStatus({ 
        type: 'error', 
        message: err.response?.data?.detail || 'Enrollment failed. Check your Admin Key.' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-6 bg-zinc-950 flex flex-col items-center">
      <div className="w-full max-w-lg">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-full transition">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShieldCheck className="text-gold-500" /> Admin Enrollment
          </h1>
        </div>

        <form onSubmit={handleEnroll} className="space-y-6 bg-zinc-900/50 border border-zinc-800 p-8 rounded-3xl backdrop-blur-sm">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Admin Secret Key</label>
            <input 
              type="password"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500 transition"
              placeholder="Enter admin key to authorize"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Gold Bar ID / Serial Number</label>
            <input 
              type="text"
              value={goldBarId}
              onChange={(e) => setGoldBarId(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:border-gold-500 transition"
              placeholder="e.g. BTC-999-2026"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Micro-Surface DNA Image</label>
            <div 
              onClick={() => fileInputRef.current.click()}
              className="border-2 border-dashed border-zinc-700 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-gold-500/50 transition bg-zinc-800/30"
            >
              {preview ? (
                <img src={preview} alt="Preview" className="w-full h-48 object-cover rounded-xl" />
              ) : (
                <>
                  <Upload className="text-zinc-500 mb-2" size={32} />
                  <span className="text-zinc-500 text-sm text-center">Click to upload macro texture photo</span>
                </>
              )}
            </div>
            <input 
              ref={fileInputRef}
              type="file" 
              className="hidden" 
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>

          {status.message && (
            <div className={`p-4 rounded-xl text-sm ${status.type === 'success' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
              {status.message}
            </div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-gold-500 hover:bg-gold-600 disabled:bg-zinc-700 text-black font-bold rounded-xl transition flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Database size={20} />}
            Enroll DNA Profile
          </button>
        </form>
        
        <div className="mt-8 text-center text-zinc-600 text-xs">
          Only authorized personnel should access this panel. All enrollment attempts are logged.
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
