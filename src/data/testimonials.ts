// Preserve the existing client-provided Abdullah record and photo references.
// Demonstration testimonials have been removed. Consent records and the text's
// clinical claims still require the practice's documented review before release.

export interface TestimonialPhotoPair {
  before: string;
  after: string;
  label: string;
}

export interface Testimonial {
  id: string;
  name?: string;
  procedure: string;
  rating?: number;
  text?: string;
  format?: 'summary';
  initials?: string;
  photos?: TestimonialPhotoPair[];
}

export const testimonials: Testimonial[] = [
  {
    id: 't0',
    name: 'Abdullah',
    procedure: 'Rhinoplasty',
    rating: 5,
    text: "I'd been unhappy with my nose for years but kept putting off doing anything about it — I didn't want to end up looking 'operated on'. Dr. Khatri's consultation put that fear to rest immediately; he took the time to actually study my face before suggesting anything, and explained exactly what he'd do and why. The result matches what we talked about almost exactly. My profile feels balanced and it actually fits the rest of my face now, and breathing feels noticeably easier too. Recovery was more manageable than I'd braced myself for — I was back to my normal routine within a few weeks. Months later, I still catch myself checking the mirror longer than I need to.",
    initials: 'A',
    photos: [
      { before: '/testimonials/abdullah-front-before-framed.webp', after: '/testimonials/abdullah-front-after-framed.webp', label: 'Front View' },
      { before: '/testimonials/abdullah-profile-before-framed.webp', after: '/testimonials/abdullah-profile-after-framed.webp', label: 'Side Profile' },
    ],
  },
  {
    id: 'patient-2',
    name: 'Kainat',
    procedure: 'Rhinoplasty',
    initials: 'K',
    format: 'summary',
    text: 'Kainat was very pleased with her results. She described Dr. Vijay as professional and said he explained the process clearly, helping her understand each step.',
    photos: [
      { before: '/testimonials/patient-2-view-1-before.webp', after: '/testimonials/patient-2-view-1-after.webp', label: 'Front View' },
      { before: '/testimonials/patient-2-view-2-before.webp', after: '/testimonials/patient-2-view-2-after.webp', label: 'Side Profile' },
      { before: '/testimonials/patient-2-view-3-before.webp', after: '/testimonials/patient-2-view-3-after.webp', label: 'Three-quarter View' },
    ],
  },
  {
    id: 'comparison-03',
    procedure: 'Rhinoplasty',
    format: 'summary',
    text: 'He appreciated Dr. Vijay’s professionalism, described the procedure as comfortable, and was very happy with his results.',
    photos: [
      { before: '/testimonials/comparison-03-view-1-before.webp', after: '/testimonials/comparison-03-view-1-after.webp', label: 'Front View' },
      { before: '/testimonials/comparison-03-view-2-before.webp', after: '/testimonials/comparison-03-view-2-after.webp', label: 'Three-quarter View, Facing Right' },
      { before: '/testimonials/comparison-03-view-3-before.webp', after: '/testimonials/comparison-03-view-3-after.webp', label: 'Three-quarter View, Facing Left' },
    ],
  },
];
