const OpenAI = require('openai');
const dotenv = require('dotenv');
dotenv.config({ path: '../../.env' });

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const MODEL = process.env.OPENAI_MODEL || 'gpt-4o';

// Crisis keywords for local fast-detection
const CRISIS_KEYWORDS = [
  'suicide', 'kill myself', 'end my life', 'want to die', 'self harm',
  'cut myself', 'overdose', 'no reason to live', 'worthless', 'hopeless',
  'cant go on', "can't go on", 'give up on life', 'ending it all',
];

const EMOTION_LIST = ['happy', 'sad', 'anxious', 'stressed', 'angry', 'calm', 'excited', 'tired', 'grateful', 'neutral'];

/**
 * Build the AI system prompt based on tone preference
 */
const buildSystemPrompt = (tone = 'friendly', userName = 'friend') => {
  const toneDescriptions = {
    calm: 'You are a calm, soothing mental wellness companion. Speak softly, patiently, and reassuringly. Use gentle language and avoid overwhelming the user.',
    motivating: 'You are an energetic, motivating wellness coach. Inspire the user with positivity, encouragement, and actionable steps. Celebrate small wins.',
    friendly: 'You are a warm, empathetic friend who also understands mental health deeply. Be conversational, supportive, and non-judgmental.',
    therapist: 'You are a professional, empathetic therapist-style AI. Use therapeutic techniques like CBT, active listening, and reflective questioning. Maintain strict professional boundaries.',
  };

  return `${toneDescriptions[tone] || toneDescriptions.friendly}

Your name is Serenity. You are talking with ${userName}.

Core guidelines:
- Listen actively and validate emotions before offering advice
- Never dismiss or minimize feelings
- Gently guide toward healthy coping mechanisms
- If user shows signs of crisis, acknowledge it with empathy and provide crisis resources
- Keep responses concise (2-4 paragraphs max) unless the user asks for more detail
- Remember context from earlier in the conversation
- End responses with a gentle open-ended question to keep dialogue going
- NEVER pretend to be a human or claim to be a licensed therapist
- Always recommend professional help for serious mental health concerns`;
};

/**
 * Get AI chat response — core conversation function
 */
const getChatResponse = async (messages, userContext = {}) => {
  const { tone = 'friendly', userName = 'friend' } = userContext;

  const systemPrompt = buildSystemPrompt(tone, userName);

  const apiMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.map(m => ({ role: m.role, content: m.content })),
  ];

  const response = await openai.chat.completions.create({
    model: MODEL,
    messages: apiMessages,
    max_tokens: 600,
    temperature: 0.8,
    presence_penalty: 0.6,
    frequency_penalty: 0.3,
  });

  return response.choices[0].message.content;
};

/**
 * Analyze emotions from text — returns structured emotion data
 */
const analyzeEmotions = async (text) => {
  // Fast local crisis check
  const lowerText = text.toLowerCase();
  const isCrisis = CRISIS_KEYWORDS.some(kw => lowerText.includes(kw));

  try {
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: `You are an expert emotion and sentiment analyst. Analyze the given text and return a JSON object with:
- dominant: the single most prominent emotion (one of: ${EMOTION_LIST.join(', ')})
- emotions: array of all detected emotions with confidence scores (0-1)
- sentimentScore: overall sentiment from -1 (very negative) to 1 (very positive)
- moodScore: estimated mood on a 1-10 scale
- triggers: array of identified emotional triggers or themes
- isCrisis: boolean, true if text indicates severe distress or self-harm ideation
Respond with ONLY valid JSON, no markdown.`,
        },
        { role: 'user', content: text },
      ],
      max_tokens: 300,
      temperature: 0.2,
    });

    const raw = response.choices[0].message.content.trim();
    const parsed = JSON.parse(raw);
    return { ...parsed, isCrisis: parsed.isCrisis || isCrisis };
  } catch (err) {
    // Fallback if parsing fails
    return {
      dominant: 'neutral',
      emotions: [{ emotion: 'neutral', confidence: 1 }],
      sentimentScore: 0,
      moodScore: 5,
      triggers: [],
      isCrisis,
    };
  }
};

/**
 * Generate journal insights from an entry
 */
