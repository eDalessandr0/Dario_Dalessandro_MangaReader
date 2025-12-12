// backend/server.js

const express = require('express');
const bodyParser = require('body-parser');
const fetch = require('node-fetch');
const dotenv = require('dotenv');
const cors = require('cors'); 

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

const AUTH_URL = 'https://auth.mangadex.org/realms/mangadex/protocol/openid-connect/token';
const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;

// Middleware
app.use(cors({
    origin: 'http://localhost:5173', 
    methods: ['GET', 'POST'],
}));
app.use(bodyParser.json());

// ===============================================
// ENDPOINT 1: /api/login (Autenticazione)
// ===============================================
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body; 

    const authFormData = new URLSearchParams({
        grant_type: 'password',
        username: username,
        password: password,
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET, 
    }).toString();

    try {
        const response = await fetch(AUTH_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: authFormData,
        });

        const data = await response.json();
        
        console.log('✅ BACKEND LOG (LOGIN): Risposta MangaDex -', response.ok ? 'SUCCESS' : 'FAILURE');

        res.status(response.status).json(data);

    } catch (error) {
        console.error('❌ BACKEND ERROR (LOGIN):', error.message);
        res.status(500).json({ error: 'Errore interno del server proxy durante il login.' });
    }
});

// ===============================================
// ENDPOINT 2: /api/user (Chiamate API Protette)
// ===============================================
app.get('/api/user', async (req, res) => {
    // Il token arriva dal frontend nell'header Authorization
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Access Token mancante o non valido.' });
    }
    
    try {
        const response = await fetch('https://api.mangadex.org/user/me', {
            method: 'GET',
            headers: {
                // Inoltra il token a MangaDex
                'Authorization': authHeader, 
            },
        });

        const data = await response.json();
        
        console.log('✅ BACKEND LOG (USER): Risposta Profilo Utente -', response.ok ? 'SUCCESS' : 'FAILURE');

        res.status(response.status).json(data);

    } catch (error) {
        console.error('❌ BACKEND ERROR (USER):', error.message);
        res.status(500).json({ error: 'Errore interno del server durante il recupero del profilo.' });
    }
});


app.listen(PORT, () => {
    console.log(`🚀 Proxy Backend avviato su http://localhost:${PORT}`);
});