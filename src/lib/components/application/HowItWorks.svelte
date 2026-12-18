<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import SectionNetworks from "./SectionNetworks.svelte";
  import selectArcImage from "$lib/assets/step-1.png";
  import filterTermsImage from "$lib/assets/step-2.png";
  import configureMappingImage from "$lib/assets/step-3.png";
  import mapTermsImage from "$lib/assets/step-4.png";
  import applyMappingImage from "$lib/assets/step-5.png";

  const steps = [
    {
      title: "Load an ARC",
      description:
        "In the first step, you can upload a local ARC-RO-Crate JSON file or connect to your DataHUB account. Once connected, you can choose any ARC you have access to. You can also try the demo ARC without an account. It skips the next two steps so you can start mapping terms right away.",
      image: selectArcImage,
      imageWidth: 1003,
      crop: { x: 0, y: 0, width: 1003, height: 262 },
      alt: "ARC selection screen with options to upload a local file or connect to DataHUB.",
    },
    {
      title: "Choose what to map",
      description:
        "In the second step, you can filter the names, values and units found in the ARC. Some of the extracted data may not need an ontology annotation. For example, you can deselect raw numbers here or skip them later during mapping.",
      image: filterTermsImage,
      imageWidth: 1000,
      crop: { x: 16, y: 377, width: 800, height: 221 },
      alt: "Filter Terms table with checkboxes for property names, units and values.",
    },
    {
      title: "Set up your mapping",
      description:
        "In this step, you can configure the SSSOM mapping metadata. For example, you can specify the contributors, set a license or add a title. If you already have a mapping file, you can import it here. You can also review existing ontology mappings.",
      image: configureMappingImage,
      imageWidth: 987,
      crop: { x: 14, y: 14, width: 960, height: 515 },
      alt: "Configure Mapping screen showing import, contributors and mapping metadata.",
    },
    {
      title: "Assign ontology terms",
      description:
        "Once the setup is complete, you can start looking for ontology terms. Automatic search is enabled by default. If you don't find the ontology term you're looking for, try a different search term. In most cases, you can map the extracted terms directly, though some mappings may need extra details.",
      image: mapTermsImage,
      imageWidth: 1885,
      crop: { x: 261, y: 56, width: 960, height: 274 },
      alt: "Mapping editor comparing an ARC source label with an ontology search result.",
    },
    {
      title: "Review and apply the mapping",
      description:
        "Once you've finished mapping, you can review the changes in the last step. The main output is the SSSOM mapping, which you can download here for reuse. If you selected an ARC from your DataHUB account, you can create a commit and a merge request to update the ARC repository.",
      image: applyMappingImage,
      imageWidth: 986,
      crop: { x: 14, y: 86, width: 960, height: 371 },
      alt: "Apply Changes screen with a SSSOM download and a table of updates to the ARC.",
    },
  ];

  let activeIndex = $state(0);
  let activeStep = $derived(steps[activeIndex]);
  let crop = $derived(activeStep.crop);
</script>

<section id="how-it-works" aria-labelledby="workflow-title" class="landing-shaded relative isolate scroll-mt-20 overflow-hidden py-8 text-forest sm:py-10">
  <SectionNetworks />
  <div class="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
    <header class="mb-5 max-w-3xl">
      <h2 id="workflow-title" class="text-3xl leading-tight tracking-tight sm:text-4xl lg:text-5xl">How It Works</h2>
      <p class="mt-3 leading-relaxed text-muted-foreground">
        The Ontology Harmonizer guides users through a five-step workflow, from importing research data to creating and applying reusable ontology
        mappings.
      </p>
    </header>

    <div class="rounded-lg border bg-card p-3 sm:p-4">
      <div id="workflow-slide" class="grid items-start gap-3 sm:gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-6">
        <div class="grid min-w-0">
          {#each steps as step, index (step.title)}
            <div class={["col-start-1 row-start-1", index !== activeIndex && "invisible"]} aria-hidden={index !== activeIndex}>
              <h3 class="text-2xl leading-tight tracking-tight">{step.title}</h3>
              <p class="mt-2 leading-relaxed text-muted-foreground">{step.description}</p>
            </div>
          {/each}
        </div>
        <div class="min-w-0">
          <div
            class="relative grid h-[clamp(9rem,34svh,18rem)] place-items-center overflow-hidden bg-white p-2 [clip-path:var(--cut-corner-shape)] [container-type:size] before:pointer-events-none before:absolute before:inset-y-0 before:left-0 before:z-10 before:w-1 before:bg-forest after:pointer-events-none after:absolute after:inset-0 after:z-10 after:bg-[linear-gradient(90deg,transparent_4px,var(--border)_4px)] after:[clip-path:var(--cut-corner-outline)] sm:h-[clamp(10rem,44svh,24rem)]"
          >
            <div
              class="relative overflow-hidden"
              style:width={`min(100cqw, calc(100cqh * ${crop.width} / ${crop.height}))`}
              style:aspect-ratio={`${crop.width} / ${crop.height}`}
            >
              <img
                class="absolute h-auto max-w-none"
                src={activeStep.image}
                alt={activeStep.alt}
                style:width={`${(activeStep.imageWidth / crop.width) * 100}%`}
                style:left={`${(-crop.x / crop.width) * 100}%`}
                style:top={`${(-crop.y / crop.height) * 100}%`}
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="mt-3 grid grid-cols-2 items-center gap-2 border-t pt-3 sm:grid-cols-[1fr_auto_1fr]">
        <Button
          class="col-start-1 row-start-2 justify-self-start sm:row-start-1"
          size="sm"
          variant="outline"
          disabled={activeIndex === 0}
          aria-controls="workflow-slide"
          onclick={() => (activeIndex -= 1)}>Previous</Button
        >
        <div
          class="col-span-2 col-start-1 row-start-1 flex justify-center gap-2 sm:col-span-1 sm:col-start-2"
          role="group"
          aria-label="Workflow steps"
        >
          {#each steps as step, index (step.title)}
            <Button
              size="icon-sm"
              variant={index === activeIndex ? "default" : "outline"}
              class="rounded-full tabular-nums"
              aria-label={`Step ${index + 1}: ${step.title}`}
              aria-current={index === activeIndex ? "step" : undefined}
              aria-controls="workflow-slide"
              onclick={() => (activeIndex = index)}>{index + 1}</Button
            >
          {/each}
        </div>
        <Button
          class="col-start-2 row-start-2 justify-self-end sm:col-start-3 sm:row-start-1"
          size="sm"
          variant="outline"
          disabled={activeIndex === steps.length - 1}
          aria-controls="workflow-slide"
          onclick={() => (activeIndex += 1)}>Next</Button
        >
      </div>
      <p class="sr-only" aria-live="polite">Step {activeIndex + 1} of {steps.length}. {activeStep.title}</p>
    </div>
  </div>
</section>
