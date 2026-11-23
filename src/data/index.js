import { domesticUniversities } from './domestic';
import { intlUniversities, countryById } from './international';

// Normalised view across domestic and international universities.
export const allUniversities = [
  ...domesticUniversities.map((u) => ({
    ...u,
    region: 'domestic',
    location: `${u.city}, ${u.state}`,
    countryName: 'India',
    path: `/domestic/${u.id}`,
    living: null,
  })),
  ...intlUniversities.map((u) => ({
    ...u,
    region: 'international',
    location: `${u.city}, ${countryById[u.country].name}`,
    countryName: countryById[u.country].name,
    flag: countryById[u.country].flag,
    path: `/international/university/${u.id}`,
    type: 'International university',
    entrance: [u.tests],
  })),
];

export const uniById = Object.fromEntries(allUniversities.map((u) => [u.id, u]));

export const allPrograms = allUniversities.flatMap((u) =>
  u.programs.map((p, i) => ({ ...p, key: `${u.id}-${i}`, uni: u })),
);

export const allDisciplines = [...new Set(allPrograms.map((p) => p.discipline))].sort();

export const feeRange = (u) => {
  const fees = u.programs.map((p) => p.fee);
  return [Math.min(...fees), Math.max(...fees)];
};
