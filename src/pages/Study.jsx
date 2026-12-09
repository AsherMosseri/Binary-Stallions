import { useState } from 'react'
import { MISSIONS, PRECISION_POINTS } from '../data/season'
import { STAGES } from '../data/innovation'
import { GLOSSARY } from '../data/glossary'

const SECTIONS = [
  { id: 'quiz', label: 'Quiz' },
  { id: 'missions', label: 'Missions' },
  { id: 'glossary', label: 'Glossary' },
  { id: 'innovation', label: 'Innovation' },
]

// Things to think about for each Innovation stage, drawn from the rubric.
const THINK_ABOUT = {
  identify: ['How did you find out the problem is real?', 'Which sources were different from each other?'],
  design: ['Who did what on the team, and did everyone help?', 'Why did you pick this solution over the others?'],
  create: ['What is new about your solution?', 'How does it work, in plain words?'],
  iterate: ['Who did you show it to, and what did they say?', 'What did you change because of their feedback?'],
  communicate: ['What is the team most proud of?', 'What would you improve next?'],
}

export default function Study() {
  const [section, setSection] = useState('quiz')
  return (
    <div className="stack">
      <div className="seg wide" role="tablist">
        {SECTIONS.map((s) => (
          <button key={s.id} className={section === s.id ? 'on' : ''} onClick={() => setSection(s.id)}>{s.label}</button>
        ))}
      </div>
      {section === 'quiz' && <Quiz />}
      {section === 'missions' && <MissionSheet />}
      {section === 'glossary' && <Glossary />}
      {section === 'innovation' && <InnovationGuide />}
    </div>
  )
}

/* ---------- Quiz ---------- */

const shuffle = (a) => {
  const out = [...a]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
const sample = (a, n) => shuffle(a).slice(0, n)
const oneOf = (a) => a[Math.floor(Math.random() * a.length)]

// Each question has choices: [{ label, ok }]. The right one has ok: true.
function withChoices(prompt, correct, distractors, note) {
  const choices = shuffle([{ label: correct, ok: true }, ...distractors.map((d) => ({ label: d, ok: false }))])
  return { prompt, choices, note }
}

function makeQuestion(kind) {
  if (kind === 'points') {
    const m = oneOf(MISSIONS)
    const pool = [...new Set([...MISSIONS.map((x) => x.max), 10, 20, 30, 40, 50])].filter((v) => v !== m.max)
    return withChoices(
      `How many points can ${m.id} ${m.name} earn at most?`,
      `${m.max} points`,
      sample(pool, 3).map((v) => `${v} points`),
      `${m.name} is worth up to ${m.max} points.`
    )
  }
  if (kind === 'name') {
    const m = oneOf(MISSIONS)
    const others = MISSIONS.filter((x) => x.id !== m.id).map((x) => x.name)
    return withChoices(`What is mission ${m.id}?`, m.name, sample(others, 3), `${m.id} is ${m.name}, in bags ${m.bags}.`)
  }
  if (kind === 'term') {
    const [term, def] = oneOf(GLOSSARY)
    const others = GLOSSARY.filter(([t]) => t !== term).map(([, d]) => d)
    return withChoices(`Which definition matches “${term}”?`, def, sample(others, 3), `${term}: ${def}`)
  }
  if (kind === 'token') {
    const k = Math.floor(Math.random() * 7)
    const correct = PRECISION_POINTS[k]
    const pool = [...new Set([...PRECISION_POINTS, 5, 20, 30, 40])].filter((v) => v !== correct)
    return withChoices(
      `How many points do ${k} precision token${k === 1 ? '' : 's'} left at the end earn?`,
      `${correct} points`,
      sample(pool, 3).map((v) => `${v} points`),
      `${k} tokens left = ${correct} points.`
    )
  }
  // stage
  const s = oneOf(STAGES)
  return withChoices(
    `Which Innovation stage is about this goal: “${s.goal}”`,
    s.title,
    sample(STAGES.filter((x) => x.id !== s.id).map((x) => x.title), 3),
    `${s.title}: ${s.goal}`
  )
}

const MODES = [
  { id: 'mix', label: 'Mix', kinds: ['points', 'name', 'term', 'token', 'stage'] },
  { id: 'points', label: 'Points', kinds: ['points', 'token'] },
  { id: 'names', label: 'Mission names', kinds: ['name'] },
  { id: 'terms', label: 'Terms', kinds: ['term'] },
  { id: 'innovation', label: 'Innovation', kinds: ['stage'] },
]

const LENGTH = 10

function buildQuiz(mode) {
  return Array.from({ length: LENGTH }, () => makeQuestion(oneOf(mode.kinds)))
}

function Quiz() {
  const [mode, setMode] = useState(MODES[0])
  const [quiz, setQuiz] = useState(() => buildQuiz(MODES[0]))
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)

  const restart = (m = mode) => {
    setMode(m)
    setQuiz(buildQuiz(m))
    setI(0)
    setPicked(null)
    setScore(0)
  }

  if (i >= quiz.length) {
    return (
      <section className="panel quiz-done">
        <h2>{score} of {quiz.length}</h2>
        <p className="muted">{score >= 8 ? 'Strong. You know this cold.' : score >= 5 ? 'Solid. Run it again and you’ll catch the rest.' : 'Good start. Go through the Missions and Glossary tabs, then try again.'}</p>
        <button className="btn btn-primary" onClick={() => restart()}>Play again</button>
      </section>
    )
  }

  const q = quiz[i]
  const answered = picked !== null

  function choose(idx) {
    if (answered) return
    setPicked(idx)
    if (q.choices[idx].ok) setScore((s) => s + 1)
  }

  return (
    <section className="panel quiz">
      <div className="row between wrap">
        <div className="chips">
          {MODES.map((m) => (
            <button key={m.id} className={m.id === mode.id ? 'chip on' : 'chip'} onClick={() => restart(m)}>{m.label}</button>
          ))}
        </div>
        <span className="muted small">{i + 1} / {quiz.length} · score {score}</span>
      </div>

      <div className="bar"><span style={{ width: `${(i / quiz.length) * 100}%` }} /></div>

      <h2 className="quiz-q">{q.prompt}</h2>

      <div className="quiz-choices">
        {q.choices.map((c, idx) => {
          let cls = 'option'
          if (answered && c.ok) cls += ' right'
          if (answered && idx === picked && !c.ok) cls += ' wrong'
          return (
            <button key={idx} className={cls} onClick={() => choose(idx)} disabled={answered}>
              <span>{c.label}</span>
              {answered && c.ok && <span aria-hidden="true">✓</span>}
              {answered && idx === picked && !c.ok && <span aria-hidden="true">✕</span>}
            </button>
          )
        })}
      </div>

      {answered && (
        <>
          <p className={q.choices[picked].ok ? 'good' : 'error'}>{q.choices[picked].ok ? 'Right.' : 'Not quite.'} {q.note}</p>
          <button className="btn btn-primary" onClick={() => { setI((n) => n + 1); setPicked(null) }}>
            {i + 1 === quiz.length ? 'See score' : 'Next'}
          </button>
        </>
      )}
    </section>
  )
}

