import { Observable } from 'rxjs';
import { GeoPoint, HomeOverview } from '../entities/home.entity';

export abstract class HomeRepository {
  /** With `near`, featured teachers are the best-rated ones closest to that point. */
  abstract getOverview(near?: GeoPoint | null): Observable<HomeOverview>;
}
