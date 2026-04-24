import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';
import { MahjongGame } from '../game/MahjongGame';
import { GameState, Tile, Suit, ActionType, Player } from '../types/mahjong';

const game = ref<MahjongGame | null>(null);
const gameState = ref<GameState | null>(null);
const selectedTile = ref<Tile | null>(null);
const timerInterval = ref<number | null>(null);
const showQueMenSelect = ref(false);

export function useGame() {
  const initGame = () => {
    game.value = new MahjongGame();
    gameState.value = game.value.getState();
  };

  const startGame = () => {
    if (!game.value) return;
    
    game.value.startNewRound();
    gameState.value = game.value.getState();
    
    const player0 = gameState.value.players[0];
    if (!player0.queMen) {
      showQueMenSelect.value = true;
    }
    
    startTimer();
  };

  const selectQueMen = (suit: Suit) => {
    if (!game.value) return;
    
    game.value.setQueMen(0, suit);
    showQueMenSelect.value = false;
    gameState.value = game.value.getState();
  };

  const startTimer = () => {
    if (timerInterval.value) {
      clearInterval(timerInterval.value);
    }
    
    timerInterval.value = window.setInterval(() => {
      if (game.value) {
        game.value.updateTurnTime();
        gameState.value = game.value.getState();
        
        if (gameState.value.phase === 'result') {
          stopTimer();
        }
      }
    }, 1000);
  };

  const stopTimer = () => {
    if (timerInterval.value) {
      clearInterval(timerInterval.value);
      timerInterval.value = null;
    }
  };

  const selectTileForDiscard = (tile: Tile) => {
    if (!gameState.value || gameState.value.phase !== 'playing') return;
    if (gameState.value.currentPlayerIndex !== 0) return;
    
    selectedTile.value = selectedTile.value?.id === tile.id ? null : tile;
  };

  const discardSelectedTile = () => {
    if (!game.value || !selectedTile.value) return;
    
    game.value.discardTile(selectedTile.value);
    selectedTile.value = null;
    gameState.value = game.value.getState();
  };

  const takeAction = (action: ActionType) => {
    if (!game.value) return;
    
    game.value.takeAction(action);
    gameState.value = game.value.getState();
  };

  const isPlayerTurn = computed(() => {
    return gameState.value?.currentPlayerIndex === 0;
  });

  const player0 = computed(() => {
    return gameState.value?.players[0];
  });

  const remainingTiles = computed(() => {
    return game.value?.getRemainingTilesCount() || 0;
  });

  const getPlayerByPosition = (position: number): Player | undefined => {
    if (!gameState.value) return undefined;
    
    const actualIndex = (0 + position) % 4;
    return gameState.value.players[actualIndex];
  };

  onMounted(() => {
    initGame();
  });

  onUnmounted(() => {
    stopTimer();
  });

  return {
    game,
    gameState,
    selectedTile,
    showQueMenSelect,
    isPlayerTurn,
    player0,
    remainingTiles,
    initGame,
    startGame,
    selectQueMen,
    selectTileForDiscard,
    discardSelectedTile,
    takeAction,
    getPlayerByPosition
  };
}
