import React, { useEffect, useState } from 'react';
import './App.css';
import { fetchHealthCheck } from './services/api';

function App() {
  const [status, setStatus] = useState<string>('Connecting...');

  useEffect(() => {
    const checkServer = async () => {
      try {
        const data = await fetchHealthCheck();
        setStatus(`Connected: ${data.message}`);
      } catch (error) {
        setStatus('Failed to connect to server');
        console.error('Connection error:', error);
      }
    };

    checkServer();
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Full-Stack Application</h1>
        <p>React + Express + PostgreSQL</p>
        <div className="status">
          <strong>Server Status:</strong> {status}
        </div>
      </header>
    </div>
  );
}

export default App;
