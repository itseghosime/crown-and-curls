<script lang="ts">
  import { onMount } from 'svelte';
  import { lerp, prefersReducedMotion } from '$lib/motion';

  // A soft follower ring for fine pointers. The system cursor stays visible.
  let enabled = $state(false);
  let label = $state('');
  let ring = $state<HTMLElement>();

  onMount(() => {
    if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    enabled = true;
    let x = -100,
      y = -100,
      rx = -100,
      ry = -100,
      scale = 1,
      targetScale = 1;
    let raf = 0;

    const move = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      const target = (event.target as Element).closest?.('[data-cursor], a, button');
      label = target?.getAttribute('data-cursor') ?? '';
      targetScale = label ? 3.2 : target ? 1.7 : 1;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const leave = () => (targetScale = 0);

    function frame() {
      rx = lerp(rx, x, 0.2);
      ry = lerp(ry, y, 0.2);
      scale = lerp(scale, targetScale, 0.18);
      if (ring) ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale})`;
      const settled = Math.abs(rx - x) < 0.1 && Math.abs(ry - y) < 0.1 && Math.abs(scale - targetScale) < 0.01;
      raf = settled ? 0 : requestAnimationFrame(frame);
    }

    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  });
</script>

{#if enabled}
  <div class="cursor" class:cursor-label={label} bind:this={ring} aria-hidden="true"><span>{label}</span></div>
{/if}
