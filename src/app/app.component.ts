import type { OnInit } from '@angular/core';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';

import { FeatureFlagsService } from './core/storage/feature-flags.service';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent implements OnInit {
  constructor(private featureFlagsService: FeatureFlagsService) {}
  ngOnInit(): void {
    this.featureFlagsService.setup().then(() => {
      console.log(this.featureFlagsService.flags().maintenance_mode);
    });
  }
}
