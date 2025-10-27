import { GoogleGenAI } from "@google/genai";
import { JobRole, ExperienceLevel, QA, Feedback, GroundingSource } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

interface GeneratedQuestion {
    question: string;
    options: string[];
    correctAnswer: string;
}

export const generateQuestion = async (
  role: JobRole,
  experience: ExperienceLevel,
  history: QA[]
): Promise<{ questionData: GeneratedQuestion | null; sources: GroundingSource[] | undefined }> => {
  try {
    const historyPrompt = history.length > 0
      ? ` The following questions have already been asked, do not repeat them: ${history.map(qa => `"${qa.question}"`).join(', ')}`
      : '';

    const prompt = `Based on the latest industry trends and data, generate a single, insightful multiple-choice interview question for a ${role.name} with ${experience.name} (${experience.description}) experience. Provide 4 distinct and plausible options, with one being clearly correct.
    
    ${historyPrompt}

    Return your response as a JSON object with the keys "question", "options" (an array of 4 strings), and "correctAnswer". Do not include any other text or formatting outside of the JSON object.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{googleSearch: {}}],
      }
    });
    
    let jsonText = response.text;
    const jsonMatch = jsonText.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch && jsonMatch[1]) {
        jsonText = jsonMatch[1];
    }
    
    const data = JSON.parse(jsonText) as GeneratedQuestion;

    // Basic validation
    if (!data.question || !data.options || data.options.length !== 4 || !data.options.includes(data.correctAnswer)) {
        console.error("Generated data is invalid", data);
        return { questionData: null, sources: undefined };
    }
    
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources: GroundingSource[] = groundingChunks
        ?.map((chunk: any) => ({
            uri: chunk.web?.uri,
            title: chunk.web?.title,
        }))
        .filter((source: any) => source.uri && source.title) || [];


    return { questionData: data, sources };

  } catch (error) {
    console.error("Error generating question:", error);
    return { questionData: null, sources: undefined };
  }
};

export const evaluateAnswerStream = async (
  question: string,
  selectedAnswer: string,
  correctAnswer: string,
  onStream: (chunk: string) => void
): Promise<Feedback | null> => {
  try {
    const isCorrect = selectedAnswer === correctAnswer;
    const prompt = `
      An interview candidate was asked the following question:
      Question: "${question}"
      The correct answer is: "${correctAnswer}"
      The candidate selected: "${selectedAnswer}"

      Please provide a brief, helpful explanation for why "${correctAnswer}" is the correct choice. 
      ${isCorrect 
        ? "Start by congratulating the candidate on their correct answer." 
        : "Start by gently correcting the candidate, then provide the explanation."
      }
      Keep the explanation concise and easy to understand.
    `;

    const responseStream = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });

    let fullExplanation = "";
    for await (const chunk of responseStream) {
        const text = chunk.text;
        if (text) {
            fullExplanation += text;
            onStream(text);
        }
    }
    
    return {
        isCorrect,
        explanation: fullExplanation.trim()
    };

  } catch (error) {
    console.error("Error evaluating answer:", error);
    const errorMsg = "There was an error generating the feedback. Please proceed to the next question.";
    onStream(errorMsg);
    return {
        isCorrect: false,
        explanation: errorMsg
    };
  }
};
