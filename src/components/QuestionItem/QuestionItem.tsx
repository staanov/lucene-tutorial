import type { AnswerResult, Question } from '../../types';
import styles from './QuestionItem.module.css';

type Props = {
  question: Question;
  index: number;
  selectedIndex: number | undefined;
  result: AnswerResult | undefined;
  onChange: (optionIndex: number) => void;
};

const NO_ANSWER = -1;

export function QuestionItem({ question, index, selectedIndex, result, onChange }: Props) {
  const value = selectedIndex ?? NO_ANSWER;

  const className = [
    styles.item,
    result === 'correct' ? styles.correct : '',
    result === 'wrong' ? styles.wrong : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={className}>
      <div className={styles.header}>
        <span className={styles.number}>Вопрос {index + 1}</span>
      </div>
      <p className={styles.text}>{question.text}</p>
      <select
        className={styles.select}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      >
        <option value={NO_ANSWER} disabled>
          Выберите вариант ответа…
        </option>
        {question.options.map((option, i) => (
          <option key={i} value={i}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}
