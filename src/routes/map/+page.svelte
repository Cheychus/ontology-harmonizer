<script lang="ts">
    import FocusCard from "$lib/components/mapping/FocusCard.svelte";
    import WorkflowFooter from "$lib/components/application/WorkflowFooter.svelte";
    import Button from "$lib/components/ui/button/button.svelte";
    import { arcStore, type DerivedOntology } from "$lib/stores/arcs/ArcStore.svelte";
    import { mappingStore } from "$lib/stores/mapping/MappingStore.svelte";
    import { CircleCheck, Download, PanelLeftClose, PanelLeftOpen, Play } from "lucide-svelte";
    import { fade } from "svelte/transition";
    import { startDemo } from "$lib/services/demo/demo";
    import { exportMapping } from "$lib/services/sssom/serializeSssomTsv";

    let progress = $derived(
            arcStore.ontologyCandidates.size
                ? ((mappingStore.mappedOntologies.length + mappingStore.skipped.length) / arcStore.ontologyCandidates.size) * 100
                : 0,
        ),
        done = $derived(mappingStore.mappedOntologies.length),
        total = $derived(arcStore.ontologyCandidates.size - mappingStore.skipped.length);

    let queue = $derived(mappingStore.queue);
    let currentOntology: DerivedOntology | null = $derived(mappingStore.current);
    let keyboardMode = $state(true);
    let sidebarOpen = $state(true);
    let sidebarView = $state<"queue" | "skipped">("queue");
    let footerHeight = $state(60);

</script>

