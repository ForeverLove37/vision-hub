'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';
import {
  CheckCircle, Clock, AlertCircle, Loader,
  Download, ChevronDown, ChevronUp, FileText,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';

interface HistoryTask {
  task_id: string;
  status: 'pending' | 'processing' | 'success' | 'failed';
  created_at: string;
  result?: Record<string, unknown>;
}

export default function HistoryPage() {
  const { user, loading: authLoading, signOut } = useAuth('/login');
  const [tasks, setTasks] = useState<HistoryTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<Record<string, 'preview' | 'raw'>>({});

  useEffect(() => {
    if (!user) return;
    fetchTasks();

    const channel = supabase
      .channel('history-tasks')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        () => fetchTasks()
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const fetchTasks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('task_id, status, created_at, result')
      .order('created_at', { ascending: false });

    if (error) console.error('Query error:', error.message);
    if (data) setTasks(data);
    setLoading(false);
  };

  const toggleExpand = (taskId: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  };

  const toggleViewMode = (taskId: string) => {
    setViewMode((prev) => ({
      ...prev,
      [taskId]: prev[taskId] === 'raw' ? 'preview' : 'raw',
    }));
  };

  const handleDownload = async (fileKey: string) => {
    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_URL;
      const res = await fetch(`${API_BASE}/api/v1/get_download_url?file_key=${fileKey}`);
      const data = await res.json();
      if (data.download_url) {
        window.open(data.download_url, '_blank');
      }
    } catch (err) {
      console.error('Download error:', err);
    }
  };

  const getTitle = (task: HistoryTask) => {
    if (task.result && typeof task.result === 'object' && 'extracted_text' in task.result) {
      const text = task.result.extracted_text as string;
      if (text) return text.substring(0, 40) + (text.length > 40 ? '...' : '');
    }
    if (task.result && typeof task.result === 'object' && 'result_zip_key' in task.result) {
      return 'Batch ZIP Result';
    }
    return `Task: ${task.task_id.substring(0, 8)}...`;
  };

  const statusConfig = {
    pending: { icon: Clock, color: 'text-yellow-600 dark:text-yellow-400', label: 'Pending' },
    processing: { icon: Loader, color: 'text-blue-600 dark:text-blue-400', label: 'Processing' },
    success: { icon: CheckCircle, color: 'text-green-600 dark:text-green-400', label: 'Success' },
    failed: { icon: AlertCircle, color: 'text-red-600 dark:text-red-400', label: 'Failed' },
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#131314]">
        <Loader className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#131314]">
      <Navbar user={user} onSignOut={signOut} />

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Task History</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">All your processed tasks</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400">
            No tasks yet. Go to the Dashboard to submit your first task.
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => {
              const config = statusConfig[task.status];
              const Icon = config.icon;
              const date = new Date(task.created_at).toLocaleString();
              const isExpanded = expanded.has(task.task_id);
              const hasText = task.result && typeof task.result === 'object' && 'extracted_text' in task.result && !!task.result.extracted_text;
              const hasZip = task.result && typeof task.result === 'object' && 'result_zip_key' in task.result && !!task.result.result_zip_key;

              return (
                <div
                  key={task.task_id}
                  className="border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-[#131314] overflow-hidden"
                >
                  <div
                    className={`flex items-center gap-4 p-4 ${hasText ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50' : ''} transition-colors`}
                    onClick={() => hasText && toggleExpand(task.task_id)}
                  >
                    <Icon className={`w-5 h-5 flex-shrink-0 ${config.color} ${task.status === 'processing' ? 'animate-spin' : ''}`} />

                    <div className="flex-grow min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                        {getTitle(task)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{date}</p>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      {hasZip && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDownload(task.result!.result_zip_key as string); }}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-800 dark:text-gray-200 bg-white dark:bg-transparent border border-gray-200 dark:border-gray-700 rounded-lg hover:shadow-sm dark:hover:bg-gray-800/50 transition-all"
                        >
                          <Download className="w-3.5 h-3.5" />
                          ZIP
                        </button>
                      )}

                      <span className={`text-xs font-medium px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-800 ${config.color}`}>
                        {config.label}
                      </span>

                      {hasText && (
                        isExpanded
                          ? <ChevronUp className="w-4 h-4 text-gray-400" />
                          : <ChevronDown className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </div>

                  {hasText && isExpanded && (
                    <div className="border-t border-gray-200 dark:border-gray-800 p-4 bg-gray-50 dark:bg-[#1e1e20]">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 text-xs font-medium uppercase tracking-wider">
                          <FileText className="w-3 h-3" />
                          Extracted Text
                        </div>
                        <div className="flex gap-1 bg-gray-200 dark:bg-gray-700 rounded-lg p-1">
                          <button
                            onClick={() => toggleViewMode(task.task_id)}
                            className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                              (viewMode[task.task_id] ?? 'preview') === 'preview'
                                ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-gray-50'
                                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-50'
                            }`}
                          >
                            Preview
                          </button>
                          <button
                            onClick={() => toggleViewMode(task.task_id)}
                            className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                              (viewMode[task.task_id] ?? 'preview') === 'raw'
                                ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-gray-50'
                                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-50'
                            }`}
                          >
                            Raw
                          </button>
                        </div>
                      </div>

                      {(viewMode[task.task_id] ?? 'preview') === 'preview' ? (
                        <div className="prose dark:prose-invert max-w-none text-sm font-sans overflow-y-auto max-h-96">
                          <ReactMarkdown rehypePlugins={[rehypeRaw]}>
                            {task.result!.extracted_text as string}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <pre className="whitespace-pre-wrap font-sans text-sm text-gray-800 dark:text-gray-200 max-h-96 overflow-y-auto bg-gray-100 dark:bg-gray-800 p-3 rounded">
                          {task.result!.extracted_text as string}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
