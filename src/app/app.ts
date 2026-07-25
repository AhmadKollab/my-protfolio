import { Component } from '@angular/core';
import { Portfolio } from './portfolio/portfolio';

@Component({
  selector: 'app-root',
  imports: [Portfolio],
  template: '<app-portfolio />',
})
export class App {}
