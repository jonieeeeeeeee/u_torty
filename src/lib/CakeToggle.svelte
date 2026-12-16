<script lang="ts">
  import { onMount } from 'svelte';
  import { setCookie } from '$lib/track';

  let { labelDark, labelLight, initial = 'light' } = $props();
  let theme = $state<string>(initial);
  let pop = $state(false);

  onMount(() => { theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'; });

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    root.classList.add('tx');
    root.dataset.theme = next;
    theme = next;
    try { localStorage.setItem('theme', next); } catch {}
    setCookie('theme', next, 365);
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', next === 'dark' ? '#1C130E' : '#FFFDF9');
    pop = false;
    requestAnimationFrame(() => (pop = true));
    setTimeout(() => root.classList.remove('tx'), 600);
  }
</script>

<button type="button" class="cake-toggle" onclick={toggle} aria-label={theme === 'dark' ? labelLight : labelDark} title={theme === 'dark' ? labelLight : labelDark}>
  <svg viewBox="0 0 48 48" class="cake" class:pop aria-hidden="true">
    <ellipse cx="24" cy="42.5" rx="17" ry="2.6" class="plate" />
    <path class="sponge" d="M9 28h30v11a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" />
    <path class="frosting" d="M8 28c0-5 4-8 8-8h16c4 0 8 3 8 8 0 2-1.5 3.2-3 3.2-1.4 0-2.2-1-2.8-2.2-.5 1.8-1.5 3-3 3s-2.5-1.4-2.8-3c-.4 1.6-1.4 3-3 3s-2.6-1.6-3-3.2c-.4 1.8-1.4 3.2-3 3.2s-2.6-1.4-3-3c-.5 1.4-1.4 2.2-2.8 2.2C9.5 31.2 8 30 8 28z" />
    <circle class="s1" cx="15" cy="24.5" r="1.1" />
    <circle class="s2" cx="32" cy="24" r="1.1" />
    <circle class="s3" cx="24" cy="26" r="1.1" />
    <rect class="candle" x="22.4" y="12" width="3.2" height="8.5" rx="1" />
    <path class="wick" d="M24 12v-1.6" />
    <g class="flame"><g class="flicker">
      <path d="M24 3.5c2.2 2.6 3 4.2 3 5.6a3 3 0 0 1-6 0c0-1.4.8-3 3-5.6z" fill="#FF9F1C" />
      <path d="M24 6.8c1 1.2 1.4 2 1.4 2.7a1.4 1.4 0 0 1-2.8 0c0-.7.4-1.5 1.4-2.7z" fill="#FFE082" />
    </g></g>
    <path class="smoke" d="M24 10c-2-1.6 2-3 0-5" />
  </svg>
</button>

<style>
  .cake-toggle { display: grid; place-items: center; height: 2.75rem; width: 2.75rem; flex: none; border-radius: 9999px; border: 2px solid rgb(var(--c-line)); background: rgb(var(--c-card)); color: rgb(var(--c-choc)); cursor: pointer; }
  .cake { height: 2rem; width: 2rem; overflow: visible; }
  .cake :is(.plate, .sponge, .frosting, .candle, .wick, .smoke) { stroke: currentColor; stroke-width: 1.6; stroke-linejoin: round; stroke-linecap: round; }
  .plate { fill: currentColor; fill-opacity: .15; stroke: none !important; }
  .sponge { fill: #FFF1D0; transition: fill .45s; }
  .frosting { fill: #FFB3C6; transition: fill .45s; }
  .candle { fill: rgb(var(--c-lemon)); }
  .wick { fill: none; }
  .s1 { fill: rgb(var(--c-pistachio)); } .s2 { fill: #fff; } .s3 { fill: rgb(var(--c-lemon)); }
  .cake :is(.s1, .s2, .s3) { stroke: none; }
  .flame { transform-box: fill-box; transform-origin: 50% 100%; transition: transform .35s ease, opacity .35s ease; }
  .flicker { transform-box: fill-box; transform-origin: 50% 100%; animation: flicker 2.2s ease-in-out infinite; }
  .smoke { fill: none; opacity: 0; }

  :global(html[data-theme='dark']) .sponge { fill: #B07A52; }
  :global(html[data-theme='dark']) .frosting { fill: #5B3420; }
  :global(html[data-theme='dark']) .s2 { fill: rgb(var(--c-berry)); }
  :global(html[data-theme='dark']) .flame { transform: scale(.15); opacity: 0; }
  :global(html[data-theme='dark']) .smoke { animation: smoke 1.5s ease-out 1 forwards; }

  .pop { animation: cakepop .5s ease-out; }
  .cake-toggle:active .cake { transform: scale(.9); }

  @keyframes flicker { 0%, 100% { transform: scale(1, 1) rotate(0); } 35% { transform: scale(.94, 1.08) rotate(-3deg); } 70% { transform: scale(1.04, .95) rotate(2deg); } }
  @keyframes cakepop { 0% { transform: scale(1); } 30% { transform: scale(.82, 1.12) rotate(-6deg); } 60% { transform: scale(1.1, .93) rotate(4deg); } 100% { transform: scale(1); } }
  @keyframes smoke { 0% { opacity: 0; transform: translateY(2px); } 25% { opacity: .9; } 100% { opacity: 0; transform: translateY(-8px); } }
</style>
