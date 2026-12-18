<script lang="ts">
    import { page } from "$app/state";
    import { applicationStore } from "$lib/stores/application/ApplicationStore.svelte";
    import { Home, Settings } from "lucide-svelte";
    import { Button } from "../ui/button";

    let currentStep = $derived(applicationStore.getStepIndex(page.url.pathname));
</script>

<nav aria-label="Workflow navigation" class="fixed top-0 z-50 w-full flex justify-center bg-forest text-white py-4 overflow-hidden">
    <div class="relative w-full overflow-hidden flex justify-center">
        <div class="absolute left-4 flex items-center gap-2">
            <Button href="/" variant="ghost" size="icon" aria-label="Home" class="text-white hover:bg-white/10 hover:text-white focus-visible:ring-technical-mint"><Home /></Button>
            <Button href="/settings" variant="ghost" size="icon" aria-label="Settings" class="text-white hover:bg-white/10 hover:text-white focus-visible:ring-technical-mint"><Settings /></Button>
        </div>
        <div class="flex justify-center gap-4">
            {#each applicationStore.steps as step, i}
                <Button
                    variant="link"
                    href={step.href}
                    aria-current={i === currentStep ? "step" : undefined}
                    class={i === currentStep
                        ? "font-semibold text-technical-mint no-underline focus-visible:ring-technical-mint"
                        : "text-white hover:text-technical-mint focus-visible:ring-technical-mint"}
                >
                    {i + 1}. {step.label}
                </Button>
            {/each}
        </div>

    </div>
</nav>
