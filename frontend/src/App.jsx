import React, { useState } from 'react'
import CameraView from './components/CameraView'
import ResultScreen from './components/ResultScreen'
import HistoryScreen from './components/HistoryScreen'
import AdminPanel from './components/AdminPanel'

function App() {
  const [view, setView] = useState('camera') // 'camera', 'result', 'history', 'admin'
  const [result, setResult] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)

  const handleCapture = (data) => {
    setResult(data)
    setView('result')
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Hidden Admin Trigger: Triple click on top-left corner */}
      <div 
        className="fixed top-0 left-0 w-16 h-16 z-50 opacity-0 cursor-default"
        onClick={(e) => {
          if (e.detail === 3) setView('admin');
        }}
      />

      {view === 'camera' && (
        <CameraView 
          onCapture={handleCapture} 
          onShowHistory={() => setView('history')} 
        />
      )}
      
      {view === 'result' && (
        <ResultScreen result={result} onBack={() => setView('camera')} />
      )}

      {view === 'history' && (
        <HistoryScreen onBack={() => setView('camera')} />
      )}

      {view === 'admin' && (
        <AdminPanel onBack={() => setView('camera')} />
      )}
    </div>
  )
}

export default App
