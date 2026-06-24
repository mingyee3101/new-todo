# 2026-06-24: 투두 앱 코드 전체 설명 + 고칠 점 3가지

## 1. 프로젝트 구조

React + TypeScript + Vite로 만든 클래식 투두 앱입니다. 백엔드 없이 **브라우저 `localStorage`**에 데이터를 저장합니다.

```
src/
├── main.tsx          # 앱 진입점
├── App.tsx           # 화면 조립 + 필터 상태
├── types/todo.ts     # Todo 타입 정의
├── hooks/useTodos.ts # 데이터 CRUD + localStorage
└── components/
    ├── TodoForm.tsx   # 입력 + 전체 선택
    ├── TodoList.tsx   # 목록 렌더링
    ├── TodoItem.tsx   # 항목 하나 (체크/수정/삭제)
    └── TodoFooter.tsx # 필터 + 완료 삭제
```

데이터는 위에서 아래로 흐르고, 변경은 콜백으로 다시 위로 올라갑니다.

```
localStorage ↔ useTodos ↔ App ↔ (Form / List / Footer) ↔ TodoItem
```

---

## 2. 파일별 역할

### `types/todo.ts` — 데이터 모양

```ts
export interface Todo {
    id: string;
    title: string;
    completed: boolean;
    createdAt: string;
    updatedAt?: string | null;
}

export type TodoFilter = 'all' | 'active' | 'completed';
```

투두 하나는 `id`, `title`, `completed`, `createdAt`, `updatedAt`을 갖습니다. 필터는 `전체 / 미완료 / 완료` 세 가지입니다.

---

### `hooks/useTodos.ts` — 핵심 로직

이 훅이 앱의 **상태 저장소**입니다.

| 함수 | 하는 일 |
|------|---------|
| `loadTodos()` | `localStorage`에서 JSON 읽기 |
| `saveTodos()` | `localStorage`에 JSON 쓰기 |
| `addTodo` | 새 투두 추가 (`crypto.randomUUID()`로 id 생성) |
| `updateTodo` | 제목·완료 여부 수정 + `updatedAt` 갱신 |
| `deleteTodo` | 항목 삭제 |
| `toggleAll` | 전체 완료/미완료 토글 |
| `clearCompleted` | 완료된 항목 일괄 삭제 |

`todos` 상태가 바뀔 때마다 `useEffect`로 자동 저장합니다.

```ts
export function useTodos() {
    const [todos, setTodos] = useState<Todo[]>(loadTodos);

    useEffect(() => {
        saveTodos(todos);
    }, [todos]);
```

---

### `App.tsx` — 화면 조립

`useTodos()`에서 데이터와 함수를 받아 하위 컴포넌트에 넘깁니다.

- `filter` 상태로 목록 필터링 (`useMemo`)
- `remaining`, `hasCompleted`, `allCompleted` 계산
- 투두가 있을 때만 `TodoFooter` 표시

```ts
const filteredTodos = useMemo(() => {
    if (filter === 'active') return todos.filter((t) => !t.completed);
    if (filter === 'completed') return todos.filter((t) => t.completed);
    return todos;
}, [todos, filter]);
```

---

### `TodoForm.tsx` — 입력

- 상단 입력창에서 Enter로 투두 추가
- 투두가 하나라도 있으면 **전체 선택** 버튼 표시
- 빈 문자열은 `trim()` 후 무시

---

### `TodoList.tsx` — 목록

투두 배열을 받아 `TodoItem`으로 map합니다. 목록이 비어 있으면 `null`을 반환해 아무것도 안 그립니다.

---

### `TodoItem.tsx` — 항목 하나

한 줄에 다음 기능이 있습니다.

| UI | 동작 |
|----|------|
| 체크박스 | 완료/미완료 토글 |
| 제목 라벨 | 더블클릭 → 수정 모드 |
| ✎ 버튼 | 수정 모드 진입 |
| × 버튼 | 삭제 |
| 저장 / 취소 | 제목 수정 확정 / 취소 |
| Enter / Escape | 저장 / 취소 |

수정 저장 시 `onUpdate`로 제목을 바꾸고, `useTodos`가 `localStorage`에 반영합니다.

---

### `TodoFooter.tsx` — 하단 바

- 남은 개수 표시 (`N개 남음`)
- 필터 버튼 (전체 / 미완료 / 완료)
- 완료된 항목이 있으면 **완료 삭제** 버튼

---

### `main.tsx` — 진입점

`StrictMode`로 `App`을 `#root`에 마운트합니다.

---

## 3. 사용자 동작 흐름 (한 번에 보기)

