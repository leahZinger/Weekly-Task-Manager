import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TaskService } from '../../services/tasks.service';
import emailjs from '@emailjs/browser';

@Component({
  selector: 'app-weekly-board',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './weekly-board.component.html',
  styleUrls: ['./weekly-board.component.css']
})
export class WeeklyBoardComponent implements OnInit {
  tasks = signal<any[]>([]);
  days = signal<string[]>(['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי']);
  editingTask = signal<any | null>(null);
  showToast = signal(false);
  isLoading = signal(true);

  taskControl = new FormControl('', {
    validators: [Validators.required, Validators.minLength(3)],
    nonNullable: true
  });

  completionSummary = computed(() => {
    const all = this.tasks();
    const done = all.filter(t => t.is_completed).length;
    return all.length > 0 ? `בוצעו ${done} מתוך ${all.length} משימות` : 'אין משימות השבוע';
  });

  constructor(private taskService: TaskService) {}

  ngOnInit() { this.loadTasks(); }

  loadTasks() {
    this.isLoading.set(true);
    this.taskService.getTasks().subscribe({
      next: (data) => {
        this.tasks.set(data || []);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  getFilteredTasks(day: string) {
    return this.tasks().filter(t => t.day === day);
  }

  async addTask(day: string) {
    if (this.taskControl.invalid) return;
    const newTask = { tasks: this.taskControl.value, day, is_completed: false };
    const saved = await this.taskService.addTask(newTask);
    this.tasks.update(prev => [...prev, saved]);
    this.taskControl.reset();
  }

  deleteTask(id: any) {
    this.taskService.deleteTask(id).subscribe({
      next: (res) => {
        if (res.data && res.data.length > 0) {
          this.tasks.update(all => all.filter(t => t.id !== id));
        } else {
          alert('המחיקה נכשלה בשרת');
        }
      }
    });
  }

toggleTaskCompletion(task: any) {
  const newStatus = !task.is_completed;

  this.taskService.updateTask(task.id, { is_completed: newStatus }).subscribe({
    next: (response) => {
      if (response.data && response.data.length > 0) {
        console.log('הסטטוס עודכן בענן בהצלחה');
        this.tasks.update(allTasks => 
          allTasks.map(t => t.id === task.id ? { ...t, is_completed: newStatus } : t)
        );
      } else {
        console.error('העדכון נכשל - השרת לא מצא את השורה או שאין Policy');
        alert('השינוי לא נשמר בענן. בדקי את ה-Policies ב-Supabase.');
      }
    },
    error: (err) => console.error('שגיאת תקשורת:', err)
  });
}

  editTask(task: any) { this.editingTask.set({ ...task }); }
  cancelEdit() { this.editingTask.set(null); }
  saveEdit() {
  const task = this.editingTask();
  if (!task) return;

  this.taskService.updateTask(task.id, { tasks: task.tasks }).subscribe({
    next: (response) => {
      if (response.data && response.data.length > 0) {
        console.log('העריכה נשמרה בענן!');
        this.tasks.update(all => all.map(t => t.id === task.id ? task : t));
        this.cancelEdit();
      } else {
        alert('העדכון נכשל בשרת');
      }
    },
    error: (err) => console.error('שגיאת עריכה:', err)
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