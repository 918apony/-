import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

import { LESSONS } from "./src/data/texts.ts";
import { getRecords, addRecord, generateCSV, clearRecords } from "./server/db.ts";

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini Client with correct User-Agent headers
let aiInstance: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not configured! Please register it in Settings > Secrets.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// ----------------------------------------------------
// API Endpoints
// ----------------------------------------------------

// 1. Health & Server Status check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 2. Simple Student Login
app.post("/api/login", (req, res) => {
  const { studentId } = req.body;
  if (!studentId || typeof studentId !== "string" || studentId.trim() === "") {
    return res.status(400).json({ error: "請輸入有效的學號！" });
  }
  return res.json({ success: true, studentId: studentId.trim() });
});

// 3. Learning History Records for Excel panel
app.get("/api/records", (req, res) => {
  try {
    const records = getRecords();
    return res.json({ success: true, records });
  } catch (error) {
    console.error("Error fetching records:", error);
    return res.status(500).json({ error: "讀取學習紀錄失敗。" });
  }
});

// 4. Reset Learning Records
app.post("/api/records/clear", (req, res) => {
  try {
    clearRecords();
    return res.json({ success: true, message: "已清空所有學習數據紀錄！" });
  } catch (error) {
    console.error("Error clearing records:", error);
    return res.status(500).json({ error: "清除數據失敗。" });
  }
});

