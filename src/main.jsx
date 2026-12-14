import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/global.css';
import './styles/components.css';
import './styles/layout.css';
import './styles/pages.css';
import './styles/exercises.css';
import './styles/lesson.css';
import './styles/account.css';
import './styles/theme.css';
import './styles/games.css';
import './styles/rewards.css';
import './styles/ai.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
