import { useEffect, useState, type KeyboardEvent } from 'react';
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

    useEffect(() => {
        if (!editing) setEditValue(todo.title);
    }, [todo.title, editing]);

    const startEdit = () => {
        setEditValue(todo.title);
        setEditing(true);
    };

    const cancelEdit = () => {
        setEditValue(todo.title);
        setEditing(false);
    };

    const saveEdit = () => {
        const trimmed = editValue.trim();
        if (!trimmed) {
            onDelete(todo.id);
        } else if (trimmed !== todo.title) {
            onUpdate(todo.id, { title: trimmed });
        }
        setEditing(false);
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') saveEdit();
        if (e.key === 'Escape') cancelEdit();
    };

    return (
        <li className={`${styles.item} ${editing ? styles.itemEditing : ''}`}>
            <input
                className={styles.checkbox}
                type="checkbox"
                checked={todo.completed}
                disabled={editing}
                onChange={() => onUpdate(todo.id, { completed: !todo.completed })}
            />
            {editing ? (
                <div className={styles.editRow}>
                    <input
                        className={styles.editInput}
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        autoFocus
                    />
                    <div className={styles.editActions}>
                        <button type="button" className={styles.saveBtn} onClick={saveEdit}>
                            저장
                        </button>
                        <button type="button" className={styles.cancelBtn} onClick={cancelEdit}>
                            취소
                        </button>
                    </div>
                </div>
            ) : (
                <label
                    className={`${styles.label} ${todo.completed ? styles.completed : ''}`}
                    onDoubleClick={startEdit}
                >
                    {todo.title}
                </label>
            )}
            {!editing && (
                <>
                    <button
                        type="button"
                        className={styles.edit}
                        onClick={startEdit}
                        aria-label="수정"
                    />
                    <button
                        type="button"
                        className={styles.destroy}
                        onClick={() => onDelete(todo.id)}
                        aria-label="삭제"
                    />
                </>
            )}
        </li>
    );
}
