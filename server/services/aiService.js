// Simple AI service that works without Google Cloud
class AIService {
  constructor() {
    this.projectId = process.env.GOOGLE_CLOUD_PROJECT_ID;
    this.location = process.env.GOOGLE_CLOUD_LOCATION;
    this.useGoogleCloud = !!process.env.GOOGLE_APPLICATION_CREDENTIALS;
    
    if (this.useGoogleCloud) {
      try {
        const { PredictionServiceClient } = require('@google-cloud/aiplatform');
        const { TextServiceClient } = require('@google-cloud/language');
        
        this.predictionClient = new PredictionServiceClient({
          apiEndpoint: `${this.location}-aiplatform.googleapis.com`,
        });
        this.textClient = new TextServiceClient();
        console.log('✅ Google Cloud AI services initialized');
      } catch (error) {
        console.log('⚠️ Google Cloud AI services not available, using fallback');
        this.useGoogleCloud = false;
      }
    } else {
      console.log('⚠️ Google Cloud credentials not found, using fallback AI service');
    }
  }

  /**
   * Analyze sentiment and emotional state of user message
   */
  async analyzeSentiment(text) {
    if (this.useGoogleCloud && this.textClient) {
      try {
        const document = {
          content: text,
          type: 'PLAIN_TEXT',
        };

        const [result] = await this.textClient.analyzeSentiment({ document });
        const sentiment = result.documentSentiment;

        return {
          score: sentiment.score, // -1 to 1
          magnitude: sentiment.magnitude, // 0 to infinity
          emotionalState: this.determineEmotionalState(sentiment.score, sentiment.magnitude),
          confidence: Math.abs(sentiment.score) * sentiment.magnitude,
        };
      } catch (error) {
        console.error('Error analyzing sentiment with Google Cloud:', error);
        return this.fallbackSentimentAnalysis(text);
      }
    }
    
    return this.fallbackSentimentAnalysis(text);
  }

  /**
   * Fallback sentiment analysis using simple keyword matching
   */
  fallbackSentimentAnalysis(text) {
    const positiveWords = ['great', 'good', 'happy', 'excited', 'amazing', 'wonderful', 'fantastic', 'excellent', 'awesome', 'love', 'best', 'perfect', 'brilliant', 'outstanding', 'thrilled', 'delighted', 'pleased', 'satisfied', 'content', 'joyful', 'cheerful', 'optimistic', 'hopeful', 'confident', 'proud', 'accomplished', 'successful', 'victorious', 'triumphant', 'elated', 'ecstatic'];
    const negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'sad', 'angry', 'frustrated', 'disappointed', 'worried', 'anxious', 'stressed', 'overwhelmed', 'depressed', 'lonely', 'hurt', 'pain', 'suffering', 'struggling', 'difficult', 'hard', 'tough', 'challenging', 'problem', 'issue', 'trouble', 'crisis', 'emergency', 'urgent', 'critical', 'desperate', 'hopeless', 'helpless', 'lost', 'confused', 'scared', 'afraid', 'fearful', 'nervous', 'panic', 'breakdown', 'collapse', 'fail', 'failure', 'defeat', 'rejection', 'abandonment', 'isolation', 'exclusion', 'bullying', 'harassment', 'abuse', 'trauma', 'grief', 'loss', 'death', 'suicide', 'kill', 'harm', 'hurt', 'cut', 'self-harm', 'overdose', 'end', 'die', 'dead'];
    
    const words = text.toLowerCase().split(/\s+/);
    let positiveCount = 0;
    let negativeCount = 0;
    
    words.forEach(word => {
      if (positiveWords.includes(word)) positiveCount++;
      if (negativeWords.includes(word)) negativeCount++;
    });
    
    const totalWords = words.length;
    const positiveRatio = positiveCount / totalWords;
    const negativeRatio = negativeCount / totalWords;
    
    let score = 0;
    let emotionalState = 'neutral';
    
    if (positiveRatio > negativeRatio) {
      score = Math.min(positiveRatio * 2, 1);
      if (score > 0.6) emotionalState = 'positive';
      else if (score > 0.3) emotionalState = 'slightly_positive';
    } else if (negativeRatio > positiveRatio) {
      score = -Math.min(negativeRatio * 2, 1);
      if (score < -0.6) emotionalState = 'very_negative';
      else if (score < -0.3) emotionalState = 'negative';
      else emotionalState = 'slightly_negative';
    }
    
