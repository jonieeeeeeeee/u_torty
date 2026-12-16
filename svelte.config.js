import adapter from '@sveltejs/adapter-vercel';
// Pre vlastný server/VPS (node build) vráť: import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
export default { preprocess: vitePreprocess(), kit: { adapter: adapter() } };
