export type TreatIconName = 'cake' | 'cookie' | 'cupcake' | 'concha';

export type Design = {
  id: string;
  icon: TreatIconName;
  title: string;
  description: string;
  image?: { src: string; alt: string };
};

// PLACEHOLDER: descriptions are placeholder copy until the owner supplies her own.
export const designs: readonly Design[] = [
  {
    id: 'custom-cakes',
    icon: 'cake',
    title: 'Custom Cakes',
    description: 'Celebration cakes built around your theme and flavors.',
  },
  {
    id: 'cookies',
    icon: 'cookie',
    title: 'Cookies',
    description: 'Decorated cookies by the dozen or as party favors.',
  },
  {
    id: 'cupcakes',
    icon: 'cupcake',
    title: 'Cupcakes',
    description: 'Swirled and piped to match the party.',
  },
  {
    id: 'stuffed-conchas',
    icon: 'concha',
    title: 'Stuffed Conchas',
    description: 'Pan dulce filled with cream and seasonal flavors.',
  },
];
