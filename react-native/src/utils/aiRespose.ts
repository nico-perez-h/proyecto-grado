import OpenAI from "openai";

export enum OpenAIModel {
  GPT_4_o_mini = "gpt-4o-mini",
}

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export class NotFoundError extends Error {
  constructor(message?: string) {
    super(message);
    this.name = "NotFoundError";
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

export const getAIResponse = async (
  chatHistory: ChatMessage[],
  callback: (res: string) => void,
  options: {
    systemRole: string;
    onSuccess?: () => void;
    onError?: () => void;
    onFinally?: () => void;
  }
) => {
  try {
    const gptKey = (import.meta as any).env?.VITE_OPENAI_API_KEY || "";
    if (!gptKey) {
      throw new NotFoundError("No se ha encontrado la clave de GPT");
    }

    const openai = new OpenAI({
      apiKey: gptKey,
      dangerouslyAllowBrowser: true,
    });

    const response = await openai.chat.completions.create({
      model: OpenAIModel.GPT_4_o_mini,
      messages: [
        {
          role: "system",
          content: options.systemRole,
        },
        ...chatHistory,
      ],
      response_format: {
        type: "text",
      },
      temperature: 0.4,
      max_completion_tokens: 1000,
    });

    const fullText = response.choices[0]?.message?.content || "";
    callback(fullText);
    options.onSuccess?.();
  } catch (error) {
    if (error instanceof NotFoundError) {
      alert((error as Error).message);
    } else {
      alert("Error al comunicarse con el servidor");
      console.error(error);
    }
    options.onError?.();
  } finally {
    options.onFinally?.();
  }
};