```
1. 앱 실행 → localStorage에서 todos 로드
2. 입력창에 할 일 입력 → Enter → addTodo → localStorage 저장
3. 체크박스 클릭 → updateTodo → 저장
4. ✎ 또는 더블클릭 → 수정 → 저장 → updateTodo → 저장
5. × 클릭 → deleteTodo → 저장
6. 필터 변경 → 화면만 바뀜 (데이터는 그대로)
7. 완료 삭제 → clearCompleted → 저장
```

---

## 4. 고칠 점 3가지

설명을 끝까지 읽었을 때 "어? 이건 좀 이상한데?"라고 느껴지는 부분입니다.

---

### ① 앱 켜자마자 불필요한 `localStorage` 저장

**어디:** `useTodos.ts`의 `useEffect`

**문제:**  
마운트 시 `loadTodos()`로 읽은 직후, `todos`가 "변경됐다"고 보고 `saveTodos()`가 한 번 더 실행됩니다. 읽기만 했는데 쓰기가 따라붙습니다.

**왜 문제인가:**  
지금은 큰 이슈는 아니지만, 나중에 "저장 전 데이터 변환/마이그레이션"을 넣으면 첫 로드 때 의도치 않게 데이터가 바뀔 수 있습니다. `StrictMode`에서는 개발 모드에서 마운트가 두 번 일어나 저장도 두 번 호출됩니다.

**고치는 방향:**  
첫 렌더는 저장을 건너뛰고, 실제 사용자 액션 이후에만 저장하도록 `useRef`로 초기 마운트를 구분합니다.

---

### ② "저장"인데 빈 제목이면 삭제됨

**어디:** `TodoItem.tsx`의 `saveEdit`

```ts
const saveEdit = () => {
    const trimmed = editValue.trim();
    if (!trimmed) {
        onDelete(todo.id);
    } else if (trimmed !== todo.title) {
        onUpdate(todo.id, { title: trimmed });
    }
    setEditing(false);
};
```

**문제:**  
버튼은 "저장"인데, 제목을 비우고 누르면 **삭제**됩니다. 사용자 입장에서는 예측하기 어렵습니다.

**왜 문제인가:**  
코드를 설명할 때 "저장하면 빈 값이면 삭제돼요"라고 말해야 해서, UI 의도와 동작이 어긋납니다.

**고치는 방향:**  
빈 제목이면 저장을 막고 에러 메시지를 보여주거나, 삭제는 × 버튼으로만 하게 분리합니다.

---

### ③ 수정/삭제 버튼이 hover에만 보임

**어디:** `App.module.css`

```css
.edit, .destroy { opacity: 0; }
.item:hover .edit { opacity: 1; }
.item:hover .destroy { opacity: 1; }
```

**문제:**  
마우스를 올려야 ✎, ×가 보입니다.

**왜 문제인가:**  
- **모바일/터치:** hover가 없어서 버튼이 거의 안 보입니다.  
- **키보드 사용자:** 포커스만으로는 버튼이 안 나타납니다.  
- 설명할 때 "마우스 올리면 나타나는 버튼"이라고 말하게 되는 순간, 접근성 문제가 드러납니다.

**고치는 방향:**  
항상 보이게 하거나, `:focus-within`으로 키보드 포커스 시에도 보이게 하고, 터치 화면에서는 항상 표시하는 미디어 쿼리를 씁니다.

---

## 5. 한 줄 요약

| 구분 | 내용 |
|------|------|
| **앱이 하는 일** | 투두 CRUD + 필터 + `localStorage` 영속 저장 |
| **구조** | `useTodos`(데이터) → `App`(조립) → 컴포넌트 4개(UI) |
| **고칠 점 1** | 첫 로드 시 불필요한 저장 |
| **고칠 점 2** | 빈 제목 저장 = 삭제 (UX 혼란) |
| **고칠 점 3** | hover 전용 버튼 (모바일·접근성) |

---

## 부록: "AI한테 설명시켜 보고 세 가지 고쳐 보세요"란?

상대방의 이 조언은 **코드 리뷰/학습용 연습 방법**을 가르치는 것입니다.

1. AI에게 "이 코드 설명해줘"라고 한다  
2. 설명을 들으면서 **본인 머릿속으로 고칠 점 3가지**를 뽑는다  
3. (선택) 그중 일부를 실제로 고친다  

핵심은 **남이 AI 설명을 듣는 척 하면서, 사실은 본인이 코드를 다시 읽게 만드는 것**입니다.  
직접 짠 코드는 의도가 머릿속에 있어서 허점이 잘 안 보이는데, "설명문"으로 바꾸면 어색한 부분이 드러납니다.

**"AI한테 설명시켜 보라" = 코드를 남의 말로 다시 듣는 연습**이고,  
**"세 가지 고쳐 보세요" = 그 설명을 들으며 스스로 개선점 3개를 골라 보는 숙제**입니다.
