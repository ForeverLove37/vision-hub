import { useState, useCallback } from 'react';
import axios from 'axios';
import { supabase } from '@/lib/supabase';

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

interface UploadState {
  status: 'idle' | 'uploading' | 'submitted' | 'error';
  progress: number;
  error: string | null;
  taskId: string | null;
}

export function useTaskUpload() {
  const [state, setState] = useState<UploadState>({
    status: 'idle',
    progress: 0,
    error: null,
    taskId: null,
  });

  const uploadAndSubmit = useCallback(
    async (
      file: File,
      taskType: string,
      instructions: string
    ) => {
      setState({ status: 'uploading', progress: 0, error: null, taskId: null });

      try {
        const urlRes = await axios.get(`${API_BASE}/api/v1/get_upload_url`, {
          params: { filename: file.name },
        });
        const { upload_url, file_key } = urlRes.data;

        await axios.put(upload_url, file, {
          headers: {
            'Content-Type': file.type || 'application/octet-stream',
          },
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const percentCompleted = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
              setState((prev) => ({ ...prev, progress: percentCompleted }));
            }
          },
        });

        const { data: { session } } = await supabase.auth.getSession();
        const userId = session?.user?.id;

        const submitRes = await axios.post(`${API_BASE}/api/v1/submit_task`, {
          file_key,
          task_type: taskType,
          instructions,
          user_id: userId,
        });

        const taskId = submitRes.data.task_id;
        setState({
          status: 'submitted',
          progress: 100,
          error: null,
          taskId,
        });

        return taskId;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Upload failed';
        setState({
          status: 'error',
          progress: 0,
          error: errorMsg,
          taskId: null,
        });
        throw err;
      }
    },
    []
  );

  const reset = useCallback(() => {
    setState({ status: 'idle', progress: 0, error: null, taskId: null });
  }, []);

  return { ...state, uploadAndSubmit, reset };
}
