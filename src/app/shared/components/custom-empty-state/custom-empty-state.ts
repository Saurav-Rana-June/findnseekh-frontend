import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type EmptyStateIcon = 'search' | 'search-off';

/**
 * Dashed "nothing here" panel: icon, title, description and an optional action
 * projected with `<… action>` (e.g. a reset button).
 */
@Component({
  selector: 'app-custom-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cp-empty">
      <span class="cp-empty__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
          stroke-linejoin="round">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
          @if (icon() === 'search-off') {
            <path d="m13.5 8.5-5 5" />
            <path d="m8.5 8.5 5 5" />
          } @else {
            <path d="M8 11h6" />
          }
        </svg>
      </span>
      <h3 class="cp-empty__title">{{ title() }}</h3>
      @if (description()) {
        <p class="cp-empty__desc">{{ description() }}</p>
      }
      <ng-content select="[action]" />
    </div>
  `,
  styles: `
    :host {
      display: block;
    }

    .cp-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-xs);
      max-width: 34rem;
      margin-inline: auto;
      padding: var(--space-3xl) var(--space-lg);
      border: 1.5px dashed var(--color-border-strong);
      border-radius: var(--radius-lg);
      background: var(--color-white);
      text-align: center;
    }

    .cp-empty__icon {
      display: grid;
      place-items: center;
      width: 4.5rem;
      height: 4.5rem;
      margin-bottom: var(--space-sm);
      border-radius: 50%;
      background: var(--color-primary-50);
      color: var(--color-primary);

      svg {
        width: 2.25rem;
        height: 2.25rem;
      }
    }

    .cp-empty__title {
      font-size: var(--text-xl);
      font-weight: 600;
    }

    .cp-empty__desc {
      margin-bottom: var(--space-md);
      font-size: var(--text-md);
      line-height: var(--leading-normal);
      color: var(--color-muted);
    }

    @media (max-width: 639px) {
      .cp-empty {
        padding: var(--space-2xl) var(--space-md);
      }
    }
  `,
})
export class CustomEmptyState {
  readonly title = input.required<string>();
  readonly description = input<string>('');
  readonly icon = input<EmptyStateIcon>('search');
}
