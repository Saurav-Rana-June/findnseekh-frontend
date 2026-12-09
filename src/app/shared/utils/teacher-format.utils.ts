import type { TeachingMode } from '../components/custom-teacher-card/custom-teacher-card';

/** Human label for a teaching mode ("Online", "In person", "Online & in person"). */
export function teachingModeLabel(mode: TeachingMode | undefined): string | null {
  switch (mode) {
    case 'online':
      return 'Online';
    case 'offline':
      return 'In person';
    case 'both':
      return 'Online & in person';
    default:
      return null;
  }
}

/** "beginner_to_intermediate" → "Beginner to intermediate" (falls back to "All levels"). */
export function levelLabel(level: string | null | undefined): string {
  const text = (level || 'all levels').replace(/_/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** First segment of a "City, State" location string. */
export function cityOf(location: string): string {
  return location.split(',')[0].trim();
}

/** "₹700/hr" or null when no rate is set. */
export function hourlyRateLabel(rate: number | undefined): string | null {
  return rate ? `₹${rate}/hr` : null;
}

/** Joins the non-empty parts with a middle dot: "₹700/hr · Dehradun". */
export function joinMeta(...parts: ReadonlyArray<string | null | undefined>): string {
  return parts.filter((part): part is string => !!part).join(' · ');
}
