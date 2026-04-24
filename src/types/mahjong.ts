export enum Suit {
  WAN = 'wan',
  TIAO = 'tiao',
  TONG = 'tong'
}

export enum Wind {
  EAST = 0,
  SOUTH = 1,
  WEST = 2,
  NORTH = 3
}

export enum ActionType {
  PENG = 'peng',
  GANG = 'gang',
  HU = 'hu',
  CHI = 'chi',
  PASS = 'pass'
}

export enum HuType {
  PING_HU = 'pingHu',
  DUI_DUI_HU = 'duiDuiHu',
  QING_YI_SE = 'qingYiSe',
  QI_DUI = 'qiDui',
  LONG_QI_DUI = 'longQiDui',
  GANG_SHANG_HUA = 'gangShangHua',
  QIANG_GANG_HU = 'qiangGangHu',
  ZI_MO = 'ziMo',
  TIAN_HU = 'tianHu',
  DI_HU = 'diHu',
  JIN_GOU_DIAO = 'jinGouDiao'
}

export interface Tile {
  id: number;
  suit: Suit;
  value: number;
  name: string;
  display: string;
}

export interface Combination {
  type: 'peng' | 'gang' | 'chi' | 'anGang';
  tiles: Tile[];
  fromPlayer?: number;
}

export interface Player {
  index: number;
  name: string;
  wind: Wind;
  handTiles: Tile[];
  exposedTiles: Combination[];
  drawnTile: Tile | null;
  discardedTiles: Tile[];
  isAi: boolean;
  isHu: boolean;
  score: number;
  queMen: Suit | null;
  tingTiles: TingTile[];
}

export interface TingTile {
  tile: Tile;
  fan: number;
  huTypes: HuType[];
}

export interface RoundResult {
  winnerIndices: number[];
  huTiles: Tile[];
  fanCounts: number[];
  huTypes: HuType[][];
  isZiMo: boolean;
  isGangShangHua: boolean;
  isQiangGang: boolean;
  loserIndex?: number;
}

export interface GameState {
  players: Player[];
  deck: Tile[];
  currentPlayerIndex: number;
  bankerIndex: number;
  round: number;
  phase: 'idle' | 'playing' | 'actionWait' | 'result';
  lastDiscardedTile: Tile | null;
  lastDiscardedBy: number | null;
  actionOptions: ActionType[];
  actionPlayerIndex: number | null;
  roundResult: RoundResult | null;
  turnTimeLeft: number;
  totalTime: number;
  isBloodshed: boolean;
}
