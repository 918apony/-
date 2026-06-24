import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { LogOut, BookOpen, AlertCircle, Database, ChevronRight, Table } from "lucide-react";
import { LessonText, LESSONS } from "../data/texts";
import { ActivityRecord } from "../types";
import RecordSpreadsheet from "./RecordSpreadsheet";

interface DashboardScreenProps {
  studentId: string;
  onLogout: () => void;
  onSelectLesson: (lessonId: string) => void;
}

// Unsplash or public domain textbook-aligned historical colorful illustrations and paintings for each lesson
const LESSON_COVERS: Record<string, string> = {
  "oil-seller": "https://upload.wikimedia.org/wikipedia/commons/7/7a/Min_Zhen_-_The_Vendor_and_the_Gentleman_-_1993.419_-_Cleveland_Museum_of_Art.jpg", // 淸代閩貞繪《賣貨郎圖》：描繪擔柴老者與貴族儒生在園中對立論道，完美對應《賣油翁》中賣油老翁與陳康肅公「釋擔而立」的情景
  "five-willows": "https://upload.wikimedia.org/wikipedia/commons/c/c1/Tao_Yuanming_by_Chen_Hongshou.jpg", // 明代畫家陳洪綬所繪《陶淵明像》：色彩極其豐富且充滿文人氣息，手持羽扇、悠遊垂柳與菊、酒杯之间，體現《五柳先生傳》不慕榮利之風
  "laws-of-emperor": "https://upload.wikimedia.org/wikipedia/commons/c/cf/Han_chariot_rubbing.JPG", // 漢代畫像磚拓片《駟馬乘輿出巡圖》：描繪了皇帝出巡時駟馬牽引乘輿車馬的景象，完美對應《張釋之執法》中漢文帝乘輿「出中渭橋，有一人從橋下走出，乘輿馬驚」的驚險歷史名場面
  "new-tales": "https://upload.wikimedia.org/wikipedia/commons/e/ea/Wang_Meng_-_Writing_Books_under_the_Pine_Trees_at_the_Snow_Cottage.jpg", // 元四家王蒙名畫《雪窗讀書圖》：畫中冬雪皚皚堆滿木屋，文人賢士於雪天草堂中溫馨圍坐、講論文藝，與《詠雪》中「謝太傅寒雪日內集，與兒女講論文義」溫馨儒雅的家族雪日雅集氣氛完璧相合
};

