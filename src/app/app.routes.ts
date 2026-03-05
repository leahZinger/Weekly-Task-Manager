import { Routes } from '@angular/router';
import { WeeklyBoardComponent } from './features/weekly-board/weekly-board.component';

export const routes: Routes = [
  { path: '', component: WeeklyBoardComponent }, 
  { path: '**', redirectTo: '' } // הגנה מפני נתיבים לא קיימים
];