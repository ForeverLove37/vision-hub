'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Dropzone } from '@/components/Dropzone';
import { TaskStatus } from '@/components/TaskStatus';
import { HistoryList } from '@/components/HistoryList';
import { useTaskUpload } from '@/hooks/useTaskUpload';
import { useAuth } from '@/hooks/useAuth';
import { AlertCircle, CheckCircle, Loader } from 'lucide-react';

export default function Dashboard() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [taskType, setTaskType] = useState('ocr_basic');
  const [instructions, setInstructions] = useState('');
  const [authPrompt, setAuthPrompt] = useState(false);
  const { status, progress, error, taskId, uploadAndSubmit, reset } = useTaskUpload();

  const handleFileChange = (selectedFile: File) => {
    if (selectedFile.name.endsWith('.zip') && selectedFile.size > 10 * 1024 * 1024) {
      alert('ZIP files must be under 10MB');
      return;
    }
    setFile(selectedFile);
  };

  const handleFileRemove = () => {
    setFile(null);
  };

  const handleSubmit = async () => {
    if (!file) return;
    if (!user) {
      setAuthPrompt(true);
      return;
    }
    setAuthPrompt(false);
    try {
      await uploadAndSubmit(file, taskType, instructions);
    } catch (err) {
      console.error('Upload failed:', err);
    }
  };

  const handleReset = () => {
    reset();
    setFile(null);
    setInstructions('');
    setTaskType('ocr_basic');
    setAuthPrompt(false);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#131314]">
      <Navbar user={user} onSignOut={signOut} />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Panel: Input & Configuration */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50 mb-2">
                Process Images
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Upload images or ZIP files for AI processing
              </p>
            </div>

            {/* Dropzone */}
            <Dropzone
              file={file}
              onFileChange={handleFileChange}
              onFileRemove={handleFileRemove}
              uploadProgress={progress}
              isUploading={status === 'uploading'}
            />

            {/* Task Type Selector */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-50">Task Type</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setTaskType('ocr_basic')}
                  className={`flex-1 px-4 py-2.5 rounded-lg font-medium text-sm transition-all duration-200 ${
                    taskType === 'ocr_basic'
                      ? 'bg-gray-900 dark:bg-gray-50 text-white dark:text-gray-900'
                      : 'bg-white dark:bg-transparent text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 hover:shadow-sm dark:hover:bg-gray-800/50'
                  }`}
                >
                  Basic OCR
                </button>
                <button
                  onClick={() => setTaskType('ocr_advanced')}
                  className={`flex-1 px-4 py-2.5 rounded-lg font-medium text-sm transition-all duration-200 ${
                    taskType === 'ocr_advanced'
                      ? 'bg-gray-900 dark:bg-gray-50 text-white dark:text-gray-900'
                      : 'bg-white dark:bg-transparent text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 hover:shadow-sm dark:hover:bg-gray-800/50'
                  }`}
                >
                  Advanced VLM
                </button>
              </div>
            </div>

            {/* Instructions */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-50">Instructions (Optional)</h3>
              <textarea
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g., Extract table and transpose, or Extract signatures only"
                className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-transparent text-gray-900 dark:text-gray-50 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-0 focus:border-gray-400 dark:focus:border-gray-600 h-24 resize-none transition-colors"
              />
            </div>

            {/* Status Messages */}
            {status === 'submitted' && (
              <div className="flex items-center gap-3 bg-green-50 dark:bg-green-950 text-green-800 dark:text-green-200 p-4 rounded-xl border border-green-200 dark:border-green-800">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <p className="font-medium">Task submitted successfully! Check the history panel for updates.</p>
              </div>
            )}
            {status === 'error' && (
              <div className="flex items-center gap-3 bg-red-50 dark:bg-red-950 text-red-800 dark:text-red-200 p-4 rounded-xl border border-red-200 dark:border-red-800">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="font-medium">{error || 'An error occurred. Please try again.'}</p>
              </div>
            )}
            {authPrompt && (
              <div className="flex items-center gap-3 bg-blue-50 dark:bg-blue-950 text-blue-800 dark:text-blue-200 p-4 rounded-xl border border-blue-200 dark:border-blue-800">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <div className="flex-grow">
                  <p className="font-medium">Sign in to process files</p>
                  <p className="text-sm mt-1">Create an account or log in to submit tasks.</p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSubmit}
                disabled={!file || status === 'uploading'}
                className="flex-1 bg-gray-900 dark:bg-gray-50 text-white dark:text-gray-900 font-medium py-2.5 rounded-lg hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {status === 'uploading' ? `Uploading... ${progress}%` : 'Submit Task'}
              </button>
              {status === 'submitted' && (
                <button
                  onClick={handleReset}
                  className="px-6 bg-white dark:bg-transparent text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 font-medium py-2.5 rounded-lg hover:shadow-sm dark:hover:bg-gray-800/50 transition-all duration-200"
                >
                  New Task
                </button>
              )}
              {authPrompt && (
                <button
                  onClick={() => router.push('/login?returnTo=/dashboard')}
                  className="px-6 bg-white dark:bg-transparent text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 font-medium py-2.5 rounded-lg hover:shadow-sm dark:hover:bg-gray-800/50 transition-all duration-200"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>

          {/* Right Panel: Output & History */}
          <div className="space-y-6">
            {/* Task Status */}
            {user && taskId && <TaskStatus taskId={taskId} />}

            {/* History */}
            {user && <HistoryList />}

            {/* Unauthenticated State */}
            {!user && !loading && (
              <div className="bg-gray-50 dark:bg-gray-900/20 border border-gray-200 dark:border-gray-800 rounded-lg p-6 text-center space-y-3">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-50">Sign in to view history</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Your task history and results will appear here once you're logged in.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
