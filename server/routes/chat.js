const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');
const { validateMessage, sanitizeInput } = require('../middleware/validation');
const { encryptMessage, decryptMessage } = require('../utils/encryption');

// Store conversation history in memory (in production, use Redis or database)
const conversations = new Map();

/**
 * POST /api/chat/message
 * Send a message to the chatbot
 */
router.post('/message', validateMessage, async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    
    if (!message || !sessionId) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Both message and sessionId are required',
      });
    }

    // Sanitize user input
    const sanitizedMessage = sanitizeInput(message);
    
    // Get or create conversation history
    if (!conversations.has(sessionId)) {
      conversations.set(sessionId, []);
    }
    const conversationHistory = conversations.get(sessionId);

    // Analyze sentiment and emotional state
    const sentimentAnalysis = await aiService.analyzeSentiment(sanitizedMessage);
    
    // Check for crisis indicators
    const crisisDetection = await aiService.detectCrisis(sanitizedMessage);
    
    // Generate AI response
    const aiResponse = await aiService.generateResponse(
      sanitizedMessage,
      sentimentAnalysis.emotionalState,
      conversationHistory
    );

    // Store conversation (encrypted)
    const userMessage = {
      type: 'user',
      content: encryptMessage(sanitizedMessage),
      timestamp: new Date().toISOString(),
      sentiment: sentimentAnalysis,
    };

    const botMessage = {
      type: 'bot',
      content: encryptMessage(aiResponse.message),
      timestamp: aiResponse.timestamp,
      emotionalState: aiResponse.emotionalState,
      suggestions: aiResponse.suggestions,
    };

    conversationHistory.push(userMessage, botMessage);

    // Prepare response
    const response = {
      message: aiResponse.message,
      emotionalState: aiResponse.emotionalState,
      suggestions: aiResponse.suggestions,
      timestamp: aiResponse.timestamp,
      sessionId: sessionId,
    };

    // Add crisis response if detected
    if (crisisDetection.isCrisis) {
      response.crisisDetected = true;
      response.crisisResources = {
        helpline: process.env.HELPLINE_NUMBER || '1800-599-0019',
        message: 'I\'m concerned about what you\'ve shared. Please consider reaching out to a mental health professional or crisis helpline. You\'re not alone, and there are people who want to help.',
        immediateSupport: [
          'National Suicide Prevention Helpline: 1800-599-0019',
          'KIRAN Mental Health Helpline: 1800-599-0019',
          'iCall: 022-25521111'
        ]
      };
    }

    res.json(response);

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      error: 'Failed to process message',
      message: 'Something went wrong. Please try again.',
    });
  }
});

/**
 * GET /api/chat/history/:sessionId
 * Get conversation history for a session
 */
router.get('/history/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    if (!conversations.has(sessionId)) {
      return res.json({ messages: [] });
    }

    const conversationHistory = conversations.get(sessionId);
    
    // Decrypt messages for response
    const decryptedHistory = conversationHistory.map(msg => ({
      ...msg,
      content: decryptMessage(msg.content),
    }));

    res.json({ messages: decryptedHistory });

  } catch (error) {
    console.error('History retrieval error:', error);
    res.status(500).json({
      error: 'Failed to retrieve history',
      message: 'Something went wrong. Please try again.',
    });
  }
});

/**
 * DELETE /api/chat/history/:sessionId
 * Delete conversation history for a session
 */
router.delete('/history/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    if (conversations.has(sessionId)) {
      conversations.delete(sessionId);
    }

    res.json({ 
      message: 'Conversation history deleted successfully',
      sessionId: sessionId 
    });

  } catch (error) {
    console.error('History deletion error:', error);
    res.status(500).json({
      error: 'Failed to delete history',
      message: 'Something went wrong. Please try again.',
    });
  }
});

/**
 * POST /api/chat/start
 * Start a new conversation session
 */
router.post('/start', async (req, res) => {
  try {
    const sessionId = generateSessionId();
    const welcomeMessage = {
      message: "Hi there! I'm Aura, your wellness companion. I'm here to listen, support, and help you navigate whatever you're going through. How are you feeling today?",
      emotionalState: 'neutral',
      suggestions: ['Mood check-in', 'Share your thoughts', 'Wellness tips'],
      timestamp: new Date().toISOString(),
      sessionId: sessionId,
    };

    // Initialize conversation
    conversations.set(sessionId, []);

    res.json(welcomeMessage);

  } catch (error) {
    console.error('Session start error:', error);
    res.status(500).json({
      error: 'Failed to start session',
      message: 'Something went wrong. Please try again.',
    });
  }
});

/**
 * Generate a unique session ID
 */
function generateSessionId() {
  return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

module.exports = router;
