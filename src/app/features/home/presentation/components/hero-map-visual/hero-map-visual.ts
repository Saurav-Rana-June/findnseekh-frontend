import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CustomTeacherSummary } from '../../../../../shared/components/custom-teacher-summary/custom-teacher-summary';
import { RepaintBoundaryComponent } from '../../../../../shared/components/repaint-boundary/repaint-boundary';
import { cityOf, hourlyRateLabel, joinMeta } from '../../../../../shared/utils/teacher-format.utils';
import { FeaturedTeacher } from '../../../domain/entities/home.entity';

interface HeroMapCard {
  readonly teacher: FeaturedTeacher;
  readonly meta: string;
}

/**
 * Hero "neighbourhood map": a sage street map with the learner's pin (pulsing),
 * category pins that drop in, a dashed route to the nearest teacher, and two
 * floating teacher cards. The back card is decorative; the front card opens the profile.
 */
@Component({
  selector: 'app-hero-map-visual',
  imports: [RepaintBoundaryComponent, CustomTeacherSummary],
  templateUrl: './hero-map-visual.html',
  styleUrl: './hero-map-visual.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroMapVisual {
  /** First teacher renders as the back card, second as the front (clickable) card. */
  readonly teachers = input<readonly FeaturedTeacher[]>([]);
  readonly teacherSelected = output<FeaturedTeacher>();

  protected readonly backCard = computed<HeroMapCard | null>(() => {
    const teacher = this.teachers()[0];
    return teacher
      ? {
          teacher,
          meta: joinMeta(teacher.category, hourlyRateLabel(teacher.hourlyRate), cityOf(teacher.location)),
        }
      : null;
  });

  protected readonly frontCard = computed<HeroMapCard | null>(() => {
    const teacher = this.teachers()[1];
    return teacher
      ? { teacher, meta: joinMeta(hourlyRateLabel(teacher.hourlyRate), cityOf(teacher.location)) }
      : null;
  });
}
