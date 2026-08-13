<template>
  <section class="collapsible" :class="{ 'is-open': open }">
    <button
      class="collapsible__header"
      type="button"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span class="collapsible__title">
        {{ title }}
        <span v-if="badge !== undefined && badge !== ''" class="collapsible__badge">{{ badge }}</span>
      </span>
      <svg
        class="collapsible__chevron"
        :class="{ 'is-open': open }"
        width="18"
        height="18"
        viewBox="0 0 20 20"
        fill="none"
      >
        <path d="M6 8l4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>
    <Transition name="collapse">
      <div v-show="open" class="collapsible__body">
        <slot />
      </div>
    </Transition>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(
  defineProps<{
    title: string
    badge?: string | number
    /** Sections default to collapsed unless explicitly opened. */
    defaultOpen?: boolean
  }>(),
  { defaultOpen: false },
)

const open = ref(props.defaultOpen)
</script>

<style scoped>
.collapsible {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: var(--r);
  box-shadow: var(--sh-1);
  margin-bottom: var(--s-4);
  overflow: hidden;
}

.collapsible__header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-3);
  padding: var(--s-4) var(--s-5);
  background: none;
  border: none;
  cursor: pointer;
  font-family: inherit;
  text-align: left;
  color: var(--ink);
  transition: background 0.15s ease;
}

.collapsible__header:hover {
  background: var(--bg);
}

.collapsible__title {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  font-size: var(--fs-md);
  font-weight: 600;
  letter-spacing: -0.01em;
}

.collapsible__badge {
  font-size: var(--fs-xs);
  font-weight: 600;
  color: var(--brand);
  background: var(--brand-soft);
  padding: 2px var(--s-2);
  border-radius: var(--r-pill);
}

.collapsible__chevron {
  color: var(--muted);
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.collapsible__chevron.is-open {
  transform: rotate(180deg);
}

.collapsible__body {
  padding: 0 var(--s-5) var(--s-5);
  border-top: 1px solid var(--line);
}

.collapse-enter-active,
.collapse-leave-active {
  transition: opacity 0.18s ease;
}

.collapse-enter-from,
.collapse-leave-to {
  opacity: 0;
}
</style>
