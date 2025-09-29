const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'password',
    database: 'anonymous_chat'
});

// Connect to MySQL
db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Create messages table if it doesn't exist
const createTableQuery = `
    CREATE TABLE IF NOT EXISTS messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        sender VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
`;

db.query(createTableQuery, (err) => {
    if (err) {
        console.error('Error creating table:', err);
    } else {
        console.log('Messages table ready');
        
        // Insert sample messages if the table is empty
        const checkMessagesQuery = 'SELECT COUNT(*) as count FROM messages';
        db.query(checkMessagesQuery, (err, results) => {
            if (err) {
                console.error('Error checking messages:', err);
                return;
            }
            
            if (results[0].count === 0) {
                const insertSampleMessages = `
                    INSERT INTO messages (sender, content) VALUES
                    ('Anonymous', 'Someone order Bomvital!'),
                    ('Anonymous', 'hahahahah!!'),
                    ('Anonymous', 'I''m Excited For this Event! Ho-Ho'),
                    ('You', 'Hi Guysss 💤'),
                    ('Anonymous', 'Hello!'),
                    ('Anonymous', 'Yesass!!!!!!!'),
                    ('You', 'Maybe I am not attending this event!'),
                    ('Kirridon Gadhu', 'We have Surprise For you!!')
                `;
                
                db.query(insertSampleMessages, (err) => {
                    if (err) {
                        console.error('Error inserting sample messages:', err);
                    } else {
                        console.log('Sample messages inserted');
                    }
                });
            }
        });
    }
});

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Get all messages
app.get('/messages', (req, res) => {
    const query = 'SELECT * FROM messages ORDER BY timestamp ASC';
    
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching messages:', err);
            res.status(500).json({ error: 'Failed to fetch messages' });
        } else {
            // Format timestamp to readable time
            const formattedResults = results.map(message => {
                const date = new Date(message.timestamp);
                const hours = date.getHours();
                const minutes = date.getMinutes();
                const ampm = hours >= 12 ? 'PM' : 'AM';
                const formattedHours = hours % 12 || 12;
                const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
                
                return {
                    ...message,
                    time: `${formattedHours}:${formattedMinutes} ${ampm}`,
                    type: message.sender === 'You' ? 'sent' : 'received'
                };
            });
            
            res.json(formattedResults);
        }
    });
});

// Add a new message
app.post('/messages', (req, res) => {
    const { sender, content } = req.body;
    
    if (!sender || !content) {
        return res.status(400).json({ error: 'Sender and content are required' });
    }
    
    const query = 'INSERT INTO messages (sender, content) VALUES (?, ?)';
    
    db.query(query, [sender, content], (err, results) => {
        if (err) {
            console.error('Error adding message:', err);
            res.status(500).json({ error: 'Failed to add message' });
        } else {
            // Get the newly inserted message with formatted time
            const getMessageQuery = 'SELECT * FROM messages WHERE id = ?';
            db.query(getMessageQuery, [results.insertId], (err, messageResults) => {
                if (err) {
                    console.error('Error fetching new message:', err);
                    res.json({ id: results.insertId, sender, content });
                } else {
                    const message = messageResults[0];
                    const date = new Date(message.timestamp);
                    const hours = date.getHours();
                    const minutes = date.getMinutes();
                    const ampm = hours >= 12 ? 'PM' : 'AM';
                    const formattedHours = hours % 12 || 12;
                    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
                    
                    res.json({
                        ...message,
                        time: `${formattedHours}:${formattedMinutes} ${ampm}`,
                        type: message.sender === 'You' ? 'sent' : 'received'
                    });
                }
            });
        }
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser`);
});