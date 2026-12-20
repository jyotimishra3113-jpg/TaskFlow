# TaskFlow

A minimal, distraction-free Task Management System built with vanilla HTML, CSS, and JavaScript. Features a soft pastel purple & pink design with synced Light/Dark mode across both pages.

**Live Demo:** [https://taskflow-steel-sigma.vercel.app](https://taskflow-steel-sigma.vercel.app)

## Features

- **Landing Page (`index.html`)** — Modern hero overview, three feature cards, theme toggle, and direct links into the dashboard.
- **Dashboard (`dashboard.html`)** — Responsive sidebar layout with three distinct views:
  - **Dashboard:** Live stat cards (**Total Tasks**, **Pending**, **Completed**), a circular SVG **Progress** ring (`0%`–`100%`), and **Today's Summary** (including high-priority count and focus session length).
  - **Tasks:** Full task CRUD (add with optional category and Low/Medium/High priority, toggle complete with strikethrough, inline **Edit** with Save/Cancel and `Escape`, **Delete**), plus **All / Pending / Completed** filters.
  - **Focus Timer:** Built-in 25-minute Pomodoro countdown with **Start** (double-click guarded), **Pause**, **Reset**, and completion alert.
- **Persistent Storage** — Tasks and theme preference (`taskflow-theme`) are saved automatically in `localStorage`.
- **Light / Dark Mode** — One-click toggle synced between the landing page and dashboard with flash-free initial load.
- **Responsive Layout** — Adapts cleanly from desktop to tablet and mobile screens.

## Tech Stack

- **HTML5** — Semantic markup with accessible roles, labels, and live regions.
- **CSS3** — CSS custom properties for theming, Flexbox/Grid layouts, and SVG progress ring styling.
- **JavaScript (ES6+)** — DOM rendering via safe element creation, event handling, `setInterval` timer, and `localStorage` persistence.
- **Hosting** — Deployed as a static site on [Vercel](https://vercel.com/) with automatic deployments from `main`.

## Project Structure

```text
TaskFlow/
├── index.html       # Landing page (self-contained HTML/CSS/JS)
├── dashboard.html   # Task management dashboard app
├── style.css        # Dashboard styling & Light/Dark theme tokens
├── script.js        # View switching, Task CRUD, filters, stats & Pomodoro timer
└── README.md
```

## Running Locally

No build step or dependencies required.

1. Clone the repository:
   ```bash
   git clone https://github.com/jyotimishra3113-jpg/TaskFlow.git
   cd TaskFlow
   ```
2. Open `index.html` directly in your browser (or serve with any static server such as VS Code Live Server).

## License

Free to use and customize for personal or learning projects.
