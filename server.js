const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
require('dotenv').config();

// Initialize Firebase Admin SDK
const serviceAccount = require('./data/event-management-151bf-firebase-adminsdk-fbsvc-7b9a5dfb7f.json'); // Replace with your file path

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: process.env.FIREBASE_DATABASE_URL // Optional for Realtime Database
});

const db = admin.firestore();
const app = express();


app.use(cors());
app.use(express.json());



// Basic API route
app.get('/', (req, res) => {
    res.send('Event Management API is running!');
});

// GET all events
app.get('/events', async (req, res) => {
    try {
        const eventsSnapshot = await db.collection('events').get();
        const events = [];
        eventsSnapshot.forEach(doc => {
            events.push({ id: doc.id, ...doc.data() });
        });
        res.status(200).json(events);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// POST a new event
app.post('/events', async (req, res) => {
    try {
        const newEvent = req.body;
        const eventRef = await db.collection('events').add(newEvent);
        res.status(201).json({ id: eventRef.id });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// POST request for login check
app.post('/login', async (req, res) => {
    try {
        const reqBody = req.body;
        const usersRef = db.collection('users');
        const usersSnapshot = await usersRef.where('username', '==', reqBody.username).where('password', '==', reqBody.password).get();
        const users = [];
        usersSnapshot.forEach(doc => {
            users.push({ id: doc.id, ...doc.data() });
        });
        res.status(200).json(users);
    } catch (error) {
        res.status(500).send(error.message);
    }
});


// ... Event-related API routes (e.g., CRUD operations) go here

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

