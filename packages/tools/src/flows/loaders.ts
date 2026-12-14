// One lazy loader per live flow, like the tools' loaders. Keys are flow slugs.
import type { ComponentType } from 'react';

type FlowModule = { default: ComponentType };
const modules = import.meta.glob<FlowModule>('./impl/*.tsx');

export const flowLoaders: Record<string, () => Promise<FlowModule>> = Object.fromEntries(
  Object.entries(modules).map(([path, load]) => [path.slice('./impl/'.length, -'.tsx'.length), load]),
);
