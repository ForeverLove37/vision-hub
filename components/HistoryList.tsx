'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { CheckCircle, Clock, AlertCircle, Loader, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface HistoryTask {
  task_id: string;
  status: 'pending' | 'processing' | 'success' | 'failed';
  created_at: string;
  result?: Record<string, unknown>;
}

export function HistoryList() {
  const [tasks, setTasks] = useState<HistoryTask[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();

    const channel = supabase
      .channel('tasks')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        () => fetchTasks()
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('task_id, status, created_at, result')
      .order('created_at', { ascending: false })
      .limit(4);

    if (error) console.error('Query error:', error.message);
    if (data) setTasks(data);
    setLoading(false);
  };

  const getTitle = (task: HistoryTask) => {
    if (task.result && typeof task.result === 'object' && 'extracted_text' in task.result) {
      const text = task.result.extracted_text as string;
      if (text) return text.substring(0, 20) + (text.length > 20 ? '...' : '');
    }
    return `Task: ${task.task_id.substring(0, 8)}...`;
  };

  const statusConfig = {
    pending: { icon: Clock, color: 'text-yellow-600 dark:text-yellow-400', label: 'Pending' },
    processing: { icon: Loader, color: 'text-blue-600 dark:text-blue-400', label: 'Processing' },
    success: { icon: CheckCircle, color: 'text-green-600 dark:text-green-400', label: 'Success' },
    failed: { icon: AlertCircle, color: 'text-red-600 dark:text-red-400', label: 'Failed' },
  };

  return (
    <div className="bg-white dark:bg-[#131314] rounded-lg border border-gray-200 dark:border-gray-800 p-6">
      <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">Recent Tasks</h2>

      {loading ? (
        <div className="text-gray-500 text-sm">Loading...</div>
      ) : tasks.length === 0 ? (
        <div className="text-gray-500 text-sm">No tasks yet</div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const config = statusConfig[task.status];
            const Icon = config.icon;
            const date = new Date(task.created_at).toLocaleString();

            return (
              <div key={task.task_id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <Icon className={`w-5 h-5 flex-shrink-0 ${config.color} ${task.status === 'processing' ? 'animate-spin' : ''}`} />
                <div className="flex-grow min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {getTitle(task)}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{date}</p>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-800 flex-shrink-0 ${config.color}`}>
                  {config.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <Link
        href="/history"
        className="flex items-center justify-center gap-1 mt-4 pt-4 border-t border-gray-200 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-50 transition-colors"
      >
        View all history
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
