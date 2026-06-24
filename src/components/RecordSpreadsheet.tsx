import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Download, Trash2, Search, Table, RefreshCw, X } from "lucide-react";
import { ActivityRecord } from "../types";

interface RecordSpreadsheetProps {
  records: ActivityRecord[];
  onRefresh: () => void;
  onClose?: () => void;
}

export default function RecordSpreadsheet({
  records,
  onRefresh,
  onClose,
}: RecordSpreadsheetProps) {
  const [filterStudentId, setFilterStudentId] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Filter records based on search
  const filteredRecords = records.filter((r) =>
    r.studentId.toLowerCase().includes(filterStudentId.trim().toLowerCase())
  );

  const handleClear = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch("/api/records/clear", { method: "POST" });
      if (response.ok) {
        onRefresh();
        setConfirmDelete(false);
      } else {
        alert("清空紀錄失敗，請稍後再試。");
      }
    } catch (error) {
      alert("連線失敗。");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="bg-white border border-stone-200 rounded-2xl shadow-sm overflow-hidden h-full flex flex-col text-[#111111]">
      {/* Title & Actions Bar */}
      <div className="p-5 border-b border-stone-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-stone-50">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-stone-200/60 rounded-lg text-stone-700">
            <Table className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-lg text-stone-900 flex items-center">
              學習歷程數據庫
              <span className="ml-2 px-2.5 py-0.5 bg-stone-200 text-stone-700 text-xs font-mono rounded-full">
                {records.length} 筆
              </span>
            </h2>
            <p className="text-xs text-stone-500">
              即時紀錄所有學生的文言文閱讀實驗作答軌跡
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          {/* Refresh button */}
          <button
            onClick={onRefresh}
            title="重新整理數據"
            className="p-2 bg-white hover:bg-stone-100 border border-stone-200 text-stone-600 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Export to CSV Trigger */}
          <a
            href="/api/records/export"
            download
            className="flex items-center space-x-1.5 px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium rounded-lg shadow-sm transition-all active:scale-[0.98]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>匯出 Excel / CSV</span>
          </a>

          {/* Clear Database button */}
          <button
            onClick={() => setConfirmDelete(true)}
            className="flex items-center space-x-1.5 px-3 py-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-xs font-medium rounded-lg transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>清空數據</span>
          </button>

          {/* Close spreadsheet view */}
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-stone-100 text-stone-400 rounded-lg transition-colors ml-2"
              title="關閉"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="p-4 border-b border-stone-100 flex items-center bg-white">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
          <input
            type="text"
            placeholder="輸入學號篩選..."
            value={filterStudentId}
            onChange={(e) => setFilterStudentId(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-stone-400 focus:border-stone-400 font-mono text-stone-800 placeholder-stone-400"
          />
        </div>
        <div className="ml-3 text-xs text-stone-400 font-mono">
          {filterStudentId && `篩選出 ${filteredRecords.length} 筆資料`}
        </div>
      </div>

      {/* Excel Table Structure */}
      <div className="flex-1 overflow-auto bg-stone-50/50">
        {filteredRecords.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center h-full">
            <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center mb-3 text-stone-400">
              <Search className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-stone-600">無匹配的數據紀錄</p>
            <p className="text-xs text-stone-400 mt-1">
              學生登入並在對話室開始回答問題後，這裡會即時更新。
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-stone-100/50 text-stone-500 text-[11px] font-medium uppercase tracking-wider border-b border-stone-200/80">
                <th className="py-3 px-4 w-28 font-mono">登入學號</th>
                <th className="py-3 px-4 w-40 font-mono">紀錄時間</th>
                <th className="py-3 px-4 w-32 font-medium">所選課文</th>
                <th className="py-3 px-4 w-44 font-medium">進行任務步驟</th>
                <th className="py-3 px-4">學生的回答內容</th>
                <th className="py-3 px-4">AI 老師的回覆指引</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white text-xs">
              {filteredRecords.map((record) => (
                <tr
                  key={record.id}
                  className="hover:bg-stone-50/40 transition-colors"
                >
                  <td className="py-3.5 px-4 font-mono font-medium text-stone-800 bg-stone-50/30">
                    {record.studentId}
                  </td>
                  <td className="py-3.5 px-4 text-stone-400 font-mono">
                    {record.timestamp}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-stone-700">
                      《{record.lessonTitle}》
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 bg-stone-100 border border-stone-200 text-stone-600 rounded text-[10px] font-mono whitespace-nowrap">
                      {record.stepName}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 max-w-sm">
                    <p className="text-stone-700 font-normal break-words whitespace-pre-wrap line-clamp-3 hover:line-clamp-none transition-all duration-300">
                      {record.studentInput}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 max-w-md">
                    <p className="text-stone-500 italic break-words whitespace-pre-wrap line-clamp-3 hover:line-clamp-none transition-all duration-300">
                      {record.aiResponse}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Confirmation Modal to Clear Database */}
      <AnimatePresence>
        {confirmDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-xl border border-stone-200 max-w-md w-full p-6 shadow-xl"
            >
              <h3 className="text-base font-semibold text-stone-900 flex items-center">
                <Trash2 className="w-5 h-5 text-red-500 mr-2" />
                確定要清空所有數據嗎？
              </h3>
              <p className="text-xs text-stone-500 mt-2 leading-relaxed">
                此動作將會不可逆地刪除伺服器上目前儲存的所有學員作答與對等回覆。
                在進行新的大班級實驗測試前，此項功能極為實用。
              </p>
              <div className="mt-6 flex justify-end space-x-2">
                <button
                  onClick={() => setConfirmDelete(false)}
                  disabled={isDeleting}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold rounded-lg transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleClear}
                  disabled={isDeleting}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg shadow transition-colors"
                >
                  {isDeleting ? "正在刪除..." : "確認清空"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
