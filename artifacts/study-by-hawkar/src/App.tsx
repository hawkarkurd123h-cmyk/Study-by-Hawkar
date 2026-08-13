import { type FormEvent, type ReactNode, useEffect, useMemo, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Flame,
  LayoutDashboard,
  Menu,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Trash2,
  X,
} from 'lucide-react';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient();
const STORAGE_KEY = 'study-by-hawkar.tasks';

type View = 'overview' | 'planner' | 'progress';
type Task = {
  id: string;
  title: string;
  note: string;
  minutes: number;
  day: string;
  done: boolean;
  subject: string;
};

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function shiftDate(date: Date, amount: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getSeedTasks(today: string): Task[] {
  return [
    { id: 'thermo', title: 'Sketch thermodynamics map', note: 'Chapter 04 · concepts', minutes: 45, day: today, done: false, subject: 'Physics' },
    { id: 'french', title: 'Review French irregular verbs', note: 'Anki deck · 24 cards', minutes: 25, day: today, done: false, subject: 'French' },
    { id: 'limits', title: 'Problem set · limits', note: 'Questions 1—12', minutes: 50, day: today, done: true, subject: 'Maths' },
    { id: 'republic', title: 'Read eight pages of The Republic', note: 'Book II · mark two passages', minutes: 30, day: today, done: false, subject: 'Reading' },
    { id: 'review', title: 'Review lecture notes', note: 'Condense into one page', minutes: 35, day: dateKey(shiftDate(new Date(`${today}T12:00:00`), 1)), done: false, subject: 'History' },
    { id: 'lab', title: 'Prepare lab questions', note: 'Bring three questions to seminar', minutes: 40, day: dateKey(shiftDate(new Date(`${today}T12:00:00`), 2)), done: false, subject: 'Physics' },
    { id: 'essay', title: 'Shape the essay outline', note: 'Thesis + three supporting points', minutes: 45, day: dateKey(shiftDate(new Date(`${today}T12:00:00`), -1)), done: true, subject: 'Writing' },
  ];
}

function readTasks(today: string): Task[] {
  if (typeof window === 'undefined') return getSeedTasks(today);
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return getSeedTasks(today);
    const parsed = JSON.parse(stored) as Task[];
    return Array.isArray(parsed) ? parsed : getSeedTasks(today);
  } catch {
    return getSeedTasks(today);
  }
}

function formatDay(date: Date, includeYear = false) {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', ...(includeYear ? { year: 'numeric' } : {}) }).format(date);
}

function shortDate(date: Date) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
}

