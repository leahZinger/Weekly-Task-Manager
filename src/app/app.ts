import { Component, signal } from '@angular/core';
import { WeeklyBoardComponent } from './features/weekly-board/weekly-board.component'; 

@Component({
  selector: 'app-root',
  imports: [ WeeklyBoardComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('weekly-task-manager');
}