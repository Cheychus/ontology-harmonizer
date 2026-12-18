import demoArc from "$lib/assets/demoArc/demo-arc.json";
import { arcStore } from "$lib/stores/arcs/ArcStore.svelte";
import { mappingStore } from "$lib/stores/mapping/MappingStore.svelte";
import { applicationStore } from "$lib/stores/application/ApplicationStore.svelte";
import { GITLAB_INSTANCE_BASE } from "$lib/config/settings";
import { notification } from "../toasts/toastService";

export function startDemo(event?: Event) {
    if (mappingStore.hasEntries && !window.confirm("Start the demo? Your current mapping will be replaced, and changes that have not been downloaded will be lost.")) {
        // Also keeps the surrounding link from navigating.
        event?.preventDefault();
        return;
    }

    arcStore.init(structuredClone(demoArc));
    arcStore.project = null;
    arcStore.arcProjectId = null;
    arcStore.filename = "Demo ARC";
    mappingStore.createMappingSet();
    mappingStore.setArcTermSource("ARC", GITLAB_INSTANCE_BASE);
    applicationStore.stepState.arcSelected = true;
    applicationStore.stepState.mappingConfigured = true;
    applicationStore.stepState.mappingApplied = false;
    applicationStore.stepState.committed = false;

    notification(
        "Demo ARC loaded. Select a term, click Search, then choose a result and select Map."
    );

}
