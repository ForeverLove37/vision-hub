'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { CheckCircle, Clock, AlertCircle, Loader } from 'lucide-react';

interface Task {
  id: string;
  task_id: string;
  status: 'pending' | 'processing' | 'success' | 'failed';
  result: Record<string, any>;
  created_at: string;
}

export function TaskStatus({ taskId }: { taskId: string | null }) {
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!taskId) return;

    setLoading(true);

    const channel = supabase
      .channel(`task:${taskId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `task_id=eq.${taskId}`,
        },
        (payload) => {
          setTask(payload.new as Task);
          setLoading(false);
        }
      )
      .subscribe();

    supabase
      .from('tasks')
      .select('*')
      .eq('task_id', taskId)
      .single()
      .then(({ data }) => {
        if (data) setTask(data);
        setLoading(false);
      });

    return () => {
      channel.unsubscribe();
    };
  }, [taskId]);

  if (!taskId || !task) return null;

  const statusConfig = {
    pending: { icon: Clock, color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-50 dark:bg-yellow-950', label: 'Pending' },
    processing: { icon: Loader, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950', label: 'Processing' },
    success: { icon: CheckCircle, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-950', label: 'Success' },
    failed: { icon: AlertCircle, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-950', label: 'Failed' },
  };

  const config = statusConfig[task.status];
  const Icon = config.icon;

  return (
    <div className={`${config.bg} border border-gray-200 dark:border-gray-700 p-6 rounded-xl`}>
      <div className="flex items-start gap-4">
        <Icon className={`w-6 h-6 ${config.color} flex-shrink-0 mt-1`} />
        <div className="flex-grow">
          <h3 className="font-semibold text-gray-900 dark:text-gray-50">{config.label}</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Task ID: {taskId}</p>
          {task.result?.progress && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Progress: {task.result.progress}</p>
          )}
          {task.status === 'success' && task.result?.result_zip_key && (
            <a
              href={`${process.env.NEXT_PUBLIC_API_URL}/api/v1/download/${task.result.result_zip_key}`}
              className="inline-block mt-3 text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium"
            >
              Download Results
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
