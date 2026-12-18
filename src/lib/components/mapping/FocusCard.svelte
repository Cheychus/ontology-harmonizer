<script lang="ts">
    import type { DerivedOntology } from "$lib/stores/arcs/ArcStore.svelte";
    import { mappingStore } from "$lib/stores/mapping/MappingStore.svelte";
    import { Search, LoaderCircle, ArrowLeft, ArrowRight, CornerDownLeft, Check, Pencil, X, CircleAlert, Keyboard } from "lucide-svelte";
    import { Input } from "../ui/input";
    import { Button } from "../ui/button";
    import { Label } from "../ui/label";
    import * as Select from "$lib/components/ui/select/index.js";
    import type { IMatchingViewModel } from "$lib/types/terminologyService";
    import { matchingStore, type IMatchingServiceData } from "$lib/stores/pythonService/MatchingStore.svelte";
    import { searchTerms, terminologyProviders, type TerminologyProviderId } from "$lib/api/terminology";
    import { terminologyStore } from "$lib/stores/terminologyService/TerminologyStore.svelte";
    import type { ITerminologySearchResult, matchingType } from "$lib/types/terminologyService";
    import { onMount, tick } from "svelte";
    import { settingsStore } from "$lib/stores/settings/SettingsStore.svelte";
    import { failure, warning } from "$lib/services/toasts/toastService";
    import { Switch } from "../ui/switch";
    import SSSOMInput from "./SSSOM_Input.svelte";
    import { type MappingContributor, type SssomMapping } from "$lib/types/mapping";
    import { applicationStore } from "$lib/stores/application/ApplicationStore.svelte";
    import {
        normalizeShortForm,
        extractBaseIri,
        extractLocalIdFromObjectId,
        extractPrefixFromObjectId,
        isCurieMapDetailsValid,
    } from "$lib/services/sssom/curieMap";
    import { contributorsToSssomFields } from "$lib/services/sssom/contributors";
    import HelpHint from "../HelpHint.svelte";

    $inspect(mappingStore.mappingSet);

    interface Props {
        currentOntology: DerivedOntology;
        keyboardMode?: boolean;
    }

    let { currentOntology, keyboardMode = $bindable(true) }: Props = $props();
    let cardHasFocus = $state(false);
    let keyboardReady = $derived(keyboardMode && cardHasFocus);

    function shortcutClass(available = true) {
        return keyboardReady && available
            ? "border-primary/60 bg-selection text-forest"
            : "border-current/20 opacity-40";
    }
    let sourceValueExpanded = $state(false);
    let sourceValueOverflows = $state(false);
    const sourceValueId = $props.id();

    // Measure the rendered text so Show more follows the actual two-line limit at any width.
    function measureSourceValue(node: HTMLElement, _value: string) {
        function measure() {
            const lineHeight = Number.parseFloat(getComputedStyle(node).lineHeight);
            sourceValueOverflows = node.scrollHeight > lineHeight * 2 + 1;
        }
        const observer = new ResizeObserver(measure);
        observer.observe(node);
        return {
            async update(_value: string) {
                sourceValueExpanded = false;
                await tick();
                measure();
            },
            destroy() {
                observer.disconnect();
            },
        };
    }

    let ontologySearchResults: IMatchingViewModel[] = $state([]);
    let searchResultIdx = $state(0);
    let currentSearchResult = $derived(ontologySearchResults?.[searchResultIdx] ?? null);

    let loading = $state(false);
    let noResults = $state(false);
    let submittedSearch = $state("");
    let activeSearch: AbortController | null = null;
    let searchId = 0;

    let iriInput: string = $derived(currentSearchResult?.iri ?? "");
    let shortFormInput: string = $derived(normalizeShortForm(currentSearchResult?.shortForm ?? ""));
    let curieMapPrefix = $state("");
    let curieMapBaseIri = $state("");
    let curieMapDetailsAccepted = $state(false);
    let curieMapValidationError = $state("");
    let canMap = $derived(Boolean(mappingStore.subjectIdentifier.prefix && curieMapDetailsAccepted && iriInput && shortFormInput && !loading));

    const terminologyProviderLabel = $derived(
        terminologyProviders.find((provider) => provider.id === settingsStore.terminologyProvider)?.label ?? "Select a terminology service",
    );
    const searchSource = $derived(settingsStore.matchingMethod === "pythonService" ? "pythonService" : settingsStore.terminologyProvider);
    const searchSourceLabel = $derived(settingsStore.matchingMethod === "pythonService" ? "Python Matching Service" : terminologyProviderLabel);
    const predicates = [
        { value: "skos:exactMatch", label: "Exact Match" },
        { value: "skos:closeMatch", label: "Close Match" },
        { value: "skos:relatedMatch", label: "Related Match" },
    ];
    const predicateTriggerContent = $derived(
        predicates.find((predicate) => predicate.value === sssomMapping.predicateId)?.label ?? "Select relationship",
    );

    let searchInput = $derived(currentOntology?.key ?? "");
    let sssomMapping = $state<SssomMapping>({
        subjectId: "",
        subjectLabel: "",
        predicateId: "skos:exactMatch",
        objectId: "",
        objectLabel: "",
        mappingJustification: "semapv:ManualMappingCuration",
        confidence: 1,
        comment: "",
        authorIds: [],
    });

    let contributors: MappingContributor[] = $state(applicationStore.defaultMappingContributors.map((c) => ({ ...c })));

    // Keep the SSSOM mapping in sync with the current Focus Card ontology values and search results.
    $effect(() => {
        sssomMapping.subjectId = mappingStore.subjectIdentifier.prefix
            ? `${mappingStore.subjectIdentifier.prefix}:${encodeURIComponent(currentOntology.key)}`
            : "";
        sssomMapping.subjectLabel = currentOntology.key;
        sssomMapping.objectLabel = currentSearchResult?.label ?? "";

        const extractedBaseIri = extractBaseIri(shortFormInput, iriInput) ?? iriInput;
        const extractedPrefix = extractPrefixFromObjectId(shortFormInput) ?? "";
        const localId = extractLocalIdFromObjectId(shortFormInput);
        const automaticallyAccepted = isCurieMapDetailsValid(iriInput, shortFormInput, extractedPrefix, extractedBaseIri);

        curieMapBaseIri = extractedBaseIri;
        curieMapPrefix = extractedPrefix;
        curieMapDetailsAccepted = automaticallyAccepted;
        sssomMapping.objectId = automaticallyAccepted && localId ? `${extractedPrefix}:${localId}` : shortFormInput;
        curieMapValidationError = "";
    });

    function toggleCurieMapDetails() {
        if (curieMapDetailsAccepted) {
            curieMapDetailsAccepted = false;
            sssomMapping.objectId = shortFormInput;
            return;
        }

        if (!isCurieMapDetailsValid(iriInput, shortFormInput, curieMapPrefix, curieMapBaseIri)) {
            curieMapValidationError = "Prefix and Base IRI do not resolve to the selected IRI.";
            return;
        }

        const localId = extractLocalIdFromObjectId(shortFormInput);
        if (!localId) {
            curieMapValidationError = "Short Form has no local identifier.";
            return;
        }

        sssomMapping.objectId = `${curieMapPrefix}:${localId}`;
        curieMapValidationError = "";
        curieMapDetailsAccepted = true;
    }

    onMount(() => {
        if (settingsStore.automaticMatching) {
            getMatchings(settingsStore.matchingMethod);
        }
        refocus();
    });

    function fromTerminology(result: ITerminologySearchResult): IMatchingViewModel {
        return {
            iri: result.iri,
            label: result.label,
            description: result.descriptions,
            shortForm: result.short_form,
            source: "terminology",
        };
    }

    function fromMatchingService(result: IMatchingServiceData): IMatchingViewModel {
        return {
            iri: result.id,
            label: result.label,
            description: result.definition,
            shortForm: result.short_form,
            rank: result.rank,
            score: result.score,
            source: "pythonService",
        };
    }

    async function getMatchings(method: matchingType) {
        activeSearch?.abort();
        const controller = new AbortController();
        activeSearch = controller;
        const currentSearchId = ++searchId;
        const query = searchInput;
        submittedSearch = query;

        loading = true;
        noResults = false;
        searchResultIdx = 0;
        ontologySearchResults = [];
        try {
            let results: IMatchingViewModel[] = [];

            if (method === "terminology") {
                const result = (await searchTerms(
                    fetch,
                    settingsStore.terminologyProvider,
                    query,
                    terminologyStore.selectedCollection?.id ?? "",
                    controller.signal,
                )) as ITerminologySearchResult[];

                // filter duplicate results with the same label + iri
                const unique = Array.from(new Map(result.map((r) => [`${r.label}-${r.iri}`, r])).values());
                results = unique.map((r) => fromTerminology(r));
            } else if (method === "pythonService") {
                const result = await matchingStore.query(query.toLowerCase(), controller.signal);
                results = result.map((r) => fromMatchingService(r));
            }

            // A provider may still resolve after being aborted. Only the newest search may update the UI.
            if (currentSearchId !== searchId) return;

            ontologySearchResults = results;
            if (results.length === 0) {
                noResults = true;
            }
        } catch (e) {
            if (controller.signal.aborted) return;
            failure(`Failed to fetch ontology values [${e}]`);
        } finally {
            if (currentSearchId === searchId) {
                loading = false;
                activeSearch = null;
            }
        }
    }

    function switchSearchResult(change: number) {
        const newIdx = searchResultIdx + change;
        if (newIdx >= ontologySearchResults.length || newIdx < 0) {
            return;
        }
        searchResultIdx = newIdx;
    }

    function selectSearchSource(value: string) {
        if (value === "pythonService") {
            settingsStore.matchingMethod = "pythonService";
        } else {
            settingsStore.matchingMethod = "terminology";
            settingsStore.terminologyProvider = value as TerminologyProviderId;
        }

        if (settingsStore.automaticMatching) {
            getMatchings(settingsStore.matchingMethod);
        }
    }

    function addSssomMapping() {
        if (loading) return;
        if (!mappingStore.subjectIdentifier.prefix) {
            warning("Choose a subject prefix before creating mappings");
            return;
        }

        if (!curieMapDetailsAccepted) {
            warning("Curie Map Details are not valid");
            return;
        }

        if (!iriInput || !shortFormInput) {
            warning("IRI and Short Form required");
            return;
        }

        const sssomContributorFields = contributorsToSssomFields(contributors);
        const success = mappingStore.addSssomMapping({
            ...sssomMapping,
            ...sssomContributorFields,
        });

        if (success && curieMapDetailsAccepted) {
            mappingStore.addCurieMapEntry(curieMapPrefix, curieMapBaseIri);
            mappingStore.moveNext();
        }
    }

    let container: HTMLElement;
    function refocus() {
        if (keyboardMode) container?.focus({ preventScroll: true });
    }

    function toggleKeyboardMode() {
        keyboardMode = !keyboardMode;
        refocus();
    }

    function preserveCardFocus(event: MouseEvent) {
        // Avoid a temporary blur before the click handler toggles or resumes the mode.
        if (event.button === 0) event.preventDefault();
    }
