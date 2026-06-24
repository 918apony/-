import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  BookOpen,
  Send,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  BookMarked,
  Plus,
  Minus,
  RefreshCw,
  X,
  FileText
} from "lucide-react";
import { Lesson } from "../types";
import { LESSONS } from "../data/texts";

// Public domain textbook-aligned historical colorful illustrations and paintings for each lesson inside reading room
const LESSON_COVERS: Record<string, string> = {
  "oil-seller": "https://upload.wikimedia.org/wikipedia/commons/7/7a/Min_Zhen_-_The_Vendor_and_the_Gentleman_-_1993.419_-_Cleveland_Museum_of_Art.jpg", // 淸代閔貞繪《賣貨郎圖》
  "five-willows": "https://upload.wikimedia.org/wikipedia/commons/c/c1/Tao_Yuanming_by_Chen_Hongshou.jpg", // 明代畫家陳洪綬所繪《陶淵明像》
  "laws-of-emperor": "https://upload.wikimedia.org/wikipedia/commons/c/cf/Han_chariot_rubbing.JPG", // 漢代畫像磚拓片《駟馬乘輿出巡圖》
  "new-tales": "https://upload.wikimedia.org/wikipedia/commons/e/ea/Wang_Meng_-_Writing_Books_under_the_Pine_Trees_at_the_Snow_Cottage.jpg", // 元四家王蒙名畫《雪窗讀書圖》
};

interface ChatroomScreenProps {
  studentId: string;
  lessonId: string;
  onBack: () => void;
}

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  step?: number;
}

