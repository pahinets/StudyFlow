# StudyFlow
Планувальник навчання для студента. React 18 + TypeScript (strict) + Vite,
Zustand (persist у localStorage), React Router (HashRouter), CSS Modules,
date-fns, Vitest + RTL. Без бекенду. Деплой: GitHub Pages.

## Правила
- Мова інтерфейсу українська; код, змінні й коміти англійською (Conventional Commits).
- Структура: src/app, src/features/*, src/shared/{ui,lib,styles}, src/store.
- Чисті функції (терміновість, бали, сітка календаря) виносити окремо й покривати тестами.
- Mobile-first, CSS-змінні для тем, семантичний HTML, контраст WCAG AA.
- Не додавати бібліотек поза стеком без питання до мене.
- Перед кодом показати план і дочекатися підтвердження.
- Після кожної віхи: lint + typecheck + тести, окремий коміт, короткий звіт.
- Не переходити до наступної віхи без моєї команди.