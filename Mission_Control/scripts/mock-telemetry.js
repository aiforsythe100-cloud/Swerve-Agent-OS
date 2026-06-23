import WebSocket from 'ws';

const WS_URL = 'ws://localhost:4000';
const NUM_AGENTS = 500;
const TICK_RATE_MS = 100; // 10 updates per second

const agents = [];

// Initialize 500 random agents around a fictional city center (e.g. San Francisco)
const CITY_CENTER = { lat: 37.7749, lng: -122.4194 };

for (let i = 0; i < NUM_AGENTS; i++) {
  agents.push({
    id: `agent_${i}`,
    lat: CITY_CENTER.lat + (Math.random() - 0.5) * 0.1,
    lng: CITY_CENTER.lng + (Math.random() - 0.5) * 0.1,
    heading: Math.random() * 360,
    velocity: 30 + Math.random() * 40, // km/h
    hazard: 'none'
  });
}

function connectAndStream() {
  const ws = new WebSocket(WS_URL);

  ws.on('open', () => {
    console.log('[Mock Telemetry] Connected to Nav-Core WebSockets.');

    setInterval(() => {
      // Simulate movement and anomalies
      const anomalyRoll = Math.random();
      let anomalyActive = false;
      let anomalyType = 'none';

      if (anomalyRoll > 0.99) {
        anomalyActive = true;
        anomalyType = Math.random() > 0.5 ? 'TRAFFIC_JAM' : 'SEVERE_WEATHER';
        console.log(`[Mock Telemetry] ANOMALY DETECTED: ${anomalyType}`);
      }

      for (let i = 0; i < agents.length; i++) {
        const agent = agents[i];
        
        // Move agent
        agent.lat += (Math.cos(agent.heading * Math.PI / 180) * agent.velocity) * 0.000001;
        agent.lng += (Math.sin(agent.heading * Math.PI / 180) * agent.velocity) * 0.000001;
        
        // Slight heading drift
        agent.heading += (Math.random() - 0.5) * 10;

        // Apply anomalies to a cluster
        if (anomalyActive && i < 50) {
          agent.velocity = 0;
          agent.hazard = anomalyType;
        } else {
          // Normal driving
          agent.velocity = Math.min(80, Math.max(10, agent.velocity + (Math.random() - 0.5) * 5));
          agent.hazard = 'none';
        }
      }

      ws.send(JSON.stringify({
        type: 'TELEMETRY_STREAM',
        payload: agents
      }));

    }, TICK_RATE_MS);
  });

  ws.on('error', (err) => console.error('[Mock Telemetry] Error:', err));
  ws.on('close', () => {
    console.log('[Mock Telemetry] Disconnected. Reconnecting in 2s...');
    setTimeout(connectAndStream, 2000);
  });
}

connectAndStream();
