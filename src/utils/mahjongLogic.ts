import { Tile, Suit, HuType, Combination, TingTile } from '../types/mahjong';
import { sortTiles, countTiles, getTileKey, createTile, isSameTile } from './tileUtils';

export function isHu(
  tiles: Tile[],
  exposedCombinations: Combination[] = [],
  drawnTile: Tile | null = null
): { isHu: boolean; huTypes: HuType[]; fan: number } {
  const allTiles = drawnTile ? [...tiles, drawnTile] : [...tiles];
  
  if (allTiles.length !== 14) {
    return { isHu: false, huTypes: [], fan: 0 };
  }

  const sortedTiles = sortTiles(allTiles);
  const huResults: { huTypes: HuType[]; fan: number }[] = [];

  const standardResult = checkStandardHu(sortedTiles, exposedCombinations);
  if (standardResult) {
    huResults.push(standardResult);
  }

  const qiDuiResult = checkQiDui(sortedTiles, exposedCombinations);
  if (qiDuiResult) {
    huResults.push(qiDuiResult);
  }

  if (huResults.length === 0) {
    return { isHu: false, huTypes: [], fan: 0 };
  }

  const bestResult = huResults.reduce((best, current) => 
    current.fan > best.fan ? current : best
  );

  return { isHu: true, ...bestResult };
}

function checkStandardHu(tiles: Tile[], exposedCombinations: Combination[]): { huTypes: HuType[]; fan: number } | null {
  const counts = countTiles(tiles);
  const pairs = findPairs(counts);
  
  for (const pairKey of pairs) {
    const tempCounts = new Map(counts);
    const pairCount = tempCounts.get(pairKey) || 0;
    tempCounts.set(pairKey, pairCount - 2);
    
    if (canFormFourMelds(tempCounts)) {
      const huTypes: HuType[] = [];
      let fan = 1;

      const allCombinations = [...exposedCombinations];
      const isQingYiSe = checkQingYiSe(tiles, allCombinations);
      if (isQingYiSe) {
        huTypes.push(HuType.QING_YI_SE);
        fan *= 4;
      }

      const isDuiDuiHu = checkDuiDuiHu(tempCounts, exposedCombinations, tiles, pairKey);
      if (isDuiDuiHu) {
        huTypes.push(HuType.DUI_DUI_HU);
        fan *= 2;
      }

      const isJinGouDiao = checkJinGouDiao(tiles, exposedCombinations);
      if (isJinGouDiao) {
        huTypes.push(HuType.JIN_GOU_DIAO);
        fan *= 2;
      }

      if (huTypes.length === 0) {
        huTypes.push(HuType.PING_HU);
      }

      return { huTypes, fan };
    }
  }
  
  return null;
}

function findPairs(counts: Map<string, number>): string[] {
  const pairs: string[] = [];
  for (const [key, count] of counts) {
    if (count >= 2) {
      pairs.push(key);
    }
  }
  return pairs;
}

function canFormFourMelds(counts: Map<string, number>): boolean {
  const sortedKeys = Array.from(counts.keys()).filter(k => (counts.get(k) || 0) > 0).sort();
  if (sortedKeys.length === 0) return true;

  const firstKey = sortedKeys[0];
  const firstCount = counts.get(firstKey) || 0;
  const [firstSuit, firstValue] = parseTileKey(firstKey);

  if (firstCount >= 3) {
    const newCounts = new Map(counts);
    newCounts.set(firstKey, firstCount - 3);
    if (canFormFourMelds(newCounts)) {
      return true;
    }
  }

  const key2 = `${firstSuit}:${firstValue + 1}`;
  const key3 = `${firstSuit}:${firstValue + 2}`;
  const count2 = counts.get(key2) || 0;
  const count3 = counts.get(key3) || 0;

  if (count2 > 0 && count3 > 0) {
    const newCounts = new Map(counts);
    newCounts.set(firstKey, firstCount - 1);
    newCounts.set(key2, count2 - 1);
    newCounts.set(key3, count3 - 1);
    if (canFormFourMelds(newCounts)) {
      return true;
    }
  }

  return false;
}

function checkQiDui(tiles: Tile[], exposedCombinations: Combination[]): { huTypes: HuType[]; fan: number } | null {
  if (exposedCombinations.length > 0) {
    return null;
  }

  const counts = countTiles(tiles);
  const pairCounts: number[] = [];
  let gangCount = 0;

  for (const count of counts.values()) {
    if (count % 2 !== 0) {
      return null;
    }
    pairCounts.push(count);
    if (count === 4) {
      gangCount++;
    }
  }

  if (pairCounts.length !== 7) {
    return null;
  }

  const huTypes: HuType[] = [];
  let fan = 2;

  if (gangCount > 0) {
    huTypes.push(HuType.LONG_QI_DUI);
    fan *= Math.pow(2, gangCount);
  } else {
    huTypes.push(HuType.QI_DUI);
  }

  const isQingYiSe = checkQingYiSe(tiles, []);
  if (isQingYiSe) {
    huTypes.push(HuType.QING_YI_SE);
    fan *= 4;
  }

  return { huTypes, fan };
}

