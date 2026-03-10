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
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhidGRvZHpoZWdybWZ2bnd0bXhjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzMDY4NjIsImV4cCI6MjA4Nzg4Mjg2Mn0.2UXHu53QaNjCe0XgMgto1VYH3wukATIlJutTL7n_FDM'
    );
  }

  getTasks(): Observable<any[]> {
    return from(this.supabase.from('weekly-tasks').select('*')).pipe(
      map(response => response.data || [])
    );
  }

  async addTask(task: any) {
    const { data, error } = await this.supabase
      .from('weekly-tasks')
      .insert([task])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
deleteTask(id: any): Observable<any> {
  const numericId = Number(id); 
  return from(this.supabase
    .from('weekly-tasks')
    .delete()
    .eq('id', numericId) 
    .select()
  );
}
updateTask(id: any, updates: any): Observable<any> {
  const numericId = Number(id); 
  
  return from(this.supabase
    .from('weekly-tasks')
    .update(updates)
    .eq('id', numericId)
    .select()
  );
}
}