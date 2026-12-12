import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type NoticeTone = 'warning' | 'info';

/**
 * Attention card: icon, title (+ optional `[notice-meta]` such as a progress pill),
 * description and an optional `[notice-action]` button on the right.
 * Used for "complete your teacher profile" prompts (profile page, global banner).
 */
@Component({
  selector: 'app-custom-notice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-tone]': 'tone()' },
  template: `
    <section class="cp-notice" [attr.aria-label]="ariaLabel() || title()">
      <span class="cp-notice__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
          stroke-linejoin="round">
          <rect x="8" y="2" width="8" height="4" rx="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v4M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6" />
          <circle cx="17" cy="17" r="4" />
          <path d="M17 15.5V17l1 1" />
        </svg>
      </span>
      <div class="cp-notice__text">
        <div class="cp-notice__title-row">
          <h2 class="cp-notice__title">{{ title() }}</h2>
          <ng-content select="[notice-meta]" />
        </div>
        @if (description()) {
          <p class="cp-notice__desc">{{ description() }}</p>
        }
      </div>
      <div class="cp-notice__action">
        <ng-content select="[notice-action]" />
      </div>
    </section>
  `,
  styles: `
    :host {
      --_bg: var(--color-warning-50);
      --_border: var(--color-warning-200);
      --_color: var(--color-warning-900);

      display: block;
    }

    :host([data-tone='info']) {
      --_bg: var(--color-primary-50);
      --_border: var(--color-primary-100);
      --_color: var(--color-primary-900);
    }

    .cp-notice {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-md);
      padding: var(--card-padding);
      border: 1px solid var(--_border);
      border-radius: var(--radius-lg);
      background: var(--_bg);
      color: var(--_color);
      box-shadow: var(--shadow-rest);
    }

    .cp-notice__icon {
      display: grid;
      flex-shrink: 0;
      place-items: center;
      width: 2.75rem;
      height: 2.75rem;
      border-radius: 50%;
      background: var(--color-white);

      svg {
        width: var(--icon-size-lg);
        height: var(--icon-size-lg);
      }
    }

    .cp-notice__text {
      display: flex;
      flex: 1 1 24rem;
      flex-direction: column;
      gap: var(--space-2xs);
      min-width: 0;
    }

    .cp-notice__title-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-xs);
    }

    .cp-notice__title {
      color: inherit;
      font-size: var(--text-lg);
      font-weight: 600;
    }

    .cp-notice__desc {
      font-size: var(--text-sm);
      line-height: var(--leading-normal);
    }

    .cp-notice__action {
      flex-shrink: 0;
    }

    .cp-notice__action:empty {
      display: none;
    }

    @media (max-width: 639px) {
      .cp-notice__action {
        width: 100%;
      }

      :host ::ng-deep .cp-notice__action app-custom-primary-button {
        display: flex;
        width: 100%;
        --cp-btn-min-height: var(--control-height-md);
        --cp-btn-font-size: var(--control-font-md);
      }
    }
  `,
})
export class CustomNotice {
  readonly title = input.required<string>();
  readonly description = input<string>('');
  readonly tone = input<NoticeTone>('warning');
  readonly ariaLabel = input<string>('');
}
