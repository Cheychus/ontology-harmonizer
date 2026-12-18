<script lang="ts">
  import { ArrowRight, Play } from "lucide-svelte";
  import { Button } from "$lib/components/ui/button";
  import { startDemo } from "$lib/services/demo/demo";
  import SectionNetworks from "./SectionNetworks.svelte";
</script>

<section id="try-tool" aria-labelledby="demo-title" class="relative isolate scroll-mt-20 overflow-hidden border-t bg-background py-14 md:py-16">
  <SectionNetworks />
  <div class="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:px-8 lg:flex-row lg:items-center lg:gap-8 lg:px-10">
    <div class="max-w-xl">
      <h2 id="demo-title" class="text-2xl leading-tight tracking-tight text-forest sm:text-3xl lg:text-4xl">Try it with your research metadata.</h2>
      <p class="mt-4 leading-relaxed text-muted-foreground">
        Explore the tool with the included demo ARC or load your own data. Search for ontology terms, review the results and create a reusable SSSOM mapping.
      </p>
    </div>
    <div class="flex shrink-0 flex-wrap gap-3">
      <Button href="/map" size="lg" onclick={startDemo} title="Load the example ARC and start a new demo mapping"><Play class="size-4" />Try demo ARC</Button>
      <Button href="/select-arc" variant="outline" size="lg">Open tool<ArrowRight class="size-4" /></Button>
    </div>
  </div>
</section>

