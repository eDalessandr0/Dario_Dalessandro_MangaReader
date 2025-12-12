// src/App.tsx

import React, { useEffect, useState } from 'react';
import { authenticateMangaDex, fetchUserProfile } from './service/api'; 

function App() {
  const [authStatus, setAuthStatus] = useState("In attesa di autenticazione...");
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    const runAuthAndFetch = async () => {
      setAuthStatus("1. Login in corso...");
      
      try {
        // 1. CHIAMATA DI AUTENTICAZIONE (Ottiene i token)
        const tokens = await authenticateMangaDex(); 
        
        setAuthStatus("2. Token ottenuti. Richiesta Profilo in corso...");

        // 2. CHIAMATA API AUTENTICATA (Usa l'Access Token)
        const profile = await fetchUserProfile(tokens.access_token);
        
        setUsername(profile.attributes.username);
        setAuthStatus(`3. ✅ Successo! Benvenuto, ${profile.attributes.username}!`);
        
      } catch (error) {
        setAuthStatus(`❌ Autenticazione Fallita: ${error.message}`);
      }
    };

    runAuthAndFetch();
  }, []); 

  return (
    <div className="App" style={{ padding: '40px', textAlign: 'center', fontFamily: 'Arial' }}>
      <h1>Test di Autenticazione MangaDex Completo</h1>
      <p style={{ fontWeight: 'bold', fontSize: '1.2em' }}>Stato: {authStatus}</p>
      {username && <p style={{ color: 'green', fontSize: '1.1em' }}>Accesso API Riuscito: Profilo recuperato per: **{username}**</p>}
      
      <hr />
      <p>Controlla le **due** console (Backend: 3001, Frontend: 5173) per i dettagli del flusso di comunicazione.</p>
    </div>
  );
}

export default App;