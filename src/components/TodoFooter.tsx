import type { TodoFilter } from '../types/todo';
import styles from '../App.module.css';

interface TodoFooterProps {
    remaining: number;
    filter: TodoFilter;
    onFilterChange: (filter: TodoFilter) => void;
    hasCompleted: boolean;
    onClearCompleted: () => void;
}

const FILTERS: { key: TodoFilter; label: string }[] = [
    { key: 'all', label: '전체' },
    { key: 'active', label: '미완료' },
    { key: 'completed', label: '완료' },
];

export default function TodoFooter({
    remaining,
    filter,
    onFilterChange,
    hasCompleted,
    onClearCompleted,
}: TodoFooterProps) {
    return (
        <footer className={styles.footer}>
            <span className={styles.count}>
                {remaining}개 남음
            </span>
            <ul className={styles.filters}>
                {FILTERS.map(({ key, label }) => (
                    <li key={key}>
                        <button
                            type="button"
                            className={filter === key ? styles.filterActive : undefined}
                            onClick={() => onFilterChange(key)}
                        >
                            {label}
                        </button>
                    </li>
                ))}
            </ul>
            {hasCompleted && (
                <button type="button" className={styles.clearCompleted} onClick={onClearCompleted}>
                    완료 삭제
                </button>
            )}
        </footer>
    );
}
