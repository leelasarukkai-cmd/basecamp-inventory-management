<template>
  <div class="app">
    <aside class="sidebar">
      <div class="sidebar-brand">
        <h1>{{ t('nav.companyName') }}</h1>
        <span class="subtitle">{{ t('nav.subtitle') }}</span>
      </div>
      <nav class="side-nav">
        <router-link to="/" :class="{ active: $route.path === '/' }">
          {{ t('nav.overview') }}
        </router-link>
        <router-link to="/inventory" :class="{ active: $route.path === '/inventory' }">
          {{ t('nav.inventory') }}
        </router-link>
        <router-link to="/orders" :class="{ active: $route.path === '/orders' }">
          {{ t('nav.orders') }}
        </router-link>
        <router-link to="/spending" :class="{ active: $route.path === '/spending' }">
          {{ t('nav.finance') }}
        </router-link>
        <router-link to="/demand" :class="{ active: $route.path === '/demand' }">
          {{ t('nav.demandForecast') }}
        </router-link>
        <router-link to="/reports" :class="{ active: $route.path === '/reports' }">
          Reports
        </router-link>
      </nav>
      <div class="sidebar-footer">
        <ThemeToggle />
        <LanguageSwitcher />
        <ProfileMenu
          @show-profile-details="showProfileDetails = true"
          @show-tasks="showTasks = true"
        />
      </div>
    </aside>
    <div class="content">
      <FilterBar />
      <main class="main-content">
        <router-view />
      </main>
    </div>

    <ProfileDetailsModal
      :is-open="showProfileDetails"
      @close="showProfileDetails = false"
    />

    <TasksModal
      :is-open="showTasks"
      :tasks="tasks"
      @close="showTasks = false"
      @add-task="addTask"
      @delete-task="deleteTask"
      @toggle-task="toggleTask"
    />
  </div>
</template>

<script lang="ts">
import { ref, onMounted, computed } from 'vue'
import { api } from './api'
import { useAuth } from './composables/useAuth'
import { useI18n } from './composables/useI18n'
import FilterBar from './components/FilterBar.vue'
import ProfileMenu from './components/ProfileMenu.vue'
import ProfileDetailsModal from './components/ProfileDetailsModal.vue'
import TasksModal from './components/TasksModal.vue'
import LanguageSwitcher from './components/LanguageSwitcher.vue'
import ThemeToggle from './components/ThemeToggle.vue'

export default {
  name: 'App',
  components: {
    FilterBar,
    ProfileMenu,
    ProfileDetailsModal,
    TasksModal,
    LanguageSwitcher,
    ThemeToggle
  },
  setup() {
    const { currentUser } = useAuth()
    const { t } = useI18n()
    const showProfileDetails = ref(false)
    const showTasks = ref(false)
    const apiTasks = ref([])

    // Merge mock tasks from currentUser with API tasks
    const tasks = computed(() => {
      return [...currentUser.value.tasks, ...apiTasks.value]
    })

    const loadTasks = async () => {
      try {
        apiTasks.value = await api.getTasks()
      } catch (err) {
        console.error('Failed to load tasks:', err)
      }
    }

    const addTask = async (taskData) => {
      try {
        const newTask = await api.createTask(taskData)
        // Add new task to the beginning of the array
        apiTasks.value.unshift(newTask)
      } catch (err) {
        console.error('Failed to add task:', err)
      }
    }

    const deleteTask = async (taskId) => {
      try {
        // Check if it's a mock task (from currentUser)
        const isMockTask = currentUser.value.tasks.some(t => t.id === taskId)

        if (isMockTask) {
          // Remove from mock tasks
          const index = currentUser.value.tasks.findIndex(t => t.id === taskId)
          if (index !== -1) {
            currentUser.value.tasks.splice(index, 1)
          }
        } else {
          // Remove from API tasks
          await api.deleteTask(taskId)
          apiTasks.value = apiTasks.value.filter(t => t.id !== taskId)
        }
      } catch (err) {
        console.error('Failed to delete task:', err)
      }
    }

    const toggleTask = async (taskId) => {
      try {
        // Check if it's a mock task (from currentUser)
        const mockTask = currentUser.value.tasks.find(t => t.id === taskId)

        if (mockTask) {
          // Toggle mock task status
          mockTask.status = mockTask.status === 'pending' ? 'completed' : 'pending'
        } else {
          // Toggle API task
          const updatedTask = await api.toggleTask(taskId)
          const index = apiTasks.value.findIndex(t => t.id === taskId)
          if (index !== -1) {
            apiTasks.value[index] = updatedTask
          }
        }
      } catch (err) {
        console.error('Failed to toggle task:', err)
      }
    }

    onMounted(loadTasks)

    return {
      t,
      showProfileDetails,
      showTasks,
      tasks,
      addTask,
      deleteTask,
      toggleTask
    }
  }
}
</script>

