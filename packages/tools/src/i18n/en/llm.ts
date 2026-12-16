/** Choosing a language model, shared by the AI text tools (src/components/LlmEngine.tsx). */
export default {
  model: 'Model',
  small: 'Small (faster, rougher)',
  better: 'Better (needs a good GPU)',
  smallNote: 'A small language model that runs on this device: quick, but it follows instructions loosely and can get details wrong. Works without a GPU (slowly). Downloaded once and shared with the other AI text tools.',
  betterNote: 'A larger model that writes better. Needs WebGPU with 16-bit support, as recent Macs and desktop GPUs have. Downloaded once and shared with the other AI text tools.',
  setUp: 'Set up a provider (your own key, or a local server) in <link>AI Chat</link>, then come back.',
  provider: 'Provider (set up in AI Chat)',
  /** {what} comes from the tool, like "your text". */
  sends: 'Sends {what} to <b>{host}</b>, straight from your browser. Nothing else is sent.',
  /** A warning: never make it sound safer than the English. */
  providerReads: 'Your AI provider can read everything you send it, and may keep it or use it to train AI. Check its privacy terms first, and leave out anything you don’t want it to see. TinyBench never receives any of it.',
  localReads: 'This AI server runs on your own device. If it passes your text on to another service, that service can read it. TinyBench never receives any of it.',
  /** In the file box, when the user's own provider is chosen. */
  dropProvider: 'Adding a file sends nothing. Text from it goes to your AI provider only when you ask for a result.',
  addKey: 'Add this provider’s key in <link>AI Chat</link> first.',
  chooseFirst: 'Choose a provider first.',
  doneHere: { one: '{n} word or piece in {seconds} s, on this device', other: '{n} words and pieces in {seconds} s, on this device' },
  doneBy: 'By {provider}',
} as const;
