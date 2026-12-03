import { computed, ref } from 'vue';

export interface DemoTask {
  description: string;
  group: '今天' | '昨天' | '更早' | '近 7 天';
  id: string;
  name: string;
  time: string;
}

export interface DemoTodo {
  description: string;
  id: string;
  taskId: string;
  type: string;
  wait: string;
}

export interface DetailRequest {
  mode: 'process' | 'view';
  seq: number;
  taskId: string;
  todoId?: string;
}

const fillerTasks: DemoTask[] = Array.from({ length: 12 }, (_, index) => ({
  description: '用于撑开历史列表的演示记录。',
  group: '今天',
  id: `today-fill-${index + 2}`,
  name: `今天的演示任务 ${index + 2}`,
  time: '14:20',
}));

export const tasks = ref<DemoTask[]>([
  {
    description: '汇总本周自动处理结果。',
    group: '今天',
    id: 'today-report',
    name: '整理周报并同步给数字员工的超长任务名称需要省略',
    time: '14:20',
  },
  ...fillerTasks,
  {
    description: '检查昨日自动任务是否完成。',
    group: '昨天',
    id: 'yesterday-1',
    name: '昨日巡检',
    time: '18:05',
  },
  {
    description: '同步技能库中的演示技能。',
    group: '近 7 天',
    id: 'week-1',
    name: '技能同步',
    time: '12-01',
  },
  {
    description: '整理更早的资料归档。',
    group: '更早',
    id: 'earlier-1',
    name: '归档资料',
    time: '11-20',
  },
]);

const fillerTodos: DemoTodo[] = Array.from({ length: 8 }, (_, index) => ({
  description: '用于撑开待办列表的演示记录。',
  id: `todo-fill-${index + 1}`,
  taskId: index % 2 === 0 ? 'today-report' : 'yesterday-1',
  type: '跟进',
  wait: '今天',
}));

export const todos = ref<DemoTodo[]>([
  {
    description: '确认周报里的自动处理结果。',
    id: 'todo-1',
    taskId: 'today-report',
    type: '审批',
    wait: '2小时',
  },
  {
    description: '查看昨日巡检里失败的步骤。',
    id: 'todo-2',
    taskId: 'yesterday-1',
    type: '巡检',
    wait: '1天',
  },
  ...fillerTodos,
]);

export const searchKeyword = ref('');
export const submittedKeyword = ref<null | string>(null);

export const searchMatches = computed(() => {
  const keyword = submittedKeyword.value?.trim().toLowerCase();
  if (!keyword) {
    return [];
  }
  return tasks.value.filter((task) =>
    task.name.toLowerCase().includes(keyword),
  );
});

export function submitSearch(value: string) {
  const keyword = value.trim();
  searchKeyword.value = value;
  submittedKeyword.value = keyword || null;
}

export const employees = [
  { name: '林夏', status: '在岗' },
  { name: '周宁', status: '在岗' },
  { name: '陈禾', status: '离岗' },
];

export const dailyLabels = [
  '11-27',
  '11-28',
  '11-29',
  '11-30',
  '12-01',
  '12-02',
  '12-03',
];
export const dailyTaskCounts = [2, 1, 0, 3, 2, 1, 4];
export const autoRate = 76;
export const averageMinutes = 18;
export const dailyMinutes = [20, 16, 22, 15, 18, 19, 18];

export const durationFailed = ref(false);

export const historyGroups = computed(() => {
  const order = ['今天', '昨天', '近 7 天', '更早'] as const;
  return order.map((title) => ({
    items: tasks.value
      .filter((task) => task.group === title)
      .map((task) => ({ id: task.id, name: task.name, time: task.time })),
    title,
  }));
});

export function addTodayTask(name: string, description: string) {
  tasks.value.unshift({
    description,
    group: '今天',
    id: `created-${Date.now()}`,
    name,
    time: '刚刚',
  });
}

export function completeTodo(id: string) {
  todos.value = todos.value.filter((todo) => todo.id !== id);
}

const detailSeq = ref(0);
export const detailRequest = ref<DetailRequest | null>(null);
let restoreDetail: (() => void) | null = null;

export function requestDetail(
  taskId: string,
  mode: DetailRequest['mode'],
  todoId?: string,
  restore?: () => void,
) {
  restoreDetail = restore ?? null;
  detailRequest.value = {
    mode,
    seq: detailSeq.value + 1,
    taskId,
    todoId,
  };
  detailSeq.value += 1;
}

export function restoreAfterDetail() {
  const restore = restoreDetail;
  restoreDetail = null;
  restore?.();
}

export const createRequest = ref(0);
let restoreCreate: (() => void) | null = null;

export function requestCreate(restore?: () => void) {
  restoreCreate = restore ?? null;
  createRequest.value += 1;
}

export function restoreAfterCreate() {
  const restore = restoreCreate;
  restoreCreate = null;
  restore?.();
}
