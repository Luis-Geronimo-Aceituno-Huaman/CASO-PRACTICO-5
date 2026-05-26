import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'fd-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.css',
})
export class ShellComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  user = this.auth.user;
  displayName = computed(() => this.user()?.username ?? 'admin');
  rol = computed(() => this.user()?.rol ?? 'Administrador');
  menuOpen = signal(false);

  logout(): void {
    this.auth.logout().subscribe({
      next: () => this.router.navigateByUrl('/login'),
      error: () => {
        this.auth.clearSession();
        this.router.navigateByUrl('/login');
      },
    });
  }

  toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }

  initials(): string {
    const name = this.displayName();
    return name
      .replace(/[._-]/g, ' ')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');
  }
}
