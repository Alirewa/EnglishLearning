import { render as dashboard } from './views/dashboard.js';
import { render as vocabulary } from './views/vocabulary.js';
import { render as grammar } from './views/grammar.js';
import { render as quiz } from './views/quiz.js';
import { render as translate } from './views/translate.js';
import { render as planner } from './views/planner.js';
import { render as stats } from './views/stats.js';
import { render as ai } from './views/ai.js';
import { render as discussion } from './views/discussion.js';
import { render as settings } from './views/settings.js';
import { t } from './i18n.js';

export const ROUTES = [
  { id: 'dashboard', icon: 'home', render: dashboard },
  { id: 'vocabulary', icon: 'book', render: vocabulary },
  { id: 'grammar', icon: 'grammar', render: grammar },
  { id: 'discussion', icon: 'chat', render: discussion },
  { id: 'quiz', icon: 'target', render: quiz },
  { id: 'translate', icon: 'languages', render: translate },
  { id: 'ai', icon: 'sparkles', render: ai },
  { id: 'planner', icon: 'calendar', render: planner },
  { id: 'stats', icon: 'chart', render: stats },
  { id: 'settings', icon: 'settings', render: settings }
];

let current = 'dashboard';

export function getRoute(id) {
  return ROUTES.find((r) => r.id === id);
}

export function navigate(id) {
  const route = getRoute(id) || ROUTES[0];
  current = route.id;
  document.getElementById('view-title').textContent = t(route.id);
  document.querySelectorAll('.nav-item').forEach((n) => {
    n.classList.toggle('active', n.dataset.route === route.id);
  });
  const view = document.getElementById('view');
  view.innerHTML = '';
  route.render(view);
  view.scrollTop = 0;
}

export function currentRoute() {
  return current;
}
