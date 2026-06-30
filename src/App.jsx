import { useMemo, useState } from 'react';

const initialTasks = [
  {
    id: 1,
    title: 'Sketch the demo task flow',
    completed: true,
  },
  {
    id: 2,
    title: 'Add in-memory task state',
    completed: false,
  },
  {
    id: 3,
    title: 'Try the filters and edit mode',
    completed: false,
  },
];

const filters = ['All', 'Active', 'Completed'];

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="icon">
      <path d="m20 6-11 11-5-5" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="icon">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="icon">
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="m19 6-1 14H6L5 6" />
      <path d="M10 11v5" />
      <path d="M14 11v5" />
    </svg>
  );
}

function SaveIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="icon">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" />
      <path d="M17 21v-8H7v8" />
      <path d="M7 3v5h8" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="icon">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const [taskTitle, setTaskTitle] = useState('');
  const [filter, setFilter] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');

  const visibleTasks = useMemo(() => {
    if (filter === 'Active') {
      return tasks.filter((task) => !task.completed);
    }

    if (filter === 'Completed') {
      return tasks.filter((task) => task.completed);
    }

    return tasks;
  }, [filter, tasks]);

  const activeCount = tasks.filter((task) => !task.completed).length;
  const completedCount = tasks.length - activeCount;

  function addTask(event) {
    event.preventDefault();

    const title = taskTitle.trim();

    if (!title) {
      return;
    }

    setTasks((currentTasks) => [
      {
        id: Date.now(),
        title,
        completed: false,
      },
      ...currentTasks,
    ]);
    setTaskTitle('');
  }

  function toggleTask(taskId) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  }

  function deleteTask(taskId) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId));
  }

  function beginEdit(task) {
    setEditingId(task.id);
    setEditingTitle(task.title);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingTitle('');
  }

  function saveEdit(taskId) {
    const title = editingTitle.trim();

    if (!title) {
      deleteTask(taskId);
      cancelEdit();
      return;
    }

    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === taskId ? { ...task, title } : task))
    );
    cancelEdit();
  }

  function clearCompleted() {
    setTasks((currentTasks) => currentTasks.filter((task) => !task.completed));
  }

  return (
    <main className="app-shell">
      <section className="task-workspace" aria-labelledby="tasks-title">
        <div className="workspace-header">
          <div>
            <p className="eyebrow">Temporary memory storage</p>
            <h1 id="tasks-title">Tasks</h1>
          </div>
          <div className="task-count" aria-label={`${activeCount} active tasks`}>
            <strong>{activeCount}</strong>
            <span>active</span>
          </div>
        </div>

        <form className="task-form" onSubmit={addTask}>
          <label htmlFor="task-title">New task</label>
          <div className="input-row">
            <input
              id="task-title"
              type="text"
              value={taskTitle}
              onChange={(event) => setTaskTitle(event.target.value)}
              placeholder="Add a task"
              autoComplete="off"
            />
            <button type="submit">Add</button>
          </div>
        </form>

        <div className="toolbar" aria-label="Task filters">
          <div className="segmented-control">
            {filters.map((filterOption) => (
              <button
                key={filterOption}
                type="button"
                className={filter === filterOption ? 'selected' : ''}
                onClick={() => setFilter(filterOption)}
              >
                {filterOption}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="clear-button"
            onClick={clearCompleted}
            disabled={completedCount === 0}
          >
            Clear completed
          </button>
        </div>

        <ul className="task-list" aria-live="polite">
          {visibleTasks.map((task) => {
            const isEditing = editingId === task.id;

            return (
              <li key={task.id} className={task.completed ? 'task done' : 'task'}>
                <button
                  type="button"
                  className="check-button"
                  aria-label={task.completed ? 'Mark task as active' : 'Mark task as complete'}
                  aria-pressed={task.completed}
                  onClick={() => toggleTask(task.id)}
                >
                  {task.completed && <CheckIcon />}
                </button>

                {isEditing ? (
                  <input
                    className="edit-input"
                    value={editingTitle}
                    onChange={(event) => setEditingTitle(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        saveEdit(task.id);
                      }

                      if (event.key === 'Escape') {
                        cancelEdit();
                      }
                    }}
                    autoFocus
                  />
                ) : (
                  <span className="task-title">{task.title}</span>
                )}

                <div className="task-actions">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        className="icon-button"
                        aria-label="Save task"
                        onClick={() => saveEdit(task.id)}
                      >
                        <SaveIcon />
                      </button>
                      <button
                        type="button"
                        className="icon-button"
                        aria-label="Cancel edit"
                        onClick={cancelEdit}
                      >
                        <XIcon />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="icon-button"
                        aria-label="Edit task"
                        onClick={() => beginEdit(task)}
                      >
                        <EditIcon />
                      </button>
                      <button
                        type="button"
                        className="icon-button danger"
                        aria-label="Delete task"
                        onClick={() => deleteTask(task.id)}
                      >
                        <TrashIcon />
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        {visibleTasks.length === 0 && (
          <div className="empty-state">
            <h2>No tasks here</h2>
            <p>Change the filter or add a new task to keep the demo moving.</p>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