<style>
:root {
  /* Color — chic French minimalist: white + soft grey with a baby-pink accent */
  --ink: #2b2a2e;         /* primary text / headings (warm soft-black) */
  --ink-2: #55535b;       /* body text */
  --muted: #928f99;       /* secondary / labels (grey) */
  --faint: #bdbac4;       /* placeholder / icons */
  --line: #eee7ea;        /* borders / dividers (soft warm grey) */
  --line-2: #e3dbe0;      /* input borders */
  --bg: #faf8f9;          /* app background (warm white, not pink) */
  --panel: #ffffff;       /* cards / surfaces */
  --panel-2: #f7f1f4;     /* subtle fills / tracks (blush grey) */
  --brand: #d06a92;       /* primary action / active (chic rose, legible on white) */
  --brand-2: #e08fae;     /* accents / focus ring */
  --brand-soft: #fce7ef;  /* baby-pink active / hover tint */
  --success: #4f9d84; --success-soft: #e2f2ec; --success-ink: #276b56;
  --warn: #c98a3a;    --warn-soft: #f8ecd9;    --warn-ink: #875a1c;
  --danger: #cf5a6b;  --danger-soft: #fbe4e7;  --danger-ink: #9c3341;
  --info-soft: #fce7ef; --info-ink: #b04b74;

  /* Space — 4/8px grid */
  --s-1: 4px; --s-2: 8px; --s-3: 12px; --s-4: 16px; --s-5: 24px; --s-6: 32px; --s-7: 48px;

  /* Radius */
  --r-sm: 6px; --r: 10px; --r-lg: 14px; --r-pill: 9999px;

  /* Shadow — soft, minimal */
  --sh-1: 0 1px 2px rgba(15,23,42,.04), 0 1px 3px rgba(15,23,42,.06);
  --sh-2: 0 4px 14px rgba(15,23,42,.08);
  --sh-pop: 0 16px 40px rgba(15,23,42,.16);

  /* Type scale */
  --fs-xs: .75rem; --fs-sm: .875rem; --fs-md: 1rem; --fs-lg: 1.125rem;
  --fs-xl: 1.5rem; --fs-2xl: 1.875rem;

  /* Shell */
  --sidebar-w: 248px;
}

/* Dark mode — set on <html data-theme="dark"> by useTheme() — warm near-black + baby pink */
:root[data-theme="dark"] {
  --ink: #f5f1f3;
  --ink-2: #d6cfd3;
  --muted: #9f97a1;
  --faint: #6d6672;
  --line: #2a2530;
  --line-2: #3a3341;
  --bg: #17141a;
  --panel: #1f1b24;
  --panel-2: #282331;
  --brand: #f0a8c4;
  --brand-2: #f4bcd2;
  --brand-soft: #33222d;
  --success: #6bbfa3; --success-soft: #16302a; --success-ink: #9fdcc8;
  --warn: #e0b874;    --warn-soft: #332813;    --warn-ink: #f2cf92;
  --danger: #e88a97;  --danger-soft: #35201f;  --danger-ink: #f2b3bc;
  --info-soft: #33222d; --info-ink: #f0a8c4;

  --sh-1: 0 1px 2px rgba(0,0,0,.32), 0 1px 3px rgba(0,0,0,.38);
  --sh-2: 0 4px 14px rgba(0,0,0,.44);
  --sh-pop: 0 16px 40px rgba(0,0,0,.58);
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background: var(--bg);
  color: var(--ink-2);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  transition: background-color 0.2s ease, color 0.2s ease;
}

/* ===== Shell: left sidebar ===== */
.app {
  display: grid;
  grid-template-columns: var(--sidebar-w) 1fr;
  min-height: 100vh;
}

.sidebar {
  position: sticky;
  top: 0;
  align-self: start;
  height: 100vh;
  overflow-y: auto;
  background: var(--panel);
  border-right: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
  padding: var(--s-5) var(--s-3);
  z-index: 100;
}

.sidebar-brand { padding: 0 var(--s-2) var(--s-4); }

.sidebar-brand h1 {
  font-size: var(--fs-lg);
  font-weight: 700;
  color: var(--ink);
  letter-spacing: -0.02em;
}

.sidebar-brand .subtitle {
  display: block;
  margin-top: var(--s-1);
  font-size: var(--fs-xs);
  color: var(--muted);
}

.side-nav {
  display: flex;
  flex-direction: column;
  gap: var(--s-1);
}

