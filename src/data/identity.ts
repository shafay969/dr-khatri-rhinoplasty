import { business } from './business';

export const SITE_URL = 'https://drvijaykhatri.com';
export const DOCTOR_ID = `${SITE_URL}/about#doctor`;

// Describe the individual, not a clinic owned by the doctor. Professional
// facts come only from the client-confirmed business record. No inferred
// registry identifiers, training, reviews or research are added here.
export const doctorIdentity = {
  '@type': 'Person',
  '@id': DOCTOR_ID,
  name: business.legalName,
  alternateName: business.displayName,
  url: `${SITE_URL}/about`,
  image: `${SITE_URL}${business.portrait}`,
  description: 'Dr. Vijay Kumar Khatri, known as Dr. Vijay Khatri, offers online rhinoplasty consultations in Karachi, Pakistan. He operates only at MidCiti Hospital, Karachi.',
  telephone: business.telephone,
  hasCredential: business.credentials.map((name) => ({
    '@type': 'EducationalOccupationalCredential',
    credentialCategory: 'certification',
    name,
  })),
  affiliation: {
    '@type': 'Hospital',
    name: business.hospital.name,
    address: {
      '@type': 'PostalAddress',
      addressLocality: business.hospital.addressLocality,
      addressRegion: business.hospital.addressRegion,
      addressCountry: 'PK',
    },
  },
  sameAs: [business.instagram],
};
