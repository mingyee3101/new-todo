import { useState, type KeyboardEvent } from 'react';
import type { Todo } from '../types/todo';
import styles from '../App.module.css';

interface TodoItemProps {
    todo: Todo;
    onUpdate: (id: string, fields: Partial<Pick<Todo, 'title' | 'completed'>>) => void;
    onDelete: (id: string) => void;
}

export default function TodoItem({ todo, onUpdate, onDelete }: TodoItemProps) {
    const [editing, setEditing] = useState(false);
    const [editValue, setEditValue] = useState(todo.title);

    const commitEdit = () => {
        const trimmed = editValue.trim();
        if (trimmed) {
            onUpdate(todo.id, { title: trimmed });
        } else {
            onDelete(todo.id);
        }
        setEditing(false);
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') commitEdit();
        if (e.key === 'Escape') {
            setEditValue(todo.title);
            setEditing(false);
        }
    };

    return (
        <li className={styles.item}>
            <input
                className={styles.checkbox}
                type="checkbox"
                checked={todo.completed}
                onChange={() => onUpdate(todo.id, { completed: !todo.completed })}
            />
            {editing ? (
                <input
                    className={styles.editInput}
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={commitEdit}
                    onKeyDown={handleKeyDown}
                    autoFocus
                />
            ) : (
                <label
                    className={`${styles.label} ${todo.completed ? styles.completed : ''}`}
                    onDoubleClick={() => {
                        setEditValue(todo.title);
                        setEditing(true);
                    }}
                >
                    {todo.title}
                </label>
            )}
            <button
                type="button"
                className={styles.destroy}
                onClick={() => onDelete(todo.id)}
                aria-label="삭제"
            />
        </li>
    );
}
