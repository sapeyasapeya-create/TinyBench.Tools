/** Every fact here matches the README's Self-host section; change both together. */
export default {
  title: 'Self-host TinyBench · TinyBench.Tools',
  description: 'Run all {n} TinyBench tools on your own server: a small container image for amd64 and arm64, with no visit counter and no outside requests.',
  heading: 'Self-host TinyBench',
  lead: 'Run the whole site on your own machine. The container image is about a 42 MB download, works on amd64 and arm64, has no visit counter, and makes no requests to other sites on its own. From version 1.2.0 it includes the Spanish and Brazilian Portuguese pages, from 1.3.0 the German ones, and from 1.4.0 the French ones.',

  start: 'Start it',
  startText: 'Then open <code>http://localhost:8080</code>. Or use <compose>the compose file</compose> from the repo:',

  apps: 'On TrueNAS or Unraid',
  appsTruenas: '<b>TrueNAS:</b> TinyBench.Tools is in the community app catalog. Go to <b>Apps</b>, then <b>Discover Apps</b>, search for <b>TinyBench</b> and press <b>Install</b>. If it isn\'t listed yet, press <b>Refresh Catalog</b> first. The app uses the default image, without the AI models. <truenas>See the app</truenas>.',
  appsUnraid: '<b>Unraid:</b> search for <b>TinyBench</b> in the <b>Apps</b> tab (Community Applications) and install it. <unraid>See the template</unraid>.',

  ai: 'AI models',
  aiText: 'The default image leaves out the AI models. An AI tool downloads its model the first time you choose to, from TinyBench\'s copy on a public model-hosting site, and keeps it in your browser. To have the container serve the smaller models itself, use <code>{image}:latest-ai</code> instead: about a 193 MB download. It covers text recognition (OCR) in 35 languages, basic transcription, background removal, upscaling, document search and more. The largest models, for translation, text to speech, writing text and a few others, still download from that site the first time you choose to use one. After that they work offline too.',

  https: 'From other devices, use HTTPS',
  httpsText: 'Browsers allow the AI tools (they save models on the device) and offline use only on <code>https://</code> or <code>localhost</code>. At a plain <code>http://</code> network address, like <code>http://192.168.1.20:8080</code>, the other tools work but the AI tools won\'t run. Put the container behind your HTTPS reverse proxy; any domain or port works.',

  updates: 'Versions and updates',
  updatesText: 'Every release is published as <code>X.Y.Z</code>, <code>X.Y</code> and <code>latest</code>, and with the AI models as <code>X.Y.Z-ai</code>, <code>X.Y-ai</code> and <code>latest-ai</code>. To update, pull the image and restart the container. To stay on one version, use its tag, like <code>{image}:1.0.0</code>, and to go back, run the tag you had before. <releases>Releases</releases> lists every version.',

  offline: 'Offline',
  offlineText: 'Once your browser has loaded it over HTTPS or <code>localhost</code>, the tools keep working with no internet, just like on tinybench.tools.',

  build: 'Build it yourself',
  buildModels: 'Add <code>--build-arg MODELS=1</code> to include the AI models.',
  license: 'The <repo>code</repo> is public under the Functional Source License (FSL-1.1-ALv2), and each release becomes Apache-2.0 two years after it ships. <credits>Credits</credits> lists the software and models it includes.',
} as const;
