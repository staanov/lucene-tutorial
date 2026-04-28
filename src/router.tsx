import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout/Layout';
import { TopicList } from './components/TopicList/TopicList';
import { TheoryPage } from './components/TheoryPage/TheoryPage';
import { QuizPage } from './components/QuizPage/QuizPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <TopicList /> },
      { path: 'topic/:slug/theory', element: <TheoryPage /> },
      { path: 'topic/:slug/quiz', element: <QuizPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
