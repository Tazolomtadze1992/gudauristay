/**
 * Photo widths the site serves. Shared by next.config.ts and the resizing route in
 * src/app/photos, which refuses any other width so nobody can make it do endless work.
 */
export const thumbWidths = [96, 192, 384];
/** 1320 is the widest iPhone screen in real pixels (440 × 3). */
export const screenWidths = [640, 828, 1320, 1920];

export const photoWidths = [...thumbWidths, ...screenWidths];
