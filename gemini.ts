import { GoogleGenAI, Type } from '@google/genai';
import { QuizQuestion } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const generateTutorResponse = async (subject: string, message: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: message,
      config: {
        systemInstruction: `You are Tejash, an AI tutor for Indian teenagers on LearnArena. Teach ${subject} engagingly. Max 150 words per reply. Use real Indian examples. End with a question.`,
      },
    });
    return response.text || 'Sorry, I could not process that right now.';
  } catch (error) {
    console.error('Gemini API Error:', error);
    return 'Oops, my brain is taking a break. Try again in a moment!';
  }
};

export const generateQuiz = async (subject: string, topic: string): Promise<QuizQuestion[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a 10-question multiple choice quiz about ${topic} in the subject of ${subject} for Indian teenagers. Make it engaging.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exactly 4 options',
              },
              correctIndex: { type: Type.INTEGER, description: 'Index of the correct option (0-3)' },
              explanation: { type: Type.STRING, description: 'Short explanation of the correct answer' },
            },
            required: ['question', 'options', 'correctIndex', 'explanation'],
          },
        },
      },
    });
    
    const text = response.text || '[]';
    return JSON.parse(text) as QuizQuestion[];
  } catch (error) {
    console.error('Gemini API Error:', error);
    return [];
  }
};

export const generateMotivationalMessage = async (username: string, badge: string, context: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate one 2-sentence motivational message for ${username} with badge ${badge} who just ${context}. Be energetic, use gaming language.`,
      config: {
        systemInstruction: 'You are Spark, a hype motivational AI on LearnArena. Keep it to exactly 2 sentences. Use gaming slang suitable for Indian teenagers.',
      },
    });
    return response.text || `Keep grinding, ${username}! You're doing great.`;
  } catch (error) {
    console.error('Gemini API Error:', error);
    return `Keep grinding, ${username}! You're doing great.`;
  }
};
