import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { A11yModule } from "@angular/cdk/a11y";
import { MatButtonModule } from "@angular/material/button";

@Component({
  selector: "app-ui-modal-shell",
  standalone: true,
  imports: [CommonModule, A11yModule, MatButtonModule],
  templateUrl: "./ui-modal-shell.component.html",
  styleUrl: "./ui-modal-shell.component.css",
})
export class UiModalShellComponent {
  @Input() title = "";
  @Input() subtitle = "";
  @Input() closeLabel = "Cerrar";
  @Input() showClose = true;
  @Output() close = new EventEmitter<void>();

  onClose(): void {
    this.close.emit();
  }
}
