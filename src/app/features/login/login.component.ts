import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'fd-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  /** PDF sec 3.7.1 — el body de POST /login usa username + password. */
  username = '';
  password = '';
  showPassword = signal(false);
  errorMsg = signal<string | null>(null);
  loading = signal(false);

  togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  submit(): void {
    this.errorMsg.set(null);
    if (this.username.trim().length < 3 || this.password.length < 4) {
      this.errorMsg.set('Credenciales inválidas. Intenta nuevamente.');
      return;
    }
    this.loading.set(true);
    this.auth.login(this.username.trim(), this.password).subscribe({
      next: () => this.router.navigateByUrl('/dashboard'),
      error: (err) => {
        this.errorMsg.set(err?.error?.mensaje ?? 'Credenciales inválidas. Intenta nuevamente.');
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }
}
