
import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [task, setTask] = useState('')
  const [tasks, setTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('my-tasks')) || []
    } catch {
      return []
    }
  })

  const [filter, setFilter] = useState('all')
  const [editId, setEditId] = useState(null)
  const [editText, setEditText] = useState('')

  // Timer states
  const [mode, setMode] = useState('focus')
  const [seconds, setSeconds] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)

  // Save tasks in LocalStorage
  useEffect(() => {
    localStorage.setItem('my-tasks', JSON.stringify(tasks))
  }, [tasks])

  // Timer countdown
  useEffect(() => {
    if (!isRunning || seconds === 0) return

    const interval = setInterval(() => {
      setSeconds(prev => prev - 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [isRunning, seconds])

  useEffect(() => {
    if (seconds === 0) {
      setIsRunning(false)
    }
  }, [seconds])

  // Add task
  function addTask() {
    if (task.trim() === '') return

    const newTask = {
      id: Date.now(),
      text: task.trim(),
      completed: false
    }

    setTasks([...tasks, newTask])
    setTask('')
  }

  // Delete task
  function deleteTask(id) {
    setTasks(tasks.filter(item => item.id !== id))
  }

  // Complete task
  function toggleTask(id) {
    setTasks(tasks.map(item =>
      item.id === id
        ? { ...item, completed: !item.completed }
        : item
    ))
  }

  // Edit task
  function startEdit(item) {
    setEditId(item.id)
    setEditText(item.text)
  }

  function saveEdit(id) {
    if (editText.trim() === '') return

    setTasks(tasks.map(item =>
      item.id === id
        ? { ...item, text: editText.trim() }
        : item
    ))

    setEditId(null)
    setEditText('')
  }

  // Filter tasks
  const filteredTasks = tasks.filter(item => {
    if (filter === 'active') return !item.completed
    if (filter === 'completed') return item.completed
    return true
  })

  const completedCount = tasks.filter(item => item.completed).length

  // Timer functions
  function changeMode(newMode) {
    setIsRunning(false)
    setMode(newMode)
    setSeconds(newMode === 'focus' ? 25 * 60 : 5 * 60)
  }

  function resetTimer() {
    setIsRunning(false)
    setSeconds(mode === 'focus' ? 25 * 60 : 5 * 60)
  }

  function formatTime() {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60

    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
  }

  return (
    <div className="app">

      <header className="header">
        <h1>TaskFlow</h1>
        <p>Plan your work. Focus on your goals.</p>
      </header>

      <main className="main-container">

        {/* Todo Section */}
        <section className="todo-section">

          <div className="section-heading">
            <div>
              <h2>My Tasks</h2>
              <p>Manage your daily activities</p>
            </div>

            <div className="task-count">
              {completedCount}/{tasks.length} Done
            </div>
          </div>

          <div className="input-box">
            <input
              type="text"
              placeholder="What needs to be done?"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') addTask()
              }}
            />

            <button onClick={addTask}>+ Add Task</button>
          </div>

          <div className="filters">
            {['all', 'active', 'completed'].map(item => (
              <button
                key={item}
                className={filter === item ? 'selected' : ''}
                onClick={() => setFilter(item)}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>

          <div className="task-list">
            {filteredTasks.length === 0 ? (
              <p className="empty-message">No tasks found. Add a new task!</p>
            ) : (
              filteredTasks.map(item => (
                <div className="task-item" key={item.id}>

                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => toggleTask(item.id)}
                  />

                  {editId === item.id ? (
                    <input
                      className="edit-input"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(item.id)
                      }}
                    />
                  ) : (
                    <span className={item.completed ? 'completed' : ''}>
                      {item.text}
                    </span>
                  )}

                  <div className="task-actions">
                    {editId === item.id ? (
                      <button onClick={() => saveEdit(item.id)}>
                        Save
                      </button>
                    ) : (
                      <button onClick={() => startEdit(item)}>
                        Edit
                      </button>
                    )}

                    <button
                      className="delete-btn"
                      onClick={() => deleteTask(item.id)}
                    >
                      Delete
                    </button>
                  </div>

                </div>
              ))
            )}
          </div>

        </section>

        {/* Timer Section */}
        <section className="timer-section">

          <h2>Focus Timer</h2>
          <p>Stay focused and get things done.</p>

          <div className="timer-modes">
            <button
              className={mode === 'focus' ? 'selected' : ''}
              onClick={() => changeMode('focus')}
            >
              Focus
            </button>

            <button
              className={mode === 'break' ? 'selected' : ''}
              onClick={() => changeMode('break')}
            >
              Break
            </button>
          </div>

          <div className="timer-display">
            {formatTime()}
          </div>

          <div className="timer-actions">
            <button
              className="start-btn"
              onClick={() => setIsRunning(!isRunning)}
              disabled={seconds === 0}
            >
              {isRunning ? 'Pause' : 'Start'}
            </button>

            <button className="reset-btn" onClick={resetTimer}>
              Reset
            </button>
          </div>

          <p className="timer-note">
            {mode === 'focus'
              ? 'Time to concentrate!'
              : 'Take a short break!'}
          </p>

        </section>

      </main>

      <footer>
        <p>Made with React | TaskFlow © 2026</p>
      </footer>

    </div>
  )
}

export default App
