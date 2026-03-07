import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/tasks.service';
import emailjs from '@emailjs/browser';

@Component({
  selector: 'app-weekly-board',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './weekly-board.component.html',
  styleUrls: ['./weekly-board.component.css']
})
export class WeeklyBoardComponent implements OnInit {
  tasks = signal<any[]>([]);
  days = signal<string[]>(['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי']);
  editingTask = signal<any | null>(null);
  showToast = signal(false);
  isLoading = signal(true); 

  constructor(private taskService: TaskService) {}
 ngOnInit() { this.loadTasks(); }

loadTasks() {
  this.isLoading.set(true); 
  this.taskService.getTasks().subscribe({
    next: (data) => {
      this.tasks.set(data || []);
      this.isLoading.set(false); 
    },
    error: (err) => {
      console.error('טעינה נכשלה בגלל חסימת רשת:', err);
     
    }
  });
}
 


  getFilteredTasks(day: string): any[] {
    const allTasks = this.tasks(); 
    if (!Array.isArray(allTasks)) return [];
    return allTasks.filter((t: any) => t && t.day === day);
  }
toggleTaskCompletion(task: any) {
  const newStatus = !task.is_completed;
  
  this.tasks.update(all => all.map(t => t.id === task.id ? { ...t, is_completed: newStatus } : t));

  this.taskService.updateTask(task.id, { is_completed: newStatus }).subscribe({
    next: () => console.log('סטטוס עודכן בהצלחה!'),
    error: (err) => {
      console.error('העדכון נכשל:', err);
      this.tasks.update(all => all.map(t => t.id === task.id ? { ...t, is_completed: !newStatus } : t));
    }
  });
}
async quickAdd(day: string, input: HTMLInputElement) { 
  if (!input.value.trim()) return;

  const newTask = { 
    tasks: input.value, 
    day: day, 
    is_completed: false 
  };

  try {
    const saved = await this.taskService.addTask(newTask);
    
    if (saved) {
      this.tasks.update(prev => [...prev, saved]);
      input.value = '';
    }
  } catch (err) {
    console.error('Failed to save task:', err);
  }
}

  editTask(task: any) { this.editingTask.set({ ...task }); }
  cancelEdit() { this.editingTask.set(null); }

  saveEdit() {
    const task = this.editingTask();
    if (!task) return;
    this.taskService.updateTask(task.id || task._id, task).subscribe(() => {
      this.tasks.update(all => all.map(t => (t.id === task.id || t._id === task._id) ? task : t));
      this.cancelEdit();
    });
  }

  deleteTask(id: string) {
    this.taskService.deleteTask(id).subscribe({
      next: () => {
        this.tasks.update(allTasks => allTasks.filter(t => t.id !== id && t._id !== id));
      },
      error: (err) => console.error('מחיקה נכשלה:', err)
    });
  }

  async sendWeeklySummary(email: string) {
    if (!email || !email.includes('@')) return alert('נא להזין כתובת מייל תקינה');

    const RLM = '\u200F'; 
    let summary = '';
    this.days().forEach(day => {
      const dayTasks = this.getFilteredTasks(day); 
      if (dayTasks.length > 0) {
        summary += `${RLM}\n🔹 ${day}:\n`; 
        dayTasks.forEach(t => {
          const status = t.is_completed ? '(בוצע) ✅' : '';
          summary += `${RLM}• ${t.tasks} ${status}\n`;
        });
      }
    });

    if (!summary) return alert('נא להוסיף משימות לפני השליחה');

    const templateParams = {
      to_email: email,
      title: 'סיכום משימות שבועי',
      message: summary
    };

    try {
      await emailjs.send('gmail_service', 'template_3dt7nlh', templateParams, 'WZB6MbZejq1YeXubh');
      this.showToast.set(true);
      setTimeout(() => this.showToast.set(false), 3000); 
    } catch (err: any) {
      console.error('EmailJS Error:', err);
      alert('שגיאה בשליחה: ' + (err.text || err.message || 'לא ידועה'));
    }
  }

}