{#snippet mappingFooter()}
    <WorkflowFooter backHref="/mapping" backLabel="Back to configuration" bind:height={footerHeight} reserveSpace={false}>
        {#snippet status()}
            <div class="mx-auto flex w-full max-w-xl flex-col gap-1">
                <p class="text-xs text-muted-foreground">{done} of {total} mapped · {mappingStore.skipped.length} skipped</p>
                <div
                    class="h-2 overflow-hidden rounded-full bg-gray-200"
                    role="progressbar"
                    aria-label="Mapping progress"
                    aria-valuenow={Math.round(progress)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <div class="h-full bg-primary transition-all duration-150 motion-reduce:transition-none" style="width: {progress}%"></div>
                </div>
            </div>
        {/snippet}
        {#snippet actions()}
            <Button href="/apply">Review changes</Button>
        {/snippet}
    </WorkflowFooter>
{/snippet}

{#if !arcStore.initialised}
    <section class="flex w-full max-w-5xl flex-col gap-6 self-start">
        <h2>Map ontology values</h2>
        <div class="flex flex-col items-start gap-4 rounded-lg border border-t-4 border-t-forest bg-card p-4 shadow-sm">
            <div>
                <h3>Select an ARC to start mapping</h3>
                <p class="text-sm text-muted-foreground">Load an ARC to see its metadata fields and assign ontology terms.</p>
            </div>
            {#if mappingStore.hasMappingSet}
                <p class="text-sm text-muted-foreground">Your mapping is ready. Select an ARC to use it.</p>
            {/if}
            <div class="flex flex-wrap gap-2">
                <Button href="/select-arc">Select ARC</Button>
                <Button variant="outline" onclick={startDemo}><Play class="size-3.5 text-primary" />Try demo ARC</Button>
            </div>
        </div>
    </section>
{:else if !mappingStore.hasMappingSet}
    <section class="flex w-full max-w-5xl flex-col gap-6 self-start">
        <h2>Map ontology values</h2>
        <div class="flex flex-col items-start gap-4 rounded-lg border border-t-4 border-t-forest bg-card p-4 shadow-sm">
            <div>
                <h3>Configure a mapping to continue</h3>
                <p class="text-sm text-muted-foreground">Your ARC is loaded. Create or import a mapping before assigning ontology terms.</p>
            </div>
            <Button href="/mapping">Configure mapping</Button>
        </div>
    </section>
{:else}
    <div
        class="min-h-0 w-full flex-1 flex flex-col gap-2"
        style:--footer-height={`${footerHeight}px`}
    >
        <div class="focus-container flex flex-col gap-3 lg:flex-row lg:items-stretch">
            <aside aria-label="Mapping queue" class={`flex min-w-0 shrink-0 flex-col rounded-md border border-t-4 border-t-forest bg-card lg:min-h-0 ${sidebarOpen ? "lg:w-64" : "lg:w-auto"}`}>
                <div class="flex items-center justify-between gap-2 p-3">
                    {#if sidebarOpen}<h3 class="text-sm font-semibold">Terms</h3>{/if}
                    <Button variant="ghost" size="icon-sm" aria-label={sidebarOpen ? "Collapse terms panel" : "Expand terms panel"} aria-expanded={sidebarOpen} aria-controls="mapping-terms-panel" onclick={() => (sidebarOpen = !sidebarOpen)}>
                        {#if sidebarOpen}<PanelLeftClose class="size-4 text-primary" />{:else}<PanelLeftOpen class="size-4 text-primary" />{/if}
                    </Button>
                </div>
                <div id="mapping-terms-panel" hidden={!sidebarOpen} class="min-h-0 flex-col border-t p-3 lg:flex-1" class:flex={sidebarOpen}>
                        <div role="group" aria-label="Term lists" class="flex gap-1 border-b pb-2">
                            <Button size="sm" variant={sidebarView === "queue" ? "secondary" : "ghost"} class={sidebarView === "queue" ? "bg-selection text-forest" : ""} aria-pressed={sidebarView === "queue"} onclick={() => (sidebarView = "queue")}>Queue ({queue.length})</Button>
                            <Button size="sm" variant={sidebarView === "skipped" ? "secondary" : "ghost"} class={sidebarView === "skipped" ? "bg-selection text-forest" : ""} aria-pressed={sidebarView === "skipped"} onclick={() => (sidebarView = "skipped")}>Skipped ({mappingStore.skipped.length})</Button>
                        </div>
                        <div class="max-h-64 overflow-y-auto lg:max-h-none lg:min-h-0 lg:flex-1">
                            {#if sidebarView === "queue"}
                                {#each queue as ontology, i}
                                    <div class="flex items-center justify-between gap-2 border-b py-2 last:border-b-0">
                                        <p class="min-w-0 break-words text-sm">{ontology.key}</p>
                                        <Button size="sm" variant="outline" onclick={() => mappingStore.selectQueuedOntology(i)}>Select</Button>
                                    </div>
                                {:else}<p class="py-3 text-sm text-muted-foreground">No queued values.</p>{/each}
                            {:else}
                                {#each mappingStore.skipped as ontology, idx}
                                    <div class="flex items-center justify-between gap-2 border-b py-2 last:border-b-0">
                                        <p class="min-w-0 break-words text-sm">{ontology.key}</p>
                                        <Button size="sm" variant="outline" onclick={() => mappingStore.undoSkip(idx)}>Undo</Button>
                                    </div>
                                {:else}<p class="py-3 text-sm text-muted-foreground">No skipped values.</p>{/each}
                            {/if}
                        </div>
                    </div>
            </aside>
            <div class="min-w-0 flex-1 lg:min-h-0">
        {#if currentOntology}
            <div class="min-h-0 lg:h-full">
                {#key currentOntology.key}
                    <FocusCard {currentOntology} bind:keyboardMode />
                {/key}
            </div>
        {:else}
            <div class="min-h-0 lg:h-full">
                <section
                    class="flex h-full min-h-80 flex-col items-start gap-5 rounded-lg border border-t-4 border-t-forest bg-card p-6 shadow-sm lg:min-h-0"
                    in:fade={{ duration: 150 }}
                >
                    {#if arcStore.ontologyCandidates.size === 0}
                        <div>
                            <h2>No ontology fields found</h2>
                            <p class="mt-2 text-sm text-muted-foreground">
                                This ARC has no supported ontology fields to map. Select another ARC to continue.
                            </p>
                        </div>
                        <Button href="/select-arc">Select another ARC</Button>
                    {:else}
                        <div role="status">
                            <div class="flex items-center gap-3">
                                <h2>{mappingStore.skipped.length > 0 ? "All terms reviewed" : "Mapping complete"}</h2>
                                <CircleCheck class="size-6 shrink-0 text-status-success" aria-hidden="true" />
                            </div>
                            <p class="mt-2 text-sm text-muted-foreground">
                                {mappingStore.skipped.length > 0
                                    ? "Some terms were skipped. Revisit them or review your completed mappings."
                                    : "Your mapping is ready to download or apply to the ARC."}
                            </p>
                        </div>
                        <p class="text-sm">
                            <span class="font-medium">{done} mapped</span><span class="ml-4 text-muted-foreground"
                                >{mappingStore.skipped.length} skipped</span
                            >
                        </p>
                        <div class="flex w-full flex-wrap gap-2">
                            <Button onclick={exportMapping}><Download class="size-3.5" />Download SSSOM TSV</Button>
                        </div>
                    {/if}
                </section>
            </div>
        {/if}

            </div>
        </div>

        {@render mappingFooter()}

        <div class="shrink-0" style:height={`${footerHeight}px`} aria-hidden="true"></div>
    </div>
{/if}

<style>
    @media (min-width: 64rem) {
        .focus-container {
            height: clamp(30rem, calc(100dvh - 6.25rem - var(--footer-height) - 0.75rem), 48rem);
            flex: none;
        }
    }
</style>
