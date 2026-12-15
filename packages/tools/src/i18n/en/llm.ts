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
  addKey: 'Add this provider’s key in <link>AI Chat</link> first.',
  chooseFirst: 'Choose a provider first.',
  doneHere: { one: '{n} word or piece in {seconds} s, on this device', other: '{n} words and pieces in {seconds} s, on this device' },
  doneBy: 'By {provider}',
} as const;
