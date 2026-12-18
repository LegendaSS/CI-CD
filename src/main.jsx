import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const initialTasks = [
  { id: 1, title: 'Завершити онбординг', category: 'Product', done: true },
  { id: 2, title: 'Переглянути макети головної', category: 'Design', done: false },
  { id: 3, title: 'Підготувати план спринту', category: 'Planning', done: false },
  { id: 4, title: 'Записати щоденний прогрес', category: 'Personal', done: false },
]

function Icon({ name, size = 20 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
    check: <><path d="M20 11.1V12a8 8 0 1 1-4.7-7.3"/><path d="m9 11 3 3L21 5"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2H9.8V20a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L5 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3.8 14h-.2V9.8h.2A1.7 1.7 0 0 0 5.4 9a1.7 1.7 0 0 0-.3-1.9L5 7l1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 9.8 4V3.8H15V4a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2V15H21a1.7 1.7 0 0 0-1.6 0Z"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></>,
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

export function App() {
  const [tasks, setTasks] = useState(initialTasks)
  const [newTask, setNewTask] = useState('')
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const toggleTask = (id) => {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task))
  }

  const submitTask = (event) => {
    event.preventDefault()
    const title = newTask.trim()
    if (!title) return
    setTasks((current) => [...current, { id: Date.now(), title, category: 'Personal', done: false }])
    setNewTask('')
  }

  const completed = tasks.filter((task) => task.done).length
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" aria-label="На головну">
          <span>F</span>
        </button>
        <nav className="nav-icons" aria-label="Основна навігація">
          <button className="nav-button active" aria-label="Огляд"><Icon name="grid" /></button>
          <button className="nav-button" aria-label="Завдання"><Icon name="check" /></button>
          <button className="nav-button" aria-label="Календар"><Icon name="calendar" /></button>
        </nav>
        <button className="nav-button bottom" aria-label="Налаштування"><Icon name="settings" /></button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">Сьогодні, {time.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' })}</p>
            <h1>Доброго дня, Олено</h1>
          </div>
          <div className="top-actions">
            <button className="theme-button" aria-label="Змінити тему"><Icon name="sun" /></button>
            <div className="avatar" aria-label="Профіль Олени">О</div>
          </div>
        </header>

        <section className="dashboard-grid">
          <article className="card focus-card">
            <div className="card-heading">
              <div>
                <p className="section-label">Головна фокусна задача</p>
                <h2>Запустити новий продукт</h2>
              </div>
              <span className="status">У роботі</span>
            </div>
            <div className="progress-area">
              <div className="progress-ring" style={{ '--progress': `${progress * 3.6}deg` }}>
                <div><strong>{progress}%</strong><span>готово</span></div>
              </div>
              <div className="progress-copy">
                <p>Прогрес дня</p>
                <strong>{completed} із {tasks.length} завдань</strong>
                <div className="bar"><span style={{ width: `${progress}%` }} /></div>
              </div>
            </div>
          </article>

          <article className="card clock-card">
            <p className="section-label">Локальний час</p>
            <time>{time.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}</time>
            <p className="clock-caption">Єдиний фокус — наступний крок.</p>
          </article>

          <article className="card task-card">
            <div className="card-heading">
              <div>
                <p className="section-label">Мій список</p>
                <h2>Сьогоднішні завдання</h2>
              </div>
              <span className="task-count">{tasks.length}</span>
            </div>

            <div className="tasks">
              {tasks.map((task) => (
                <div className={`task ${task.done ? 'done' : ''}`} key={task.id}>
                  <button
                    className="checkbox"
                    onClick={() => toggleTask(task.id)}
                    aria-label={task.done ? `Позначити «${task.title}» незавершеним` : `Позначити «${task.title}» завершеним`}
                  >
                    {task.done && <Icon name="check" size={15} />}
                  </button>
                  <button className="task-title" onClick={() => toggleTask(task.id)}>{task.title}</button>
                  <span className="category">{task.category}</span>
                </div>
              ))}
            </div>

            <form className="add-task" onSubmit={submitTask}>
              <Icon name="plus" size={18} />
              <input
                value={newTask}
                onChange={(event) => setNewTask(event.target.value)}
                placeholder="Додати завдання..."
                aria-label="Нове завдання"
              />
            </form>
          </article>

          <article className="card quote-card">
            <span className="quote-mark">“</span>
            <blockquote>Маленькі кроки щодня створюють великі зміни.</blockquote>
            <p>Натхнення дня</p>
          </article>
        </section>
      </main>
    </div>
  )
}

const rootElement = document.getElementById('root')

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