export default function ChatroomScreen({
  studentId,
  lessonId,
  onBack,
}: ChatroomScreenProps) {
  const lesson: Lesson = LESSONS.find((l) => l.id === lessonId) || LESSONS[0];

  // Learning curriculum step parameters
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [pirlsIndex, setPirlsIndex] = useState<number>(0);

  // Conversation logs
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);

  // UI state variables
  const [showTextbook, setShowTextbook] = useState(true); // Open by default on screen entrance
  const [fontSize, setFontSize] = useState<number>(16); // Customizable font scale for legibility

  // Chat window element ref for auto-scrolling
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Load welcome dialogue on mount or when the step changes to alert students
  const resetOrStartStepChat = (stepArg: number, pirlsIdxArg: number) => {
    let welcomeMsg = "";
    if (stepArg === 1) {
      welcomeMsg = `哈囉同學！我是你的國文智慧老師。今天我們要一同挑戰經典文言文《${lesson.title}》的語意時空探險！

📖 請先打開右側的「閱讀課文」閱讀原著全文與作者介紹。
讀完之後，請在對話框中選出「8～10 個你認為最能代表這一課重點、主角心境或主要情節的重點詞語」輸入給我，老師會來判斷你抓取關鍵文眼的敏銳度喔！我們開始吧！`;
    } else if (stepArg === 2) {
      const q = lesson.pirls[pirlsIdxArg];
      welcomeMsg = `好棒！我們現在進入【第二關：古今對話大拷問 💬】。
共有 4 個層期智力考驗，我們要一題一題來思考回答喔！

目前挑戰任務 [問題 ${pirlsIdxArg + 1}/4]：
👉「${q.question}」

（老師小叮嚀：歡迎用你自己的話回答，寫的多寡都隨意，試著把你的想法跟老師分享吧！）`;
    } else if (stepArg === 3) {
      welcomeMsg = `太棒了，第二關完成！現在我們來到【第三關：生僻字譯碼挑戰 🧩】。
這裡由同學你自己做主！

📖 冒險挑戰規則：
1. 請在右側課文中自行挑選 1 個最難懂、生疏的文言字詞。
2. 請在下方輸入你選的字詞與你猜測挑戰的白話翻譯（例如：我挑了「睨之」，意思是用眼睛斜看）。

老師會為你解碼判定翻譯，並給予最有趣的字詞身世背景說明喔！`;
    } else if (stepArg === 4) {
      welcomeMsg = `字詞通關了，非常優秀！現在進入【第四關：文言深意翻譯官 📜】。
這關同樣要把自主權交給對古文越來越熟悉的你！

📖 冒險挑戰規則：
1. 請在課文中挑選出一句你覺得最難理解、想要挑戰徹底大翻譯的「完整文言長句」。
2. 請在下方對話框告訴老師你挑選的文句、以及你大膽嘗試翻譯的白話文。

老師會化身翻譯官，為你做精準的對對碰判定與優雅的文學品味點撥喔！`;
    } else {
      welcomeMsg = `恭喜你衝到最後一關了！【第五關：時空文創合夥人 🎨】！🌟

你可以自由挑選以下二種創作任務之一，在下方輸入討論：
🎬【選擇 A：劇情改寫冒險】 將這篇課文的主線劇情，用你最愛的小說體、現代人幽默口語或白話文進行大改寫！
📱【選擇 B：古人現代社群貼文編輯】 想像該課作者或主角如果穿越到了現在變成了網紅，請幫他編輯一封最新的 IG/Threads 社群貼文，並包含 3-5 個你為他設計的搞笑 Hashtag 標籤（例如：#手熟、#我的馬很溫柔、#不慕榮利）！

完成後，老師就會頒發「金牌解碼文豪」的卓越勳章，隆功祝賀你圓滿通關唷！`;
    }

    setMessages([
      {
        id: "welcome_" + stepArg + "_" + pirlsIdxArg,
        role: "model",
        text: welcomeMsg,
        step: stepArg,
      },
    ]);
  };

  useEffect(() => {
    resetOrStartStepChat(currentStep, pirlsIndex);
  }, [currentStep, pirlsIndex]);

  // Sending message action
  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const messageText = inputValue.trim();
    if (!messageText || loading) return;

    // Append student answer to ui messages log
    const userMsgId = "msg_" + Date.now();
    const updatedMessages = [
      ...messages,
      { id: userMsgId, role: "user", text: messageText, step: currentStep } as ChatMessage,
    ];
    setMessages(updatedMessages);
    setInputValue("");
    setLoading(true);

    try {
      // Map message history to Gemini API specification
      const apiHistory = updatedMessages.map((msg) => ({
        role: msg.role,
        text: msg.text,
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          lessonId: lesson.id,
          step: currentStep,
          pirlsIndex,
          message: messageText,
          history: apiHistory.slice(0, -1), // Everything except latest
        }),
      });

      const data = await response.json();

      if (response.ok && data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: "reply_" + Date.now(),
            role: "model",
            text: data.reply,
            step: currentStep,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: "error_" + Date.now(),
            role: "model",
            text:
              "⚠️ 老師剛才開小差去了（連線逾時），請試著再發送一次你的回答吧！對了，請確認 Settings > Secrets 裡有填入 GEMINI_API_KEY 喔！",
            step: currentStep,
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: "error_catch_" + Date.now(),
          role: "model",
          text: "⚠️ 網頁連線到伺服器失敗，請確認開發伺服器狀態與網路連線！",
          step: currentStep,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Quick navigation helpers
  const handleStepJump = (target: number) => {
    setCurrentStep(target);
    if (target === 2) setPirlsIndex(0);
  };

  const handlePirlsIndexJump = (idx: number) => {
    setCurrentStep(2);
    setPirlsIndex(idx);
  };

  return (
    <div className="h-screen bg-[#faf8f5] font-sans text-[#111111] flex flex-col overflow-hidden">
      {/* 1. Header Toolbar */}
      <header className="bg-white border-b border-stone-200/80 px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-1 px-2.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-stone-600 transition-colors flex items-center space-x-1 text-xs font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>回首頁</span>
          </button>
          <div className="h-4 w-px bg-stone-300"></div>
          <div>
            <h2 className="font-display font-bold text-sm tracking-tight text-stone-900">
              《{lesson.title}》課文解碼室
            </h2>
            <p className="text-[10px] text-stone-400 font-mono">
              學號: {studentId} · {lesson.author} ({lesson.dynasty})
            </p>
          </div>
        </div>

        {/* Floating Read textbook button */}
        <button
          onClick={() => setShowTextbook(!showTextbook)}
          className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            showTextbook
              ? "bg-stone-900 border-stone-900 text-white shadow-sm"
              : "bg-white border-stone-200 hover:bg-stone-50 text-stone-700"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>📖 {showTextbook ? "關閉課文" : "閱讀課文"}</span>
        </button>
      </header>

      {/* 2. Top Navigation Stepper: Clickable to manual adjust step */}
      <div className="bg-stone-100/60 border-b border-stone-200 px-4 py-3 text-xs shrink-0 flex items-center justify-center">
        <div className="w-full max-w-4xl flex justify-between items-center space-x-1 md:space-x-2">
          {[
            { st: 1, name: "1. 詞語偵探 🕵️‍♂️" },
            { st: 2, name: "2. 對話大拷問 💬" },
            { st: 3, name: "3. 生僻字譯碼 🧩" },
            { st: 4, name: "4. 深意翻譯官 📜" },
            { st: 5, name: "5. 文創合夥人 🎨" },
          ].map((item) => {
            const isCurrent = currentStep === item.st;
            const isCompleted = currentStep > item.st;
            return (
              <button
                key={item.st}
                onClick={() => handleStepJump(item.st)}
                className={`flex-1 transition-all py-1 px-1.5 md:px-2 rounded-lg text-center font-medium block relative border text-[10px] md:text-xs ${
                  isCurrent
                    ? "bg-white border-stone-900 text-stone-950 font-bold shadow-xs scale-102"
                    : isCompleted
                    ? "bg-stone-200/55 border-stone-300 text-stone-500 hover:bg-stone-200"
                    : "bg-transparent border-transparent text-stone-400 hover:text-stone-700 hover:bg-stone-200/20"
                }`}
              >
                <span>{item.name}</span>
                {isCurrent && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-stone-950 rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Sub-Question Selector for Step 2 */}
      {currentStep === 2 && (
        <div className="bg-white border-b border-stone-150 px-4 py-2 shrink-0 flex justify-center text-[11px]">
          <div className="w-full max-w-4xl flex items-center justify-between text-stone-600 gap-2">
            <span className="font-semibold text-stone-500 whitespace-nowrap font-display">對話問題索引：</span>
            <div className="flex-1 flex max-w-md items-center justify-between border border-stone-200 rounded-lg p-0.5 bg-stone-50">
              {lesson.pirls.map((q, idx) => {
                const isActive = pirlsIndex === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => handlePirlsIndexJump(idx)}
                    className={`flex-1 py-1 text-center font-mono rounded-md border text-[10px] transition-all ${
                      isActive
                        ? "bg-white border-stone-300 text-stone-950 font-bold shadow-xs"
                        : "bg-transparent border-transparent text-stone-400 hover:text-stone-600"
                    }`}
                  >
                    問答 Q{idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center space-x-1">
              <button
                disabled={pirlsIndex === 0}
                onClick={() => setPirlsIndex((prev) => prev - 1)}
                className="p-1 rounded bg-stone-100 hover:bg-stone-200 disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                disabled={pirlsIndex === 3}
                onClick={() => setPirlsIndex((prev) => prev + 1)}
                className="p-1 rounded bg-stone-100 hover:bg-stone-200 disabled:opacity-40"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Split Screen Master Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#faf8f5]">
          {/* Chat Messages Log */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`flex max-w-[80%] items-start space-x-2.5 ${
                      isUser ? "flex-row-reverse space-x-reverse" : "flex-row"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-lg text-[10px] flex items-center justify-center shrink-0 border uppercase font-bold select-none ${
                        isUser
                          ? "bg-amber-100 border-amber-200 text-amber-800"
                          : "bg-stone-100 border-stone-200 text-stone-600"
                      }`}
                    >
                      {isUser ? "我" : "師"}
                    </div>

                    <div className="space-y-1">
                      <div
                        className={`px-4 py-2.5 rounded-2xl text-xs md:text-sm whitespace-pre-wrap leading-relaxed shadow-xs ${
                          isUser
                            ? "bg-[#2c2c2a] text-white rounded-tr-none"
                            : "bg-white border border-stone-200 text-stone-900 rounded-tl-none font-serif"
                        }`}
                      >
                        {msg.text}
                      </div>

                      {/* Optional step indicator context under message tag */}
                      {!isUser && msg.step && (
                        <div className="text-[10px] text-stone-400 pl-1 font-mono">
                          AI 老師指引 · 任務 {msg.step}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Waiting loader spinner */}
            {loading && (
              <div className="flex justify-start">
                <div className="flex max-w-[80%] items-start space-x-2.5">
                  <div className="w-7 h-7 rounded-lg bg-stone-100 border border-stone-200 text-stone-400 flex items-center justify-center text-[10px] shrink-0 animate-pulse">
                    師
                  </div>
                  <div className="px-4 py-2.5 bg-stone-50 border border-stone-150 rounded-2xl rounded-tl-none text-xs text-stone-500 font-sans flex items-center space-x-2 shadow-xs">
                    <RefreshCw className="w-3 h-3 animate-spin text-stone-400" />
                    <span>老師正在分析評核你的回答，請同學稍候一下...</span>
                  </div>
                </div>
              </div>
            )}

            {/* Anchor scroll point */}
            <div ref={messagesEndRef} />
          </div>

          {/* Stepper advancement helper widget on top of input area */}
          <div className="bg-stone-50/80 border-t border-stone-200 p-3 flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone-500 shrink-0 w-full max-w-4xl mx-auto rounded-t-xl mt-auto">
            <div className="flex items-center space-x-2 mb-2 sm:mb-0">
              <Sparkles className="w-3.5 h-3.5 text-stone-600 animate-pulse" />
              <span>
                正在挑戰：
                <strong className="text-stone-800">
                  {currentStep === 1 && "第一關：超時空詞語偵探 🕵️‍♂️"}
                  {currentStep === 2 && `第二關：古今對話大拷問 💬 [問題 ${pirlsIndex + 1}/4]`}
                  {currentStep === 3 && "第三關：生僻字譯碼挑戰 🧩"}
                  {currentStep === 4 && "第四關：文言深意翻譯官 📜"}
                  {currentStep === 5 && "第五關：時空文創合夥人 🎨"}
                </strong>
              </span>
            </div>

            {/* Navigational progression bar */}
            <div className="flex items-center space-x-1.5 font-sans">
              <span className="text-stone-400">完成後，可自行解鎖：</span>
              <button
                onClick={() => {
                  if (currentStep < 5) {
                    handleStepJump(currentStep + 1);
                  }
                }}
                disabled={currentStep === 5}
                className="px-2.5 py-1 bg-white hover:bg-stone-100 border border-stone-200 text-stone-700 text-[10px] font-semibold rounded-md transition-all uppercase flex items-center space-x-1 disabled:opacity-40 whitespace-nowrap shadow-xs"
              >
                <span>解鎖下一關 🔓</span>
              </button>
            </div>
          </div>

          {/* Text Input Drawer dock */}
          <div className="border-t border-stone-200 p-4 shrink-0 bg-white">
            <div className="max-w-4xl mx-auto">
              <form onSubmit={handleSend} className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder={
                    currentStep === 1
                      ? "在此輸入你選出的 8~10 個核心詞語（用空格或逗號隔開）..."
                      : currentStep === 2
                      ? "在此輸入你的課文理解回覆..."
                      : currentStep === 3
                      ? "在此輸入你自選的生僻字，以及你嘗試的白話文翻譯..."
                      : currentStep === 4
                      ? "在此輸入你對自選經典長句的順暢白話文翻譯..."
                      : "在此改寫劇情，或是輸入古人穿越到現代的社群 Threads / IG 發文與 #Hashtag 吧..."
                  }
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  disabled={loading}
                  className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-xs md:text-sm focus:outline-none focus:ring-1 focus:ring-stone-400 focus:border-stone-400 text-stone-900 placeholder-stone-400"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || loading}
                  className="p-3 bg-stone-900 hover:bg-stone-800 text-white rounded-xl disabled:bg-stone-200 disabled:text-stone-400 transition-colors shrink-0 shadow-sm"
                  title="傳送答案給 AI 老師"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
              <div className="mt-2 text-[10px] text-center text-stone-400 tracking-wider font-sans font-medium">
                AI 智慧評估中 · 學員在該課堂的所有回答歷史均已與 Excel 數據軌跡同步。
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT DUAL SPLIT pane: Side sliding textbook window */}
        <AnimatePresence>
          {showTextbook && (
            <motion.aside
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "38%" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="bg-stone-50 border-l border-stone-200 h-full flex flex-col shrink-0 min-w-[280px] z-20 shadow-lg md:shadow-none"
            >
              {/* Textbook header */}
              <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-stone-100/50 shrink-0 select-none">
                <div className="flex items-center space-x-1.5 text-stone-800">
                  <BookMarked className="w-4 h-4" />
                  <span className="font-display font-semibold text-xs tracking-wider uppercase">
                    國文經典課文讀本
                  </span>
                </div>

                {/* Font Scaling trigger controls */}
                <div className="flex items-center space-x-2">
                  <div className="flex items-center bg-white border border-stone-200 rounded-lg p-0.5">
                    <button
                      onClick={() => setFontSize((f) => Math.max(12, f - 2))}
                      className="p-1 rounded text-stone-500 hover:bg-stone-100"
                      title="縮小字體"
                    >
                      <Minus className="w-2.5 h-2.5" />
                    </button>
                    <span className="text-[10px] px-1 text-stone-400 font-mono font-semibold">
                      {fontSize}px
                    </span>
                    <button
                      onClick={() => setFontSize((f) => Math.min(24, f + 2))}
                      className="p-1 rounded text-stone-500 hover:bg-stone-100"
                      title="放大字體"
                    >
                      <Plus className="w-2.5 h-2.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => setShowTextbook(false)}
                    className="p-1 hover:bg-stone-200 text-stone-400 hover:text-stone-600 rounded"
                    title="關閉課文讀本"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Textbook main display area */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                {/* Title */}
                <div className="text-center pb-4 border-b border-stone-200/80">
                  <h3 className="font-display font-bold text-lg text-stone-900 leading-tight">
                    《{lesson.title}》
                  </h3>
                  <p className="text-xs text-stone-400 mt-1 font-mono animate-pulse">
                    作者：【{lesson.dynasty}】{lesson.author} 原著
                  </p>
                </div>

                {/* Classical Textbook Illustration Plate (經典課文時空插圖) */}
                <div className="border-2 border-stone-300 p-1 bg-[#faf6ed] rounded-lg shadow-sm">
                  <div className="border border-stone-200/50 rounded flex flex-col justify-center items-center bg-[#fdfaf4] p-2">
                    <img
                      src={LESSON_COVERS[lesson.id] || "https://images.unsplash.com/photo-1541944743827-e04aa6427c33?auto=format&fit=crop&q=80&w=800"}
                      alt={lesson.title}
                      referrerPolicy="no-referrer"
                      className="w-full max-h-56 object-cover rounded shadow-inner filter saturate-[0.80] hover:saturate-100 transition-all duration-300"
                    />
                    <div className="mt-2 text-[10px] text-stone-500 font-serif tracking-wider text-center flex flex-col items-center">
                      <span className="font-semibold text-stone-700">【《{lesson.title}》時空情境古畫解碼】</span>
                      {lesson.id === "oil-seller" && "清代閔貞《賣貨郎圖》：與賣油翁「釋擔而立」之哲理相對照"}
                      {lesson.id === "five-willows" && "明代陳洪綬《陶淵明像》：隱逸文人手持蒲扇，契合五柳先生心境"}
                      {lesson.id === "laws-of-emperor" && "漢代畫像磚《駟馬乘輿出巡圖》：契合驚起乘輿之驚險名場面"}
                      {lesson.id === "new-tales" && "元代王蒙《雪窗讀書圖》：圍聚讀書論藝，契合謝太傅家族詠雪雅集"}
                    </div>
                  </div>
                </div>

                {/* Author and Background Introduction Panel (作者與背景介紹) */}
                <div className="bg-amber-50/50 border border-stone-200/80 rounded-xl p-4 space-y-2.5">
                  <h4 className="text-[10px] uppercase font-bold tracking-wider text-amber-800 flex items-center space-x-1 font-sans">
                    <BookMarked className="w-3.5 h-3.5" />
                    <span>作者介紹與時空背景</span>
                  </h4>
                  <div className="text-xs text-stone-700 leading-relaxed space-y-2">
                    <p className="font-serif border-l-2 border-stone-400 pl-2">
                      <strong className="text-stone-900">{lesson.author}</strong>（{lesson.dynasty}）
                    </p>
                    <p className="font-sans text-stone-500">
                      {lesson.introduction}
                    </p>
                  </div>
                </div>

                {/* 1. Original text panel */}
                <div className="space-y-4">
                  <h4 className="text-[10px] uppercase font-bold tracking-wider text-stone-400 flex items-center space-x-1 font-sans">
                    <FileText className="w-3.5 h-3.5" />
                    <span>課文原文</span>
                  </h4>
                  <div
                    style={{ fontSize: `${fontSize}px` }}
                    className="bg-white border border-stone-200/60 rounded-xl p-4.5 text-stone-900 leading-relaxed font-serif whitespace-pre-wrap selection:bg-stone-200 shadow-xs"
                  >
                    {lesson.paragraphs.map((p, i) => (
                      <p key={i} className="mb-4 last:mb-0 indent-4 text-justify">
                        {p}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
