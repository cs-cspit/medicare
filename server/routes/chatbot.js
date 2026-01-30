const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Mock AI responses for medical queries
const getMedicalResponse = (message) => {
  const lowerMessage = message.toLowerCase();
  
  // Common medical queries and responses
  const responses = {
    'headache': 'For headaches, you can try: 1) Rest in a quiet, dark room 2) Apply cold or warm compress 3) Stay hydrated 4) Consider over-the-counter pain relievers like acetaminophen or ibuprofen. If headaches persist or worsen, please consult your doctor.',
    
    'fever': 'For fever management: 1) Rest and stay hydrated 2) Take acetaminophen or ibuprofen as directed 3) Use cool compresses 4) Wear light clothing. Seek immediate medical attention if fever exceeds 103°F (39.4°C) or persists for more than 3 days.',
    
    'cough': 'For cough relief: 1) Stay hydrated with warm liquids 2) Use honey (not for children under 1 year) 3) Try throat lozenges 4) Use a humidifier. Consult a doctor if cough persists for more than 2 weeks or is accompanied by blood.',
    
    'stomach pain': 'For stomach pain: 1) Try the BRAT diet (bananas, rice, applesauce, toast) 2) Stay hydrated 3) Avoid dairy and fatty foods 4) Apply heat to the area. Seek medical attention if pain is severe or accompanied by vomiting, fever, or blood.',
    
    'appointment': 'To book an appointment: 1) Go to the "Book Appointment" section 2) Select your preferred doctor 3) Choose an available time slot 4) Provide reason for visit. You can also reschedule or cancel existing appointments from your dashboard.',
    
    'prescription': 'To view your prescriptions: 1) Go to "My Prescriptions" in your dashboard 2) You can see active and past prescriptions 3) Check dosage instructions and duration 4) Set medication reminders. Always follow your doctor\'s instructions.',
    
    'emergency': 'For medical emergencies: 1) Call emergency services (911) immediately 2) Go to the nearest emergency room 3) Contact your doctor if available. This chatbot is not for emergency situations.',
  };

  // Find matching response
  for (const [key, response] of Object.entries(responses)) {
    if (lowerMessage.includes(key)) {
      return response;
    }
  }

  // Default response
  return 'I understand you have a medical question. While I can provide general health information, I recommend consulting with your doctor for personalized medical advice. You can book an appointment through our platform or contact your healthcare provider directly.';
};

// Send message to chatbot
router.post('/message', [
  authenticateToken,
  body('message').notEmpty().withMessage('Message is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { message } = req.body;

    // In a real implementation, you would call an AI API here
    // For now, we'll use mock responses
    const response = getMedicalResponse(message);

    // Add medical disclaimer
    const disclaimer = '\n\n⚠️ Medical Disclaimer: This information is for educational purposes only and should not replace professional medical advice. Always consult with your healthcare provider for medical concerns.';

    res.json({
      message: response + disclaimer,
      timestamp: new Date(),
      type: 'bot'
    });
  } catch (error) {
    console.error('Chatbot message error:', error);
    res.status(500).json({ message: 'Failed to process message' });
  }
});

// Get chat history (optional - you can implement this if you want to store chat history)
router.get('/history', authenticateToken, async (req, res) => {
  try {
    // In a real implementation, you would fetch chat history from database
    // For now, return empty array
    res.json({ history: [] });
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({ message: 'Failed to get chat history' });
  }
});

// Clear chat history
router.delete('/history', authenticateToken, async (req, res) => {
  try {
    // In a real implementation, you would clear chat history from database
    res.json({ message: 'Chat history cleared successfully' });
  } catch (error) {
    console.error('Clear chat history error:', error);
    res.status(500).json({ message: 'Failed to clear chat history' });
  }
});

// Get medical information (common queries)
router.get('/medical-info', authenticateToken, async (req, res) => {
  try {
    const medicalInfo = {
      commonSymptoms: [
        { name: 'Headache', description: 'Pain in the head or neck area' },
        { name: 'Fever', description: 'Body temperature above normal (98.6°F/37°C)' },
        { name: 'Cough', description: 'Sudden expulsion of air from the lungs' },
        { name: 'Stomach Pain', description: 'Discomfort in the abdominal area' },
        { name: 'Fatigue', description: 'Extreme tiredness or lack of energy' }
      ],
      emergencySymptoms: [
        'Chest pain or pressure',
        'Difficulty breathing',
        'Severe bleeding',
        'Loss of consciousness',
        'Severe allergic reaction',
        'High fever (above 103°F)',
        'Severe head injury'
      ],
      healthTips: [
        'Drink plenty of water daily',
        'Get 7-9 hours of sleep',
        'Exercise regularly',
        'Eat a balanced diet',
        'Wash hands frequently',
        'Schedule regular check-ups'
      ]
    };

    res.json(medicalInfo);
  } catch (error) {
    console.error('Get medical info error:', error);
    res.status(500).json({ message: 'Failed to get medical information' });
  }
});

module.exports = router;