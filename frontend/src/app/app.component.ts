import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService, Task } from './services/task.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  providers: [TaskService]
})
export class AppComponent implements OnInit {
  tasks: Task[] = [];
  newTask: Task = { title: '', description: '', completed: false };
  editingId: string | null = null;
  editingTask: Task = { title: '', description: '', completed: false };
  error: string = '';

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.taskService.getTasks().subscribe({
      next: (data) => {
        this.tasks = data;
        this.error = '';
      },
      error: (err) => {
        this.error = 'Failed to load tasks';
        console.error(err);
      }
    });
  }

  addTask(): void {
    if (!this.newTask.title.trim()) {
      this.error = 'Please enter a task title';
      return;
    }

    this.taskService.createTask(this.newTask).subscribe({
      next: (task) => {
        this.tasks.unshift(task);
        this.newTask = { title: '', description: '', completed: false };
        this.error = '';
      },
      error: (err) => {
        this.error = 'Failed to add task';
        console.error(err);
      }
    });
  }

  startEdit(task: Task): void {
    if (task._id) {
      this.editingId = task._id;
      this.editingTask = { ...task };
    }
  }

  saveEdit(): void {
    if (!this.editingId) return;
    if (!this.editingTask.title.trim()) {
      this.error = 'Please enter a task title';
      return;
    }

    this.taskService.updateTask(this.editingId, this.editingTask).subscribe({
      next: (updated) => {
        const index = this.tasks.findIndex(t => t._id === this.editingId);
        if (index > -1) {
          this.tasks[index] = updated;
        }
        this.editingId = null;
        this.error = '';
      },
      error: (err) => {
        this.error = 'Failed to update task';
        console.error(err);
      }
    });
  }

  cancelEdit(): void {
    this.editingId = null;
    this.editingTask = { title: '', description: '', completed: false };
  }

  deleteTask(id: string | undefined): void {
    if (!id) return;
    if (!confirm('Delete this task?')) return;

    this.taskService.deleteTask(id).subscribe({
      next: () => {
        this.tasks = this.tasks.filter(t => t._id !== id);
        this.error = '';
      },
      error: (err) => {
        this.error = 'Failed to delete task';
        console.error(err);
      }
    });
  }

  toggleComplete(task: Task): void {
    if (!task._id) return;
    const updated = { ...task, completed: !task.completed };
    this.taskService.updateTask(task._id, updated).subscribe({
      next: (result) => {
        const index = this.tasks.findIndex(t => t._id === task._id);
        if (index > -1) {
          this.tasks[index] = result;
        }
      },
      error: (err) => {
        this.error = 'Failed to update task';
        console.error(err);
      }
    });
  }
}