.side-nav a {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--s-3);
  padding: var(--s-3) var(--s-3);
  border-radius: var(--r-sm);
  color: var(--muted);
  text-decoration: none;
  font-weight: 500;
  font-size: var(--fs-sm);
  transition: background .15s ease, color .15s ease;
}

.side-nav a:hover {
  color: var(--ink);
  background: var(--panel-2);
}

.side-nav a.active {
  color: var(--brand);
  background: var(--brand-soft);
}

.side-nav a.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: var(--r-pill);
  background: var(--brand);
}

.sidebar-footer {
  margin-top: auto;
  padding-top: var(--s-3);
  border-top: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.content {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: var(--s-5) var(--s-6);
}

/* Responsive: narrow the sidebar (labels stay reachable) so the page never
   scrolls horizontally. Nav is text-only, so labels are kept, not hidden. */
@media (max-width: 900px) {
  :root { --sidebar-w: 176px; }
  .sidebar { padding: var(--s-4) var(--s-2); }
  .side-nav a { padding: var(--s-2) var(--s-3); }
  .main-content { padding: var(--s-4) var(--s-4); }
}

.page-header {
  margin-bottom: var(--s-5);
}

.page-header h2 {
  font-size: var(--fs-2xl);
  font-weight: 700;
  color: var(--ink);
  margin-bottom: var(--s-1);
  letter-spacing: -0.025em;
}

.page-header p {
  color: var(--muted);
  font-size: var(--fs-sm);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--s-4);
  margin-bottom: var(--s-5);
}

.stat-card {
  background: var(--panel);
  padding: var(--s-5);
  border-radius: var(--r);
  border: 1px solid var(--line);
  box-shadow: var(--sh-1);
  transition: border-color .2s ease, box-shadow .2s ease;
}

.stat-card:hover {
  border-color: var(--line-2);
  box-shadow: var(--sh-2);
}

.stat-label {
  color: var(--muted);
  font-size: var(--fs-sm);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: var(--s-2);
}

.stat-value {
  font-size: var(--fs-2xl);
  font-weight: 700;
  color: var(--ink);
  letter-spacing: -0.025em;
}

.stat-card.warning .stat-value {
  color: var(--warn);
}

.stat-card.success .stat-value {
  color: var(--success);
}

.stat-card.danger .stat-value {
  color: var(--danger);
}

.stat-card.info .stat-value {
  color: var(--brand);
}

.card {
  background: var(--panel);
  border-radius: var(--r);
  padding: var(--s-5);
  border: 1px solid var(--line);
  box-shadow: var(--sh-1);
  margin-bottom: var(--s-5);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--s-4);
  padding-bottom: var(--s-3);
  border-bottom: 1px solid var(--line);
}

.card-title {
  font-size: var(--fs-lg);
  font-weight: 700;
  color: var(--ink);
  letter-spacing: -0.025em;
}

.table-container {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

thead {
  background: var(--bg);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

th {
  text-align: left;
  padding: var(--s-2) var(--s-3);
  font-weight: 600;
  color: var(--ink-2);
  font-size: var(--fs-xs);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

td {
  padding: var(--s-2) var(--s-3);
  border-top: 1px solid var(--panel-2);
  color: var(--ink-2);
  font-size: var(--fs-sm);
}

tbody tr {
  transition: background-color 0.15s ease;
}

tbody tr:hover {
  background: var(--bg);
}

.badge {
  display: inline-block;
  padding: 5px var(--s-3);
  border-radius: var(--r-sm);
  font-size: var(--fs-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

.badge.success {
  background: var(--success-soft);
  color: var(--success-ink);
}

.badge.warning {
  background: var(--warn-soft);
  color: var(--warn-ink);
}

.badge.danger {
  background: var(--danger-soft);
  color: var(--danger-ink);
}

.badge.info {
  background: var(--info-soft);
  color: var(--info-ink);
}

.badge.increasing {
  background: var(--success-soft);
  color: var(--success-ink);
}

.badge.decreasing {
  background: var(--danger-soft);
  color: var(--danger-ink);
}

.badge.stable {
  background: var(--info-soft);
  color: var(--info-ink);
}

.badge.high {
  background: var(--danger-soft);
  color: var(--danger-ink);
}

.badge.medium {
  background: var(--warn-soft);
  color: var(--warn-ink);
}

.badge.low {
  background: var(--info-soft);
  color: var(--info-ink);
}

.loading {
  text-align: center;
  padding: var(--s-6);
  color: var(--muted);
  font-size: var(--fs-sm);
}

.error {
  background: var(--danger-soft);
  border: 1px solid var(--danger);
  color: var(--danger-ink);
  padding: var(--s-4);
  border-radius: var(--r-sm);
  margin: var(--s-4) 0;
  font-size: var(--fs-sm);
}
</style>
