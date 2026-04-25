'use client'

type Task = {
  id: string
  title: string
  subtitle: string
  type: 'Assignment' | 'Test' | 'Review'
}

type TaskListProps = {
  title: string
  tasks: Task[]
}

const colorMap: Record<Task['type'], string> = {
  Assignment: 'bg-rose-100 text-rose-700',
  Test: 'bg-emerald-100 text-emerald-700',
  Review: 'bg-amber-100 text-amber-700',
}

const dotMap: Record<Task['type'], string> = {
  Assignment: 'bg-rose-500',
  Test: 'bg-emerald-500',
  Review: 'bg-amber-500',
}

export function TaskList({ title, tasks }: TaskListProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      <div className="mt-3 divide-y divide-slate-100 rounded-md border border-slate-200 dark:divide-slate-700 dark:border-slate-700">
        {tasks.map((task) => (
          <div key={task.id} className="bg-white px-3 py-2 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span className={`h-2 w-2 shrink-0 rounded-full ${dotMap[task.type]}`} />
                <p className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800 dark:text-slate-100">{task.title}</p>
              </div>
              <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${colorMap[task.type]}`}>
                {task.type}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
