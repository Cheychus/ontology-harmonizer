<script lang="ts">
  import { ArrowDown, ArrowRight, Database, FileSpreadsheet, Share2, Workflow } from "lucide-svelte";
  import ArcExampleCards from "./ArcExampleCards.svelte";
  import MappingExample from "./MappingExample.svelte";
  import SectionNetworks from "./SectionNetworks.svelte";

  const identifiers = [
    { label: "ACCENAME", meaning: "Accession name", concept: "Ontology Concept A" },
    { label: "ORIGCTY", meaning: "Country of origin", concept: "Ontology Concept B" },
  ];
</script>

{#snippet arcBranches()}
  <div class="relative grid grid-cols-3 justify-items-center gap-2 pt-3 text-primary before:absolute before:inset-x-[calc((100%-1rem)/6)] before:top-3 before:border-t before:border-primary sm:gap-3 sm:before:inset-x-[calc((100%-1.5rem)/6)]" aria-hidden="true">
    {#each [1, 2, 3] as branch (branch)}
      <svg class={branch === 2 ? "-mt-3 h-8 w-4" : "h-5 w-4"} viewBox={branch === 2 ? "0 -12 16 32" : "0 0 16 20"} fill="none" stroke="currentColor" stroke-linejoin="round">
        <path d={branch === 2 ? "M8 -12v30m-4-4 4 4 4-4" : "M8 0v18m-4-4 4 4 4-4"} />
      </svg>
    {/each}
  </div>
{/snippet}

<section id="background" aria-labelledby="background-title" class="relative isolate scroll-mt-20 overflow-hidden bg-card py-16 text-forest [--network-surface:var(--card)] md:py-20">
  <SectionNetworks />

  <div class="relative mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
    <header class="mb-8 sm:mb-12">
      <h2 id="background-title" class="text-4xl leading-none tracking-tight sm:text-5xl lg:text-6xl">Background</h2>
      <p class="mt-5 text-lg leading-relaxed text-muted-foreground">
        The development of the Ontology Harmonizer was motivated by a use case within
        <a href="https://doi.org/10.1515/jib-2024-0027">FAIRagro</a>, which aims to develop a middleware for integrating agricultural research data and
        improving its FAIRness.
      </p>
      <p class="mt-4 text-lg leading-relaxed text-muted-foreground">
        The <a href="https://www.go-fair.org/fair-principles/">FAIR principles</a> aim to make research data Findable, Accessible, Interoperable and
        Reusable. One important aspect of interoperability is the use of standardized terminology to describe research data.
      </p>
      <p class="mt-4 text-lg leading-relaxed text-muted-foreground">
        This use case formed the basis of a bachelor's thesis in which the Ontology Harmonizer was developed as a functional prototype to support
        semantic harmonization.
      </p>
    </header>

    <article class="grid items-start gap-8 border-t py-8 sm:py-10 lg:grid-cols-2 lg:gap-x-12">
      <div class="min-w-0">
        <h3 class="text-2xl leading-tight tracking-tight">From Databases to ARCs</h3>
        <p class="mt-4 leading-relaxed text-muted-foreground">
          As a first step, datasets from existing research databases are converted into Annotated Research Contexts
          (<a href="https://www.nfdi4plants.org/articles/arc/">ARCs</a>). An ARC provides a standardized structure for organizing research data,
          metadata and computational workflows, while supporting the annotation of metadata with ontology terms.
        </p>
        <p class="mt-4 leading-relaxed text-muted-foreground">
          The converted ARCs often contain database-specific metadata labels, such as abbreviations or domain-specific terminology. Since hundreds
          or even thousands of datasets may originate from a single database, the same labels can occur across many individual ARCs.
        </p>
        <p class="mt-4 leading-relaxed text-muted-foreground">
          Rather than annotating these labels individually in every ARC, a scalable approach is needed.
        </p>
      </div>
      <figure class="w-full min-w-0 rounded-lg border bg-background p-3 sm:p-5">
        <div class="pr-4 sm:pr-5">
          <div class="mx-auto flex w-fit items-center gap-3 rounded-lg border bg-card px-4 py-3 text-sm font-semibold">
            <span class="grid size-10 place-items-center rounded-md bg-accent text-primary">
              <Database class="size-5" aria-hidden="true" />
            </span>
            <span>Research Database</span>
          </div>
          <p class="mt-2 text-center text-sm text-muted-foreground">Dataset Conversion</p>
          {@render arcBranches()}
          <div class="relative">
            <ArcExampleCards {identifiers} />
            <span class="absolute top-1/2 -right-4 -translate-y-1/2 text-sm font-semibold text-muted-foreground sm:-right-5" aria-hidden="true">…</span>
            <span class="sr-only">More ARCs</span>
          </div>
        </div>
        <figcaption class="mt-4 border-t pt-3 text-xs leading-relaxed text-muted-foreground italic">
          Datasets originating from the same research database may contain identical metadata labels across multiple ARCs.
        </figcaption>
      </figure>
    </article>

    <article class="grid items-start gap-8 border-t py-8 sm:py-10 lg:grid-cols-2 lg:gap-x-12">
      <div class="min-w-0 lg:col-start-2 lg:row-start-1">
        <h3 class="text-2xl leading-tight tracking-tight">Ontology Annotation</h3>
        <p class="mt-4 leading-relaxed text-muted-foreground">
          Database-specific labels such as <code>ACCENAME</code> and <code>ORIGCTY</code> are not standardized terms. While domain experts may know
          that these abbreviations refer to <em>Accession name</em> and <em>Country of origin</em>, their meaning is not necessarily clear to other
          researchers or software systems.
        </p>
        <p class="mt-4 leading-relaxed text-muted-foreground">
          By linking these labels to standardized ontology terms, their meaning can be made explicit and machine-readable.
        </p>
        <p class="mt-4 leading-relaxed text-muted-foreground">
          Existing terminology services, such as the <a href="https://terminology.tib.eu/ts">TIB Terminology Service</a>, the
          <a href="https://www.ebi.ac.uk/ols4/">Ontology Lookup Service (OLS)</a> or the
          <a href="https://ts4nfdi.github.io/api-gateway/">TS4NFDI Terminology Service</a>, can be used to find suitable ontology terms.
        </p>
        <p class="mt-4 leading-relaxed text-muted-foreground">
          The resulting mappings can be stored using the Simple Standard for Sharing Ontological Mappings
          (<a href="https://mapping-commons.github.io/sssom/dev/">SSSOM</a>).
        </p>
      </div>
      <figure class="w-full min-w-0 rounded-lg border bg-background p-3 sm:p-5 lg:col-start-1 lg:row-start-1">
        <MappingExample {identifiers} />
        <figcaption class="mt-4 border-t pt-3 text-xs leading-relaxed text-muted-foreground italic">
          Database-specific metadata labels are linked to standardized ontology concepts, making their meaning explicit and machine-readable.
        </figcaption>
      </figure>
    </article>

    <article class="grid items-start gap-8 border-t py-8 sm:py-10 lg:grid-cols-2 lg:gap-x-12">
      <div class="min-w-0">
        <h3 class="text-2xl leading-tight tracking-tight">Reusable Mappings</h3>
        <p class="mt-4 leading-relaxed text-muted-foreground">
          The primary output of the Ontology Harmonizer is a reusable mapping between database-specific metadata labels and standardized ontology
          terms. Ideally, this mapping covers all relevant labels used within a particular database.
        </p>
        <p class="mt-4 leading-relaxed text-muted-foreground">
          The SSSOM format allows additional information about individual mapping decisions to be recorded, including their justification, authorship
          and potential expert reviews.
        </p>
        <p class="mt-4 leading-relaxed text-muted-foreground">
          Once created, the same mapping can be applied to multiple ARCs originating from the database. The Ontology Harmonizer already supports the
          application of mappings to individual ARCs.
        </p>
        <p class="mt-4 leading-relaxed text-muted-foreground">
          For large-scale production environments, mappings are intended to be integrated into automated workflows, such as CI/CD pipelines, while
          the Ontology Harmonizer remains the tool for creating and maintaining these mappings.
        </p>
      </div>
      <figure class="w-full min-w-0 rounded-lg border bg-background p-3 sm:p-5">
        <p class="mx-auto flex w-fit items-center gap-2 rounded-md bg-forest px-4 py-2 text-sm font-semibold text-white">
          <Share2 class="size-4 text-technical-mint" aria-hidden="true" />Ontology Harmonizer
        </p>
        <p class="my-2 flex items-center justify-center gap-1 text-xs text-muted-foreground">
          <ArrowDown class="size-4 text-primary" aria-hidden="true" />Create &amp; Curate
        </p>
        <div class="overflow-hidden rounded-lg border border-primary/40 bg-card">
          <p class="flex items-center gap-2 bg-accent px-3 py-3 text-sm font-semibold sm:px-4">
            <FileSpreadsheet class="size-5 shrink-0 text-primary" aria-hidden="true" />Reusable SSSOM Mapping
          </p>
          {#each identifiers as { label, concept } (label)}
            <p class="flex flex-wrap items-center gap-2 border-t px-3 py-2 text-sm sm:px-4">
              <code class="rounded bg-accent px-1.5 py-0.5 font-mono text-xs text-primary">{label}</code>
              <ArrowRight class="size-3 text-primary" aria-hidden="true" /><span class="font-medium">{concept}</span>
            </p>
          {/each}
        </div>
        <ArrowDown class="mx-auto my-2 size-4 text-primary" aria-hidden="true" />
        <div class="flex items-center justify-center gap-3 rounded-md border border-dashed border-primary/40 bg-card p-3">
          <Workflow class="size-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <p class="text-sm font-medium">Automated Workflow</p>
            <p class="text-xs text-muted-foreground">e.g. CI/CD Pipeline · Planned Integration</p>
          </div>
        </div>
        <p class="text-center text-sm font-medium text-primary">Harmonized ARCs</p>
        {@render arcBranches()}
        <ArcExampleCards {identifiers} annotated />
        <figcaption class="mt-4 border-t pt-3 text-xs leading-relaxed text-muted-foreground italic">
          A single curated mapping can be reused to harmonize multiple ARCs through automated workflows.
        </figcaption>
      </figure>
    </article>
  </div>
</section>
