'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';


export default function UberDriverDashboard() {
  const [activeTab, setActiveTab] = useState<'outside' | 'inside'>('outside');
  const [isOnline, setIsOnline] = useState<boolean>(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [statusText, setStatusText] = useState<string>('You are offline');

  const TEST_DRIVER_ID = '00000000-0000-0000-0000-000000000000'; // Temporary ID for testing

  useEffect(() => {
    let watchId: number;

    if (isOnline && activeTab === 'outside') {
      setStatusText('Finding trips...');
      if ('geolocation' in navigator) {
        watchId = navigator.geolocation.watchPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            setCoords({ lat: latitude, lng: longitude });

            await supabase.from('driver_locations').upsert({
              id: TEST_DRIVER_ID,
              latitude: latitude,
              longitude: longitude,
              updated_at: new Date().toISOString()
            });
          },
          (error) => setStatusText(`GPS Error: ${error.message}`),
          { enableHighAccuracy: true }
        );
      }
    } else {
      setStatusText(isOnline ? 'Online • Paused (Inside)' : 'You are offline');
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [isOnline, activeTab]);

  return (
    <div className="relative w-full h-screen bg-[#111111] font-sans flex flex-col justify-between overflow-hidden text-white select-none">
      
      {/* --- TOP STATUS BAR & TAB TOGGLE --- */}
      <div className="absolute top-0 left-0 w-full z-20 p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent pt-8">
        <div className="flex justify-between items-center max-w-md mx-auto">
          <button className="w-10 h-10 bg-black/70 rounded-full flex items-center justify-center border border-neutral-800 shadow-lg">
            ☰
          </button>
          
          {/* Uber Style Top Pill Toggle */}
          <div className="flex bg-black/80 border border-neutral-800 p-1 rounded-full shadow-xl">
            <button 
              onClick={() => setActiveTab('outside')}
              className={`px-5 py-1.5 text-xs font-bold rounded-full transition-all ${activeTab === 'outside' ? 'bg-white text-black' : 'text-neutral-400'}`}
            >
              Outside (Map)
            </button>
            <button 
              onClick={() => setActiveTab('inside')}
              className={`px-5 py-1.5 text-xs font-bold rounded-full transition-all ${activeTab === 'inside' ? 'bg-white text-black' : 'text-neutral-400'}`}
            >
              Inside (Hub)
            </button>
          </div>

          <div className="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center text-xs font-black shadow-lg border border-emerald-400">
            $0
          </div>
        </div>
      </div>

      {/* --- CONTENT FRAMES --- */}
      <div className="flex-1 w-full relative h-full">
        {activeTab === 'outside' ? (
          /* OUTSIDE VIEW: Map Simulator Background */
          <div className="absolute inset-0 w-full h-full bg-[#1f2022] flex flex-col items-center justify-center">
            {/* Grid Pattern overlay mimicking dark-mode map tiles */}
            <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:40px_40px]"></div>
            
            {coords ? (
              <div className="z-10 animate-pulse flex flex-col items-center">
                <div className="w-6 h-6 bg-blue-500 rounded-full border-4 border-white shadow-2xl flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
                <span className="text-[10px] tracking-widest text-neutral-400 font-mono mt-2 bg-black/50 px-2 py-0.5 rounded">
                  GPS LIVE
                </span>
              </div>
            ) : (
              <p className="text-neutral-500 text-sm font-medium z-10">Map Environment Standby</p>
            )}
          </div>
        ) : (
          /* INSIDE VIEW: Driver Backoffice / Profile Hub */
          <div className="absolute inset-0 w-full h-full bg-black p-6 pt-24 overflow-y-auto max-w-md mx-auto">
            <h2 className="text-2xl font-black tracking-tight mb-4">Driver Hub</h2>
            
            {/* Checklist Cards */}
            <div className="space-y-3">
              <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-xl flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-sm">Vehicle Documents</h3>
                  <p className="text-xs text-emerald-400 mt-0.5">● Active & Approved</p>
                </div>
                <span className="text-neutral-600">❯</span>
              </div>

              <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-xl flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-sm">Weekly Earnings Ledger</h3>
                  <p className="text-xs text-neutral-400 mt-0.5">View payouts and breakdown</p>
                </div>
                <span className="text-neutral-600">❯</span>
              </div>

              <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-xl flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-sm">Shift History</h3>
                  <p className="text-xs text-neutral-400 mt-0.5">28 total deliveries completed</p>
                </div>
                <span className="text-neutral-600">❯</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* --- BOTTOM SHEET DRIVER UI --- */}
      <div className="w-full bg-[#121212] border-t border-neutral-800 rounded-t-3xl shadow-[0_-10px_30px_rgba(0,0,0,0.6)] z-30 max-w-md mx-auto pb-8">
        {/* Drag handle line indicator */}
        <div className="w-10 h-1 bg-neutral-700 rounded-full mx-auto my-3"></div>

        <div className="px-6 flex flex-col items-center">
          <p className="text-sm font-bold tracking-tight text-neutral-300 transition-all duration-300">
            {statusText}
          </p>
          
          {coords && activeTab === 'outside' && (
            <p className="text-[10px] text-neutral-500 font-mono mt-1">
              Lat: {coords.lat.toFixed(5)} • Lng: {coords.lng.toFixed(5)}
            </p>
          )}

          {/* Uber Massive ON/OFF Toggle Button */}
          <button
            onClick={() => setIsOnline(!isOnline)}
            className={`w-full mt-4 py-4 rounded-xl font-extrabold text-base tracking-wide transition-all duration-300 active:scale-95 shadow-xl ${
              isOnline 
                ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-950/20' 
                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-950/20'
            }`}
          >
            {isOnline ? 'GO OFFLINE' : 'GO ONLINE'}
          </button>
        </div>
      </div>

    </div>
  );
}