</script>

<svelte:window onblur={() => (cardHasFocus = false)} onfocus={() => (cardHasFocus = document.activeElement === container)} />

<div
    bind:this={container}
    tabindex={keyboardMode ? 0 : -1}
    role="button"
    aria-label="Mapping focus card"
    class="flex min-w-0 flex-col outline-none lg:h-full"
    onfocusin={(event) => (cardHasFocus = event.target === container)}
    onfocusout={() => (cardHasFocus = false)}
    onkeydown={(e) => {
        if (!keyboardReady || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
        if (e.target instanceof HTMLElement) {
            if (e.target.closest("input, textarea, select, button, a, [contenteditable], [role='combobox'], [role='switch'], [role='option']"))
                return;
        }
        // Holding Enter or Escape must not map or skip multiple consecutive terms.
        if (e.repeat && (e.key === "Enter" || e.key === "Escape")) return;
        switch (e.key) {
            case "ArrowLeft":
                e.preventDefault();
                switchSearchResult(-1);
                break;
            case "ArrowRight":
                e.preventDefault();
                switchSearchResult(1);
                break;
            case "Enter":
                e.preventDefault();
                if (canMap) addSssomMapping();
                break;
            case "Escape":
                e.preventDefault();
                mappingStore.skip();
                break;
        }
    }}
>
    <div
        class="grid min-w-0 items-start gap-3 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-stretch"
    >
        <section aria-label="Search and mapping source" class="flex min-h-0 min-w-0 flex-col rounded-md border border-border border-t-4 border-t-forest bg-card lg:overflow-hidden">
        <div class="flex min-w-0 shrink-0 flex-col gap-3 p-3">
            <div class="flex flex-wrap items-center gap-2">
                <Switch
                    onCheckedChange={() => {
                        if (settingsStore.automaticMatching) {
                            getMatchings(settingsStore.matchingMethod);
                        }
                        refocus();
                    }}
                    bind:checked={settingsStore.automaticMatching}
                />
                <Label class="whitespace-nowrap">Automatic Search</Label>
                <div class="ml-auto flex items-center gap-2">
                {#if keyboardMode && !keyboardReady}
                    <Button class="h-7 px-2 text-xs" size="sm" variant="outline" onmousedown={preserveCardFocus} onclick={refocus} title="Focus the card to use arrow keys, Enter and Escape">Resume</Button>
                {/if}
                <Button
                    class="h-7 px-2 text-xs"
                    variant="outline"
                    size="sm"
                    aria-pressed={keyboardMode}
                    onmousedown={preserveCardFocus}
                    title="When the card is focused: Left/Right = results, Enter = map, Esc = skip. Inputs and buttons keep their normal keyboard behavior."
                    onclick={toggleKeyboardMode}><Keyboard class="size-3.5 text-primary" /><span aria-hidden="true" class={`size-2 rounded-full ${keyboardReady ? "bg-primary animate-pulse motion-reduce:animate-none" : "bg-muted-foreground"}`}></span>{keyboardReady ? "Keyboard ready" : keyboardMode ? "Keyboard paused" : "Keyboard off"}</Button
                >
                </div>
            </div>

            <div class="flex flex-wrap gap-2">
                <Select.Root type="single" name="searchSource" value={searchSource} onValueChange={selectSearchSource}>
                    <Select.Trigger class="w-64">{searchSourceLabel}</Select.Trigger>
                    <Select.Content>
                        <Select.Group>
                            <Select.Label>Terminology services</Select.Label>
                            {#each terminologyProviders as provider (provider.id)}
                                <Select.Item value={provider.id} label={provider.label}>{provider.label}</Select.Item>
                            {/each}
                        </Select.Group>
                        {#if settingsStore.enablePythonMatchingService}
                            <Select.Group>
                                <Select.Label>Matching services</Select.Label>
                                <Select.Item value="pythonService" label="Python Matching Service">Python Matching Service</Select.Item>
                            </Select.Group>
                        {/if}
                    </Select.Content>
                </Select.Root>

                <Input
                    class="min-w-0 flex-1 basis-48"
                    onkeydown={(e) => {
                        if (e.key === "Enter") getMatchings(settingsStore.matchingMethod);
                    }}
                    placeholder="search for a value..."
                    bind:value={searchInput}
                />
                <Button onclick={() => getMatchings(settingsStore.matchingMethod)}>Search <Search class="size-3.5" /></Button>
            </div>
        </div>
        <div class="relative flex min-h-0 flex-col border-t lg:flex-1">
        <div class="relative min-w-0 shrink-0 py-3 pr-3 pl-9">
            <span aria-hidden="true" class="absolute top-6 -bottom-6 left-[1.125rem] w-px bg-primary/40"></span>
            <span aria-hidden="true" class={`absolute top-5 left-3.5 size-2 rounded-full ${currentSearchResult ? "bg-primary" : "border border-primary bg-card"}`}></span>
            <div class="grid min-w-0 gap-2">
                <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span class="text-xs font-medium text-muted-foreground">Source</span>
                        <h3 class="min-w-0 break-words text-lg font-semibold">{currentOntology.key}</h3>
                        <HelpHint helpKey="subjectLabel" />
                        <div class="ml-auto">
                        <Button variant="outline" size="sm" onclick={() => mappingStore.skip()}>Skip
                            {#if keyboardMode}<kbd class={`ml-1 rounded border px-1 font-sans text-[10px] leading-4 ${shortcutClass()}`} title="Escape: skip term">Esc</kbd>{/if}
                        </Button>
                        </div>
                    </div>
                </div>

                <dl
                    class="grid min-w-0 gap-4 text-sm sm:grid-cols-[minmax(10rem,1fr)_7rem_minmax(0,1.4fr)] md:grid-cols-1 lg:grid-cols-[minmax(10rem,1fr)_7rem_minmax(0,1.4fr)]"
                >
                    <div class="min-w-0 space-y-1">
                        <dt class="font-medium text-muted-foreground flex items-center gap-2">Subject ID <HelpHint helpKey="subjectId" /></dt>
                        <dd class="min-w-0">
                            {#if mappingStore.subjectIdentifier.prefix}
                                <div class="flex items-center gap-2">
                                    <span class="min-w-0 break-all" title={sssomMapping.subjectId}>{sssomMapping.subjectId}</span>
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        class="shrink-0"
                                        aria-label="Choose another subject prefix"
                                        title="Choose another subject prefix"
                                        onclick={() => (mappingStore.subjectPrefix = "")}
                                    >
                                        <X class="size-3.5 text-primary" />
                                    </Button>
                                </div>
                            {:else}
                                <div class="flex flex-wrap gap-2 items-center">
                                    <Select.Root type="single" bind:value={mappingStore.subjectPrefix}>
                                        <Select.Trigger id="subject-prefix" size="sm" class="w-36">Choose prefix</Select.Trigger>
                                        <Select.Content>
                                            <Select.Group>
                                                <Select.Label>Subject prefix</Select.Label>
                                                {#each mappingStore.mappingSet.metadata.curieMap as entry (entry.prefix)}
                                                    <Select.Item value={entry.prefix} label={entry.prefix}>{entry.prefix}</Select.Item>
                                                {/each}
                                            </Select.Group>
                                        </Select.Content>
                                    </Select.Root>
                                    <span class="shrink-0" title="Select a source prefix to continue">
                                        <CircleAlert class="text-destructive" aria-label="Select a source prefix to continue" />
                                    </span>
                                    <span class="text-sm text-destructive">Select a source prefix to continue.</span>
                                </div>
                            {/if}
                        </dd>
                    </div>

                    <div class="min-w-0 space-y-1">
                        <dt class="font-medium text-muted-foreground">Attribute</dt>
                        <dd class="whitespace-nowrap">{currentOntology.ontologyAttribute}</dd>
                    </div>

                    <div class="min-w-0 space-y-1">
                        <dt class="font-medium text-muted-foreground">Value</dt>
                        <dd class="min-w-0">
                            {#if currentOntology.value !== ""}
                                <a
                                    id={sourceValueId}
                                    use:measureSourceValue={currentOntology.value}
                                    class={`break-all whitespace-pre-wrap text-primary underline-offset-4 hover:underline ${sourceValueExpanded ? "block" : "line-clamp-2"}`}
                                    href={currentOntology.value}
                                    target="_blank"
                                    rel="noreferrer">{currentOntology.value}</a
                                >
                                {#if sourceValueOverflows}
                                    <Button
                                        variant="link"
                                        size="sm"
                                        class="h-auto px-0 py-1 text-xs"
                                        aria-expanded={sourceValueExpanded}
                                        aria-controls={sourceValueId}
                                        onclick={() => (sourceValueExpanded = !sourceValueExpanded)}
                                        >{sourceValueExpanded ? "Show less" : "Show more"}</Button
                                    >
                                {/if}
                            {:else}
                                <span class="italic text-muted-foreground">Not defined</span>
                            {/if}
                        </dd>
                    </div>
                </dl>
            </div>
        </div>
        <div
            class={{
                "relative min-h-42 min-w-0 flex flex-col pl-6 lg:min-h-0 lg:flex-1": true,
                "animate-puls": loading,
            }}
        >
            <span aria-hidden="true" class="absolute top-5 left-3.5 size-2 rounded-full bg-primary"></span>
            {#if currentSearchResult}
                <div class="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 px-3 pt-3 pb-2">
                        <span class="text-xs font-medium text-muted-foreground">Result</span>
                        <h3 class="break-words text-lg font-semibold">{currentSearchResult.label}</h3>
                        <HelpHint helpKey="objectLabel" />
                </div>
                <div class="min-h-0 min-w-0 px-3 pb-3 lg:flex-1 lg:overflow-y-auto">

                    <dl class="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
                        <dt class="flex items-center gap-2 font-medium text-muted-foreground">CURIE <HelpHint helpKey="objectId" /></dt>
                        <dd class="font-mono">{normalizeShortForm(currentSearchResult.shortForm ?? "") || "Not available"}</dd>

                        <dt class="font-medium text-muted-foreground">Full IRI</dt>
                        <dd class="break-all font-mono">
                            <a href={currentSearchResult.iri} target="_blank">
                                {currentSearchResult.iri}
                            </a>
                        </dd>

                        {#if currentSearchResult.source === "pythonService" && currentSearchResult.score !== undefined}
                            <dt class="font-medium text-muted-foreground">Score</dt>
                            <dd class="font-mono tabular-nums">{currentSearchResult.score}</dd>
                        {/if}
                    </dl>

                    <div class="mt-4 border-t pt-3">
                        <h5 class="mb-2 text-sm font-medium">Descriptions</h5>
                        {#if currentSearchResult.description && currentSearchResult.description.length > 0}
                            <ul class="max-h-64 overflow-y-auto list-disc pl-5 pr-2 md:max-h-none md:overflow-visible">
                                {#each currentSearchResult.description as description}
                                    <li class="py-1 wrap-anywhere">{description?.value ?? description}</li>
                                {/each}
                            </ul>
                        {:else}
                            <p class="italic text-sm text-muted-foreground">No descriptions</p>
                        {/if}
                    </div>
                </div>
                <div class="mt-auto grid shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 border-t p-2">
                    <Button
                        class="w-12 justify-self-start sm:w-20"
                        variant="outline"
                        size="icon"
                        aria-label="Previous search result"
                        disabled={searchResultIdx === 0}
                        onclick={() => switchSearchResult(-1)}>
                        {#if keyboardMode}
                            <kbd class={`inline-flex size-6 items-center justify-center rounded border ${shortcutClass(searchResultIdx > 0)}`} title="Left arrow key: previous result"><ArrowLeft class="size-3.5" /></kbd>
                        {:else}<ArrowLeft class="size-3.5 text-primary" />{/if}
                    </Button>
                    <Button class="w-24 sm:w-32" disabled={!canMap} onclick={addSssomMapping}>Map
                        {#if keyboardMode}<kbd class={`ml-1 inline-flex size-5 items-center justify-center rounded border ${shortcutClass(canMap)}`} title="Enter: map selected result"><CornerDownLeft class="size-3" /></kbd>{/if}
                    </Button>
                    <div class="flex min-w-0 items-center justify-end gap-2">
                        <div
                            class="flex w-12 min-w-0 flex-col items-center gap-1"
                            title={`Result ${searchResultIdx + 1} of ${ontologySearchResults.length}`}
                        >
                            <p
                                class="text-xs leading-4 text-muted-foreground"
                                role="status"
                                aria-label={`Result ${searchResultIdx + 1} of ${ontologySearchResults.length}`}
                            >
                                {searchResultIdx + 1} / {ontologySearchResults.length}
                            </p>
                            <div class="flex h-[3px] w-full gap-0.5" aria-hidden="true">
                                {#each ontologySearchResults as _, index}
                                    <span
                                        class={`min-w-0 flex-1 rounded-full transition-colors ${index === searchResultIdx ? "bg-primary" : "bg-muted-foreground/25"}`}
                                    ></span>
                                {/each}
                            </div>
                        </div>
                        <Button
                            class="w-12 sm:w-20"
                            variant="outline"
                            size="icon"
                            aria-label="Next search result"
                            disabled={searchResultIdx === ontologySearchResults.length - 1}
                            onclick={() => switchSearchResult(1)}>
                            {#if keyboardMode}
                                <kbd class={`inline-flex size-6 items-center justify-center rounded border ${shortcutClass(searchResultIdx < ontologySearchResults.length - 1)}`} title="Right arrow key: next result"><ArrowRight class="size-3.5" /></kbd>
                            {:else}<ArrowRight class="size-3.5 text-primary" />{/if}
                        </Button>
                    </div>
                </div>
            {:else}
                <div class="min-w-0 px-3 py-3" role="status">
                    <p class="text-xs font-medium text-muted-foreground">Result</p>
                    {#if loading}
                        <p class="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle class="size-4 animate-spin motion-reduce:animate-none" />Searching…</p>
                    {:else if noResults}
                        <p class="mt-2 break-words text-sm font-medium">No results for “{submittedSearch}”</p>
                        <p class="mt-1 text-sm text-muted-foreground">Try another search term or terminology service.</p>
                    {:else}
                        <p class="mt-2 text-sm text-muted-foreground">Search for an ontology term.</p>
                    {/if}
                </div>
            {/if}
        </div>
        </div>
        </section>
        <div
            class="flex min-h-0 min-w-0 flex-col gap-4 rounded-md border border-t-4 border-t-forest bg-card p-3 lg:overflow-y-auto"
        >
            <section>
                <h3 class="mb-3 text-lg font-semibold">Mapping details</h3>
                <dl class="grid grid-cols-1 gap-x-3 gap-y-4 text-sm">
                    <dt class="font-medium text-muted-foreground">Relationship</dt>
                    <dd class="flex flex-wrap gap-3">
                        <div class="flex min-w-0 flex-col gap-2">
                            <div class="flex items-center gap-2">
                                <Label for="mapping-relationship">Predicate</Label><HelpHint helpKey="predicateId" />
                            </div>
                            <Select.Root type="single" name="predicateId" bind:value={sssomMapping.predicateId}>
                                <Select.Trigger id="mapping-relationship" class="w-45">{predicateTriggerContent}</Select.Trigger>
                                <Select.Content>
                                    <Select.Group>
                                        <Select.Label>Relationships</Select.Label>
                                        {#each predicates as predicate (predicate.value)}
                                            <Select.Item value={predicate.value} label={predicate.label}>{predicate.label}</Select.Item>
                                        {/each}
                                    </Select.Group>
                                </Select.Content>
                            </Select.Root>
                        </div>
                        <div class="flex flex-col gap-2">
                            <div class="flex gap-2">
                                <Label for="mapping-confidence">Confidence</Label>
                                <HelpHint helpKey="confidence" />
                            </div>

                            <Input
                                id="mapping-confidence"
                                class="text-center"
                                type="number"
                                min="0"
                                max="1"
                                step="0.01"
                                bind:value={sssomMapping.confidence}
                            />
                        </div>
                    </dd>

                    <dt class="flex items-center gap-2 font-medium text-muted-foreground">CURIE map <HelpHint helpKey="curieMap" /></dt>
                    <dd class="min-w-0">
                        <div class="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] items-end gap-2">
                            <div class="flex min-w-0 flex-col gap-2">
                                <Label for="curie-map-prefix">Prefix</Label>
                                <Input id="curie-map-prefix" bind:value={curieMapPrefix} disabled={!currentSearchResult || curieMapDetailsAccepted} />
                            </div>
                            <div class="flex min-w-0 flex-col gap-2">
                                <Label for="curie-map-base-iri">Base IRI</Label>
                                <Input
                                    id="curie-map-base-iri"
                                    bind:value={curieMapBaseIri}
                                    disabled={!currentSearchResult || curieMapDetailsAccepted}
                                />
                            </div>
                            <Button
                                variant="outline"
                                size="icon-sm"
                                aria-label={curieMapDetailsAccepted ? "Edit CURIE map details" : "Accept CURIE map details"}
                                disabled={!currentSearchResult}
                                onclick={toggleCurieMapDetails}
                            >
                                {#if curieMapDetailsAccepted}
                                    <Pencil class="size-3.5 text-primary" />
                                {:else}
                                    <Check class="size-3.5 text-primary" />
                                {/if}
                            </Button>
                        </div>

                        {#if currentSearchResult && !curieMapDetailsAccepted}
                            <p class="mt-2 text-sm text-destructive">Confirm a valid prefix and Base IRI to enable mapping.</p>
                        {/if}

                        {#if curieMapValidationError}
                            <p class="mt-2 text-sm text-destructive">{curieMapValidationError}</p>
                        {/if}
                    </dd>
                </dl>
            </section>
            <div class="border-t pt-3">
                <SSSOMInput bind:mapping={sssomMapping} bind:contributors />
            </div>
        </div>
    </div>
</div>
