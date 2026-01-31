import { Component, output, input } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss',
})

export class ConfirmDialogComponent {
  title = input<string>('');
  message = input<string>('');
  confirmLabel = input<string>('Aceptar');
  cancelLabel = input<string>('Cancelar');
  confirm = output<void>();
  cancel = output<void>();
}
