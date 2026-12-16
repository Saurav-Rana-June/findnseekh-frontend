import { formatDistance, TeacherCardDto, toTeacherCardEntity } from './teacher.dto';

const baseDto: TeacherCardDto = {
  id: 1,
  user_id: 7,
  name: 'Asha Rawat',
  specialty: 'Guitar',
  category: 'Music',
  category_id: 'music',
  rating: 4.9,
  reviews_count: 10,
  experience_years: 4,
  city: 'Dehradun',
  state: 'Uttarakhand',
  location: 'Dehradun, Uttarakhand',
  teaching_mode: 'both',
  hourly_rate: '500.00',
  currency: 'INR',
  price_unit: 'hour',
  skills: ['Guitar Class'],
  avatar: null,
  is_verified: false,
  is_new: false,
  bio: null,
};

describe('formatDistance', () => {
  it('shows metres under 1 km, rounded to 10 m', () => {
    expect(formatDistance(0.1)).toBe('100 m');
    expect(formatDistance(0.004)).toBe('10 m');
  });

  it('shows one decimal under 10 km and whole km above', () => {
    expect(formatDistance(1.234)).toBe('1.2 km');
    expect(formatDistance(12.6)).toBe('13 km');
  });
});

describe('toTeacherCardEntity distance', () => {
  it('prefixes the location with the distance on near-me results', () => {
    const teacher = toTeacherCardEntity({ ...baseDto, distance_km: 0.1 });
    expect(teacher.distanceKm).toBe(0.1);
    expect(teacher.location).toBe('100 m away · Dehradun, Uttarakhand');
  });

  it('leaves the location alone without a distance', () => {
    const teacher = toTeacherCardEntity({ ...baseDto, distance_km: null });
    expect(teacher.distanceKm).toBeUndefined();
    expect(teacher.location).toBe('Dehradun, Uttarakhand');
  });
});

describe('toTeacherCardEntity avatar', () => {
  const names = ['Saurav Rana', 'Abhay Karanth', 'Spoorthi Pai', 'Asha Rawat', 'Kavya Nair', 'Arjun Rao'];

  it('gives teachers who set "male" a male avatar', () => {
    for (const name of names) {
      const { avatar } = toTeacherCardEntity({ ...baseDto, name, gender: 'male' });
      expect(['short', 'curly']).toContain(avatar.hairStyle);
    }
  });

  it('gives teachers who set "female" a female avatar', () => {
    for (const name of names) {
      const { avatar } = toTeacherCardEntity({ ...baseDto, name, gender: 'female' });
      expect(['long', 'bun']).toContain(avatar.hairStyle);
    }
  });

  it('keeps the same avatar for the same teacher', () => {
    const a = toTeacherCardEntity({ ...baseDto, name: 'Saurav Rana', gender: 'male' }).avatar;
    const b = toTeacherCardEntity({ ...baseDto, name: 'Saurav Rana', gender: 'male' }, 5).avatar;
    expect(a).toEqual(b);
  });
});
