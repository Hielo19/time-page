/** 把跨日期变更线的环展开到连续经度，避免横贯整个地图的伪边。 */
export function unwrapRing(ring: number[][]): number[][] {
  const result: number[][] = [];
  let offset = 0;
  for (let i = 0; i < ring.length; i++) {
    const [lng, lat] = ring[i];
    if (i > 0) {
      const delta = lng - ring[i - 1][0];
      if (delta > 180) offset -= 360;
      if (delta < -180) offset += 360;
    }
    result.push([lng + offset, lat]);
  }
  // 绕极点一整圈的海岸线需沿实际投影边界闭合。
  if (offset !== 0 && result.length) {
    const pole = result[0][1] < 0 ? -90 : 90;
    result.push([result[result.length - 1][0], pole], [result[0][0], pole]);
  }
  return result;
}

function pointInRing(x: number, y: number, ring: number[][]): boolean {
  if (!ring.length) return false;
  let west = Infinity;
  let east = -Infinity;
  for (const [lng] of ring) {
    west = Math.min(west, lng);
    east = Math.max(east, lng);
  }
  x += 360 * Math.round(((west + east) / 2 - x) / 360);
  if (x < west || x > east) return false;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function pointInPolygon(lng: number, lat: number, rings: number[][][]): boolean {
  return rings.length > 0 && pointInRing(lng, lat, rings[0])
    && !rings.some((ring, i) => i > 0 && pointInRing(lng, lat, ring));
}
