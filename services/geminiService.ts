
import { GoogleGenAI, Type } from "@google/genai";
import { TUTOR_SYSTEM_PROMPT } from "../constants";
import { LearnerModel, TutorResponse } from "../types";

// Always use the direct process.env.API_KEY for client initialization
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getTutorFeedback(
  code: string,
  concept: string,
  signals: { visual?: string; audio?: string },
  currentModel: LearnerModel,
  imageData?: string // Base64
): Promise<TutorResponse> {
  // Use gemini-3-pro-preview for complex reasoning and coding analysis
  const modelName = 'gemini-3-pro-preview';
  
  const prompt = `
    Student Concept: ${concept}
    Student Code: 
    \`\`\`python
    ${code}
    \`\`\`
    
    Signals detected:
    Visual: ${signals.visual || 'None detected'}
    Audio: ${signals.audio || 'None detected'}
    
    Current Learner Model:
    ${JSON.stringify(currentModel, null, 2)}
    
    Please analyze and provide the next steps for the student.
  `;

  // Multimodal parts: text prompt followed by optional behavioral image context
  const parts: any[] = [{ text: prompt }];
  
  if (imageData) {
    parts.push({
      inlineData: {
        mimeType: 'image/jpeg',
        // Extract base64 payload by stripping data URL prefix if present
        data: imageData.includes(',') ? imageData.split(',')[1] : imageData
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts },
      config: {
        systemInstruction: TUTOR_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        // Use responseSchema to ensure reliable JSON output for the tutor UI
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tutor_message: {
              type: Type.STRING,
              description: "The feedback or teaching message to be displayed to the student."
            },
            updated_learner_model: {
              type: Type.OBJECT,
              properties: {
                weak_topics: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Topics the student is struggling with based on recent interaction."
                },
                preferred_style: {
                  type: Type.STRING,
                  description: "Adaptive learning style: step_by_step, analogy, visual, or direct."
                },
                confusion_triggers: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Signals that indicated student confusion."
                },
                successful_strategies: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Tutoring strategies that showed positive engagement."
                },
                confidence_level: {
                  type: Type.STRING,
                  description: "Estimated student confidence: low, medium, or high."
                }
              },
              required: ["weak_topics", "preferred_style", "confusion_triggers", "successful_strategies", "confidence_level"]
            },
            strategy_chosen: {
              type: Type.STRING,
              description: "The name of the pedagogical strategy used for this response."
            },
            reasoning: {
              type: Type.STRING,
              description: "The internal reasoning for the selected strategy and feedback content."
            }
          },
          required: ["tutor_message", "updated_learner_model", "strategy_chosen", "reasoning"]
        }
      },
    });

    // Access the generated text directly from the response property
    const text = response.text || '{}';
    return JSON.parse(text) as TutorResponse;
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      tutor_message: "I'm having a little trouble thinking right now. Could you try submitting that again?",
      updated_learner_model: currentModel,
      strategy_chosen: "Error Recovery",
      reasoning: "API communication failed."
    };
  }
}
