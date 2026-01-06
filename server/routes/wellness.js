const express = require('express');
const router = express.Router();

/**
 * GET /api/wellness/exercises
 * Get available wellness exercises
 */
router.get('/exercises', (req, res) => {
  try {
    const exercises = {
      breathing: [
        {
          id: 'box-breathing',
          name: 'Box Breathing',
          description: 'A simple 4-4-4-4 breathing pattern to calm your mind',
          duration: '2-5 minutes',
          instructions: [
            'Breathe in slowly for 4 counts',
            'Hold your breath for 4 counts',
            'Breathe out slowly for 4 counts',
            'Hold empty for 4 counts',
            'Repeat this cycle'
          ],
          benefits: 'Reduces stress, improves focus, calms nervous system',
          culturalNote: 'This technique is similar to pranayama practices in yoga'
        },
        {
          id: '478-breathing',
          name: '4-7-8 Breathing',
          description: 'A relaxing breathing technique for better sleep and anxiety relief',
          duration: '3-5 minutes',
          instructions: [
            'Breathe in through your nose for 4 counts',
            'Hold your breath for 7 counts',
            'Breathe out through your mouth for 8 counts',
            'Repeat 3-4 times'
          ],
          benefits: 'Reduces anxiety, promotes sleep, activates parasympathetic nervous system',
          culturalNote: 'Great for exam stress and pre-presentation nerves'
        }
      ],
      mindfulness: [
        {
          id: 'body-scan',
          name: 'Body Scan Meditation',
          description: 'A gentle way to connect with your body and release tension',
          duration: '5-15 minutes',
          instructions: [
            'Lie down or sit comfortably',
            'Start from your toes, notice any sensations',
            'Slowly move your attention up through your body',
            'Notice each part without judgment',
            'End by taking a few deep breaths'
          ],
          benefits: 'Reduces physical tension, improves body awareness, promotes relaxation',
          culturalNote: 'Similar to yoga nidra practices, perfect for after long study sessions'
        },
        {
          id: 'mindful-walking',
          name: 'Mindful Walking',
          description: 'Turn your daily walk into a mindfulness practice',
          duration: '10-20 minutes',
          instructions: [
            'Walk at a comfortable pace',
            'Notice the sensation of your feet touching the ground',
            'Feel the air on your skin',
            'Listen to the sounds around you',
            'When your mind wanders, gently return to walking'
          ],
          benefits: 'Reduces stress, improves mood, increases present-moment awareness',
          culturalNote: 'Perfect for campus walks or evening strolls in your neighborhood'
        }
      ],
      grounding: [
        {
          id: '54321-technique',
          name: '5-4-3-2-1 Grounding',
          description: 'A quick technique to ground yourself when feeling overwhelmed',
          duration: '2-3 minutes',
          instructions: [
            'Name 5 things you can see',
            'Name 4 things you can touch',
            'Name 3 things you can hear',
            'Name 2 things you can smell',
            'Name 1 thing you can taste'
          ],
          benefits: 'Reduces anxiety, brings you to present moment, helps with panic attacks',
          culturalNote: 'Great for exam anxiety or before important presentations'
        },
        {
          id: 'safe-place',
          name: 'Safe Place Visualization',
          description: 'Create a mental sanctuary for peace and comfort',
          duration: '5-10 minutes',
          instructions: [
            'Close your eyes and imagine a safe, peaceful place',
            'Use all your senses to make it real',
            'Notice what you see, hear, feel, smell',
            'Spend time in this place, feeling safe and calm',
            'Know you can return here anytime'
          ],
          benefits: 'Reduces stress, provides emotional refuge, builds resilience',
          culturalNote: 'Could be your childhood home, a temple, or a peaceful garden'
        }
      ]
    };

    res.json(exercises);

  } catch (error) {
    console.error('Wellness exercises error:', error);
    res.status(500).json({
      error: 'Failed to retrieve exercises',
      message: 'Something went wrong. Please try again.',
    });
  }
});

/**
 * GET /api/wellness/mood-check
 * Get mood check-in questions
 */
