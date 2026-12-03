<script lang="ts">
  import StaffDiaryPage from '../StaffDiaryPage.svelte';
  import type { PageProps } from './$types';

  let { data, form }: PageProps = $props();
</script>

<StaffDiaryPage {data} {form} />