    return {
      score: score,
      magnitude: Math.abs(score),
      emotionalState: emotionalState,
      confidence: Math.abs(score),
    };
  }

  /**
   * Determine emotional state based on sentiment analysis
   */
  determineEmotionalState(score, magnitude) {
    if (magnitude < 0.1) return 'neutral';
    
    if (score > 0.3) return 'positive';
    if (score > 0.1) return 'slightly_positive';
    if (score > -0.1) return 'neutral';
    if (score > -0.3) return 'slightly_negative';
    if (score > -0.6) return 'negative';
    return 'very_negative';
  }

  /**
   * Generate empathetic response using Vertex AI or fallback
   */
  async generateResponse(userMessage, emotionalState, conversationHistory = []) {
    if (this.useGoogleCloud && this.predictionClient) {
      try {
        const prompt = this.buildPrompt(userMessage, emotionalState, conversationHistory);
        
        const instance = {
          prompt: prompt,
          maxOutputTokens: 500,
          temperature: 0.7,
          topP: 0.8,
          topK: 40,
        };

        const parameters = {
          temperature: 0.7,
          maxOutputTokens: 500,
          topP: 0.8,
          topK: 40,
        };

        const request = {
          endpoint: `projects/${this.projectId}/locations/${this.location}/publishers/google/models/text-bison@001`,
          instances: [instance],
          parameters: parameters,
        };

        const [response] = await this.predictionClient.predict(request);
        const generatedText = response.predictions[0].content;

        return {
          message: this.cleanResponse(generatedText),
          emotionalState: emotionalState,
          suggestions: this.generateSuggestions(emotionalState),
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error('Error generating response with Google Cloud:', error);
        return this.getFallbackResponse(emotionalState, userMessage);
      }
    }
    
    return this.getFallbackResponse(emotionalState, userMessage);
  }

  /**
   * Build context-aware prompt for the AI
   */
  buildPrompt(userMessage, emotionalState, conversationHistory) {
    const context = this.getCulturalContext();
    const emotionalGuidance = this.getEmotionalGuidance(emotionalState);
    
    return `You are Aura, a compassionate AI wellness companion designed specifically for Indian youth. You provide empathetic, culturally-aware support for mental health and emotional wellbeing.

${context}

Current emotional state: ${emotionalState}
User message: "${userMessage}"

${emotionalGuidance}

Guidelines:
- Be warm, non-judgmental, and culturally sensitive
- Use simple, relatable language for young people
- Avoid clinical terminology
- Offer practical, actionable advice
- Acknowledge their feelings without minimizing them
- Suggest appropriate self-help tools when relevant
- Keep responses concise but meaningful (2-3 sentences)

Respond as Aura:`;
  }

  /**
   * Get cultural context for Indian youth
   */
  getCulturalContext() {
    return `Cultural Context:
- You understand the pressures Indian youth face: academic stress, family expectations, social media, career uncertainty
- You're aware of cultural nuances around mental health discussions in Indian families
- You respect traditional values while being progressive about mental health
- You understand the importance of family, community, and academic success in Indian culture
- You're familiar with common stressors like competitive exams, arranged marriage pressures, and social expectations`;
  }

  /**
   * Get emotional guidance based on detected state
   */
  getEmotionalGuidance(emotionalState) {
    const guidance = {
      very_negative: 'The user seems to be in significant distress. Be extra gentle, validate their feelings, and consider suggesting crisis resources if appropriate.',
      negative: 'The user is feeling down. Offer comfort, validation, and gentle encouragement. Suggest simple self-help activities.',
      slightly_negative: 'The user is having a tough time. Listen actively and offer supportive suggestions.',
      neutral: 'The user seems stable. Engage naturally and offer general wellness tips or check how they\'re doing.',
      slightly_positive: 'The user is doing okay. Build on their positive energy and offer encouragement.',
      positive: 'The user is in good spirits. Celebrate with them and offer ways to maintain their positive state.',
    };
    
    return guidance[emotionalState] || guidance.neutral;
  }

  /**
   * Clean and format AI response
   */
  cleanResponse(response) {
    return response
      .replace(/^Aura:\s*/i, '')
      .replace(/^Response:\s*/i, '')
      .trim()
      .replace(/\n+/g, ' ')
      .substring(0, 500);
  }

  /**
   * Generate contextual suggestions based on emotional state
   */
  generateSuggestions(emotionalState) {
    const suggestions = {
      very_negative: [
        'Breathing exercise',
        'Crisis resources',
        'Grounding technique',
        'Professional help'
      ],
      negative: [
        'Mindfulness exercise',
        'Mood check-in',
        'Breathing technique',
        'Positive affirmations'
      ],
      slightly_negative: [
        'Quick mood boost',
        'Stress relief tips',
        'Self-care reminder'
      ],
      neutral: [
        'Wellness check-in',
        'Daily reflection',
        'Gratitude practice'
      ],
      slightly_positive: [
        'Maintain positivity',
        'Goal setting',
        'Celebration practice'
      ],
      positive: [
        'Share your joy',
        'Help others',
        'Build on success'
      ],
    };
    
    return suggestions[emotionalState] || suggestions.neutral;
  }

  /**
   * Fallback response when AI service fails
   */
  getFallbackResponse(emotionalState, userMessage = '') {
    // More intelligent fallback responses based on message content
    const message = userMessage.toLowerCase();
    
    // Check for specific topics
    if (message.includes('exam') || message.includes('study') || message.includes('test')) {
      const examResponses = {
        very_negative: "I can see you're really stressed about your exams. This is completely understandable - academic pressure can be overwhelming. Remember, your worth isn't determined by exam results. Would you like to talk about what's making you feel this way?",
        negative: "Exam stress is so common among students, and it's completely normal to feel this way. You're not alone in this. What specific aspects of your studies are worrying you most?",
        slightly_negative: "It sounds like you're feeling some pressure about your studies. That's a very common experience. What's one small thing you could do to feel more prepared?",
        neutral: "How are you feeling about your upcoming exams? Is there anything specific you'd like to discuss about your studies?",
        slightly_positive: "It's great that you're thinking about your studies! What's been working well for you in your preparation?",
        positive: "That's wonderful that you're feeling confident about your studies! What strategies have been helping you stay positive and prepared?"
      };
      return {
        message: examResponses[emotionalState] || examResponses.neutral,
        emotionalState: emotionalState,
        suggestions: this.generateSuggestions(emotionalState),
        timestamp: new Date().toISOString(),
      };
    }
    
    if (message.includes('family') || message.includes('parents') || message.includes('mother') || message.includes('father')) {
      const familyResponses = {
        very_negative: "Family relationships can be really challenging, especially when there are different expectations. Your feelings about this are completely valid. Would you like to talk about what's happening?",
        negative: "Family dynamics can be complex, and it's okay to feel frustrated or confused. What's the main challenge you're facing with your family right now?",
        slightly_negative: "It sounds like there might be some tension with your family. That can be really difficult to navigate. What's one thing that might help improve the situation?",
        neutral: "How are things going with your family lately? Is there anything you'd like to discuss about your relationships at home?",
        slightly_positive: "It's nice to hear you're thinking about your family! What's been going well in your relationships at home?",
        positive: "That's wonderful that you're feeling good about your family relationships! What's been contributing to this positive dynamic?"
      };
      return {
        message: familyResponses[emotionalState] || familyResponses.neutral,
        emotionalState: emotionalState,
        suggestions: this.generateSuggestions(emotionalState),
        timestamp: new Date().toISOString(),
      };
    }
    
    if (message.includes('friend') || message.includes('social') || message.includes('lonely') || message.includes('alone')) {
      const socialResponses = {
        very_negative: "Feeling isolated or having trouble with friendships can be really painful. You're not alone in experiencing this. Would you like to talk about what's making you feel this way?",
        negative: "Social relationships can be challenging, and it's completely normal to struggle with them sometimes. What's the main issue you're facing with your friends or social life?",
        slightly_negative: "It sounds like you might be having some challenges with your social connections. That can be tough. What's one small step you could take to feel more connected?",
        neutral: "How are your friendships and social connections going lately? Is there anything you'd like to discuss about your relationships?",
        slightly_positive: "It's great that you're thinking about your social connections! What's been going well in your friendships lately?",
        positive: "That's wonderful that you're feeling good about your social life! What's been contributing to these positive relationships?"
      };
      return {
        message: socialResponses[emotionalState] || socialResponses.neutral,
        emotionalState: emotionalState,
        suggestions: this.generateSuggestions(emotionalState),
        timestamp: new Date().toISOString(),
      };
    }
    
    // General responses
    const fallbacks = {
      very_negative: "I can sense you're going through a really tough time right now. Please know that your feelings are valid and you're not alone. Would you like to try a breathing exercise or would you prefer to talk about what's on your mind?",
      negative: "It sounds like you're having a difficult day. That's completely okay - we all have those moments. I'm here to listen and support you. What would help you feel a little better right now?",
      slightly_negative: "I hear that things aren't quite right for you today. Sometimes just acknowledging that can be the first step. What's one small thing that might help you feel a bit more centered?",
      neutral: "Thanks for sharing that with me. How are you feeling overall today? Is there anything specific you'd like to talk about or work on?",
      slightly_positive: "It's great to hear that you're doing okay! What's been going well for you lately? I'd love to help you build on that positive energy.",
      positive: "I'm so glad to hear you're feeling good! That's wonderful. What's contributing to your positive mood today? Let's see how we can keep this momentum going!",
    };
    
    return {
      message: fallbacks[emotionalState] || fallbacks.neutral,
      emotionalState: emotionalState,
      suggestions: this.generateSuggestions(emotionalState),
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Detect crisis indicators in user message
   */
  async detectCrisis(userMessage) {
    const crisisKeywords = [
      'suicide', 'kill myself', 'end it all', 'not worth living',
      'harm myself', 'hurt myself', 'self harm', 'cut myself',
      'overdose', 'take pills', 'jump off', 'hang myself',
      'no point', 'better off dead', 'world without me'
    ];
    
    const message = userMessage.toLowerCase();
    const hasCrisisKeywords = crisisKeywords.some(keyword => message.includes(keyword));
    
    // Also check sentiment for very negative emotional state
    const sentiment = await this.analyzeSentiment(userMessage);
    const isVeryNegative = sentiment.emotionalState === 'very_negative' && sentiment.confidence > 0.7;
    
    return {
      isCrisis: hasCrisisKeywords || isVeryNegative,
      confidence: hasCrisisKeywords ? 0.9 : sentiment.confidence,
      indicators: hasCrisisKeywords ? 'keywords' : 'sentiment',
      sentiment: sentiment,
    };
  }
}

module.exports = new AIService();
