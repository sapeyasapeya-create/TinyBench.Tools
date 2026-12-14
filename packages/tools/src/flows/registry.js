// Flows: ready-made chains of offline tools, in their own section (not counted as tools).
// Plain JS like the tool registry, so Node build scripts and tests can import it.
// `status: 'live'` flows have a page and a component in ./impl/<slug>.tsx; 'planned' ones are
// listed as coming soon, with the issue that tracks them.

const privacyFaq = {
  q: 'Is my data uploaded anywhere?',
  a: 'No. Every step runs in your browser, on your device. Your files are never uploaded, and the flow works offline once the page has loaded.',
};

/** @type {import('./registry').FlowMeta[]} */
export const flows = [
  {
    slug: 'image-flows',
    name: 'Image Flows',
    status: 'live',
    kind: 'images',
    summary: 'Chain resize, convert, compress, watermark and photo-detail steps, then run them on many photos at once.',
    description: 'Build a reusable image workflow on your device: resize, convert to WebP, JPEG or PNG, compress, add a watermark and remove photo details, in any order. Run it on a batch, download a ZIP, and save or share the recipe.',
    keywords: ['batch image processing', 'image workflow', 'photo workflow', 'bulk resize', 'batch convert to webp', 'batch watermark', 'remove exif batch', 'image pipeline', 'recipe'],
    steps: ['Resize', 'Convert format', 'Compress', 'Add watermark', 'Remove photo details'],
    howTo: ['Pick a starter flow or add steps, and put them in order by dragging or with the arrow buttons.', 'Drop your photos and press Run.', 'Download the results as a ZIP, and save, export or share the flow to use again.'],
    faq: [
      privacyFaq,
      { q: 'Is the recipe in a share link sent anywhere?', a: 'No. The recipe is stored after the # in the link, which browsers never send to a server. Opening the link only loads the steps; nothing runs until you drop photos.' },
      { q: 'What happens to the photo details (EXIF)?', a: 'Without a “Remove photo details” step, camera details are copied to the results, with the orientation fixed and no thumbnail. That step removes all details, or only the location.' },
    ],
  },
  {
    slug: 'pdf-flows',
    name: 'PDF Flows',
    status: 'planned',
    kind: 'pdf',
    summary: 'Chain PDF steps such as merge, compress, page numbers, watermark and protect, and run them on many files.',
    steps: ['Merge', 'Compress', 'Page numbers', 'Watermark', 'Protect'],
    issue: 54,
  },
  {
    slug: 'make-your-own',
    name: 'Make your own flow',
    status: 'planned',
    kind: 'any',
    summary: 'Combine any offline tools into your own recipe, saved on your device. Works in self-hosted copies too.',
    steps: ['Any offline tool'],
    issue: 53,
  },
];

export const flowBySlug = new Map(flows.map((f) => [f.slug, f]));
export const liveFlows = flows.filter((f) => f.status === 'live');