router.get('/mood-check', (req, res) => {
  try {
    const moodCheck = {
      questions: [
        {
          id: 'energy-level',
          question: 'How is your energy level today?',
          type: 'scale',
          options: ['Very low', 'Low', 'Moderate', 'High', 'Very high'],
          culturalContext: 'Consider your study/work load and sleep quality'
        },
        {
          id: 'stress-level',
          question: 'How stressed do you feel right now?',
          type: 'scale',
          options: ['Not stressed', 'Slightly stressed', 'Moderately stressed', 'Very stressed', 'Extremely stressed'],
          culturalContext: 'Think about academic pressure, family expectations, or social situations'
        },
        {
          id: 'social-connection',
          question: 'How connected do you feel to others today?',
          type: 'scale',
          options: ['Very isolated', 'Somewhat isolated', 'Neutral', 'Somewhat connected', 'Very connected'],
          culturalContext: 'Consider family, friends, and community connections'
        },
        {
          id: 'academic-pressure',
          question: 'How are you handling academic pressure?',
          type: 'scale',
          options: ['Overwhelmed', 'Struggling', 'Managing okay', 'Doing well', 'Thriving'],
          culturalContext: 'Think about exams, assignments, and future career concerns'
        },
        {
          id: 'self-care',
          question: 'How well have you been taking care of yourself?',
          type: 'scale',
          options: ['Not at all', 'Poorly', 'Okay', 'Well', 'Very well'],
          culturalContext: 'Consider sleep, meals, exercise, and personal time'
        }
      ],
      followUpQuestions: {
        high_stress: 'What\'s contributing most to your stress right now?',
        low_energy: 'What might help you feel more energized?',
        isolation: 'What\'s one small way you could connect with someone today?',
        academic_struggle: 'What support do you need with your studies?',
        poor_self_care: 'What\'s one self-care activity you could do today?'
      }
    };

    res.json(moodCheck);

  } catch (error) {
    console.error('Mood check error:', error);
    res.status(500).json({
      error: 'Failed to retrieve mood check',
      message: 'Something went wrong. Please try again.',
    });
  }
});

/**
 * POST /api/wellness/mood-check
 * Submit mood check-in responses
 */
router.post('/mood-check', (req, res) => {
  try {
    const { responses, sessionId } = req.body;
    
    if (!responses || !sessionId) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Both responses and sessionId are required',
      });
    }

    // Analyze mood patterns
    const analysis = analyzeMoodPatterns(responses);
    
    // Generate personalized recommendations
    const recommendations = generateRecommendations(analysis);

    const result = {
      analysis: analysis,
      recommendations: recommendations,
      timestamp: new Date().toISOString(),
      sessionId: sessionId,
    };

    res.json(result);

  } catch (error) {
    console.error('Mood check submission error:', error);
    res.status(500).json({
      error: 'Failed to process mood check',
      message: 'Something went wrong. Please try again.',
    });
  }
});

/**
 * GET /api/wellness/tips
 * Get wellness tips based on category
 */
