import { Routes } from '@angular/router';
import { WeeklyBoardComponent } from './features/weekly-board/weekly-board.component';
import { AboutComponent } from './features/about.component';
import { authGuard } from './features/auth.guard';

export const routes: Routes = [
  
  { path: '', component: WeeklyBoardComponent }, 
  
  { path: 'about', component: AboutComponent, canActivate: [authGuard] },
  
  { path: '**', redirectTo: '' } 
];