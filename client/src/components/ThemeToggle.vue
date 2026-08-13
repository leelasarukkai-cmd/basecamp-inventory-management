<template>
  <button
    class="theme-toggle"
    type="button"
    :aria-label="isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
    @click="toggleTheme"
  >
    <span class="theme-toggle__track" :class="{ 'is-dark': isDark() }">
      <span class="theme-toggle__thumb">
        <!-- Sun (light) -->
        <svg v-if="!isDark()" width="14" height="14" viewBox="0 0 20 20" fill="none">
          <circle cx="10" cy="10" r="3.5" stroke="currentColor" stroke-width="1.6" />
          <path
            d="M10 2v2M10 16v2M2 10h2M16 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M15.8 4.2l-1.4 1.4M5.6 14.4l-1.4 1.4"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
          />
        </svg>
        <!-- Moon (dark) -->
        <svg v-else width="14" height="14" viewBox="0 0 20 20" fill="none">
          <path
            d="M16 11.5A6.5 6.5 0 018.5 4a6.5 6.5 0 100 12 6.5 6.5 0 007.5-4.5z"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linejoin="round"
          />
        </svg>
      </span>
    </span>
    <span class="theme-toggle__label">{{ isDark() ? 'Dark' : 'Light' }}</span>
  </button>
</template>

<script setup lang="ts">
import { useTheme } from '../composables/useTheme'

const { isDark, toggleTheme } = useTheme()
</script>

<style scoped>
.theme-toggle {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  width: 100%;
  padding: var(--s-2) var(--s-3);
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
  cursor: pointer;
  font-family: inherit;
  font-size: var(--fs-sm);
  font-weight: 500;
  color: var(--ink-2);
  transition: background 0.15s ease, border-color 0.15s ease;
}

.theme-toggle:hover {
  background: var(--bg);
  border-color: var(--line-2);
}

.theme-toggle__track {
  position: relative;
  width: 40px;
  height: 22px;
  border-radius: var(--r-pill);
  background: var(--panel-2);
  border: 1px solid var(--line);
  flex-shrink: 0;
  transition: background 0.2s ease;
}

.theme-toggle__track.is-dark {
  background: var(--brand-soft);
}

.theme-toggle__thumb {
  position: absolute;
  top: 1px;
  left: 1px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--panel);
  color: var(--brand);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--sh-1);
  transition: transform 0.2s ease, color 0.2s ease;
}

.theme-toggle__track.is-dark .theme-toggle__thumb {
  transform: translateX(18px);
}

.theme-toggle__label {
  font-weight: 500;
}
</style>
