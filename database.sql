-- Create database
CREATE DATABASE IF NOT EXISTS anonymous_chat;
USE anonymous_chat;

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sender VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample messages
INSERT INTO messages (sender, content) VALUES
('Anonymous', 'Someone order Bomvital!'),
('Anonymous', 'hahahahah!!'),
('Anonymous', 'I''m Excited For this Event! Ho-Ho'),
('You', 'Hi Guysss 💤'),
('Anonymous', 'Hello!'),
('Anonymous', 'Yesass!!!!!!!'),
('You', 'Maybe I am not attending this event!'),
('Kirridon Gadhu', 'We have Surprise For you!!');