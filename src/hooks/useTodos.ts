import { useCallback, useEffect, useState } from 'react';
import type { Todo } from '../types/todo';

const STORAGE_KEY = 'todos';

function loadTodos(): Todo[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? (JSON.parse(raw) as Todo[]) : [];
    } catch {
        return [];
    }
}

function saveTodos(todos: Todo[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

export function useTodos() {
    const [todos, setTodos] = useState<Todo[]>(loadTodos);

    useEffect(() => {
        saveTodos(todos);
    }, [todos]);

    const addTodo = useCallback((title: string) => {
        const trimmed = title.trim();
        if (!trimmed) return;

        setTodos((prev) => [
            ...prev,
            {
                id: crypto.randomUUID(),
                title: trimmed,
                completed: false,
                createdAt: new Date().toISOString(),
                updatedAt: null,
            },
        ]);
    }, []);

    const updateTodo = useCallback((id: string, fields: Partial<Pick<Todo, 'title' | 'completed'>>) => {
        setTodos((prev) =>
            prev.map((todo) =>
                todo.id === id ? { ...todo, ...fields, updatedAt: new Date().toISOString() } : todo
            )
        );
    }, []);

    const deleteTodo = useCallback((id: string) => {
        setTodos((prev) => prev.filter((todo) => todo.id !== id));
    }, []);

    const toggleAll = useCallback((completed: boolean) => {
        setTodos((prev) =>
            prev.map((todo) => ({ ...todo, completed, updatedAt: new Date().toISOString() }))
        );
    }, []);

    const clearCompleted = useCallback(() => {
        setTodos((prev) => prev.filter((todo) => !todo.completed));
    }, []);

    return { todos, addTodo, updateTodo, deleteTodo, toggleAll, clearCompleted };
}
