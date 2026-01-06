import React, { createContext, useContext, useState, useCallback } from 'react';
import { chatService } from '../services/chatService';

const ChatContext = createContext();

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [emotionalState, setEmotionalState] = useState('neutral');
  const [crisisDetected, setCrisisDetected] = useState(false);

  // Start a new chat session
  const startSession = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await chatService.startSession();
      
      setSessionId(response.sessionId);
      setMessages([{
        id: Date.now(),
        type: 'bot',
        content: response.message,
        timestamp: response.timestamp,
        emotionalState: response.emotionalState,
        suggestions: response.suggestions,
      }]);
      
      return response;
    } catch (err) {
      setError('Failed to start chat session. Please try again.');
      console.error('Session start error:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Send a message
  const sendMessage = useCallback(async (content) => {
    if (!sessionId || !content.trim()) {
      return;
    }

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: content.trim(),
      timestamp: new Date().toISOString(),
    };

    // Add user message immediately
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await chatService.sendMessage(sessionId, content);
      
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: response.message,
        timestamp: response.timestamp,
        emotionalState: response.emotionalState,
        suggestions: response.suggestions,
      };

      setMessages(prev => [...prev, botMessage]);
      setEmotionalState(response.emotionalState);
      
      // Check for crisis detection
      if (response.crisisDetected) {
        setCrisisDetected(true);
      }

      return response;
    } catch (err) {
      setError('Failed to send message. Please try again.');
      console.error('Send message error:', err);
      
      // Add error message
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: 'I apologize, but I\'m having trouble responding right now. Please try again in a moment.',
        timestamp: new Date().toISOString(),
        isError: true,
      };
      
      setMessages(prev => [...prev, errorMessage]);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [sessionId]);

  // Clear conversation history
  const clearHistory = useCallback(async () => {
    if (!sessionId) return;

    try {
      await chatService.clearHistory(sessionId);
      setMessages([]);
      setEmotionalState('neutral');
      setCrisisDetected(false);
    } catch (err) {
      console.error('Clear history error:', err);
      // Still clear local state even if API call fails
      setMessages([]);
      setEmotionalState('neutral');
      setCrisisDetected(false);
    }
  }, [sessionId]);

  // Get conversation history
  const getHistory = useCallback(async () => {
    if (!sessionId) return [];

    try {
      const response = await chatService.getHistory(sessionId);
      setMessages(response.messages || []);
      return response.messages || [];
    } catch (err) {
      console.error('Get history error:', err);
      return [];
    }
  }, [sessionId]);

  // Reset session
  const resetSession = useCallback(() => {
    setSessionId(null);
    setMessages([]);
    setEmotionalState('neutral');
    setCrisisDetected(false);
    setError(null);
    setIsLoading(false);
  }, []);

  const value = {
    // State
    sessionId,
    messages,
    isLoading,
    error,
    emotionalState,
    crisisDetected,
    
    // Actions
    startSession,
    sendMessage,
    clearHistory,
    getHistory,
    resetSession,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};
