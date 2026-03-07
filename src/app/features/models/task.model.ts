export interface Task {
  id?: number;          // ב-Supabase זה id מסוג int8 (מספר), לא _id
  tasks: string;        // בטבלה שלך קראת לעמודה tasks (עם s), לא title
  day: string;          // זה נשאר אותו דבר
  is_completed: boolean; // שינינו ב-Supabase ל-is_completed, לא completed
}