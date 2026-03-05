import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Task } from '../models/task.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-task-item',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="task-pill">
      <span [class.completed]="task.completed">{{ task.title }}</span>
      <button (click)="edit.emit(task)">✏️</button>
      <button (click)="delete.emit(task._id!)">🗑️</button>
    </div>
  `,
  styles: [`
    .task-pill { display: flex; justify-content: space-between; margin: 4px 0; }
    .completed { text-decoration: line-through; }
  `]
})
export class TaskItemComponent {
  @Input() task!: Task;
  @Output() edit = new EventEmitter<Task>();
  @Output() delete = new EventEmitter<string>();
}
