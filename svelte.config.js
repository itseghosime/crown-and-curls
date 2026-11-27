import node from '@sveltejs/adapter-node';
import vercel from '@sveltejs/adapter-vercel';

/** @type {import('@sveltejs/kit').Config} */
export default {
  compilerOptions: {
    // Runes mode for every project file (Svelte 5), as in the current `sv create` template.
    runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
  },
  kit: { adapter: process.env.VERCEL === '1' ? vercel({ runtime: 'nodejs24.x', maxDuration: 60 }) : node() }
};