function checkQingYiSe(tiles: Tile[], exposedCombinations: Combination[]): boolean {
  if (tiles.length === 0) return false;

  const allSuits = new Set<Suit>();
  
  for (const tile of tiles) {
    allSuits.add(tile.suit);
  }

  for (const combo of exposedCombinations) {
    for (const tile of combo.tiles) {
      allSuits.add(tile.suit);
    }
  }

  return allSuits.size === 1;
}

function checkDuiDuiHu(
  meldCounts: Map<string, number>,
  exposedCombinations: Combination[],
  tiles: Tile[],
  pairKey: string
): boolean {
  let hasShunzi = false;

  for (const combo of exposedCombinations) {
    if (combo.type === 'chi') {
      hasShunzi = true;
      break;
    }
  }

  if (hasShunzi) return false;

  const counts = new Map(meldCounts);
  const pairValue = parseInt(pairKey.split(':')[1]);
  const pairSuit = pairKey.split(':')[0] as Suit;

  for (const [key, count] of meldCounts) {
    if (count >= 3) {
      const [suit, value] = parseTileKey(key);
      
      if (count > 3) {
        const remaining = count - 3;
        if (remaining === 1) {
          const nextKey1 = `${suit}:${value + 1}`;
          const nextKey2 = `${suit}:${value + 2}`;
          const nextCount1 = meldCounts.get(nextKey1) || 0;
          const nextCount2 = meldCounts.get(nextKey2) || 0;
          
          if (nextCount1 > 0 && nextCount2 > 0) {
            hasShunzi = true;
            break;
          }
        }
      }
    } else if (count === 1) {
      const [suit, value] = parseTileKey(key);
      const nextKey1 = `${suit}:${value + 1}`;
      const nextKey2 = `${suit}:${value + 2}`;
      const nextCount1 = meldCounts.get(nextKey1) || 0;
      const nextCount2 = meldCounts.get(nextKey2) || 0;
      
      if (nextCount1 > 0 && nextCount2 > 0) {
        hasShunzi = true;
        break;
      }
    }
  }

  return !hasShunzi;
}

function checkJinGouDiao(tiles: Tile[], exposedCombinations: Combination[]): boolean {
  const totalMelds = exposedCombinations.length;
  return totalMelds === 4 && tiles.length === 2;
}

function parseTileKey(key: string): [Suit, number] {
  const [suit, valueStr] = key.split(':');
  return [suit as Suit, parseInt(valueStr)];
}

export function getTingTiles(
  handTiles: Tile[],
  exposedCombinations: Combination[] = []
): TingTile[] {
  const tingTiles: TingTile[] = [];
  const currentCount = handTiles.length;
  
  if (currentCount % 3 !== 1) {
    return [];
  }

  for (const suit of [Suit.WAN, Suit.TIAO, Suit.TONG]) {
    for (let value = 1; value <= 9; value++) {
      const testTile = createTile(suit, value);
      const result = isHu(handTiles, exposedCombinations, testTile);
      
      if (result.isHu) {
        tingTiles.push({
          tile: testTile,
          fan: result.fan,
          huTypes: result.huTypes
        });
      }
    }
  }

  return tingTiles.sort((a, b) => b.fan - a.fan);
}

export function canPeng(tiles: Tile[], targetTile: Tile): boolean {
  const sameTiles = tiles.filter(t => isSameTile(t, targetTile));
  return sameTiles.length >= 2;
}

export function canGang(
  tiles: Tile[],
  targetTile: Tile,
  exposedCombinations: Combination[]
): { canMingGang: boolean; canAnGang: boolean; canBuGang: boolean } {
  const sameTiles = tiles.filter(t => isSameTile(t, targetTile));
  const sameInHand = sameTiles.length;
  
  let canMingGang = false;
  let canAnGang = false;
  let canBuGang = false;

  if (sameInHand === 3) {
    canMingGang = true;
  }

  if (sameInHand === 4) {
    canAnGang = true;
  }

  for (const combo of exposedCombinations) {
    if (combo.type === 'peng' && combo.tiles.length > 0 && isSameTile(combo.tiles[0], targetTile)) {
      if (sameInHand === 1) {
        canBuGang = true;
      }
    }
  }

  return { canMingGang, canAnGang, canBuGang };
}

export function getDiscardSuggestions(
  handTiles: Tile[],
  exposedCombinations: Combination[],
  queMen: Suit | null
): Tile[] {
  const suggestions: Tile[] = [];
  const sortedTiles = sortTiles(handTiles);

  if (queMen) {
    const queMenTiles = sortedTiles.filter(t => t.suit === queMen);
    if (queMenTiles.length > 0) {
      return queMenTiles;
    }
  }

  const tileValue = (tile: Tile): number => {
    const key = `${tile.suit}:${tile.value}`;
    const counts = countTiles(handTiles);
    const count = counts.get(key) || 0;
    
    let score = 0;
    if (count === 1) {
      const prevKey = `${tile.suit}:${tile.value - 1}`;
      const nextKey = `${tile.suit}:${tile.value + 1}`;
      const hasPrev = (counts.get(prevKey) || 0) > 0;
      const hasNext = (counts.get(nextKey) || 0) > 0;
      
      if (!hasPrev && !hasNext) {
        score = 0;
      } else if (hasPrev || hasNext) {
        score = 1;
      }
    } else if (count === 2) {
      score = 2;
    } else if (count >= 3) {
      score = 3;
    }
    
    return score;
  };

  return [...sortedTiles].sort((a, b) => tileValue(a) - tileValue(b));
}
