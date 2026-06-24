import { useState, type FormEvent } from 'react';
import styles from '../App.module.css';

interface TodoFormProps {
    onAdd: (title: string) => void;
    onToggleAll: (completed: boolean) => void;
    hasTodos: boolean;
    allCompleted: boolean;
}

export default function TodoForm({ onAdd, onToggleAll, hasTodos, allCompleted }: TodoFormProps) {
    const [value, setValue] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!value.trim()) return;
        onAdd(value);
        setValue('');
    };

    return (
        <div className={styles.inputRow}>
            {hasTodos && (
                <button
                    type="button"
                    className={`${styles.toggleAll} ${allCompleted ? styles.toggleAllChecked : ''}`}
                    onClick={() => onToggleAll(!allCompleted)}
                    aria-label="전체 선택"
                />
            )}
            <form className={styles.form} onSubmit={handleSubmit}>
                <input
                    className={styles.input}
                    type="text"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="할 일을 입력하세요"
                    autoFocus
                />
            </form>
        </div>
    );
}