/* ---------- Missions ---------- */

function MissionSheet() {
  const [q, setQ] = useState('')
  const term = q.trim().toLowerCase()
  const list = MISSIONS.filter((m) => !term || m.id.toLowerCase().includes(term) || m.name.toLowerCase().includes(term))
  const total = MISSIONS.reduce((s, m) => s + m.max, 0)

  return (
    <div className="stack">
      <section className="panel">
        <h2>Missions at a glance</h2>
        <p className="muted small">Mission models add up to {total} points. Add equipment (20) and precision tokens (up to 50) for the full robot max of 530.</p>
        <label className="field">
          <span>Search by number or name</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="M08 or Tangled" />
        </label>
      </section>

      <section className="sheet-list">
        {list.map((m) => (
          <article key={m.id} className="mcard">
            <header>
              <span className="mnum">{m.id}</span>
              <div className="mtitle">
                <h3>{m.name}</h3>
                <span className="muted small">Bags {m.bags}</span>
              </div>
              <span className="pts big">{m.max}</span>
            </header>
            <p className="blurb">{m.blurb}</p>
            {m.note && <p className="note">{m.note}</p>}
            {m.noEquip && <span className="noequip">No Equipment Constraint</span>}
          </article>
        ))}
        {list.length === 0 && <p className="muted">No mission matches that.</p>}
      </section>
    </div>
  )
}

/* ---------- Glossary ---------- */

function Glossary() {
  const [q, setQ] = useState('')
  const term = q.trim().toLowerCase()
  const list = GLOSSARY.filter(([t, d]) => !term || t.toLowerCase().includes(term) || d.toLowerCase().includes(term))
  return (
    <section className="panel">
      <h2>FLL terms</h2>
      <label className="field">
        <span>Search</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Launch, token, Core Values…" />
      </label>
      <dl className="glossary">
        {list.map(([t, d]) => (
          <div key={t}>
            <dt>{t}</dt>
            <dd>{d}</dd>
          </div>
        ))}
      </dl>
      {list.length === 0 && <p className="muted">Nothing matches that.</p>}
    </section>
  )
}

/* ---------- Innovation ---------- */

function InnovationGuide() {
  return (
    <div className="stack">
      {STAGES.map((s) => (
        <section className="panel" key={s.id}>
          <h2>{s.title}</h2>
          <p><b>Goal:</b> {s.goal}</p>
          <p className="example"><b>What good looks like:</b> {s.example}</p>
          <div>
            <span className="field-label">Think about</span>
            <ul className="bullets">
              {THINK_ABOUT[s.id].map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </section>
      ))}
      <p className="muted small center-text">Practice out loud with the Judging tab’s question cards.</p>
    </div>
  )
}
