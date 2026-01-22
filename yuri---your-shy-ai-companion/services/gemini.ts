
import { GoogleGenAI, Type } from "@google/genai";
import { YURI_SYSTEM_INSTRUCTION } from "../constants";

// Fixed: Initialization logic moved inside service functions as per guidelines for Gemini 3 models
// and strictly using the required { apiKey: process.env.API_KEY } format.

export const getChatInstance = (history: any[]) => {
  // Always initialize with the named apiKey parameter from process.env
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: YURI_SYSTEM_INSTRUCTION,
      temperature: 0.7,
      topP: 0.8,
      topK: 40,
    },
    history: history.map(m => ({
      role: m.role,
      parts: [{ text: m.content }]
    })),
  });
};

export const extractMemories = async (userInput: string): Promise<{content: string, category: 'core' | 'fading'}[]> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze the user's input: "${userInput}". 
      1. If they explicitly say "remember forever", "always remember", or similar, categorize as 'core'.
      2. If it's a casual personal fact (e.g. "I'm feeling tired", "I love rain"), categorize as 'fading'.
      3. If it's trivial chat, ignore it.
      Return a JSON array of objects with {content: string, category: 'core' | 'fading'}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              content: { type: Type.STRING },
              category: { type: Type.STRING, enum: ['core', 'fading'] }
            },
            required: ['content', 'category']
          }
        }
      }
    });
    
    // Fixed: Ensure the text property is accessed correctly
    const text = response.text || '[]';
    return JSON.parse(text);
  } catch (error) {
    console.error("Failed to extract memories:", error);
    return [];
  }
};
