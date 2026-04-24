<template>
  <div class="action-buttons">
    <button 
      v-for="action in displayActions"
      :key="action.type"
      class="action-btn"
      :class="btnClass(action.type)"
      @click="handleAction(action.type)"
    >
      {{ action.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ActionType } from '../types/mahjong';

const props = defineProps<{
  actions: ActionType[];
}>();

const emit = defineEmits<{
  (e: 'action', action: ActionType): void;
}>();

interface ActionConfig {
  type: ActionType;
  label: string;
}

const actionConfigs: ActionConfig[] = [
  { type: ActionType.HU, label: '胡' },
  { type: ActionType.GANG, label: '杠' },
  { type: ActionType.PENG, label: '碰' },
  { type: ActionType.PASS, label: '过' }
];

const displayActions = computed(() => {
  return actionConfigs.filter(a => props.actions.includes(a.type));
});

const btnClass = (type: ActionType) => {
  const classes: Record<ActionType, string> = {
    [ActionType.HU]: 'action-hu',
    [ActionType.GANG]: 'action-gang',
    [ActionType.PENG]: 'action-peng',
    [ActionType.PASS]: 'action-pass'
  };
  return classes[type];
};

const handleAction = (action: ActionType) => {
  emit('action', action);
};
</script>

<style scoped>
.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
  align-items: center;
}

.action-btn {
  padding: 12px 24px;
  font-size: 18px;
  font-weight: bold;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}

.action-hu {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.action-hu:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4);
}

.action-gang {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: white;
}

.action-gang:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 15px rgba(245, 158, 11, 0.4);
}

.action-peng {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
}

.action-peng:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
}

.action-pass {
  background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);
  color: white;
}

.action-pass:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 15px rgba(107, 114, 128, 0.4);
}

.action-btn:active {
  transform: scale(0.98);
}
</style>
