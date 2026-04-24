<template>
  <div class="game-container">
    <div class="game-header">
      <div class="game-title">四川麻将 - 血战到底</div>
      <div class="game-info" v-if="gameState">
        <span class="info-item">第 {{ gameState.round }} 局</span>
        <span class="info-item">剩余: {{ remainingTiles }} 张</span>
        <span class="info-item timer" :class="{ 'warning': gameState.turnTimeLeft <= 5 }">
          {{ gameState.turnTimeLeft }}s
        </span>
      </div>
      <div class="game-controls">
        <button class="control-btn" :class="{ 'active': isAutoPlay }" @click="toggleAutoPlay">
          {{ isAutoPlay ? '托管中' : '托管' }}
        </button>
        <button class="control-btn" :class="{ 'active': isSoundEnabled }" @click="toggleGameSound">
          {{ isSoundEnabled ? '🔊' : '🔇' }}
        </button>
      </div>
    </div>

    <div class="game-table">
      <div class="player player-top">
        <PlayerInfo
          v-if="getPlayerByPosition(2)"
          :player-name="getPlayerByPosition(2)?.name || ''"
          :wind="getPlayerByPosition(2)?.wind || 0"
          :score="getPlayerByPosition(2)?.score || 0"
          :is-banker="gameState?.bankerIndex === 2"
          :is-hu="getPlayerByPosition(2)?.isHu"
          :is-current-player="gameState?.currentPlayerIndex === 2"
          position="top"
        />
        <DiscardedTiles
          v-if="getPlayerByPosition(2)"
          :discarded-tiles="getPlayerByPosition(2)?.discardedTiles || []"
          position="top"
        />
      </div>

      <div class="player player-left">
        <PlayerInfo
          v-if="getPlayerByPosition(1)"
          :player-name="getPlayerByPosition(1)?.name || ''"
          :wind="getPlayerByPosition(1)?.wind || 0"
          :score="getPlayerByPosition(1)?.score || 0"
          :is-banker="gameState?.bankerIndex === 1"
          :is-hu="getPlayerByPosition(1)?.isHu"
          :is-current-player="gameState?.currentPlayerIndex === 1"
          position="left"
        />
        <DiscardedTiles
          v-if="getPlayerByPosition(1)"
          :discarded-tiles="getPlayerByPosition(1)?.discardedTiles || []"
          position="left"
        />
      </div>

      <div class="player player-right">
        <PlayerInfo
          v-if="getPlayerByPosition(3)"
          :player-name="getPlayerByPosition(3)?.name || ''"
          :wind="getPlayerByPosition(3)?.wind || 0"
          :score="getPlayerByPosition(3)?.score || 0"
          :is-banker="gameState?.bankerIndex === 3"
          :is-hu="getPlayerByPosition(3)?.isHu"
          :is-current-player="gameState?.currentPlayerIndex === 3"
          position="right"
        />
        <DiscardedTiles
          v-if="getPlayerByPosition(3)"
          :discarded-tiles="getPlayerByPosition(3)?.discardedTiles || []"
          position="right"
        />
      </div>

      <div class="table-center">
        <div class="last-discarded" v-if="gameState?.lastDiscardedTile">
          <div class="discarded-label">最近打出 ({{ getLastDiscardedPlayerName() }})</div>
          <MahjongTile :tile="gameState.lastDiscardedTile" :is-discarded="true" />
        </div>
      </div>

      <div class="player player-bottom">
        <PlayerInfo
          v-if="player0"
          :player-name="player0.name"
          :wind="player0.wind"
          :score="player0.score"
          :is-banker="gameState?.bankerIndex === 0"
          :is-hu="player0.isHu"
          :is-current-player="gameState?.currentPlayerIndex === 0"
          :is-ting="player0.tingTiles.length > 0"
          position="bottom"
        />
        
        <TingHint 
          v-if="player0?.tingTiles.length > 0"
          :ting-tiles="player0.tingTiles"
        />
        
        <PlayerHand
          v-if="player0"
          :hand-tiles="player0.handTiles"
          :exposed-tiles="player0.exposedTiles"
          :drawn-tile="player0.drawnTile"
          :selected-tile="selectedTile"
          :ting-tiles="player0.tingTiles"
          :is-player-turn="isPlayerTurn"
          :show-action-options="gameState?.phase === 'actionWait'"
          @select="selectTileForDiscard"
        />

        <div class="action-area">
          <ActionButtons
            v-if="gameState?.phase === 'actionWait' && gameState.actionPlayerIndex === 0"
            :actions="gameState.actionOptions"
            @action="takeAction"
          />
          
          <button
            v-else-if="isPlayerTurn && selectedTile && gameState?.phase === 'playing' && !isAutoPlay"
            class="discard-btn"
            @click="discardSelectedTile"
          >
            打出
          </button>
          
          <div v-else-if="isPlayerTurn && gameState?.phase === 'playing' && isAutoPlay" class="auto-play-indicator">
            托管自动出牌中...
          </div>
        </div>
      </div>
    </div>

    <div class="start-screen" v-if="gameState?.phase === 'idle'">
      <button class="start-btn" @click="startGame">
        开始游戏
      </button>
    </div>

    <QueMenSelect
      v-if="showQueMenSelect"
      @select="selectQueMen"
    />

    <ResultPanel
      v-if="gameState?.phase === 'result' && gameState.roundResult"
      :players="gameState.players"
      :round-result="gameState.roundResult"
      @next-round="startGame"
    />
  </div>
