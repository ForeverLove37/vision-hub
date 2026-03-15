import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export async function handleFileUploadAndSubmit(
  file: File, 
  taskType: string, 
  instructions: string,
  onProgress: (percent: number) => void // 用来给 UI 画进度条的回调函数
) {
  try {
    // ==========================================
    // 第一步：向 FastAPI 索要 R2 的直传预签名 URL
    // ==========================================
    console.log("1. 正在获取上传凭证...");
    const urlRes = await axios.get(`${API_BASE}/api/v1/get_upload_url`, {
      params: { filename: file.name }
    });
    const { upload_url, file_key } = urlRes.data;

    // ==========================================
    // 第二步：使用预签名 URL，直接将文件推送到 Cloudflare R2
    // ==========================================
    console.log("2. 正在直传文件到 R2...");
    await axios.put(upload_url, file, {
      headers: {
        'Content-Type': file.type || 'application/octet-stream'
      },
      // axios 极其好用的原生进度监听，直接绑定给前端 UI
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      }
    });

    // ==========================================
    // 第三步：通知 FastAPI，文件传好了，开始干活！
    // ==========================================
    console.log("3. 正在提交处理任务...");
    const submitRes = await axios.post(`${API_BASE}/api/v1/submit_task`, {
      file_key: file_key,
      task_type: taskType,
      instructions: instructions
    });

    console.log("✅ 任务提交成功！Task ID:", submitRes.data.task_id);
    return submitRes.data.task_id;

  } catch (error) {
    console.error("❌ 上传或提交失败:", error);
    throw error;
  }
}
