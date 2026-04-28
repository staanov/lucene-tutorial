import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { topicBySlug } from '../../content/topics';
import { useProgress } from '../../hooks/useProgress';
import { QuestionItem } from '../QuestionItem/QuestionItem';
import questionsData from '../../content/questions.json';
import type { AnswerResult, Question } from '../../types';
import styles from './QuizPage.module.css';

const allQuestions = questionsData as Question[];

export function QuizPage() {
  const { slug } = useParams<{ slug: string }>();
  const topic = slug ? topicBySlug(slug) : undefined;
  const { setAnswer, recordCheck, getAnswers, getResults } = useProgress();

  const questions = useMemo(
    () => (topic ? allQuestions.filter((q) => q.topicId === topic.id) : []),
    [topic],
  );

  const storedAnswers = topic ? getAnswers(topic.slug) : {};
  const storedResults = topic ? getResults(topic.slug) : {};

  const showResults = Object.keys(storedResults).length > 0;
  const allAnswered = questions.every((q) => storedAnswers[q.id] !== undefined);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!topic) {
    return <p className={styles.empty}>Тема не найдена.</p>;
  }

  const handleChange = (questionId: string, optionIndex: number) => {
    setAnswer(topic.slug, questionId, optionIndex);
    setFeedback(null);
  };

  const handleCheck = () => {
    if (!allAnswered) {
      setFeedback('Ответьте на все вопросы перед проверкой.');
      return;
    }
    const results: Record<string, AnswerResult> = {};
    let correct = 0;
    for (const q of questions) {
      const selected = storedAnswers[q.id];
      const isRight = selected === q.correctIndex;
      results[q.id] = isRight ? 'correct' : 'wrong';
      if (isRight) correct += 1;
    }
    recordCheck(topic.slug, results, correct === questions.length);
    setFeedback(`Правильных ответов: ${correct} из ${questions.length}.`);
  };

  return (
    <article className={styles.article}>
      <p className={styles.eyebrow}>Тема {topic.id} · Контрольные вопросы</p>
      <h1 className={styles.title}>{topic.title}</h1>

      <div className={styles.questions}>
        {questions.map((q, i) => (
          <QuestionItem
            key={q.id}
            question={q}
            index={i}
            selectedIndex={storedAnswers[q.id]}
            result={showResults ? storedResults[q.id] : undefined}
            onChange={(optionIndex) => handleChange(q.id, optionIndex)}
          />
        ))}
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.checkButton} onClick={handleCheck}>
          {showResults ? 'Проверить заново' : 'Проверить'}
        </button>
        {feedback && <span className={styles.feedback}>{feedback}</span>}
      </div>
    </article>
  );
}
