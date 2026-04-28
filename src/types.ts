export type Topic = {
  id: number;
  slug: string;
  title: string;
  theory: string;
};

export type Question = {
  id: string;
  topicId: number;
  text: string;
  options: string[];
  correctIndex: number;
};

export type AnswerResult = 'correct' | 'wrong';

export type ProgressState = {
  completedTopics: string[];
  answers: Record<string, Record<string, number>>;
  lastResults: Record<string, Record<string, AnswerResult>>;
};
