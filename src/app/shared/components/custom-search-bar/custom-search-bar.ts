import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { ComboFieldComponent, ComboOption } from '../combo-field/combo-field';
import { CustomPrimaryButton } from '../custom-primary-button/custom.primary.button';

export interface SearchBarQuery {
  readonly location: string;
  readonly skill: string;
}

/**
 * "Location | Skill | Find teachers" search pill used by the Home hero and the teacher list.
 * Desktop: one 4.5rem pill. ≤760px: stacks into a card with bordered fields and a full-width button.
 * Bind the values two-way (`[(location)]`, `[(skill)]`) and listen to `submitted`.
 */
@Component({
  selector: 'app-custom-search-bar',
  imports: [ComboFieldComponent, CustomPrimaryButton],
  templateUrl: './custom-search-bar.html',
  styleUrl: './custom-search-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomSearchBar {
  readonly location = model<string>('');
  readonly skill = model<string>('');
  readonly locationOptions = input<readonly ComboOption[]>([]);
  readonly skillOptions = input<readonly ComboOption[]>([]);
  readonly locationPlaceholder = input<string>('City or area');
  readonly skillPlaceholder = input<string>('Guitar, yoga, Python…');
  readonly submitLabel = input<string>('Find teachers');
  readonly ariaLabel = input<string>('Find teachers near you');
  /** Prefix for the field ids, so two bars on one page never clash. */
  readonly idPrefix = input<string>('search');

  readonly submitted = output<SearchBarQuery>();

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitted.emit({ location: this.location(), skill: this.skill() });
  }
}
