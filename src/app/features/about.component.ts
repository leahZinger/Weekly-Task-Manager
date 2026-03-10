import { Component } from '@angular/core';
import { RouterLink } from '@angular/router'; 

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink], // חובה להוסיף כאן
  template: `
    <div style="padding: 50px; text-align: center; direction: rtl; font-family: sans-serif;">
      <h2 style="color: #6c5ce7;">אודות מערכת ניהול המשימות</h2>
      <p>גרסה 1.0.1</p>
      <p>המערכת פותחה באמצעות Angular 18 ומשתמשת בטכנולוגיות המתקדמות ביותר.</p>
      <hr style="width: 50%; margin: 20px auto; opacity: 0.3;">
      
      <button routerLink="/" style="padding: 10px 25px; cursor: pointer; background: #6c5ce7; color: white; border: none; border-radius: 8px; font-weight: bold;">
        חזרה ללוח המשימות
      </button>
    </div>
  `
})
export class AboutComponent {}