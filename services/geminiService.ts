import { GoogleGenAI, Type } from "@google/genai";
import { GeminiResponse, RelativeProfile, ChatMessage } from '../types';

// Ensure API key is present
const apiKey = process.env.API_KEY;
if (!apiKey) {
  console.error("API_KEY is missing from environment variables.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || 'dummy-key' });

export const generateTurn = async (
  relative: RelativeProfile,
  history: ChatMessage[],
  userAction: string
): Promise<GeminiResponse> => {
  
  // Construct context from history
  const conversationHistory = history.map(m => 
    `${m.sender === 'relative' ? relative.name : 'User'}: ${m.text}`
  ).join('\n');

  const prompt = `
    Context: This is a roleplay game set during Chinese New Year.
    Your Role: ${relative.initialPrompt}
    Current Situation: You are talking to your relative (the User).
    
    Conversation History:
    ${conversationHistory}
    
    New User Action: "${userAction}"
    
    Task:
    1. Analyze the User's response. Is it witty? Disrespectful? Submissive?
    2. Generate a reply in character (in Chinese).
    3. Calculate 'damageToPlayer' (User Sanity Damage): 
       - If user is weak/submissive, you deal high damage (lecture them).
       - If user is rude but logical, deal low damage.
    4. Calculate 'damageToRelative' (Your Face Loss):
       - If user's comeback is witty/savage ("Emotional Damage"), you take high damage.
       - If user is submissive, you take 0 damage.
    
    Output JSON format only.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING, description: "Your response in Chinese" },
            damageToPlayer: { type: Type.INTEGER, description: "0-40 range" },
            damageToRelative: { type: Type.INTEGER, description: "0-50 range" },
            critMessage: { type: Type.STRING, description: "Short comment on why damage was high (optional)" },
            isBattleOver: { type: Type.BOOLEAN, description: "True if someone gives up verbally" }
          },
          required: ["reply", "damageToPlayer", "damageToRelative", "isBattleOver"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as GeminiResponse;
    }
    
    throw new Error("Empty response from AI");

  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback for demo if API fails or quota exceeded
    return {
      reply: "（亲戚似乎愣住了，正在思考怎么反驳...）哎呀，网络有点卡，你刚才说啥？",
      damageToPlayer: 0,
      damageToRelative: 0,
      isBattleOver: false
    };
  }
};
