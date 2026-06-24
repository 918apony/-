import React, { useState } from "react";
import { motion } from "motion/react";
import { BookOpen } from "lucide-react";

interface LoginScreenProps {
  onLogin: (studentId: string) => void;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [studentId, setStudentId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedId = studentId.trim();
    if (!trimmedId) {
      setError("請輸入您的學號以開始學習！");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: trimmedId }),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        onLogin(data.studentId);
      } else {
        setError(data.error || "登入失敗，請稍後再試。");
      }
    } catch (err) {
      setError("伺服器連線異常，請稍後再試。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] flex flex-col justify-between p-6 font-sans select-none text-[#111111]">
      {/* Decorative top accent */}
      <div className="w-full flex justify-between items-center max-w-6xl mx-auto">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-gray-800" />
          <span className="font-display font-medium text-xs tracking-wider text-gray-500 uppercase">
            Classical Chinese AI Studio
          </span>
        </div>
        <div className="text-xs font-mono text-gray-400">
          STUDENT VERSION v1.2
        </div>
      </div>

      {/* Main Login Form Container */}
      <div className="flex-1 flex items-center justify-center py-12">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md bg-white border border-gray-200/80 rounded-2xl p-8 shadow-sm"
        >
          {/* Logo & Headline */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-stone-100 mb-4 text-stone-700">
              <span className="text-xl font-serif">文</span>
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-stone-900 mb-2">
              文言文 AI 閱讀輔助系統
            </h1>
            <p className="text-sm text-stone-500">
              引領中學生自主探索經典文言文的互動學習密室
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="student-id"
                className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-2"
              >
                學生學號 (Student ID)
              </label>
              <input
                id="student-id"
                type="text"
                placeholder="例如：S11204052（不需密碼）"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                autoComplete="off"
                disabled={loading}
                className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-stone-400/50 focus:border-stone-400 text-stone-900 placeholder-stone-400 font-mono text-sm transition-all"
              />
              <p className="mt-2 text-xs text-stone-400 leading-relaxed">
                * 本實驗系統僅需輸入學號登入，即可記錄您的作答歷程供課後分析。
              </p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg p-3"
              >
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-400 text-white font-medium text-sm rounded-xl transition-all shadow-sm hover:shadow active:scale-[0.98]"
            >
              {loading ? "登入系統中..." : "進入閱讀對話室"}
            </button>
          </form>
        </motion.div>
      </div>

      {/* Footer credits */}
      <div className="w-full text-center text-[11px] text-stone-400 tracking-wider">
        © 2026 國立教育大學文言文智慧閱讀專案組 | 隱私權與教學聲明
      </div>
    </div>
  );
}
