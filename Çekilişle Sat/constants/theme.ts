// Logodan alınan tasarım dili: lacivert zemin/başlık, turuncu ana aksiyon, açık mavi-gri yüzeyler.
export const colors = {
  navy: '#052655',
  navyDeep: '#031935',
  blue: '#155AB0',
  orange: '#FD7801',
  orangeDeep: '#E65F00',
  amber: '#FEA202',
  gold: '#FEBB01',
  surface: '#F4F7FC',
  white: '#FFFFFF',
  text: '#0B1F3F',
  textMuted: '#6B7A90',
  border: '#E3E9F3',
  success: '#1E9E5A',
  danger: '#E53935',
};

export const gradients = {
  brand: [colors.orange, colors.amber] as const,
  navy: [colors.navy, colors.blue] as const,
};

export const radius = { sm: 10, md: 14, lg: 20, pill: 999 };

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

export const shadow = {
  shadowColor: colors.navy,
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.08,
  shadowRadius: 14,
  elevation: 3,
};
