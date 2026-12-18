<script lang="ts">
  import { Check, FileJson } from "lucide-svelte";

  let { identifiers, annotated = false }: {
    identifiers: { label: string; concept: string }[];
    annotated?: boolean;
  } = $props();

  const arcs = ["ARC 1", "ARC 2", "ARC 3"];
</script>

<div class="grid grid-cols-3 gap-2 sm:gap-3">
  {#each arcs as arc (arc)}
    <div class={[
      "overflow-hidden rounded-md border bg-card",
      annotated ? "border-primary/40" : "border-border",
    ]}>
      <div class={["flex items-center gap-1 border-b px-1.5 py-2 text-xs sm:gap-2 sm:px-3", annotated ? "bg-accent" : "bg-muted"]}>
        <FileJson class="size-3.5 shrink-0 text-primary" aria-hidden="true" />
        <strong>{arc}</strong>
      </div>
      {#each identifiers as { label, concept } (label)}
        <div class="border-b px-1.5 py-2 last:border-b-0 sm:px-3">
          <code class="block w-fit rounded bg-accent px-0.5 font-mono text-xs wrap-anywhere text-primary sm:px-1">{label}</code>
          {#if annotated}
            <span class="mt-1 flex items-start gap-1 text-xs wrap-anywhere text-muted-foreground">
              <Check class="mt-0.5 size-3 shrink-0 text-primary" aria-hidden="true" /><span class="min-w-0">{concept}</span>
            </span>
          {/if}
        </div>
      {/each}
    </div>
  {/each}
</div>