router.get('/tips', (req, res) => {
  try {
    const { category } = req.query;
    
    const tips = {
      exam_stress: [
        {
          title: 'Create a Study Schedule',
          tip: 'Break your study time into manageable chunks with regular breaks. Use the Pomodoro technique: 25 minutes study, 5 minutes break.',
          culturalContext: 'Remember, it\'s okay to take breaks - your brain needs rest to absorb information effectively.'
        },
        {
          title: 'Practice Mindfulness Before Exams',
          tip: 'Take 5 minutes before your exam to do a quick breathing exercise. This helps calm your nervous system and improves focus.',
          culturalContext: 'Many successful students use meditation techniques to manage exam anxiety.'
        },
        {
          title: 'Stay Connected with Family',
          tip: 'Share your concerns with family members. They want to support you, even if they don\'t always understand the pressure you\'re under.',
          culturalContext: 'Your family\'s expectations come from love - communicate your needs while respecting their concerns.'
        }
      ],
      social_anxiety: [
        {
          title: 'Start Small',
          tip: 'Begin with small social interactions - a smile, a hello, or a brief conversation. Gradually build your confidence.',
          culturalContext: 'In Indian culture, social connections are valued. Start with family gatherings or small group activities.'
        },
        {
          title: 'Prepare Conversation Starters',
          tip: 'Have a few topics ready: current events, movies, food, or shared experiences. This reduces anxiety about what to say.',
          culturalContext: 'Food, festivals, and family stories are great conversation starters in Indian social settings.'
        },
        {
          title: 'Remember You\'re Not Alone',
          tip: 'Many people feel social anxiety. Most people are focused on themselves, not judging you.',
          culturalContext: 'Social anxiety is common among students, especially in new environments like college.'
        }
      ],
      general_wellness: [
        {
          title: 'Maintain Regular Sleep Schedule',
          tip: 'Try to sleep and wake up at the same time every day, even on weekends. This regulates your body\'s internal clock.',
          culturalContext: 'Good sleep is essential for memory consolidation - crucial for academic success.'
        },
        {
          title: 'Eat Regular, Balanced Meals',
          tip: 'Don\'t skip meals, especially breakfast. Include protein, complex carbs, and vegetables for sustained energy.',
          culturalContext: 'Traditional Indian meals often provide good nutrition - dal, rice, vegetables, and yogurt are excellent choices.'
        },
        {
          title: 'Stay Physically Active',
          tip: 'Even 20-30 minutes of daily activity can improve mood and reduce stress. Walking, dancing, or yoga all count.',
          culturalContext: 'Yoga and walking are excellent, culturally appropriate forms of exercise that also support mental health.'
        }
      ]
    };

    const selectedTips = category && tips[category] ? tips[category] : tips.general_wellness;

    res.json({
      category: category || 'general_wellness',
      tips: selectedTips,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Wellness tips error:', error);
    res.status(500).json({
      error: 'Failed to retrieve tips',
      message: 'Something went wrong. Please try again.',
    });
  }
});

/**
 * Analyze mood patterns from responses
 */
function analyzeMoodPatterns(responses) {
  const scores = {};
  let totalScore = 0;
  let responseCount = 0;

  // Convert responses to numerical scores
  Object.entries(responses).forEach(([key, value]) => {
    if (typeof value === 'number' && value >= 0 && value <= 4) {
      scores[key] = value;
      totalScore += value;
      responseCount++;
    }
  });

  const averageScore = responseCount > 0 ? totalScore / responseCount : 0;

  // Determine overall mood state
  let moodState = 'neutral';
  if (averageScore <= 1) moodState = 'struggling';
  else if (averageScore <= 2) moodState = 'challenged';
  else if (averageScore >= 3.5) moodState = 'thriving';
  else if (averageScore >= 3) moodState = 'doing_well';

  return {
    averageScore: Math.round(averageScore * 100) / 100,
    moodState: moodState,
    individualScores: scores,
    responseCount: responseCount,
  };
}

/**
 * Generate personalized recommendations based on mood analysis
 */
function generateRecommendations(analysis) {
  const { moodState, individualScores } = analysis;
  
  const recommendations = [];

  // General recommendations based on overall mood
  switch (moodState) {
    case 'struggling':
      recommendations.push({
        type: 'immediate_support',
        title: 'Immediate Support',
        suggestion: 'Consider reaching out to a trusted friend, family member, or counselor. You don\'t have to face this alone.',
        priority: 'high'
      });
      recommendations.push({
        type: 'self_care',
        title: 'Gentle Self-Care',
        suggestion: 'Focus on basic needs: rest, nutrition, and gentle movement. Even small steps count.',
        priority: 'high'
      });
      break;
      
    case 'challenged':
      recommendations.push({
        type: 'stress_management',
        title: 'Stress Management',
        suggestion: 'Try daily breathing exercises or short meditation sessions to build resilience.',
        priority: 'medium'
      });
      recommendations.push({
        type: 'social_connection',
        title: 'Social Support',
        suggestion: 'Connect with friends or family for emotional support and perspective.',
        priority: 'medium'
      });
      break;
      
    case 'doing_well':
      recommendations.push({
        type: 'maintenance',
        title: 'Maintain Momentum',
        suggestion: 'Keep up your current practices. Consider helping others or sharing what\'s working for you.',
        priority: 'low'
      });
      break;
      
    case 'thriving':
      recommendations.push({
        type: 'growth',
        title: 'Share Your Success',
        suggestion: 'Consider mentoring others or sharing your wellness strategies with friends.',
        priority: 'low'
      });
      break;
  }

  // Specific recommendations based on individual scores
  if (individualScores.stress_level >= 3) {
    recommendations.push({
      type: 'stress_relief',
      title: 'Stress Relief',
      suggestion: 'Try the 4-7-8 breathing technique or a 5-minute body scan meditation.',
      priority: 'high'
    });
  }

  if (individualScores.energy_level <= 2) {
    recommendations.push({
      type: 'energy_boost',
      title: 'Energy Boost',
      suggestion: 'Take a short walk, drink water, or do some gentle stretching to increase energy.',
      priority: 'medium'
    });
  }

  if (individualScores.social_connection <= 2) {
    recommendations.push({
      type: 'social_connection',
      title: 'Social Connection',
      suggestion: 'Send a message to a friend or family member, or join a study group or club.',
      priority: 'medium'
    });
  }

  return recommendations;
}

module.exports = router;
