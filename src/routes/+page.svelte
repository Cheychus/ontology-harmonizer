<script lang="ts">
  import { Play, Github, Menu } from "lucide-svelte";
  import { Button } from "$lib/components/ui/button";
  import OntologyNetwork from "$lib/components/application/OntologyNetwork.svelte";
  import headerLogo from "$lib/assets/eulennest.svg";
  import SectionNetworks from "$lib/components/application/SectionNetworks.svelte";
  import editorScreenshot from "$lib/assets/mapping-editor-screenshot.png";
  import ToolEntrySections from "$lib/components/application/ToolEntrySections.svelte";
  import BackgroundSection from "$lib/components/application/BackgroundSection.svelte";
  import HowItWorks from "$lib/components/application/HowItWorks.svelte";
  import { startDemo } from "$lib/services/demo/demo";

  let menuOpen = $state(false);
</script>

<svelte:head>
  <title>Ontology Harmonizer — Make ARC metadata consistent</title>
  <meta
    name="description"
    content="Link ARC metadata fields to ontology terms and reuse the mapping across compatible datasets. Try the workflow with a sample ARC."
  />
</svelte:head>

<a class="sr-only z-50 rounded-md bg-card p-3 text-primary focus:not-sr-only focus:absolute focus:top-3 focus:left-3" href="#introduction">
  Skip to content
</a>
{#snippet navigationLinks()}
  <Button
    href="#background"
    onclick={() => (menuOpen = false)}
    variant="ghost"
    size="sm"
    class="text-white hover:bg-white/10 hover:text-white focus-visible:ring-technical-mint"
  >
    Background
  </Button>
  <Button
    href="#how-it-works"
    onclick={() => (menuOpen = false)}
    variant="ghost"
    size="sm"
    class="text-white hover:bg-white/10 hover:text-white focus-visible:ring-technical-mint"
  >
    How It Works
  </Button>
  <Button
    href="https://github.com/Cheychus/ontology-harmonizer"
    target="_blank"
    rel="noopener noreferrer"
    variant="ghost"
    size="sm"
    class="text-white hover:bg-white/10 hover:text-white focus-visible:ring-technical-mint"
  >
    <Github class="size-4" /> GitHub
  </Button>
{/snippet}
{#snippet navigationActions()}
  <Button href="/select-arc" size="sm">Open tool</Button>
  <Button href="/map" variant="outline" size="sm" class="bg-white text-forest" onclick={startDemo}><Play class="size-4" />Try the demo</Button>
{/snippet}
<header class="sticky top-0 z-50 bg-forest text-white">
  <div class="mx-auto flex min-h-17 max-w-6xl items-center justify-between gap-3 px-5 py-3 sm:px-8 lg:grid lg:grid-cols-3 lg:gap-6 lg:px-10">
    <a
      class="flex items-center gap-3 text-sm font-semibold tracking-tight text-white no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-technical-mint sm:text-base"
      href="/"
      aria-label="Ontology Harmonizer home"
    >
      <img src={headerLogo} alt="" class="size-9 shrink-0 sm:size-11" width="44" height="44" />
      Ontology Harmonizer
    </a>
    <nav aria-label="Main navigation" class="hidden items-center justify-center gap-2 lg:flex">
      {@render navigationLinks()}
    </nav>
    <div role="group" aria-label="Tool actions" class="hidden items-center justify-self-end gap-3 lg:flex">
      {@render navigationActions()}
    </div>
    <details bind:open={menuOpen} class="relative lg:hidden">
      <summary
        aria-label="Main navigation"
        class="flex size-9 cursor-pointer list-none items-center justify-center rounded-md hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-technical-mint [&::-webkit-details-marker]:hidden"
      >
        <Menu class="size-5" />
      </summary>
      <nav
        aria-label="Mobile navigation"
        class="absolute right-0 top-full mt-3 flex min-w-48 flex-col gap-2 rounded-md border border-white/15 bg-forest p-3 shadow-lg"
      >
        {@render navigationLinks()}
        {@render navigationActions()}
      </nav>
    </details>
  </div>
</header>

<div class="landing-shaded relative isolate overflow-hidden">
  <div class="pointer-events-none absolute inset-0 -z-10 text-primary opacity-30"><OntologyNetwork /></div>
  <div class="mx-auto grid max-w-6xl place-items-center py-4 sm:py-6 lg:h-[70dvh] lg:[container-type:size]">
    <img
      class="hero-screenshot block object-cover object-[30%_center]"
      src={editorScreenshot}
      alt="Ontology Harmonizer mapping editor showing a source value and a proposed ontology term."
      width="1917"
      height="872"
    />
  </div>
</div>

<section id="introduction" aria-labelledby="intro-title" class="relative isolate scroll-mt-20 overflow-hidden bg-background py-10 sm:py-12">
  <SectionNetworks />
  <div class="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
    <h1 id="intro-title" class="text-3xl leading-tight font-semibold tracking-tight text-primary sm:text-4xl lg:text-5xl">Ontology Harmonizer</h1>
    <p class="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
      An ontology annotation tool for data stewards and domain experts. Use it to link metadata fields in ARCs (Annotated Research Contexts) to
      standard ontology terms and save the resulting mappings in a reusable SSSOM (Simple Standard for Sharing Ontological Mappings) file.
    </p>
    <div class="mt-6 flex flex-wrap gap-3">
      <Button href="/map" size="lg" onclick={startDemo}>Try with demo ARC</Button>
      <Button href="/select-arc" variant="outline" size="lg">Open tool</Button>
    </div>
  </div>
</section>
<BackgroundSection />
<HowItWorks />
<ToolEntrySections />

<style>
  .hero-screenshot {
    width: 100%;
    height: clamp(16rem, 58svh, 32rem);
    clip-path: var(--cut-corner-shape);
  }

  @media (min-width: 64rem) {
    .hero-screenshot {
      width: min(100%, calc(100cqh * 1917 / 872));
      height: auto;
    }
  }
</style>
