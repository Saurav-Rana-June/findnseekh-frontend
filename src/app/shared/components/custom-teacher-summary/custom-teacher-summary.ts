import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CustomVerifiedBadge } from '../custom-verified-badge/custom-verified-badge';
import { TeacherAvatarComponent, TeacherAvatarSpec } from '../teacher-avatar/teacher-avatar';

export type TeacherSummarySize = 'sm' | 'md' | 'lg';

/**
 * Compact teacher identity row: round avatar, name (+ verified seal), an accent line
 * (e.g. specialty) and a muted meta line (e.g. "₹700/hr · Dehradun").
 * Project trailing content (price, arrow, badge) with `<… trailing>`.
 *
 * Used by the hero map cards, how-it-works previews and the become-a-teacher listing preview.
 */
@Component({
  selector: 'app-custom-teacher-summary',
  imports: [TeacherAvatarComponent, CustomVerifiedBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'cp-teacher-summary',
    '[attr.data-size]': 'size()',
  },
  template: `
    <span class="cp-teacher-summary__avatar" aria-hidden="true">
      <app-teacher-avatar [spec]="avatar()" />
    </span>

    <span class="cp-teacher-summary__text">
      <span class="cp-teacher-summary__name-row">
        <strong class="cp-teacher-summary__name">{{ name() }}</strong>
        @if (verified()) {
          <app-custom-verified-badge [size]="size() === 'sm' ? 'sm' : 'md'" />
        }
      </span>
      @if (accent()) {
        <span class="cp-teacher-summary__accent">{{ accent() }}</span>
      }
      @if (meta()) {
        <span class="cp-teacher-summary__meta">{{ meta() }}</span>
      }
    </span>

    <ng-content select="[trailing]" />
  `,
  styles: `
    :host {
      --_avatar: 3.5rem;
      --_name: var(--text-xl);
      --_accent: var(--text-md);
      --_meta: var(--text-sm);

      display: flex;
      align-items: center;
      gap: var(--cp-summary-gap, var(--space-md));
      min-width: 0;
      text-align: left;
    }

    :host([data-size='sm']) {
      --_avatar: 2.5rem;
      --_name: var(--text-md);
      --_accent: var(--text-sm);
      --_meta: var(--text-xs);
    }

    :host([data-size='lg']) {
      --_avatar: 4rem;
      --_name: var(--text-2xl);
    }

    .cp-teacher-summary__avatar {
      flex-shrink: 0;
      width: var(--cp-summary-avatar, var(--_avatar));
      height: var(--cp-summary-avatar, var(--_avatar));
      overflow: hidden;
      border: 1px solid var(--color-border);
      border-radius: 50%;
    }

    .cp-teacher-summary__text {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--space-3xs);
      min-width: 0;
    }

    .cp-teacher-summary__name-row {
      display: flex;
      align-items: center;
      gap: var(--space-2xs);
      min-width: 0;
    }

    .cp-teacher-summary__name,
    .cp-teacher-summary__accent,
    .cp-teacher-summary__meta {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .cp-teacher-summary__name {
      font-family: var(--font-display);
      font-size: var(--cp-summary-name, var(--_name));
      font-weight: 600;
      line-height: 1.25;
      color: var(--color-text);
    }

    .cp-teacher-summary__accent {
      font-size: var(--_accent);
      line-height: 1.35;
      color: var(--color-primary);
    }

    .cp-teacher-summary__meta {
      font-size: var(--_meta);
      line-height: 1.35;
      color: var(--color-muted);
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class CustomTeacherSummary {
  readonly avatar = input.required<TeacherAvatarSpec>();
  readonly name = input.required<string>();
  readonly verified = input<boolean>(false);
  /** Primary-coloured line under the name (specialty). */
  readonly accent = input<string>('');
  /** Muted line (rate, distance, experience). */
  readonly meta = input<string>('');
  readonly size = input<TeacherSummarySize>('md');
}
