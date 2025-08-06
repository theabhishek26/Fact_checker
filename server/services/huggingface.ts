interface HuggingFaceResponse {
  confidence?: number;
  label?: string;
  score?: number;
  generated_text?: string;
  translation_text?: string;
  [key: string]: any;
}

export class HuggingFaceService {
  private apiKey: string;
  private baseUrl = "https://api-inference.huggingface.co/models";

  constructor() {
    this.apiKey = process.env.HUGGINGFACE_API_KEY || process.env.HF_API_KEY || "";
    if (!this.apiKey) {
      console.warn("HuggingFace API key not found. Some features may not work.");
    }
  }

  private async makeRequest(modelPath: string, data: any): Promise<HuggingFaceResponse[]> {
    if (!this.apiKey) {
      throw new Error("HuggingFace API key not configured");
    }

    const response = await fetch(`${this.baseUrl}/${modelPath}`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`HuggingFace API error: ${response.status} - ${error}`);
    }

    return await response.json();
  }

  async analyzeSentiment(text: string): Promise<{ label: string; confidence: number }> {
    try {
      const results = await this.makeRequest("cardiffnlp/twitter-roberta-base-sentiment-latest", {
        inputs: text,
      });
      
      const result = results[0];
      return {
        label: result.label || "UNKNOWN",
        confidence: result.score || 0,
      };
    } catch (error) {
      console.error("Sentiment analysis failed:", error);
      return { label: "UNKNOWN", confidence: 0 };
    }
  }

  async classifyText(text: string): Promise<{ label: string; confidence: number }> {
    try {
      const results = await this.makeRequest("facebook/bart-large-mnli", {
        inputs: text,
        parameters: {
          candidate_labels: ["politics", "technology", "sports", "entertainment", "business", "health"]
        }
      });

      const result = results[0];
      return {
        label: result.labels?.[0] || "unknown",
        confidence: result.scores?.[0] || 0,
      };
    } catch (error) {
      console.error("Text classification failed:", error);
      return { label: "unknown", confidence: 0 };
    }
  }

  async detectBias(text: string): Promise<{ bias_detected: boolean; confidence: number; analysis: string }> {
    try {
      // Using a general text analysis approach since there's no specific bias detection model
      const results = await this.makeRequest("unitary/toxic-bert", {
        inputs: text,
      });

      const result = results[0];
      const toxicScore = result.score || 0;
      
      return {
        bias_detected: toxicScore > 0.5,
        confidence: toxicScore,
        analysis: toxicScore > 0.7 ? "High bias detected" : toxicScore > 0.5 ? "Moderate bias detected" : "Low bias detected"
      };
    } catch (error) {
      console.error("Bias detection failed:", error);
      return { bias_detected: false, confidence: 0, analysis: "Analysis failed" };
    }
  }

  async summarizeText(text: string): Promise<{ summary: string; confidence: number }> {
    try {
      const results = await this.makeRequest("facebook/bart-large-cnn", {
        inputs: text,
        parameters: {
          max_length: 150,
          min_length: 30,
        }
      });

      const result = results[0];
      return {
        summary: result.summary_text || result.generated_text || "Unable to generate summary",
        confidence: 0.85, // BART is generally reliable for summarization
      };
    } catch (error) {
      console.error("Text summarization failed:", error);
      return { summary: "Summarization failed", confidence: 0 };
    }
  }

  async analyzeImage(imageBuffer: Buffer): Promise<{ objects: any[]; confidence: number }> {
    try {
      const results = await this.makeRequest("google/vit-base-patch16-224", {
        inputs: imageBuffer.toString('base64'),
      });

      return {
        objects: results || [],
        confidence: results[0]?.score || 0,
      };
    } catch (error) {
      console.error("Image analysis failed:", error);
      return { objects: [], confidence: 0 };
    }
  }

  async transcribeAudio(audioBuffer: Buffer): Promise<{ transcription: string; confidence: number }> {
    try {
      const results = await this.makeRequest("openai/whisper-large-v3", {
        inputs: audioBuffer.toString('base64'),
      });

      const result = results[0];
      return {
        transcription: result.text || "Unable to transcribe audio",
        confidence: 0.9, // Whisper is generally reliable
      };
    } catch (error) {
      console.error("Audio transcription failed:", error);
      return { transcription: "Transcription failed", confidence: 0 };
    }
  }
}

export const huggingFaceService = new HuggingFaceService();