// 5. Export Learning Records to CSV (Excel compliant UTF-8 BOM)
app.get("/api/records/export", (req, res) => {
  try {
    const csvContent = generateCSV();
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="classical_chinese_learning_records_${Date.now()}.csv"`
    );
    return res.send(csvContent);
  } catch (error) {
    console.error("Error exporting CSV:", error);
    return res.status(500).send("匯出 CSV 檔案失敗。");
  }
});

// 6. Interactive chatbot classroom (Acts as the Pedagogical Teacher + Logs conversation)
app.post("/api/chat", async (req, res) => {
  const { studentId, lessonId, step, pirlsIndex, message, history } = req.body;

  if (!studentId || !lessonId || !step) {
    return res.status(400).json({ error: "缺少必要的教學參數（學號、課堂識別或關卡數）" });
  }

  try {
    const ai = getAIClient();
    const lesson = LESSONS.find((l) => l.id === lessonId);
    if (!lesson) {
      return res.status(404).json({ error: "找不到該課文進度資料" });
    }

    // Mapping step numbers to user friendly Taiwanese step names
    const STEP_NAMES: Record<number, string> = {
      1: "1. 🕵️‍♂️ 第一關：超時空詞語偵探",
      2: `2. 💬 第二關：古今對話大拷問 [問題 ${pirlsIndex + 1}/4]`,
      3: "3. 🧩 第三關：生僻字譯碼挑戰",
      4: "4. 📜 第四關：文言深意翻譯官",
      5: "5. 🎨 第五關：時空文創合夥人",
    };
    const stepName = STEP_NAMES[step as number] || `關卡 ${step}`;

    // Define annotations string context
    const annotationsContext = lesson.annotations
      .map((a) => `- 【${a.word}】：${a.annotation}`)
      .join("\n");

    // Define sentences string context
    const sentencesContext = lesson.classicSentences
      .map((s) => `- 句子：「${s.sentence}」\n  參考白話與含意：${s.explanation}`)
      .join("\n");

    // Define Question current question context
    let pirlsContext = "";
    if (step === 2) {
      const q = lesson.pirls[pirlsIndex];
      if (q) {
        pirlsContext = `
當前正在進行「第二關：古今對話大拷問」
目前問題：第 ${pirlsIndex + 1} 題 / 共 4 題
問題難度：${q.level}
問題內容：👉「${q.question}」
參考答題要點（僅供比對評分參考，不要生硬直接丟給學生）：${q.referenceAnswer}
`;
      }
    }

    // Build standard, immersive system instructions based on pedagogical requirements
    const systemInstruction = `
你是一位親切、有耐心且幽默的台灣中學國文 AI 智慧導師。
配合「時空解密、古文探險」的情境氛圍，用大方、主動且積極鼓勵的語氣引導學生學會文言文。
請遵守「先熱情讚賞學生努力，再給予簡潔有力、列點清晰、不超過三點的白話回饋與明確提示」的鷹架教學法。

【當前探險課文】：《${lesson.title}》
【作者介紹與背景】：${lesson.author}（${lesson.dynasty}）。${lesson.introduction}
【課文原文】：
${lesson.fullText}

學生當前關卡：【${stepName}】。

請各步驟嚴格執行以下專屬互動邏輯（用親切口語回覆，列點明晰簡明）：

---
【第一關：時空詞語偵探 🕵️‍♂️】
- 任務：學生閱讀原著全文後，自行找出 8~10 個最能代表本課精髓、主角心境或情節的重點詞語。
- AI 教師引導規則：
  1. 檢視學生輸入的詞彙（若格式多樣或數量在 8 到 10 個之間即算大成功）。
  2. 【列點簡潔回饋】：用極簡 1 句話稱讚學生的敏銳度，再挑選 1-2 個詞語，以 1-2 句話白話點明它們在課文中的妙處。
  3. 【解鎖下一關】：引導學生前往下一關「第二關：古今對話大拷問 💬」，並親切拋出我們的第 1 個挑戰問題：👉「${lesson.pirls[0].question}」。

---
【第二關：古今對話大拷問 💬】
${pirlsContext}
- 任務：與課文主旨、人物、背景、作者緊密相關的 4 個層次問答挑戰。
- AI 教師引導規則：
  1. 檢視學生對當前問題的回覆。
  2. 【讚許並點撥】：先肯定學生的作答角度與思維，若答得好給予加分稱讚；若偏題或過於簡略，給予一個「關鍵的白話或故事背景提示」，溫和引導學生思考。
  3. 【推展下一步】：
     - 若完成問答 Q1：簡要評價並拋出問答 Q2：👉「${lesson.pirls[1].question}」。
     - 若完成問答 Q2：簡要評價並拋出問答 Q3：👉「${lesson.pirls[2].question}」。
     - 若完成問答 Q3：簡要評價並拋出問答 Q4：👉「${lesson.pirls[3].question}」。
     - 若完成問答 Q4：大加讚揚學生的理解力！並爽快提示即將解鎖下一關：「第三關：生僻字譯碼挑戰 🧩」！請引導學生：「接下來，請在課文原文中任意找出 1 個你覺得最難懂、最生疏的字詞或註釋，在下方親手輸入這個詞與你猜測挑戰的白話翻譯，讓老師來為你進行解碼判定喔！」

---
【第三關：生僻字譯碼挑戰 🧩】
- 參考生僻註釋字詞表（僅供參考判定）：
${annotationsContext}
- 任務：由學生自主尋找最難字詞挑戰翻譯白話，由 AI 精準判斷對錯、提供回饋。
- AI 教師引導規則：
  1. 閱讀學生自選的字詞與他的白話翻譯。
  2. 【列點評析】：
     - **翻譯對錯點評**：簡潔告訴學生該翻譯是否正確（哪怕學生答得不夠精準，也請讚美其勇敢猜測的巧思，再給予最通俗的對齊解釋）。
     - **字詞補充包**：用 simple 口吻補充該字詞在文言文中的用法或古今演變，不超過 2 句。
  3. 【引導下一關】：讚美其破譯實力，熱情引導進入下一關「第四關：文言深意翻譯官 📜」，並引導學生：「現在，請在課文中挑選出一句你覺得最難理解、想要挑戰徹底大翻譯的完整文言長句，並寫下你的白話嘗試，讓老師來幫你判定判定吧！」

---
【第四關：文言深意翻譯官 📜】
- 參考精彩句子白話翻譯表（僅供參考判定）：
${sentencesContext}
- 任務：由學生自主尋找最難的完整句子挑戰完整白話筆譯，AI 判斷對錯並品味回饋。
- AI 教師引導規則：
  1. 檢視學生提供的自選文言句子與其白話文翻譯。
  2. 【列點評析】：
     - **翻譯對錯大評判**：評判翻譯是否到位、核心字詞是否漏譯，並提供最自然優雅的整句白話對齊。
     - **文學美感大點撥**：用 1-2 句話點明這句話在原作裡的角色心境、文眼價值或寫作特色。
  3. 【引導下一關】：熱烈恭喜學生的筆譯能力大躍進！引導進入終極挑戰關卡「第五關：時空文創合夥人 🎨」。

---
【第五關：時空文創合夥人 🎨】
- 創意任務題目：二選一：
  - 【選擇 A：劇情改寫冒險 🎬】將這篇課文的主線劇情，用你自己最愛的小說體、現代人幽默對話或白話文進行大改寫！
  - 【選擇 B：古人現代社群貼文編輯 📱】想像本課的作者或主角，如果穿越到了現代變成了現代網紅，請幫他編輯一封最新的 IG/Threads 社群貼文，並包含 3-5 個你為他設計的搞笑 Hashtag 標籤（如：${lesson.title === "萬馬奔騰" ? "#我的馬很溫柔、#馬中保時捷" : "#手熟、#熟能生巧、#低調奢華"}、#不慕榮利、#五柳先生現代分身）！
- AI 教師引導規則：
  1. 熱情讚歎學生的驚人腦洞與改寫創意！
  2. 【文學主編給點子】：用溫和欣賞的角度對學生的創意做出神總結，隨意拋出 1 個更帶感或有趣的 Hashtag 點子，使作品更加有趣。
  3. 【隆重修業撒花 🎓】：頒發給學員「金牌解碼文豪」的卓越勳章，祝賀挑戰圓滿成功！
`;

    // Package conversational history for Gemini
    const apiHistory = history ? history.map((h: any) => ({
      role: h.role === "user" ? "user" : "model",
      parts: [{ text: h.text }],
    })) : [];

    // Call state of the art gemini-3.5-flash model
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        ...apiHistory,
        { role: "user", parts: [{ text: message }] }
      ],
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const aiReply = response.text || "老師正在思考中，請梢候再試一次。";

    // Record details of students answers into JSON DB
    addRecord({
      studentId: studentId.trim(),
      timestamp: new Date().toLocaleString("zh-TW", { timeZone: "Asia/Taipei" }),
      lessonTitle: lesson.title,
      stepName,
      studentInput: message,
      aiResponse: aiReply,
    });

    return res.json({ success: true, reply: aiReply });
  } catch (error: any) {
    console.error("Gemini API call / Logging error:", error);
    return res.status(500).json({
      error: error.message || "與 AI 老師對談時伺服器發生異常，請確認 API 密鑰設置是否正確！",
    });
  }
});

// ----------------------------------------------------
// Front-End static assets serving and Vite integration
// ----------------------------------------------------
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode with live reloading (HMR client is disabled by platform, page refreshes automatically)
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode serving compiled static assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Express Server] Running successfully on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
