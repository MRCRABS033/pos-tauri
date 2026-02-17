import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";

@Component({
  selector: "app-ui-state-panel",
  standalone: true,
  imports: [CommonModule, MatButtonModule],
  templateUrl: "./ui-state-panel.component.html",
  styleUrl: "./ui-state-panel.component.css",
})
export class UiStatePanelComponent {
  @Input() kind: "loading" | "empty" | "error" = "empty";
  @Input() message = "";
  @Input() actionLabel = "";

  @Output() action = new EventEmitter<void>();

  onAction(): void {
    this.action.emit();
  }
}