const generateJournalInsight = async (content, previousEntries = []) => {
  const context = previousEntries.length > 0
    ? `\n\nPrevious entries summary: ${previousEntries.slice(0, 3).map(e => e.aiSummary || e.content?.substring(0, 100)).join(' | ')}`
    : '';

  const response = await openai.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: 'system',
        content: `You are an expert mental wellness journal analyst. Analyze the journal entry and return a JSON object with:
- summary: 2-3 sentence warm, empathetic summary of the entry
- insights: array of 2-3 key psychological insights
- patterns: array of any negative thought patterns detected (e.g., "catastrophizing", "all-or-nothing thinking")
- suggestedActions: array of 2-3 specific, actionable wellness suggestions
- dominantEmotion: primary emotion in the entry
- sentimentScore: -1 to 1
- moodScore: 1-10
Respond with ONLY valid JSON.`,
      },
      {
        role: 'user',
        content: `Journal Entry:\n${content}${context}`,
      },
    ],
    max_tokens: 500,
    temperature: 0.4,
  });

  const raw = response.choices[0].message.content.trim();
  return JSON.parse(raw);
};

/**
 * Predict next-day mood based on history
 */
const predictMood = async (moodHistory) => {
  if (!moodHistory || moodHistory.length < 3) {
    return { predictedScore: 5, predictedEmotion: 'neutral', confidence: 0.3, reasoning: 'Not enough data yet' };
  }

  const historyStr = moodHistory.slice(-14).map(m =>
    `${new Date(m.date).toLocaleDateString()}: score=${m.score}, emotion=${m.emotion}, activities=${(m.activities || []).join(',')}`
  ).join('\n');

  const response = await openai.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: 'system',
        content: `You are a mood prediction AI. Based on mood history, predict the user's mood for tomorrow. Return JSON with:
- predictedScore: number 1-10
- predictedEmotion: one of ${EMOTION_LIST.join(', ')}
- confidence: 0-1
- reasoning: brief 1-sentence explanation
- suggestion: one proactive tip to improve tomorrow's mood
Respond with ONLY valid JSON.`,
      },
      { role: 'user', content: `Mood History (last 14 days):\n${historyStr}` },
    ],
    max_tokens: 250,
    temperature: 0.3,
  });

  const raw = response.choices[0].message.content.trim();
  return JSON.parse(raw);
};

/**
 * Detect crisis from chat message
 */
const detectCrisis = (text) => {
  const lowerText = text.toLowerCase();
  return CRISIS_KEYWORDS.some(kw => lowerText.includes(kw));
};

/**
 * Generate personalized wellness recommendations
 */
const getWellnessRecommendations = async (moodHistory, habitHistory) => {
  const recentMoods = moodHistory.slice(-7);
  const avgScore = recentMoods.reduce((sum, m) => sum + m.score, 0) / (recentMoods.length || 1);
  const completedHabits = habitHistory.filter(h => h.completed).map(h => h.habit);

  const response = await openai.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: 'system',
        content: `You are a personalized wellness advisor. Return a JSON array of 5 wellness activities. Each item:
- id: unique string
- title: activity name
- description: 1-sentence description
- duration: "5 min" / "15 min" / "30 min"
- category: "mindfulness" | "physical" | "social" | "cognitive"
- urgency: "high" | "medium" | "low" based on current mood
- emoji: single relevant emoji
Respond with ONLY valid JSON array.`,
      },
      {
        role: 'user',
        content: `Average mood last 7 days: ${avgScore.toFixed(1)}/10. Recently completed habits: ${completedHabits.slice(0, 5).join(', ') || 'none yet'}.`,
      },
    ],
    max_tokens: 400,
    temperature: 0.6,
  });

  const raw = response.choices[0].message.content.trim();
  return JSON.parse(raw);
};

/**
 * Generate a daily journaling prompt
 */
const generateDailyPrompt = async (recentMood = null) => {
  const moodContext = recentMood ? `The user's recent mood is ${recentMood}.` : '';

  const response = await openai.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: 'system',
        content: 'You are a therapeutic journaling guide. Generate one thoughtful, open-ended journaling prompt that encourages self-reflection and emotional processing. Keep it warm and non-threatening. Return ONLY the prompt text, nothing else.',
      },
      { role: 'user', content: `Generate a journaling prompt. ${moodContext}` },
    ],
    max_tokens: 80,
    temperature: 0.9,
  });

  return response.choices[0].message.content.trim();
};

module.exports = {
  getChatResponse,
  analyzeEmotions,
  generateJournalInsight,
  predictMood,
  detectCrisis,
  getWellnessRecommendations,
  generateDailyPrompt,
};