export default function DashboardScreen({
  studentId,
  onLogout,
  onSelectLesson,
}: DashboardScreenProps) {
  const [records, setRecords] = useState<ActivityRecord[]>([]);
  const [showLogs, setShowLogs] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch student records from the database
  const fetchRecords = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/records");
      const data = await response.json();
      if (response.ok && data.success) {
        setRecords(data.records);
      }
    } catch (error) {
      console.error("Error loading records:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  return (
    <div className="min-h-screen bg-[#faf8f5] p-6 text-[#111111] font-sans flex flex-col justify-between">
      {/* Top Navigation / Dashboard bar */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between border-b border-stone-200 pb-5 mb-8">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-stone-900 text-white rounded-lg flex items-center justify-center font-display font-bold text-sm">
            古
          </div>
          <div>
            <h1 className="font-display font-bold text-base text-stone-900 leading-tight tracking-tight">
              古文時空解密大冒險
            </h1>
            <p className="text-[10px] text-stone-400 font-mono tracking-wider">
              AGENT ID: {studentId} · CLASSIFIED MISSION
            </p>
          </div>
        </div>

        {/* Header Action Controls */}
        <div className="flex items-center space-x-3 text-xs">
          <button
            onClick={() => {
              setShowLogs(!showLogs);
              fetchRecords();
            }}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg border transition-all font-medium ${
              showLogs
                ? "bg-stone-900 text-white border-stone-900"
                : "bg-white text-stone-700 hover:bg-stone-100 border-stone-200"
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>{showLogs ? "隱藏數據庫" : "📊 歷程數據軌跡"}</span>
          </button>

          <button
            onClick={onLogout}
            className="flex items-center space-x-1 px-3 py-1.5 bg-white border border-stone-200 hover:bg-stone-50 text-stone-600 rounded-lg transition-colors font-medium animate-pulse"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>撤出探險隊</span>
          </button>
        </div>
      </header>

      {/* Main Educational Dashboard content */}
      <main className="flex-1 w-full max-w-6xl mx-auto space-y-10 mb-12">
        {/* Welcome Block Redesigned as Adventure Board */}
        <div className="bg-stone-900 border border-stone-800 text-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-md relative overflow-hidden">
          {/* Subtle decoration pattern */}
          <div className="absolute right-0 top-0 w-80 h-80 bg-stone-800/40 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />
          
          <div className="space-y-3 relative z-10 w-full">
            <div className="inline-flex items-center space-x-1 px-2.5 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full text-[10px] font-bold tracking-wider uppercase">
              ⏳ 時空解碼特工任務 (ACTIVE QUEST)
            </div>
            <h2 className="font-display font-bold text-xl md:text-3xl text-amber-100 tracking-tight">
              文言文字詞時空解密任務！🚀
            </h2>
            <p className="text-stone-300 text-sm font-sans mb-2">
              歡迎加入「<strong>時空智多星解密隊</strong>」！選擇任一古文結界出發，AI 老師將引導你完成以下趣味挑戰：
            </p>
            <ul className="text-stone-300 text-xs space-y-1.5 list-disc pl-5 font-sans">
              <li><strong>第一關：時空詞語偵探 🕵️‍♂️</strong> — 找出代表課文精髓的 8～10 個核心詞彙！</li>
              <li><strong>第二關：古今對話大拷問 💬</strong> — 挑戰與課文、主旨、背景或作者相關的快問快答！</li>
              <li><strong>第三關：生僻字譯碼挑戰 🧩</strong> — 自由挑出你認為難懂的生字詞，自主翻譯並由 AI 判定！</li>
              <li><strong>第四關：文言深意翻譯官 📜</strong> — 自選最難的完整長句，進行破譯與美學解密！</li>
              <li><strong>第五關：時空文創合夥人 🎨</strong> — 選擇「劇情大改寫」或「幫古人編輯現代社群貼文」！</li>
            </ul>
          </div>
          <div className="bg-stone-800/80 border border-stone-700 rounded-2xl p-4.5 flex items-center space-x-3 w-full md:w-auto shrink-0 relative z-10">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="text-xs space-y-0.5">
              <span className="font-bold text-stone-100 block">冒險通信：</span>
              <span className="block text-stone-400">勇敢用自己的話回答，即使答錯，</span>
              <span className="block text-stone-400">AI 老師也會提供關鍵線索喔！</span>
            </div>
          </div>
        </div>

        {/* Collapsible spreadsheet logs of student answers */}
        {showLogs && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="w-full"
          >
            <div className="h-[450px]">
              <RecordSpreadsheet
                records={records}
                onRefresh={fetchRecords}
                onClose={() => setShowLogs(false)}
              />
            </div>
          </motion.div>
        )}

        {/* Beautiful 2x2 cards - naming only and high quality images */}
        <div className="space-y-6">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-4 h-4 text-stone-500" />
            <h3 className="font-display font-bold text-xs tracking-wider text-stone-400 uppercase">
              穿越點選 · 進入結界 (Select Portal)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {LESSONS.map((lesson, idx) => (
              <motion.div
                key={lesson.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="bg-[#faf6ed] border-2 border-double border-stone-300 hover:border-amber-700/70 rounded-2xl p-2 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col group h-full relative"
                onClick={() => onSelectLesson(lesson.id)}
              >
                {/* Thin nested hand-printed border to match the textbook aesthetic in user photo */}
                <div className="border border-stone-200/50 rounded-xl p-3 flex flex-col h-full flex-1 bg-[#fdfaf4]">
                  {/* Image Container with elegant black-line framing */}
                  <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100 border border-stone-300 rounded-lg relative shadow-inner">
                    <img
                      src={LESSON_COVERS[lesson.id] || "https://images.unsplash.com/photo-1541944743827-e04aa6427c33?auto=format&fit=crop&q=80&w=800"}
                      alt={lesson.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 filter saturate-[0.85] group-hover:saturate-100"
                    />
                    
                    {/* Dark gradient shadow inside at the bottom */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    
                    {/* Traditional classic Vertical Title Slip (題籤 - like real thread-bound textbooks!) */}
                    <div className="absolute top-3 right-3 z-10 py-2.5 px-2 bg-white border border-stone-950 shadow-md flex flex-col items-center justify-center rounded-sm transition-transform duration-300 group-hover:translate-y-0.5">
                      <div className="flex flex-col items-center space-y-0.5 select-none">
                        {lesson.title.split("").map((char, i) => (
                          <span key={i} className="font-serif font-black text-xs text-stone-900 tracking-normal leading-none">
                            {char}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Subtle decorative subtle index tag overlay */}
                    <span className="absolute bottom-2 left-2 px-1.5 py-0.5 bg-black/55 text-[8px] font-mono font-bold text-[#faf6ed] tracking-wider rounded uppercase">
                      PORTAL-{idx + 1}
                    </span>
                  </div>

                  {/* Classical textbook footer information */}
                  <div className="pt-4 pb-1 px-1 flex flex-col justify-between flex-1">
                    {/* Dynasty and Author details with traditional red court stamp-seal style layout */}
                    <div className="flex items-center justify-between pb-3 border-b border-stone-200/60">
                      <div className="flex items-center space-x-2">
                        {/* Red block stamp / Yin (朱印) */}
                        <div className="border border-red-700/80 text-red-700 text-[9px] font-bold px-1 py-0.5 rounded-sm bg-red-50/20 font-serif leading-none select-none shrink-0">
                          {lesson.dynasty}
                        </div>
                        <span className="font-serif font-semibold text-xs text-stone-700">
                          {lesson.author} 著作
                        </span>
                      </div>
                    </div>

                    {/* Dynamic Enter CTA action button */}
                    <div className="pt-3 flex items-center justify-between text-stone-500 group-hover:text-amber-800 transition-colors duration-300">
                      <span className="text-[10px] font-sans tracking-wide font-medium">
                        智慧解謎 🔍
                      </span>
                      <span className="text-xs font-serif font-bold group-hover:translate-x-1 transition-transform">
                        開啟智慧結界 ➔
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer copyright */}
      <footer className="w-full text-center text-[10px] text-stone-400 tracking-wider pt-8 max-w-6xl mx-auto border-t border-stone-100">
        文言文智慧課堂數位教具專案小組 研製 | 時空解密探險模式
      </footer>
    </div>
  );
}
