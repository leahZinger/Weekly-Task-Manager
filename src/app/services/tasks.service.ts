import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { from, Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(
      'https://xbtdodzhegrmfvnwtmxc.supabase.co', 
      'sb_publishable_jDdLazvW9-TGzn9zNRnCZg_Iz-TgnzN'
    );
  }

  getTasks(): Observable<any[]> {
    // שינוי שם הטבלה ל-weekly-tasks
    return from(this.supabase.from('weekly-tasks').select('*')).pipe(
      map(response => response.data || [])
    );
  }

  addTask(task: any): Observable<any> {
    // שינוי שם הטבלה ל-weekly-tasks
    return from(this.supabase.from('weekly-tasks').insert([task]).select()).pipe(
      map(response => response.data?.[0])
    );
  }

  deleteTask(id: any): Observable<any> {
    return from(this.supabase.from('weekly-tasks').delete().eq('id', id));
  }

  updateTask(id: any, updates: any): Observable<any> {
    return from(this.supabase.from('weekly-tasks').update(updates).eq('id', id));
  }
}