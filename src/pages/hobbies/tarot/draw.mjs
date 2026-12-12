async function rotation(cycle) {
  const hashes = await Promise.all(Array.from({ length: 78 }, async (_, i) => {
    const bytes = new TextEncoder().encode(cycle + ":" + i);
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    return { i, key: String.fromCharCode(...new Uint8Array(hash)) };
  }));
  const order = hashes.sort((a,b) => a.key < b.key ? -1 : 1).map(x => x.i);
  if (cycle === 0) order.unshift(...order.splice(order.indexOf(2), 1));
  return order;
}

// Mirror dolnuea/dolnuea draw.py, including the launch day and cycle boundary.
export async function dailyIndex(date) {
  const days = (Date.parse(date) - Date.UTC(2026,11,11)) / 86400000;
  const cycle = Math.floor(days / 78);
  const pos = days - cycle * 78;
  const order = await rotation(cycle);
  if (cycle && pos < 2 && order[0] === (await rotation(cycle - 1))[77]) return order[1-pos];
  return order[pos];
}
