export default {
  lossless: 'Lossless',
  losslessNote: 'Rewrites the file structure. Text stays selectable. Small savings.',
  balanced: 'Balanced',
  balancedNote: 'Pages become 150 DPI images. Good for scans and photos.',
  strong: 'Strong',
  strongNote: '110 DPI images. Smaller, still readable on screen.',
  extreme: 'Extreme',
  extremeNote: '72 DPI images. Smallest; text may get fuzzy.',
  grayscale: 'Convert to grayscale (even smaller)',
  imageNote: 'Note: image-based levels make text unselectable and remove links and form fields.',
  compress: 'Compress PDF',
  rewriting: 'Rewriting…',
  compressing: 'Compressing page {page} of {total}…',
  /** The name of the new file. {name} is the old one. */
  fileName: '{name}-compressed.pdf',
  alreadyLossless: 'This PDF is already well optimized at this level. Try Balanced or Strong.',
  alreadySmall: 'This PDF is already well optimized at this level. Try a stronger level, or keep the original.',
} as const;
