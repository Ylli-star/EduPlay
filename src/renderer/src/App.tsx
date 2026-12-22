import { useEffect, useState } from 'react'
import './assets/main.css'

type Question = { id: string; text: string; options: string[]; correct: number; timer: number }
type Activity = { id: string; title: string; questions: Question[]; updated: string }
const STORE = 'eduplay.m3.activities'
const makeQuestion = (): Question => ({ id: crypto.randomUUID(), text: '', options: ['', ''], correct: 0, timer: 0 })
const initial: Activity[] = [{
  id: 'sample-m3', title: 'Shembull – Matematika', updated: 'Shembull',
  questions: [
    { id: 'q1', text: 'Sa bëjnë 7 + 5?', options: ['10', '11', '12', '13'], correct: 2, timer: 20 },
    { id: 'q2', text: 'Sa bëjnë 9 + 6?', options: ['14', '15', '16'], correct: 1, timer: 0 }
  ]
}]
function readActivities(): Activity[] {
  try { const value = localStorage.getItem(STORE); return value ? JSON.parse(value) as Activity[] : initial }
  catch { return initial }
}

export default function App(): React.JSX.Element {
  const [activities, setActivities] = useState<Activity[]>(readActivities)
  const [view, setView] = useState<'home'|'editor'|'game'|'results'>('home')
  const [title, setTitle] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [game, setGame] = useState<Activity | null>(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answer, setAnswer] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [timerEnabled, setTimerEnabled] = useState(false)
  const [remaining, setRemaining] = useState(0)
  const [message, setMessage] = useState('')

  useEffect(() => { localStorage.setItem(STORE, JSON.stringify(activities)) }, [activities])
  const notify = (text: string) => { setMessage(text); window.setTimeout(() => setMessage(''), 2600) }
  const startNew = () => { setEditingId(crypto.randomUUID()); setTitle(''); setQuestions([makeQuestion()]); setView('editor') }
  const editActivity = (activity: Activity) => {
    setEditingId(activity.id); setTitle(activity.title)
    setQuestions(activity.questions.map(q => ({ ...q, options: [...q.options] }))); setView('editor')
  }
  const updateQuestion = (id: string, patch: Partial<Question>) =>
    setQuestions(old => old.map(q => q.id === id ? { ...q, ...patch } : q))
  const saveActivity = () => {
    if (!title.trim()) return notify('Shkruaj titullin e aktivitetit.')
    if (!questions.length) return notify('Shto të paktën një pyetje.')
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]
      if (!q.text.trim()) return notify(`Plotëso pyetjen ${i + 1}.`)
      if (q.options.length < 2) return notify(`Pyetja ${i + 1} duhet të ketë të paktën 2 alternativa.`)
      if (q.options.some(option => !option.trim())) return notify(`Plotëso alternativat e pyetjes ${i + 1}.`)
    }
    const activity: Activity = { id: editingId ?? crypto.randomUUID(), title: title.trim(), questions, updated: 'Tani' }
    setActivities(old => [activity, ...old.filter(a => a.id !== activity.id)])
    setView('home'); notify('Aktiviteti u ruajt në këtë kompjuter.')
  }
  const beginGame = (activity: Activity) => {
    if (!activity.questions.length) return notify('Ky aktivitet nuk ka pyetje.')
    setGame(activity); setQuestionIndex(0); setAnswer(null); setScore(0)
    setRemaining(activity.questions[0].timer); setView('game')
  }
  const currentQuestion = game?.questions[questionIndex]
  useEffect(() => {
    if (view !== 'game' || !timerEnabled || !currentQuestion || currentQuestion.timer <= 0 || answer !== null) return
    if (remaining <= 0) { setAnswer(-1); return }
    const handle = window.setTimeout(() => setRemaining(value => value - 1), 1000)
    return () => window.clearTimeout(handle)
  }, [view, timerEnabled, currentQuestion, answer, remaining])
  const chooseAnswer = (optionIndex: number) => {
    if (answer !== null || !currentQuestion) return
    setAnswer(optionIndex)
    if (optionIndex === currentQuestion.correct) setScore(value => value + 1)
  }
  const nextQuestion = () => {
    if (!game) return
    if (questionIndex + 1 >= game.questions.length) { setView('results'); return }
    const next = questionIndex + 1
    setQuestionIndex(next); setAnswer(null); setRemaining(game.questions[next].timer)
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <button className="brand" onClick={() => setView('home')}><span className="brand-mark">E</span><span>eduplay<span className="purple">.</span><small>LEARN · PLAY · GROW</small></span></button>
      <div className="nav-caption">WORKSPACE</div>
      <button className={`nav-link ${view === 'home' ? 'active' : ''}`} onClick={() => setView('home')}>▦　Dashboard</button>
      <div className="sidebar-foot">M3 · QUIZ BUILDER<br/><span>Activities are saved locally on this PC.</span></div>
    </aside>
    <main className="main">
      <header className="topbar"><span>Workspace　/　<strong>{view === 'home' ? 'Dashboard' : view === 'editor' ? 'Activity Editor' : view === 'game' ? 'Playing' : 'Results'}</strong></span><span className="saved-dot">● Local storage</span></header>

      {view === 'home' && <section className="page">
        <div className="hero"><div><div className="eyebrow">YOUR LEARNING SPACE</div><h1>Make learning <em>playful.</em></h1><p>Create, edit and play interactive quizzes.</p></div><button className="primary" onClick={startNew}>＋ Create activity</button></div>
        <div className="stats"><div><small>ACTIVITIES</small><b>{activities.length}</b></div><div><small>QUESTIONS</small><b>{activities.reduce((sum, a) => sum + a.questions.length, 0)}</b></div><div><small>GAME ENGINE</small><b>Ready</b></div></div>
        <div className="section-heading"><div><h2>Your activities</h2><p>Open an activity to edit or play it.</p></div></div>
        <div className="activity-list">{activities.map(activity => <article className="activity-row" key={activity.id}><div className="activity-icon">▤</div><div className="activity-info"><b>{activity.title}</b><small>Quiz · {activity.questions.length} questions · {activity.updated}</small></div><button className="secondary" onClick={() => editActivity(activity)}>Edit</button><button className="primary compact" onClick={() => beginGame(activity)}>▶ Play</button><button className="delete" title="Delete activity" onClick={() => { if (window.confirm('Ta fshijmë këtë aktivitet?')) setActivities(old => old.filter(a => a.id !== activity.id)) }}>×</button></article>)}</div>
      </section>}

      {view === 'editor' && <section className="page">
        <div className="editor-toolbar"><button className="back" onClick={() => setView('home')}>← Activities</button><button className="primary" onClick={saveActivity}>Save activity ✓</button></div>
        <div className="eyebrow">QUIZ BUILDER · M3</div><h1>Activity <em>editor.</em></h1>
        <label className="field-label">Activity title</label><input className="title-field" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Science revision"/>
        <div className="question-heading"><b>Questions</b><span>Each question can have its own number of options (minimum 2).</span></div>
        {questions.map((q, qi) => <div className="question-card" key={q.id}>
          <div className="question-top"><b>QUESTION {String(qi + 1).padStart(2, '0')}</b><button className="danger-text" disabled={questions.length === 1} onClick={() => setQuestions(old => old.filter(item => item.id !== q.id))}>Remove question ×</button></div>
          <textarea className="question-text" value={q.text} onChange={e => updateQuestion(q.id, { text: e.target.value })} placeholder="Write your question..."/>
          <div className="answer-heading"><b>ANSWER OPTIONS</b><span>Select the letter of the correct answer</span></div>
          <div className="options-grid">{q.options.map((option, oi) => <div className={`option-row ${q.correct === oi ? 'is-correct' : ''}`} key={`${q.id}-${oi}`}><button className="option-letter" onClick={() => updateQuestion(q.id, { correct: oi })}>{q.correct === oi ? '✓' : String.fromCharCode(65 + oi)}</button><input value={option} onChange={e => updateQuestion(q.id, { options: q.options.map((value, i) => i === oi ? e.target.value : value) })} placeholder={`Option ${String.fromCharCode(65 + oi)}`}/><button className="remove-option" disabled={q.options.length <= 2} title="Remove option" onClick={() => updateQuestion(q.id, { options: q.options.filter((_, i) => i !== oi), correct: q.correct === oi ? 0 : q.correct > oi ? q.correct - 1 : q.correct })}>×</button></div>)}</div>
          <button className="add-option" onClick={() => updateQuestion(q.id, { options: [...q.options, ''] })}>＋ Add answer option</button>
          <div className="question-settings"><label><input type="checkbox" checked={q.timer > 0} onChange={e => updateQuestion(q.id, { timer: e.target.checked ? 20 : 0 })}/> Enable timer for this question</label>{q.timer > 0 && <select value={q.timer} onChange={e => updateQuestion(q.id, { timer: Number(e.target.value) })}><option value={10}>10 seconds</option><option value={20}>20 seconds</option><option value={30}>30 seconds</option><option value={45}>45 seconds</option><option value={60}>60 seconds</option></select>}</div>
        </div>)}
        <button className="add-question" onClick={() => setQuestions(old => [...old, makeQuestion()])}>＋ Add another question</button>
        <div className="save-bottom"><button className="primary" onClick={saveActivity}>Save activity ✓</button></div>
      </section>}

      {view === 'game' && game && currentQuestion && <section className="game-page">
        <div className="game-toolbar"><button className="back" onClick={() => setView('home')}>← Exit quiz</button><span>{game.title}</span><span className="score">★ {score} pts</span></div>
        <div className="game-card"><div className="game-meta"><span>QUESTION {questionIndex + 1} OF {game.questions.length}</span>{timerEnabled && currentQuestion.timer > 0 && <span>⏱ {remaining}s</span>}</div><div className="progress"><i style={{ width: `${((questionIndex + 1) / game.questions.length) * 100}%` }}/></div><h2>{currentQuestion.text}</h2>
          <div className="game-options">{currentQuestion.options.map((option, i) => <button key={i} disabled={answer !== null} className={`game-option ${answer === i ? (i === currentQuestion.correct ? 'right' : 'wrong') : ''}`} onClick={() => chooseAnswer(i)}><b>{String.fromCharCode(65 + i)}</b><span>{option}</span>{answer === i && <strong>{i === currentQuestion.correct ? '✓' : '×'}</strong>}</button>)}</div>
          {answer !== null && <p className={`feedback ${answer === currentQuestion.correct ? 'good' : 'bad'}`}>{answer === currentQuestion.correct ? 'Correct! Well done.' : answer === -1 ? 'Time is up! Correct answer: ' + currentQuestion.options[currentQuestion.correct] : 'Not quite. Correct answer: ' + currentQuestion.options[currentQuestion.correct]}</p>}
          <button className="primary next-button" disabled={answer === null} onClick={nextQuestion}>{questionIndex + 1 === game.questions.length ? 'See results' : 'Next question'} →</button>
        </div>
        <label className="timer-toggle"><input type="checkbox" checked={timerEnabled} onChange={e => { setTimerEnabled(e.target.checked); setRemaining(currentQuestion.timer) }}/> Use question timers</label>
      </section>}

      {view === 'results' && game && <section className="results-page"><div className="result-card"><div className="trophy">★</div><div className="eyebrow">QUIZ COMPLETED</div><h1>Great <em>work!</em></h1><p>{game.title}</p><div className="result-score">{score}<span> / {game.questions.length}</span></div><b>Correct answers</b><p className="result-message">{score === game.questions.length ? 'Perfect score!' : score === 0 ? 'Keep practising. You can do it!' : 'Good effort. Try again to improve your score.'}</p><div className="result-actions"><button className="secondary" onClick={() => setView('home')}>Back to activities</button><button className="primary" onClick={() => beginGame(game)}>↻ Play again</button></div></div></section>}
    </main>
    {message && <div className="toast">{message}</div>}
  </div>
}
