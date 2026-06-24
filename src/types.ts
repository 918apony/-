export interface Message {
  id: string;
  role: "user" | "model";
  text: string;
}

export interface ActivityRecord {
  id: string;
  studentId: string;
  timestamp: string;
  lessonTitle: string;
  stepName: string;
  studentInput: string;
  aiResponse: string;
}

export interface Lesson {
  id: string;
  title: string;
  author: string;
  dynasty: string;
  introduction: string;
  fullText: string;
  paragraphs: string[];
  annotations: {
    word: string;
    annotation: string;
  }[];
  classicSentences: {
    sentence: string;
    explanation: string;
  }[];
  pirls: {
    level: "提取訊息" | "推論訊息" | "詮釋整合" | "比較評估";
    question: string;
    referenceAnswer: string;
  }[];
  creativePrompt: string;
}
