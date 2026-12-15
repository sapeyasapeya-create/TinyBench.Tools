// scripts/tools-index.mjs
declare module 'virtual:tools-index' {
  const index: {
    tools: { slug: string; name: string; category: import('@pshetye/tools/registry').CategoryId }[];
    categories: { id: import('@pshetye/tools/registry').CategoryId; name: string }[];
    flows: { slug: string; name: string; status: 'live' | 'planned'; steps: string[] }[];
  };
  export default index;
}
