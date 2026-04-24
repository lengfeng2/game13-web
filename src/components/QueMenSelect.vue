<template>
  <div class="que-men-overlay">
    <div class="que-men-modal">
      <h2 class="modal-title">请选择缺门</h2>
      <p class="modal-desc">四川麻将规则：必须缺少一门才能胡牌</p>
      <div class="suit-options">
        <button 
          class="suit-btn suit-wan" @click="selectSuit(Suit.WAN)">
          <span class="suit-icon">万</span>
          <span class="suit-name">万子</span>
        </button>
        <button 
          class="suit-btn suit-tiao" @click="selectSuit(Suit.TIAO)">
          <span class="suit-icon">条</span>
          <span class="suit-name">条子</span>
        </button>
        <button 
          class="suit-btn suit-tong" @click="selectSuit(Suit.TONG)">
          <span class="suit-icon">筒</span>
          <span class="suit-name">筒子</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Suit } from '../types/mahjong';

const emit = defineEmits<{
  (e: 'select', suit: Suit): void;
}>();

const selectSuit = (suit: Suit) => {
  emit('select', suit);
};
</script>

<style scoped>
.que-men-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.que-men-modal {
  background: linear-gradient(135deg, #2c5530 0%, #1a3a1e 100%);
  border-radius: 16px;
  padding: 32px 48px;
  text-align: center;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  border: 2px solid #fbbf24;
}

.modal-title {
  color: #fbbf24;
  font-size: 28px;
  margin-bottom: 8px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.modal-desc {
  color: #d4d4d4;
  font-size: 14px;
  margin-bottom: 24px;
}

.suit-options {
  display: flex;
  gap: 24px;
  justify-content: center;
}

.suit-btn {
  width: 100px;
  height: 140px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.suit-btn:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
}

.suit-wan {
  background: linear-gradient(135deg, #fecaca 0%, #fca5a5 50%, #f87171 100%);
  border: 3px solid #dc2626;
}

.suit-wan:hover {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 50%, #fca5a5 100%);
}

.suit-tiao {
  background: linear-gradient(135deg, #bbf7d0 0%, #86efac 50%, #4ade80 100%);
  border: 3px solid #16a34a;
}

.suit-tiao:hover {
  background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 50%, #86efac 100%);
}

.suit-tong {
  background: linear-gradient(135deg, #bfdbfe 0%, #93c5fd 50%, #60a5fa 100%);
  border: 3px solid #2563eb;
}

.suit-tong:hover {
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 50%, #93c5fd 100%);
}

.suit-icon {
  font-size: 48px;
  font-weight: bold;
}

.suit-wan .suit-icon {
  color: #dc2626;
}

.suit-tiao .suit-icon {
  color: #16a34a;
}

.suit-tong .suit-icon {
  color: #2563eb;
}

.suit-name {
  font-size: 18px;
  font-weight: bold;
  color: #1f2937;
}
</style>
