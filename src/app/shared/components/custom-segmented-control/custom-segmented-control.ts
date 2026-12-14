import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

export interface SegmentedOption<T extends string = string> {
  readonly value: T;
  readonly label: string;
  /** Optional count shown in a small badge (e.g. pending items). Hidden when 0 or undefined. */
  readonly badge?: number;
}

/**
 * Pill-shaped single-choice toggle ("All | Online | In person").
 * Two-way bind the selection with `[(value)]`; each option is a button with `aria-pressed`.
 */
@Component({
  selector: 'app-custom-segmented-control',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-size]': 'size()', '[class.is-full-width]': 'fullWidth()' },
  template: `
    <div class="cp-seg" role="group" [attr.aria-label]="ariaLabel()">
      @for (opt of options(); track opt.value) {
        <button
          type="button"
          class="cp-seg__btn"
          [class.is-active]="value() === opt.value"
          [attr.aria-pressed]="value() === opt.value"
          (click)="value.set(opt.value)"
        >
          {{ opt.label }}
          @if (opt.badge) {
            <span class="cp-seg__badge">{{ opt.badge }}<span class="visually-hidden"> new</span></span>
          }
        </button>
      }
    </div>
  `,
  styles: `
    :host {
      --_h: var(--control-height-sm);
      --_px: var(--space-md);
      --_fs: var(--text-sm);

      display: inline-flex;
      max-width: 100%;
    }

    :host([data-size='md']) {
      --_h: var(--control-height-md);
      --_px: var(--space-lg);
      --_fs: var(--text-md);
    }

    :host(.is-full-width) {
      display: flex;
    }

    .cp-seg {
      display: inline-flex;
      flex: 1;
      padding: var(--space-2xs);
      border: 1px solid var(--color-border-strong);
      border-radius: var(--radius-pill);
      background: var(--color-white);
    }

    .cp-seg__badge {
      display: inline-grid;
      place-items: center;
      min-width: 1.25rem;
      height: 1.25rem;
      margin-left: var(--space-2xs);
      padding-inline: var(--space-2xs);
      border-radius: var(--radius-pill);
      background: var(--color-primary);
      color: var(--color-cream);
      font-size: var(--text-xs);
      font-weight: 600;
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }

    .cp-seg__btn.is-active .cp-seg__badge {
      background: var(--color-cream);
      color: var(--color-primary);
    }

    .cp-seg__btn {
      flex: 1;
      min-height: var(--_h);
      padding-inline: var(--_px);
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--color-muted);
      font: inherit;
      font-size: var(--_fs);
      font-weight: 500;
      white-space: nowrap;
      cursor: pointer;
      transition:
        background-color var(--dur-fast) var(--ease),
        color var(--dur-fast) var(--ease);

      &.is-active {
        background: var(--color-primary);
        color: var(--color-cream);
      }
    }

    @media (hover: hover) and (pointer: fine) {
      .cp-seg__btn:hover:not(.is-active) {
        color: var(--color-text);
      }
    }

    @media (max-width: 639px) {
      :host {
        --_px: var(--space-sm);
      }

      :host([data-size='md']) {
        --_fs: var(--text-sm);
      }
    }
  `,
})
export class CustomSegmentedControl<T extends string = string> {
  readonly options = input.required<readonly SegmentedOption<T>[]>();
  readonly value = model.required<T>();
  readonly ariaLabel = input<string>('');
  readonly size = input<'sm' | 'md'>('sm');
  readonly fullWidth = input<boolean>(false);
}
