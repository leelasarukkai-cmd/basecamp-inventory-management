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

<script>
import { ref, onMounted, computed } from 'vue'
import { api } from './api'
import { useAuth } from './composables/useAuth'
import { useI18n } from './composables/useI18n'
import FilterBar from './components/FilterBar.vue'
import ProfileMenu from './components/ProfileMenu.vue'
import ProfileDetailsModal from './components/ProfileDetailsModal.vue'
import TasksModal from './components/TasksModal.vue'
import LanguageSwitcher from './components/LanguageSwitcher.vue'

export default {
  name: 'App',
  components: {
    FilterBar,
    ProfileMenu,
    ProfileDetailsModal,
    TasksModal,
    LanguageSwitcher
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
  /* Color — baby pink theme */
  --ink: #4a1233;         /* primary text / headings (deep plum for contrast) */
  --ink-2: #6b2447;       /* body text */
  --muted: #9d5a76;       /* secondary / labels */
  --faint: #c98fab;       /* placeholder / icons */
  --line: #f6c9da;        /* borders / dividers */
  --line-2: #efb0cb;      /* input borders */
  --bg: #ffe4ec;          /* app background (baby pink) */
  --panel: #fff6fa;       /* cards / surfaces (pale pink) */
  --panel-2: #ffe9f2;     /* subtle fills / tracks */
  --brand: #d6336c;       /* primary action / active (deep rose) */
  --brand-2: #ec4899;     /* accents / focus ring */
  --brand-soft: #ffd6e6;  /* active/hover tint */
  --success: #059669; --success-soft: #d1fae5; --success-ink: #065f46;
  --warn: #d97706;    --warn-soft: #fed7aa;    --warn-ink: #92400e;
  --danger: #dc2626;  --danger-soft: #fecaca;  --danger-ink: #991b1b;
  --info-soft: #ffd6e6; --info-ink: #c2185b;

  /* Space — 4/8px grid */
  --s-1: 4px; --s-2: 8px; --s-3: 12px; --s-4: 16px; --s-5: 24px; --s-6: 32px; --s-7: 48px;

  /* Radius */
  --r-sm: 6px; --r: 10px; --r-lg: 14px; --r-pill: 9999px;

  /* Shadow */
  --sh-1: 0 1px 2px rgba(157,45,90,.06), 0 1px 3px rgba(157,45,90,.08);
  --sh-2: 0 4px 12px rgba(157,45,90,.10);
  --sh-pop: 0 12px 32px rgba(157,45,90,.20);

  /* Type scale */
  --fs-xs: .75rem; --fs-sm: .875rem; --fs-md: 1rem; --fs-lg: 1.125rem;
  --fs-xl: 1.5rem; --fs-2xl: 1.875rem;

  /* Shell */
  --sidebar-w: 248px;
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
