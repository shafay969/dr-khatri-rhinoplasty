// Gallery image pair configuration.
// Images are served from /public/gallery/
// Naming: nose-1-before.webp / nose-1-after.webp (rhinoplasty pairs)
// Add each reviewed pair explicitly below after preparing its public assets.

export interface GalleryPair {
  id: string;
  category: 'rhinoplasty' | 'full-face';
  before: string;
  after: string;
  label: string;
  aspectRatio?: string;
}

export const galleryPairs: GalleryPair[] = [
  {
    id: 'comparison-03-front',
    category: 'rhinoplasty',
    before: '/testimonials/comparison-03-view-1-before.webp',
    after: '/testimonials/comparison-03-view-1-after.webp',
    label: 'Front View',
  },
  {
    id: 'patient-2-front',
    category: 'rhinoplasty',
    before: '/testimonials/patient-2-view-1-before.webp',
    after: '/testimonials/patient-2-view-1-after.webp',
    label: 'Front View',
  },
  {
    id: 'nose-1',
    category: 'rhinoplasty',
    before: '/gallery/nose-1-before.webp',
    after: '/gallery/nose-1-after.webp',
    label: 'Primary Rhinoplasty',
  },
  {
    id: 'nose-2',
    category: 'rhinoplasty',
    before: '/gallery/nose-2-before.webp',
    after: '/gallery/nose-2-after.webp',
    label: 'Tip Refinement',
  },
  {
    id: 'nose-3',
    category: 'rhinoplasty',
    before: '/gallery/nose-3-before.webp',
    after: '/gallery/nose-3-after.webp',
    label: 'Dorsal Hump Reduction',
  },
  {
    id: 'nose-4',
    category: 'rhinoplasty',
    before: '/gallery/nose-4-before.webp',
    after: '/gallery/nose-4-after.webp',
    label: 'Revision Rhinoplasty',
  },
  {
    id: 'nose-6',
    category: 'rhinoplasty',
    before: '/gallery/nose-6-before.webp',
    after: '/gallery/nose-6-after.webp',
    label: 'Primary Rhinoplasty',
    aspectRatio: '840 / 900',
  },
  {
    id: 'testimonial-front',
    category: 'rhinoplasty',
    before: '/testimonials/abdullah-front-before-framed.webp',
    after: '/testimonials/abdullah-front-after-framed.webp',
    label: 'Front View',
  },
  {
    id: 'testimonial-profile',
    category: 'rhinoplasty',
    before: '/testimonials/abdullah-profile-before-framed.webp',
    after: '/testimonials/abdullah-profile-after-framed.webp',
    label: 'Side Profile',
  },
];

// Teaser pairs shown on the Home page (first 3)
export const teaserPairs = galleryPairs.slice(0, 3);
