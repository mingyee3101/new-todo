import { useMemo, useState } from 'react';
import TodoForm from './components/TodoForm';
import TodoList from './components/TodoList';
import TodoFooter from './components/TodoFooter';
import { useTodos } from './hooks/useTodos';
import type { TodoFilter } from './types/todo';
import styles from './App.module.css';

export default function App() {
    const { todos, addTodo, updateTodo, deleteTodo, toggleAll, clearCompleted } = useTodos();
    const [filter, setFilter] = useState<TodoFilter>('all');

    const filteredTodos = useMemo(() => {
        if (filter === 'active') return todos.filter((t) => !t.completed);
        if (filter === 'completed') return todos.filter((t) => t.completed);
        return todos;
    }, [todos, filter]);

    const remaining = todos.filter((t) => !t.completed).length;
    const hasCompleted = todos.some((t) => t.completed);
    const allCompleted = todos.length > 0 && todos.every((t) => t.completed);

    return (
        <div className={styles.app}>
            <section className={styles.todoapp}>
                <h1 className={styles.title}>todos</h1>
                <TodoForm
                    onAdd={addTodo}
                    onToggleAll={toggleAll}
                    hasTodos={todos.length > 0}
                    allCompleted={allCompleted}
                />
                <TodoList todos={filteredTodos} onUpdate={updateTodo} onDelete={deleteTodo} />
                {todos.length > 0 && (
                    <TodoFooter
                        remaining={remaining}
                        filter={filter}
                        onFilterChange={setFilter}
                        hasCompleted={hasCompleted}
                        onClearCompleted={clearCompleted}
                    />
                )}
            </section>
        </div>
    );
}
