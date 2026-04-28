import { Link } from 'react-router-dom';
import { topics } from '../../content/topics';
import { useProgress } from '../../hooks/useProgress';
import styles from './TopicList.module.css';

export function TopicList() {
  const { isCompleted } = useProgress();

  return (
    <div className={styles.root}>
      <h1 className={styles.title}>Учебник по Apache Lucene</h1>
      <p className={styles.subtitle}>
        Интерактивный курс по основам Apache Lucene — от первого поиска до агрегаций на
        миллионах документов. Выберите тему, чтобы начать.
      </p>

      <ol className={styles.list}>
        {topics.map((topic) => {
          const completed = isCompleted(topic.slug);
          return (
            <li key={topic.slug} className={styles.item}>
              <Link to={`/topic/${topic.slug}/theory`} className={styles.link}>
                <span className={styles.index}>{topic.id}.</span>
                <span className={styles.topicTitle}>{topic.title}</span>
                {completed && (
                  <span className={styles.checkmark} aria-label="Тема пройдена" title="Тема пройдена">
                    ✓
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
