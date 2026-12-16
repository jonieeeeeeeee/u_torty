<script lang="ts">
  let { kind = 0 } = $props();
</script>

<svg viewBox="0 0 48 48" class="h-12 w-12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
  {#if kind % 3 === 0}
    <!-- poschodová torta -->
    <rect x="13" y="30" width="22" height="10" rx="2.5" class="fill-lemon" />
    <rect x="17" y="21" width="14" height="9" rx="2.5" class="fill-berry" />
    <path d="M24 21v-6" /><path d="M24 11c1.4 1.8 1.8 2.7 1.8 3.4a1.8 1.8 0 0 1-3.6 0c0-.7.4-1.600 1.800-3.400z" class="fill-berry" />
    <path d="M9 41h30" />
  {:else if kind % 3 === 1}
    <!-- tartaletka -->
    <path d="M10 27h28l-3 12a2 2 0 0 1-2 1.500H15a2 2 0 0 1-2-1.500z" class="fill-lemon" />
    <path d="M10 27c0-5 6-8 14-8s14 3 14 8z" class="fill-pistachio" />
    <circle cx="19" cy="22.500" r="2.200" class="fill-berry" /><circle cx="27" cy="21.500" r="2.200" class="fill-berry" /><circle cx="32" cy="24" r="1.800" class="fill-berry" />
    <path d="M17 31v6M24 31v7M31 31v6" />
  {:else}
    <!-- sladký box s mašľou -->
    <rect x="9" y="20" width="30" height="20" rx="3" class="fill-pistachio" />
    <rect x="7" y="14" width="34" height="8" rx="2.500" class="fill-berry" />
    <path d="M24 14v26" />
    <path d="M24 14c-3-6-9-5-8-1.500s6 1.500 8 1.500zM24 14c3-6 9-5 8-1.500s-6 1.500-8 1.500z" class="fill-lemon" />
  {/if}
</svg>
