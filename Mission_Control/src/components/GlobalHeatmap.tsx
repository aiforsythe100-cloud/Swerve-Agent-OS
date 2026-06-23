import React, { useEffect, useState } from 'react';
import DeckGL from '@deck.gl/react';
import { ScatterplotLayer } from '@deck.gl/layers';

export default function GlobalHeatmap() {
  const [agents, setAgents] = useState<any[]>([]);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:4000');
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'TELEMETRY_UPDATE') {
          setAgents(data.payload);
        }
      } catch (err) {}
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) ws.close();
      else ws.onopen = () => ws.close();
    };
  }, []);

  const layers = [
    new ScatterplotLayer({
      id: 'agent-layer',
      data: agents,
      getPosition: (d: any) => [d.lng, d.lat],
      getFillColor: (d: any) => {
        if (d.id === 'REAL_USER_MOBILE') return [6, 182, 212, 255]; // Bright Cyan
        return d.hazard === 'none' ? [16, 185, 129, 200] : [244, 63, 94, 255];
      },
      getRadius: (d: any) => {
        if (d.id === 'REAL_USER_MOBILE') return 500; // Massive radius
        return d.hazard === 'none' ? 100 : 300;
      },
      radiusMinPixels: 4,
      radiusMaxPixels: 20,
      transitions: {
        getPosition: 100 
      }
    })
  ];

  return (
    <div className="flex flex-col h-full bg-zinc-950 p-8 overflow-hidden relative z-10">
      <div className="mb-6 z-10">
        <h1 className="text-xl font-semibold text-zinc-100">Global Heatmap (Nav-Core)</h1>
        <p className="text-zinc-500 text-sm mt-1">Real-time telematics. Tracking <span className="text-emerald-400 font-bold">{agents.length}</span> active agents.</p>
      </div>
      
      <div className="flex-1 rounded-xl overflow-hidden relative border border-zinc-800 shadow-[0_0_50px_rgba(16,185,129,0.05)] bg-[#09090b]">
        <DeckGL
          initialViewState={{
            longitude: -122.4194,
            latitude: 37.7749,
            zoom: 12,
            pitch: 45
          }}
          controller={true}
          layers={layers}
          style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}
        >
          {/* Cyber-grid background since we don't have a Mapbox token */}
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#10b981 1px, transparent 1px), linear-gradient(90deg, #10b981 1px, transparent 1px)', backgroundSize: '50px 50px', transform: 'perspective(500px) rotateX(60deg) scale(2)', transformOrigin: 'top center' }} />
        </DeckGL>
      </div>
    </div>
  );
}
