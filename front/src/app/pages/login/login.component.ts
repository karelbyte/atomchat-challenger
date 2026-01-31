import { Component, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { SessionService } from '../../core/services/session.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, ConfirmDialogComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private router = inject(Router);
  private userService = inject(UserService);
  private session = inject(SessionService);

  email = '';
  loading = signal(false);
  error = signal('');
  showDialog = signal(false);
  pendingEmail = signal('');

  onSubmit() {
    const emailZanitized = this.email.trim().toLowerCase();
    if (!emailZanitized) {
      this.error.set('El correo es requerido');
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(emailZanitized)) {
      this.error.set('El correo no es valido');
      return;
    }
    this.error.set('');
    this.loading.set(true);
    this.userService.findByEmail(emailZanitized).subscribe({
      next: (auth) => {
        this.loading.set(false);
        if (auth) {
          this.session.setUser(auth.user, auth.token);
          this.router.navigate(['/tasks']);
        } else {
          this.pendingEmail.set(emailZanitized);
          this.showDialog.set(true);
        }
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Error al buscar usuario');
      },
    });
  }

  onConfirmCreate() {
    const email = this.pendingEmail();
    if (!email) return;
    this.loading.set(true);
    this.userService.create(email).subscribe({
      next: (auth) => {
        this.loading.set(false);
        this.showDialog.set(false);
        this.pendingEmail.set('');
        this.session.setUser(auth.user, auth.token);
        this.router.navigate(['/tasks']);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Error al crear usuario');
      },
    });
  }

  onCancelDialog() {
    this.showDialog.set(false);
    this.pendingEmail.set('');
  }
}
