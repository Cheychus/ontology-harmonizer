<script lang="ts">
  import { ArrowRight, Tags, UserRoundCheck } from "lucide-svelte";

  let { identifiers }: { identifiers: { label: string; meaning: string; concept: string }[] } = $props();
</script>

<p class="mb-3 flex items-center gap-2 rounded-md border bg-card px-3 py-2 text-sm font-medium text-primary">
  <UserRoundCheck class="size-4 shrink-0" aria-hidden="true" />Terminology Lookup &amp; Expert Curation
</p>
<!-- svelte-ignore a11y_no_noninteractive_tabindex (Make the overflow region keyboard-scrollable.) -->
<div class="overflow-x-auto rounded-md border bg-card" role="region" aria-label="Example ontology mappings" tabindex="0">
<table class="w-full border-collapse text-left text-xs sm:text-sm">
  <thead class="text-muted-foreground">
    <tr class="border-b bg-muted">
      <th scope="col" class="p-2 font-medium whitespace-nowrap">Database Label</th>
      <th scope="col" class="p-2 font-medium whitespace-nowrap">Domain-specific Meaning</th>
      <th scope="col" class="p-2 font-medium whitespace-nowrap">Ontology Concept</th>
    </tr>
  </thead>
  <tbody>
    {#each identifiers as { label, meaning, concept } (label)}
      <tr class="border-b align-middle last:border-b-0">
        <td class="p-2"><code class="block w-fit rounded bg-accent px-0.5 py-1 font-mono wrap-anywhere text-primary sm:px-1">{label}</code></td>
        <td class="py-3 px-1">
          <div class="flex items-center gap-1"><ArrowRight class="size-3 shrink-0 text-primary" aria-hidden="true" /><span>{meaning}</span></div>
        </td>
        <td class="py-3 pr-2">
          <div class="flex items-center gap-1">
            <ArrowRight class="size-3 shrink-0 text-primary" aria-hidden="true" />
            <div class="min-w-0 rounded-md border border-primary/30 bg-accent p-1.5 sm:p-2">
              <Tags class="mb-1 size-3.5 text-primary" aria-hidden="true" />
              <strong class="font-medium">{concept}</strong>
              <span class="block text-xs text-muted-foreground">[Ontology ID]</span>
            </div>
          </div>
        </td>
      </tr>
    {/each}
  </tbody>
</table>
</div>