function NavItem({ active, icon, label, onClick, testId }: { active: boolean; icon: ReactNode; label: string; onClick: () => void; testId: string }) {
  return (
    <button className={`nav-button ${active ? 'active' : ''}`} onClick={onClick} data-testid={testId}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

function DayPicker({ days, selectedDay, todayKey, onSelect }: { days: Date[]; selectedDay: string; todayKey: string; onSelect: (day: string) => void }) {
  return (
    <div className="week-days" data-testid="week-day-picker">
      {days.map((day) => {
        const key = dateKey(day);
        return (
          <button
            className={`day-button ${selectedDay === key ? 'selected' : ''} ${todayKey === key ? 'today' : ''}`}
            key={key}
            onClick={() => onSelect(key)}
            data-testid={`button-day-${key}`}
            aria-label={`Select ${formatDay(day)}`}
          >
            <span className="day-name">{new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(day)}</span>
            <span className="day-number">{day.getDate()}</span>
            <span className="day-rule" />
          </button>
        );
      })}
    </div>
  );
}

function TaskRow({ task, onToggle, onDelete, onStart }: { task: Task; onToggle: () => void; onDelete: () => void; onStart: () => void }) {
  return (
    <div className={`planner-row ${task.done ? 'done' : ''}`} data-testid={`row-task-${task.id}`}>
      <button className={`task-check ${task.done ? 'done' : ''}`} onClick={onToggle} data-testid={`button-complete-${task.id}`} aria-label={task.done ? `Mark ${task.title} incomplete` : `Complete ${task.title}`}>
        {task.done && <Check size={11} strokeWidth={3} />}
      </button>
      <div>
        <div className="planner-title">{task.title}</div>
        <div className="planner-note">{task.note}</div>
      </div>
      <span className="tag">{task.subject}</span>
      <span className="row-time">{task.minutes} min</span>
      {!task.done && (
        <button className="delete-button" onClick={onStart} data-testid={`button-start-${task.id}`} aria-label={`Start focus session for ${task.title}`}>
          <Play size={13} fill="currentColor" />
        </button>
      )}
      <button className="delete-button" onClick={onDelete} data-testid={`button-delete-${task.id}`} aria-label={`Delete ${task.title}`}>
        <Trash2 size={14} />
      </button>
    </div>
  );
}

function AddTaskDialog({ selectedDay, onClose, onAdd }: { selectedDay: string; onClose: () => void; onAdd: (task: Omit<Task, 'id' | 'day' | 'done'>) => void }) {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [subject, setSubject] = useState('Study');
  const [minutes, setMinutes] = useState('30');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    onAdd({ title: title.trim(), note: note.trim() || 'A small step for today', subject: subject.trim() || 'Study', minutes: Math.max(5, Number(minutes) || 30) });
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="dialog" onSubmit={submit} data-testid="form-add-task">
        <div className="dialog-header">
          <div>
            <div className="eyebrow">New entry · {shortDate(new Date(`${selectedDay}T12:00:00`))}</div>
            <h2>Add to the page</h2>
          </div>
          <button className="dialog-close" type="button" onClick={onClose} data-testid="button-close-dialog" aria-label="Close add task dialog"><X size={18} /></button>
        </div>
        <div className="field">
          <label htmlFor="task-title">What deserves your attention?</label>
          <input id="task-title" autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Outline the lab report" data-testid="input-task-title" />
        </div>
        <div className="field">
          <label htmlFor="task-note">A little context</label>
          <input id="task-note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Chapter, pages, or a useful nudge" data-testid="input-task-note" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: 12 }}>
          <div className="field">
            <label htmlFor="task-subject">Subject</label>
            <input id="task-subject" value={subject} onChange={(event) => setSubject(event.target.value)} data-testid="input-task-subject" />
          </div>
          <div className="field">
            <label htmlFor="task-minutes">Minutes</label>
            <input id="task-minutes" type="number" min="5" step="5" value={minutes} onChange={(event) => setMinutes(event.target.value)} data-testid="input-task-minutes" />
          </div>
        </div>
        <div className="dialog-actions">
          <button className="secondary-button" type="button" onClick={onClose} data-testid="button-cancel-task">Not now</button>
          <button className="primary-button" type="submit" data-testid="button-save-task"><Plus size={15} /> Add session</button>
        </div>
      </form>
    </div>
  );
}

