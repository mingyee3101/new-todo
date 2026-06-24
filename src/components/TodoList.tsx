import type { Todo } from '../types/todo';
import TodoItem from './TodoItem';
import styles from '../App.module.css';

interface TodoListProps {
    todos: Todo[];
    onUpdate: (id: string, fields: Partial<Pick<Todo, 'title' | 'completed'>>) => void;
    onDelete: (id: string) => void;
}

export default function TodoList({ todos, onUpdate, onDelete }: TodoListProps) {
    if (todos.length === 0) return null;

    return (
        <ul className={styles.list}>
            {todos.map((todo) => (
                <TodoItem key={todo.id} todo={todo} onUpdate={onUpdate} onDelete={onDelete} />
            ))}
        </ul>
    );
}
