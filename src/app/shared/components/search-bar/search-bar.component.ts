import { Component, EventEmitter, Input, Optional, Output, Self } from "@angular/core";
import { CommonModule } from "@angular/common";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { ControlValueAccessor, NgControl } from "@angular/forms";

@Component({
  selector: "app-search-bar",
  standalone: true,
  imports: [CommonModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: "./search-bar.component.html",
  styleUrl: "./search-bar.component.css",
})
export class SearchBarComponent implements ControlValueAccessor {
  @Input() label = "Buscar";
  @Input() placeholder = "Buscar...";
  @Input() buttonText = "Buscar";
  @Input() autofocus = false;
  @Input() errorMessage = "";
  @Input() showError = false;
  @Input() invalid: boolean | null = null;
  @Input() shake = false;
  @Input() clearOnSearch = false;

  @Output() search = new EventEmitter<void>();
  @Output() inputBlur = new EventEmitter<void>();
  @Output() shakeEnd = new EventEmitter<void>();

  value = "";
  disabled = false;

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(@Optional() @Self() public ngControl: NgControl) {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  writeValue(value: string | null): void {
    this.value = value ?? "";
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onValueChange(value: string | null | undefined): void {
    const nextValue = value ?? "";
    this.value = nextValue;
    this.onChange(nextValue);
  }

  onNativeInput(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.onValueChange(input?.value);
  }

  onInputBlur(): void {
    this.onTouched();
    this.inputBlur.emit();
  }

  onSearch(event?: Event): void {
    if (event instanceof KeyboardEvent) {
      event.preventDefault();
    }
    this.onTouched();
    this.search.emit();
    if (this.clearOnSearch) {
      this.value = "";
      this.onChange("");
    }
  }

  onAnimationEnd(): void {
    this.shakeEnd.emit();
  }

  get isInvalid(): boolean {
    if (this.invalid !== null) {
      return this.invalid;
    }

    if (!this.ngControl) {
      return false;
    }

    return !!this.ngControl.invalid && (!!this.ngControl.touched || !!this.ngControl.dirty);
  }
}
