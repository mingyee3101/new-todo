export interface Todo {
    id: string;
    title: string;
    completed: boolean;
    createdAt: string;
    updatedAt?: string | null;
}

export type TodoFilter = 'all' | 'active' | 'completed';
