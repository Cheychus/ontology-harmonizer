<script lang="ts">
  import OntologyNetwork from "./OntologyNetwork.svelte";
</script>

<div class="section-networks" aria-hidden="true">
  <div class="network-edge network-left">
    <div class="network"><OntologyNetwork /></div>
  </div>
  <div class="network-edge network-right">
    <div class="network"><OntologyNetwork /></div>
  </div>
</div>

<style>
  .section-networks {
    position: absolute;
    inset: 0;
    overflow: hidden;
    color: var(--interaction);
    opacity: .24;
    pointer-events: none;
    z-index: -1;
  }

  .network-edge {
    position: absolute;
    inset-block: 0;
    width: clamp(4rem, 21%, 22rem);
    overflow: hidden;
    container-type: size;
  }

  .network-left {
    left: 0;
    mask-image: linear-gradient(to right, #000 15%, transparent);
  }

  .network-right {
    right: 0;
    mask-image: linear-gradient(to left, #000 15%, transparent);
  }

  .network {
    position: absolute;
    top: 50%;
    left: 50%;
    width: max(24rem, 100cqh);
    height: 100cqw;
    transform: translate(-50%, -50%) rotate(90deg);
  }

  .network-right .network {
    transform: translate(-50%, -50%) rotate(-90deg);
  }
</style>
