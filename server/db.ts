import fs from "fs";
import path from "path";

export interface LogRecord {
  id: string;          // Unique record ID
  studentId: string;   // 學號
  timestamp: string;   // 時間
  lessonTitle: string; // 選擇的課文
  stepName: string;    // 目前進行的任務步驟
  studentInput: string;// 學生的回答內容
  aiResponse: string;  // AI 的回覆內容
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "records.json");

// Ensure data directory and file exist
export function initDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

// Retrieve all logged records
export function getRecords(): LogRecord[] {
  initDb();
  try {
    const data = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(data) as LogRecord[];
  } catch (error) {
    console.error("Error reading database:", error);
    return [];
  }
}

// Clear all logged records (for reset if needed)
export function clearRecords(): void {
  initDb();
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), "utf-8");
  } catch (error) {
    console.error("Error clearing database:", error);
  }
}

// Append a single learning record
export function addRecord(record: Omit<LogRecord, "id">): LogRecord {
  initDb();
  try {
    const records = getRecords();
    const newRecord: LogRecord = {
      ...record,
      id: "rec_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6)
    };
    records.push(newRecord);
    fs.writeFileSync(DATA_FILE, JSON.stringify(records, null, 2), "utf-8");
    return newRecord;
  } catch (error) {
    console.error("Error writing to database:", error);
    throw error;
  }
}

// Convert all records to CSV string with Excel-compatible UTF-8 BOM
export function generateCSV(): string {
  const records = getRecords();
  const headers = [
    "學習學號",
    "紀錄時間",
    "課文名稱",
    "學習任務步驟",
    "學生回答內容",
    "AI 老師回覆與指引"
  ];

  const escapeCsvVal = (val: string) => {
    if (val === undefined || val === null) return "";
    let str = String(val).replace(/"/g, '""'); // escape double quotes
    if (str.includes(",") || str.includes("\n") || str.includes("\r") || str.includes('"')) {
      return `"${str}"`;
    }
    return str;
  };

  const rows = [headers.join(",")];
  for (const record of records) {
    const row = [
      escapeCsvVal(record.studentId),
      escapeCsvVal(record.timestamp),
      escapeCsvVal(record.lessonTitle),
      escapeCsvVal(record.stepName),
      escapeCsvVal(record.studentInput),
      escapeCsvVal(record.aiResponse)
    ];
    rows.push(row.join(","));
  }

  // Prepend UTF-8 BOM (Byte Order Mark) to ensure Excel opens Chinese text correctly
  return "\uFEFF" + rows.join("\r\n");
}
