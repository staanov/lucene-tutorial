import { useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { topicBySlug } from '../../content/topics';
import styles from './TheoryPage.module.css';

export function TheoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const topic = slug ? topicBySlug(slug) : undefined;

  if (!topic) {
    return <p className={styles.empty}>Тема не найдена.</p>;
  }

  return (
    <article className={styles.article}>
      <p className={styles.eyebrow}>Тема {topic.id} · Теория</p>
      <div className={styles.markdown}>
        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
          {topic.theory}
        </ReactMarkdown>
      </div>
    </article>
  );
}
