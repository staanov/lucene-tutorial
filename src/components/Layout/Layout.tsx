import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { topics, topicIndexBySlug } from '../../content/topics';
import styles from './Layout.module.css';

type PageKind = 'home' | 'theory' | 'quiz';

const detectPage = (pathname: string): PageKind => {
  if (pathname.endsWith('/theory')) return 'theory';
  if (pathname.endsWith('/quiz')) return 'quiz';
  return 'home';
};

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ slug?: string }>();
  const page = detectPage(location.pathname);

  const slug = params.slug;
  const topicIndex = slug ? topicIndexBySlug(slug) : -1;

  const showNav = page !== 'home';

  const goHome = () => navigate('/');

  const goPrev = () => {
    if (topicIndex < 0) return;
    if (page === 'quiz') {
      navigate(`/topic/${topics[topicIndex].slug}/theory`);
      return;
    }
    if (page === 'theory') {
      if (topicIndex === 0) return;
      navigate(`/topic/${topics[topicIndex - 1].slug}/quiz`);
    }
  };

  const goNext = () => {
    if (topicIndex < 0) return;
    if (page === 'theory') {
      navigate(`/topic/${topics[topicIndex].slug}/quiz`);
      return;
    }
    if (page === 'quiz') {
      if (topicIndex === topics.length - 1) {
        navigate('/');
        return;
      }
      navigate(`/topic/${topics[topicIndex + 1].slug}/theory`);
    }
  };

  const prevDisabled = page === 'theory' && topicIndex === 0;

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <button type="button" className={styles.headerTitle} onClick={goHome}>
          Учебник по Apache Lucene
        </button>
      </header>

      <main className={styles.main}>
        <div className={styles.card}>
          <Outlet />
        </div>
      </main>

      {showNav && (
        <nav className={styles.nav} aria-label="Навигация по учебнику">
          <button type="button" className={styles.navLink} onClick={goHome}>
            Назад к содержанию
          </button>
          <button
            type="button"
            className={styles.navButton}
            onClick={goPrev}
            disabled={prevDisabled}
          >
            Назад
          </button>
          <button
            type="button"
            className={`${styles.navButton} ${styles.navButtonPrimary}`}
            onClick={goNext}
          >
            Далее
          </button>
        </nav>
      )}
    </div>
  );
}
