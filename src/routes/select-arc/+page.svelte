<script lang="ts">
  import type { PageProps } from "./$types";
  import { enhance } from "$app/forms";
  import WorkflowFooter from "$lib/components/application/WorkflowFooter.svelte";
  import ArcSelect from "$lib/components/gitlab/ArcSelect.svelte";
  import { Button } from "$lib/components/ui/button";
  import { Input } from "$lib/components/ui/input";
  import { loadArcFile } from "$lib/services/arcs/arcFile.service";
  import { success } from "$lib/services/toasts/toastService";
  import { applicationStore } from "$lib/stores/application/ApplicationStore.svelte";
  import { arcStore } from "$lib/stores/arcs/ArcStore.svelte";
  import { startDemo } from "$lib/services/demo/demo";
  import { Play, RefreshCwIcon, Upload } from "lucide-svelte";
  import { onMount } from "svelte";

  let { data }: PageProps = $props();
  let user = $derived(applicationStore.sessionExpired ? null : data.user);
  let projectSearch = $state("");
  let filteredProjects = $derived(arcStore.projects.filter((project) => project.name.toLowerCase().includes(projectSearch.trim().toLowerCase())));
  let publicProjects = $derived(filteredProjects.filter((project) => project.visibility === "public"));
  let privateProjects = $derived(filteredProjects.filter((project) => project.visibility === "private"));

  onMount(() => {
    applicationStore.setGitLabUser(user);
    if (user && arcStore.projects.length === 0) {
      arcStore.loadArcs();
    }
  });

  let fileInput: HTMLInputElement;
  /**
   * Import JSON Files
   * @param event
   */
  async function handleChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const json = await loadArcFile(file);
    arcStore.project = null;
    arcStore.arcProjectId = null;
    arcStore.filename = file.name;
    arcStore.init(json);
    success("Selected " + file.name);
  }

</script>

<input class="hidden" type="file" accept="application/json,.json" bind:this={fileInput} onchange={handleChange} />
<section class="flex w-full flex-1 flex-col gap-6">
  <div class="space-y-2">
    <h2>Select ARC</h2>
    <p class="text-sm text-muted-foreground">Choose one way to load an ARC: upload a local file or connect to DataHUB and select a project. Once the ARC is loaded, continue to the next step.</p>
  </div>

  <div class="grid gap-4 sm:grid-cols-2">
    <div class="flex flex-col gap-4 rounded-lg border border-t-4 border-t-forest bg-card p-4 shadow-sm">
      <div>
        <h3>Local ARC</h3>
        <p class="text-sm text-muted-foreground">Upload an ARC-RO-Crate JSON file. No login required.</p>
      </div>
      <div class="mt-auto flex flex-wrap gap-2">
        <Button variant="outline" onclick={() => fileInput.click()}><Upload class="size-3.5 text-primary" />Upload ARC</Button>
        <Button href="/map" variant="outline" onclick={startDemo} title="Load the example ARC and start a new demo mapping"><Play class="size-3.5 text-primary" />Try demo ARC</Button>
      </div>
    </div>

    <div class="flex flex-col gap-4 rounded-lg border border-t-4 border-t-forest bg-card p-4 shadow-sm">
      <div>
        <div class="flex flex-wrap items-start justify-between gap-3">
          <h3>DataHUB</h3>
          {#if user}
            <div class="flex min-w-0 items-center gap-2">
              <img class="size-8 rounded-full" src={user.avatar_url} alt="" />
              <div class="min-w-0 text-sm">
                <p class="break-all font-medium text-primary">{user.username}</p>
                <p class="text-xs text-green-600">Connected</p>
              </div>
            </div>
          {/if}
        </div>
        <p class="text-sm text-muted-foreground">
          {user ? "Select an ARC from your projects below." : "Sign in, then select an ARC from your projects."}
        </p>
      </div>
      {#if user}
        <div class="mt-auto flex flex-wrap items-center gap-2">
          <Button variant="outline" disabled={arcStore.loading} onclick={() => arcStore.loadArcs()}>
            <RefreshCwIcon class={`size-3.5 text-primary ${arcStore.loading ? "animate-spin motion-reduce:animate-none" : ""}`} />
            {arcStore.loading ? "Loading projects..." : "Refresh projects"}
          </Button>
          <form
            method="POST"
            action="?/logout"
            use:enhance={() => async ({ result, update }) => {
              if (result.type === "success") {
                applicationStore.setGitLabUser(null);
                arcStore.projects = [];
              }
              await update();
            }}
          >
            <Button type="submit" variant="outline">Log out</Button>
          </form>
        </div>
      {:else}
        <Button class="mt-auto self-start" variant="outline" href={applicationStore.sessionExpired ? "/auth/gitlab?reconnect=true" : "/auth/gitlab"}
          target={applicationStore.sessionExpired ? "_blank" : undefined} rel={applicationStore.sessionExpired ? "noopener noreferrer" : undefined}>{applicationStore.sessionExpired ? "Reconnect to DataHUB" : "Connect to DataHUB"}</Button>
      {/if}
    </div>
  </div>

  {#if user}
    {#if arcStore.projects.length > 0}
      <div class="flex flex-wrap items-center gap-3">
        <Input class="w-full sm:max-w-md" aria-label="Search projects by name" placeholder="Search projects by name..." bind:value={projectSearch} />
        <p class="text-sm text-muted-foreground" role="status">{filteredProjects.length} of {arcStore.projects.length} projects</p>
      </div>
      {#if filteredProjects.length === 0}
        <p class="text-sm text-muted-foreground">No projects match your search.</p>
      {/if}
      {#if publicProjects.length > 0}
        <div class="flex flex-col gap-3">
          <h3>Public projects ({publicProjects.length})</h3>
          {#each publicProjects as project (project.id)}
            <ArcSelect {project} />
          {/each}
        </div>
      {/if}
      {#if privateProjects.length > 0}
        <div class="flex flex-col gap-3">
          <h3>Private projects ({privateProjects.length})</h3>
          {#each privateProjects as project (project.id)}
            <ArcSelect {project} />
          {/each}
        </div>
      {/if}
    {:else}
      <p class="text-sm text-muted-foreground" role="status">
        {arcStore.loading ? "Loading DataHUB projects..." : "No projects available. Try refreshing the project list."}
      </p>
    {/if}
  {/if}
  <WorkflowFooter>
    {#snippet status()}
      {#if arcStore.selecting}
        <p class="text-sm font-medium">Loading ARC...</p>
        <p class="text-xs text-muted-foreground">Continue will be available when loading is complete.</p>
      {:else if arcStore.initialised}
        <p class="truncate text-sm font-medium">{arcStore.filename || "Demo ARC"}</p>
        <p class="text-xs text-muted-foreground">ARC selected. You can continue.</p>
      {:else}
        <p class="text-sm font-medium">Choose an ARC to continue</p>
        <p class="text-xs text-muted-foreground">Upload a JSON file or connect to DataHUB and select a project.</p>
      {/if}
    {/snippet}
    {#snippet actions()}
      <Button href="/filter-terms" disabled={!arcStore.initialised || arcStore.selecting}>Continue</Button>
    {/snippet}
  </WorkflowFooter>
</section>
