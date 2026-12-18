import { domesticUniversities } from './domestic';
import { intlUniversities, countryById } from './international';

export const slugify = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// Study streams used to organise domestic (and finder) content.
export const streams = [
  { id: 'engineering', name: 'Engineering & Technology', icon: '⚙️', disciplines: ['Engineering', 'Computer Applications', 'Data Science', 'Computer Science'], exams: ['JEE Main / Advanced', 'TNEA', 'BITSAT', 'VITEEE', 'GATE (PG)'], text: 'B.E./B.Tech, integrated programmes, M.Tech and MCA at leading technical institutes.' },
  { id: 'medical', name: 'Medical & Allied Health Sciences', icon: '🩺', disciplines: ['Medicine', 'Health Sciences', 'Life Sciences'], exams: ['NEET-UG', 'NEET-PG', 'University entrance tests'], text: 'MBBS, BDS, nursing, pharmacy, physiotherapy, biotechnology and public health.' },
  { id: 'arts-science', name: 'Arts & Science', icon: '📚', disciplines: ['Sciences', 'Humanities', 'Liberal Arts', 'Economics'], exams: ['CUET-UG / PG', 'University entrance & interview'], text: 'B.A., B.Sc., liberal arts, economics, psychology and pure sciences.' },
  { id: 'commerce', name: 'Commerce & Management', icon: '📈', disciplines: ['Commerce', 'Management'], exams: ['CUET', 'SET', 'CAT / XAT / SNAP / MAT (MBA)'], text: 'B.Com, BBA, MBA and PGDM with specialisations in finance, marketing and analytics.' },
  { id: 'law', name: 'Law', icon: '⚖️', disciplines: ['Law'], exams: ['CLAT', 'SLAT', 'AILET', 'CUET (LL.B)'], text: 'Five-year integrated B.A./BBA LL.B and three-year LL.B programmes.' },
  { id: 'other', name: 'Other Professional Programmes', icon: '🎨', disciplines: ['Architecture', 'Media'], exams: ['NATA / JEE Paper 2', 'University entrance tests'], text: 'Architecture, design, media and mass communication and more.' },
];
export const streamById = Object.fromEntries(streams.map((s) => [s.id, s]));
export const streamOf = (discipline) => streams.find((s) => s.disciplines.includes(discipline))?.id || 'other';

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

// Every programme gets a stable key and its own page at /course/<key>.
export const allPrograms = allUniversities.flatMap((u) =>
  u.programs.map((p) => {
    const key = `${u.id}--${slugify(p.name)}`;
    return { ...p, key, path: `/course/${key}`, stream: streamOf(p.discipline), uni: u };
  }),
);
export const programByKey = Object.fromEntries(allPrograms.map((p) => [p.key, p]));

export const allDisciplines = [...new Set(allPrograms.map((p) => p.discipline))].sort();

export const feeRange = (u) => {
  const fees = u.programs.map((p) => p.fee);
  return [Math.min(...fees), Math.max(...fees)];
};

export const EDUCATION_LEVELS = ['Class 10', 'Class 11', 'Class 12 (studying)', 'Class 12 (completed)', 'Diploma', 'Undergraduate (studying)', 'Undergraduate (completed)', 'Postgraduate', 'Working professional'];
