import { afterEach, describe, expect, it, vi } from "vitest";
import { startDemo } from "$lib/services/demo/demo";
import { arcStore } from "$lib/stores/arcs/ArcStore.svelte";
import { mappingStore } from "$lib/stores/mapping/MappingStore.svelte";
import { notification } from "$lib/services/toasts/toastService";

vi.mock("$lib/services/toasts/toastService", () => ({
    notification: vi.fn(),
    warning: vi.fn(),
    failure: vi.fn(),
}));

afterEach(() => {
    arcStore.init({ "@context": [], "@graph": [] });
    arcStore.initialised = false;
    mappingStore.reset();
    vi.clearAllMocks();
});

describe("demo entry", () => {
    it("prepares a usable mapping with the ARC source and one introductory toast", () => {
        mappingStore.reset();
        startDemo();

        expect(mappingStore.hasMappingSet).toBe(true);
        expect(mappingStore.subjectIdentifier).toEqual({ prefix: "ARC", uri: "https://git.nfdi4plants.org" });
        expect(mappingStore.arcSourcePrefix).toBe("ARC");
        expect(mappingStore.current).not.toBeNull();
        expect(arcStore.filename).toBe("Demo ARC");
        expect(arcStore.project).toBeNull();
        expect(arcStore.arcProjectId).toBeNull();
        expect(notification).toHaveBeenCalledTimes(1);
    });

    it("loads an unmodified example on repeated visits and replaces a conflicting demo source", () => {
        startDemo();
        const originalName = arcStore.graph.find(node => node["@type"] === "PropertyValue")!.name;
        arcStore.graph.find(node => node["@type"] === "PropertyValue")!.name = "changed";
        mappingStore.mappingSet.metadata.curieMap.find(entry => entry.prefix === "ARC")!.iri = "https://example.org/";

        startDemo();

        expect(arcStore.graph.find(node => node["@type"] === "PropertyValue")!.name).toBe(originalName);
        expect(mappingStore.subjectIdentifier.uri).toBe("https://git.nfdi4plants.org");
        expect(mappingStore.mappingSet.metadata.curieMap.filter(entry => entry.prefix === "ARC")).toHaveLength(1);
    });

    it("keeps existing mappings when the user declines to start the demo", () => {
        startDemo();
        const mapping = { subjectLabel: "kept" } as (typeof mappingStore.mappingSet.mappings)[number];
        mappingStore.mappingSet.mappings = [mapping];
        vi.stubGlobal("window", { confirm: vi.fn(() => false) });
        const event = new Event("click", { cancelable: true });

        startDemo(event);

        expect(event.defaultPrevented).toBe(true);
        expect(mappingStore.mappingSet.mappings).toHaveLength(1);
        vi.unstubAllGlobals();
    });
});
