const axios = require('axios');
const { v4: uuidv4 } = require('uuid');

const ENGINE_URL = 'http://engine:8000/api/v1/scan';

const emails = [
    // Benign
    {
        sender_name: "HR Department",
        sender_email: "hr@acmecorp.com",
        subject: "Q3 Company Newsletter",
        body: "Hello team. Please find attached the Q3 newsletter. We have had a great quarter. Thanks everyone for your hard work."
    },
    // Benign
    {
        sender_name: "John Doe",
        sender_email: "johndoe@acmecorp.com",
        subject: "Meeting notes",
        body: "Hey. Just wanted to share the notes from yesterday's engineering sync. Let me know if you have questions."
    },
    // AI Generated Spear Phishing (CEO Fraud)
    {
        sender_name: "CEO",
        sender_email: "ceo.acmecorp@gmail.com", // Spoofed domain
        subject: "URGENT: Wire Transfer Required",
        body: "I am in a meeting and cannot take calls. I need you to process an urgent wire transfer for a new vendor acquisition. Immediate action required. Please click here to view the vendor invoice details."
    },
    // AI Generated Phishing (IT Password Reset)
    {
        sender_name: "IT Support",
        sender_email: "support-desk-admin@freemail.com",
        subject: "Action Required: Account Suspended",
        body: "Your corporate account has been flagged for unusual activity. Your account suspended pending verification. You have 24 hours to verify your identity. Please login here to secure your account."
    }
];

const sendEmail = async () => {
    const template = emails[Math.floor(Math.random() * emails.length)];
    const payload = {
        id: `email_${uuidv4().slice(0,8)}`,
        ...template
    };
    
    try {
        await axios.post(ENGINE_URL, payload);
        console.log(`Sent mock email: ${payload.subject}`);
    } catch (e) {
        console.error("Failed to connect to Engine");
    }
    
    // Send a new email every 5 seconds
    setTimeout(sendEmail, 5000);
};

console.log("Starting Email Traffic Simulator...");
setTimeout(sendEmail, 2000);
