import { Component, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { MatButtonModule } from "@angular/material/button";
import {RegisterFormComponent} from "../components/register-form/register-form.component";
import {UpdateFormComponent} from "../components/update-form/update-form.component";
import {RegisterCategoryComponent} from "../components/register-category/register-category.component";

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule, MatButtonModule, RegisterFormComponent, UpdateFormComponent, RegisterCategoryComponent],
  templateUrl: './product.component.html',
  styleUrl: './product.component.css'
})
export class ProductComponent {
  toggle = signal(true)
}
