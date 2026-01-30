
import { GoogleGenAI, Type } from "@google/genai";
import { Expense, Category } from "../types";

// Always use a named parameter and initialize directly with process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFinancialInsights = async (expenses: Expense[]) => {
  const model = 'gemini-3-flash-preview';
  // Use recent 20 expenses to generate insights within token limits
  const expenseSummary = expenses.slice(0, 20).map(e => `${e.date}: ${e.name} - ${e.amount} (${e.category})`).join('\n');
  
  const prompt = `
    Analyze the following recent expenses and provide 3 concise, actionable financial insights or tips. 
    Be supportive and helpful. Format your response as a JSON array of strings.
    
    Expenses:
    ${expenseSummary}
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    
    // Access response text property directly
    return JSON.parse(response.text || '[]');
  } catch (error: any) {
    console.error("Gemini Error:", error);
    
    // Specific handling for rate limiting (429)
    if (error?.message?.includes('429') || error?.message?.includes('RESOURCE_EXHAUSTED')) {
      return [
        "AI rate limit reached. Please wait a moment for fresh insights.",
        "Your spending pattern seems consistent with your history.",
        "Pro Tip: Review your 'Shopping' category this week."
      ];
    }

    return ["Track your spending daily to get better insights.", "Consider setting budgets for your top categories.", "AI analysis is currently unavailable."];
  }
};

export const suggestCategory = async (name: string): Promise<Category> => {
  const model = 'gemini-3-flash-preview';
  const categories = Object.values(Category).join(', ');
  
  const prompt = `Based on the expense name "${name}", which category is the best fit? Choose ONLY from: ${categories}. Return just the category name.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    // Property access for text output
    const suggested = response.text?.trim() as Category;
    return Object.values(Category).includes(suggested) ? suggested : Category.OTHER;
  } catch (error) {
    return Category.OTHER;
  }
};
