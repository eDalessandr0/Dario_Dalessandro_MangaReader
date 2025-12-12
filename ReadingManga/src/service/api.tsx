// src/MangaDexService.tsx

const PROXY_BASE_URL = 'http://localhost:3001'; 

// DATI UTENTE 
const USERNAME = 'Cavol00'; 
const PASSWORD = 'D@rio2006'; 

// Interfacce 
interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

interface UserProfile {
  id: string;
  type: string;
  attributes: {
    username: string;
  };
}

// ====================================================================
// FUNZIONE 1: LOGIN A MANGADEX
// ====================================================================

export const authenticateMangaDex = async (): Promise<AuthTokens> => {
    
    const PROXY_URL = `${PROXY_BASE_URL}/api/login`; 

    try {
        const response = await fetch(PROXY_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: USERNAME, password: PASSWORD }),
        });

        const data = await response.json();

        if (!response.ok) {
            const errorMessage = data.error_description || 'Errore di autenticazione sconosciuto.';
            throw new Error(errorMessage);
        }

        console.log('--- ✅ AUTH SUCCESS (BROWSER LOG) ---');
        return data as AuthTokens;

    } catch (error) {
        const errorMessage = (error instanceof Error) ? error.message : 'Errore sconosciuto nella comunicazione.';
        throw new Error(errorMessage);
    }
};

// ====================================================================
// FUNZIONE 2: ACCESSO API (GET /user/me)
// ====================================================================

export const fetchUserProfile = async (accessToken: string): Promise<UserProfile> => {
    
    const PROXY_URL = `${PROXY_BASE_URL}/api/user`; 
    
    try {
        const response = await fetch(PROXY_URL, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${accessToken}`, 
            },
        });

        const data = await response.json();

        if (!response.ok) {
            const errorMessage = data.errors?.[0]?.detail || 'Errore nel recupero del profilo.';
            throw new Error(errorMessage);
        }

        console.log('--- ✅ USER PROFILE SUCCESS (BROWSER LOG) ---');
        console.log('Username recuperato:', data.data.attributes.username);
        return data.data as UserProfile;

    } catch (error) {
        const errorMessage = (error instanceof Error) ? error.message : 'Errore di rete.';
        throw new Error(errorMessage);
    }
};