function StudyApp() {
  const now = useMemo(() => new Date(), []);
  const todayKey = dateKey(now);
  const weekDays = useMemo(() => [-2, -1, 0, 1, 2, 3, 4].map((offset) => shiftDate(now, offset)), [now]);
  const [view, setView] = useState<View>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState(todayKey);
  const [tasks, setTasks] = useState<Task[]>(() => readTasks(todayKey));
  const [dialogOpen, setDialogOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerTaskId, setTimerTaskId] = useState<string | null>(null);

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); } catch { setNotice('Your page is safe for this session, but could not be saved locally.'); }
  }, [tasks]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setTimerSeconds((seconds) => {
        if (seconds <= 1) {
          setTimerRunning(false);
          setNotice('Focus block complete. Take a clear, proper pause.');
          return 25 * 60;
        }
        return seconds - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const selectedTasks = tasks.filter((task) => task.day === selectedDay);
  const todayTasks = tasks.filter((task) => task.day === todayKey);
  const selectedCompleted = selectedTasks.filter((task) => task.done).length;
  const totalCompleted = tasks.filter((task) => task.done).length;
  const completedMinutes = tasks.filter((task) => task.done).reduce((sum, task) => sum + task.minutes, 0);
  const selectedProgress = selectedTasks.length ? Math.round((selectedCompleted / selectedTasks.length) * 100) : 0;
  const timerTask = tasks.find((task) => task.id === timerTaskId);
  const selectedDate = new Date(`${selectedDay}T12:00:00`);
  const timerLabel = `${String(Math.floor(timerSeconds / 60)).padStart(2, '0')}:${String(timerSeconds % 60).padStart(2, '0')}`;
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening';

  function changeView(nextView: View) {
    setView(nextView);
    setMobileMenuOpen(false);
  }

  function selectDay(day: string) {
    setSelectedDay(day);
    setNotice('');
  }

  function toggleTask(id: string) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task));
    const task = tasks.find((item) => item.id === id);
    if (task && !task.done) setNotice('Marked complete — one clear thing off the page.');
  }

  function deleteTask(id: string) {
    const task = tasks.find((item) => item.id === id);
    if (task && window.confirm(`Remove “${task.title}” from your plan?`)) {
      setTasks((current) => current.filter((item) => item.id !== id));
      if (timerTaskId === id) stopTimer();
      setNotice('Session removed from the page.');
    }
  }

  function addTask(data: Omit<Task, 'id' | 'day' | 'done'>) {
    setTasks((current) => [...current, { ...data, id: makeId(), day: selectedDay, done: false }]);
    setDialogOpen(false);
    setNotice('Added to your plan. Start small and stay with it.');
  }

  function startTimer(taskId?: string) {
    const id = taskId ?? selectedTasks.find((task) => !task.done)?.id;
    setTimerTaskId(id ?? null);
    setTimerSeconds(25 * 60);
    setTimerRunning(true);
    setNotice('Your next 25 minutes are spoken for.');
  }

  function stopTimer() {
    setTimerRunning(false);
    setTimerTaskId(null);
    setTimerSeconds(25 * 60);
  }

  function renderNav(mobile = false) {
    return (
      <nav className={mobile ? 'mobile-menu' : 'nav-list'} aria-label="Main navigation">
        <NavItem active={view === 'overview'} icon={<LayoutDashboard size={16} />} label="Today" onClick={() => changeView('overview')} testId="nav-today" />
        <NavItem active={view === 'planner'} icon={<CalendarDays size={16} />} label="Planner" onClick={() => changeView('planner')} testId="nav-planner" />
        <NavItem active={view === 'progress'} icon={<TrendingUp size={16} />} label="Progress" onClick={() => changeView('progress')} testId="nav-progress" />
      </nav>
    );
  }

  function renderFocusCard() {
    return (
      <section className="focus-card paper-card reveal delay-1" data-testid="card-focus-session">
        <div className="card-kicker"><span className="kicker-dot" /> {timerRunning ? 'In focus' : 'Next session'}</div>
        <h2>{timerRunning ? timerTask?.title ?? 'A quiet block for your work' : 'Make room for one good hour.'}</h2>
        <p>{timerRunning ? 'Keep this window small. The only job is to stay with the next line.' : 'Choose a task from the page and give it your undivided attention. Momentum likes a beginning.'}</p>
        <div className="focus-controls">
          {timerRunning ? (
            <button className="focus-button" onClick={() => setTimerRunning(false)} data-testid="button-pause-timer"><Pause size={14} fill="currentColor" /> Pause</button>
          ) : (
            <button className="focus-button" onClick={() => startTimer()} data-testid="button-start-timer"><Play size={14} fill="currentColor" /> Begin focus</button>
          )}
          <button className="focus-button ghost-light" onClick={stopTimer} data-testid="button-reset-timer"><RotateCcw size={14} /> Reset</button>
        </div>
        <div className={`timer-display ${timerRunning ? 'is-running' : ''}`} data-testid="text-timer">{timerLabel}</div>
      </section>
    );
  }

  function renderTodayCard() {
    const dayLabel = selectedDay === todayKey ? 'Today' : new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(selectedDate);
    return (
      <section className="today-card paper-card reveal delay-2" data-testid="card-day-progress">
        <div className="section-heading">
          <h2>{dayLabel}</h2>
          <span>{selectedTasks.length} sessions</span>
        </div>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${selectedProgress}%` }} /></div>
        <div className="progress-meta"><span>{selectedProgress === 100 ? 'Page complete' : 'Page progress'}</span><strong data-testid="text-day-progress">{selectedProgress}%</strong></div>
        <div className="today-list">
          {selectedTasks.slice(0, 3).map((task) => (
            <div className={`tiny-task ${task.done ? 'done' : ''}`} key={task.id} data-testid={`item-today-task-${task.id}`}>
              <button className={`task-check ${task.done ? 'done' : ''}`} onClick={() => toggleTask(task.id)} data-testid={`button-today-complete-${task.id}`} aria-label={task.done ? `Mark ${task.title} incomplete` : `Complete ${task.title}`}>{task.done && <Check size={11} strokeWidth={3} />}</button>
              <span className="task-title">{task.title}</span><span className="task-time">{task.minutes}m</span>
            </div>
          ))}
          {selectedTasks.length === 0 && <div className="empty-state" style={{ padding: '16px 8px', border: 0 }}><Sparkles size={18} /><p style={{ margin: 0 }}>A blank page can be a kind beginning.</p></div>}
        </div>
        <button className="quiet-button" onClick={() => changeView('planner')} data-testid="button-open-planner">Open full planner <ChevronRight size={12} style={{ verticalAlign: '-2px' }} /></button>
      </section>
    );
  }

  function overview() {
    return (
      <>
        <div className="topline reveal">
          <div><div className="eyebrow">Your study journal · {shortDate(now)}</div><h1 className="page-title">{greeting}, Hawkar.</h1><p className="page-intro">A little structure for the work that matters today.</p></div>
          <div className="date-chip" data-testid="text-current-date"><Clock3 size={14} /> {formatDay(now)}</div>
        </div>
        {notice && <div className="notice reveal" data-testid="status-notice">{notice}</div>}
        <div className="dashboard-grid">{renderFocusCard()}{renderTodayCard()}</div>
        <div className="lower-grid">
          <section className="week-card paper-card reveal delay-2" data-testid="card-week">
            <div className="section-heading"><h2>Find your rhythm</h2><span>Choose a page to open</span></div>
            <DayPicker days={weekDays} selectedDay={selectedDay} todayKey={todayKey} onSelect={selectDay} />
          </section>
          <section className="momentum-card paper-card reveal delay-3" data-testid="card-momentum">
            <div className="section-heading"><h2>Quiet momentum</h2><span><Flame size={12} style={{ verticalAlign: '-2px' }} /> 7 day view</span></div>
            <div className="momentum-score"><strong data-testid="text-momentum-score">{Math.min(100, 34 + totalCompleted * 7)}%</strong><span>of your planned<br />sessions kept</span></div>
            <div className="mini-bars" aria-label="Seven day momentum bars">{[28, 52, 39, 72, 48, 86, Math.max(18, selectedProgress)].map((height, index) => <span className="mini-bar" key={index} style={{ height: `${height}%` }} />)}</div>
            <div className="momentum-foot"><span>last monday</span><span>this morning</span></div>
          </section>
        </div>
      </>
    );
  }

  function planner() {
    return (
      <>
        <div className="view-header reveal"><div><div className="eyebrow">The working page</div><h1>Planner</h1><p className="page-intro">Put the next few steps somewhere you can see them.</p></div><button className="primary-button" onClick={() => setDialogOpen(true)} data-testid="button-add-task"><Plus size={16} /> Add session</button></div>
        {notice && <div className="notice reveal" data-testid="status-planner-notice">{notice}</div>}
        <div className="day-tabs" data-testid="planner-day-tabs"><DayPicker days={weekDays} selectedDay={selectedDay} todayKey={todayKey} onSelect={selectDay} /></div>
        <div className="planner-list reveal delay-1">
          {selectedTasks.length > 0 ? selectedTasks.map((task) => <TaskRow key={task.id} task={task} onToggle={() => toggleTask(task.id)} onDelete={() => deleteTask(task.id)} onStart={() => startTimer(task.id)} />) : <div className="empty-state"><Sparkles size={23} /><h3>Leave some margin here.</h3><p>There is nothing planned for this day yet. Add one thoughtful session, not ten vague ones.</p><button className="primary-button" onClick={() => setDialogOpen(true)} data-testid="button-add-empty-session"><Plus size={15} /> Add a session</button></div>}
        </div>
      </>
    );
  }

  function progress() {
    const dayCompleted = todayTasks.filter((task) => task.done).length;
    const weeklyMinutes = tasks.filter((task) => task.done).reduce((sum, task) => sum + task.minutes, 0);
    return (
      <>
        <div className="view-header reveal"><div><div className="eyebrow">A record of showing up</div><h1>Progress</h1><p className="page-intro">Notice the shape of your effort, without turning it into a scorecard.</p></div></div>
        <div className="progress-page-grid">
          <section className="stat-card paper-card reveal delay-1" data-testid="card-weekly-progress">
            <div className="section-heading"><h2>This week, so far</h2><span>updated just now</span></div>
            <div className="big-stat" data-testid="text-weekly-minutes">{weeklyMinutes}<span style={{ fontSize: 22, letterSpacing: 0 }}> min</span></div>
            <div className="stat-caption">of focused study kept in the journal</div>
            <div className="chart" data-testid="chart-weekly-study">{weekDays.map((day, index) => {
              const dayKey = dateKey(day);
              const minutes = tasks.filter((task) => task.day === dayKey && task.done).reduce((sum, task) => sum + task.minutes, 0);
              return <div className="chart-column" key={dayKey}><span className="chart-bar" style={{ height: `${Math.min(100, Math.max(8, minutes / 1.2))}%` }} /><span>{new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(day).slice(0, 2)}</span></div>;
            })}</div>
          </section>
          <section className="reflection paper-card reveal delay-2" data-testid="card-reflection">
            <div className="card-kicker"><span className="kicker-dot" /> A small reflection</div>
            <h2>Consistency is quieter than motivation.</h2>
            <p>You have kept {dayCompleted} of {todayTasks.length || 0} planned sessions today. The work does not need to be dramatic to count; it only needs a place to land.</p>
            <div className="reflection-line" />
            <div className="reflection-stat"><span>Sessions completed</span><strong data-testid="text-completed-count">{totalCompleted}</strong></div>
            <div className="reflection-stat" style={{ marginTop: 12 }}><span>Current page</span><strong>{selectedProgress}%</strong></div>
          </section>
        </div>
      </>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => changeView('overview')} data-testid="button-brand">
          <span className="brand-mark">h</span><span><span className="brand-wordmark">Study by Hawkar</span><span className="brand-subtitle">a place to begin</span></span>
        </button>
        <div className="nav-label">Your desk</div>
        {renderNav()}
        <div className="sidebar-note"><p>“The secret of getting ahead is getting started.”</p><small>— Mark Twain, probably<br />A useful thought either way.</small></div>
        <div className="sidebar-footer"><span className="avatar">HW</span><span><span className="footer-name">Hawkar</span><span className="footer-plan">Personal study space</span></span></div>
      </aside>
      <div className="main-area">
        <header className="mobile-header">
          <button className="brand" onClick={() => changeView('overview')} data-testid="button-mobile-brand"><span className="brand-mark">h</span><span className="brand-wordmark">Study by Hawkar</span></button>
          <button className="dialog-close" onClick={() => setMobileMenuOpen((open) => !open)} data-testid="button-mobile-menu" aria-label="Open navigation"><Menu size={21} /></button>
          {mobileMenuOpen && renderNav(true)}
        </header>
        <main className="content-wrap">
          {view === 'overview' && overview()}
          {view === 'planner' && planner()}
          {view === 'progress' && progress()}
        </main>
      </div>
      {dialogOpen && <AddTaskDialog selectedDay={selectedDay} onClose={() => setDialogOpen(false)} onAdd={addTask} />}
    </div>
  );
}

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={StudyApp} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;