</template>

<script setup lang="ts">
import { useGame } from './composables/useGame';
import MahjongTile from './components/MahjongTile.vue';
import PlayerHand from './components/PlayerHand.vue';
import PlayerInfo from './components/PlayerInfo.vue';
import DiscardedTiles from './components/DiscardedTiles.vue';
import ActionButtons from './components/ActionButtons.vue';
import QueMenSelect from './components/QueMenSelect.vue';
import TingHint from './components/TingHint.vue';
import ResultPanel from './components/ResultPanel.vue';

const {
  gameState,
  selectedTile,
  showQueMenSelect,
  isPlayerTurn,
  player0,
  remainingTiles,
  isAutoPlay,
  isSoundEnabled,
  startGame,
  selectQueMen,
  selectTileForDiscard,
  discardSelectedTile,
  takeAction,
  getPlayerByPosition,
  toggleAutoPlay,
  toggleGameSound
} = useGame();

const getLastDiscardedPlayerName = (): string => {
  if (gameState.value?.lastDiscardedBy === null || gameState.value?.lastDiscardedBy === undefined) {
    return '';
  }
  const playerIndex = gameState.value.lastDiscardedBy;
  const player = gameState.value.players[playerIndex];
  return player?.name || '';
};
</script>

<style scoped>
.game-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #1a472a 0%, #2d5a3f 50%, #1a472a 100%);
  overflow: hidden;
}

.game-header {
  height: 60px;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  border-bottom: 2px solid rgba(251, 191, 36, 0.5);
}

.game-title {
  font-size: 24px;
  font-weight: bold;
  color: #fbbf24;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.game-info {
  display: flex;
  gap: 24px;
  align-items: center;
}

.game-controls {
  display: flex;
  gap: 12px;
  align-items: center;
}

.control-btn {
  padding: 8px 16px;
  font-size: 14px;
  font-weight: bold;
  background: rgba(255, 255, 255, 0.1);
  color: #e5e7eb;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.control-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.control-btn.active {
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
  border-color: #22c55e;
  color: white;
}

.info-item {
  font-size: 16px;
  color: #e5e7eb;
  font-weight: 500;
}

.timer {
  font-size: 18px;
  font-weight: bold;
  padding: 4px 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}

.timer.warning {
  color: #f87171;
  background: rgba(248, 113, 113, 0.2);
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

.game-table {
  flex: 1;
  display: grid;
  grid-template-rows: 180px 1fr 220px;
  grid-template-columns: 140px 1fr 140px;
  gap: 8px;
  padding: 16px;
  position: relative;
}

.player {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.player-top {
  grid-column: 1 / 4;
  grid-row: 1;
  flex-direction: column-reverse;
}

.player-left {
  grid-column: 1;
  grid-row: 2;
}

.player-right {
  grid-column: 3;
  grid-row: 2;
}

.player-bottom {
  grid-column: 1 / 4;
  grid-row: 3;
  flex-direction: column;
}

.table-center {
  grid-column: 2;
  grid-row: 2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.last-discarded {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 12px;
}

.discarded-label {
  font-size: 12px;
  color: #9ca3af;
}

.action-area {
  min-height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 8px;
}

.discard-btn {
  padding: 12px 32px;
  font-size: 16px;
  font-weight: bold;
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.discard-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
}

.discard-btn:active {
  transform: translateY(0);
}

.auto-play-indicator {
  padding: 12px 24px;
  background: rgba(34, 197, 94, 0.2);
  border: 2px solid #22c55e;
  border-radius: 8px;
  color: #4ade80;
  font-weight: bold;
  animation: pulse 1s infinite;
}

.start-screen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.5);
  z-index: 100;
}

.start-btn {
  padding: 16px 48px;
  font-size: 24px;
  font-weight: bold;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  color: #1f2937;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(251, 191, 36, 0.4);
}

.start-btn:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(251, 191, 36, 0.5);
}

.start-btn:active {
  transform: translateY(0);
}
</style>
