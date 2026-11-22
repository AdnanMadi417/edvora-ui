/** Fetch all pages before calculating totals. A failed or inconsistent page cannot become a partial total. */
export async function completeCollection<T = any>(
  load: (page: number) => Promise<{ data: any }>
): Promise<T[]> {
  const rows: T[] = [];
  let total: number | undefined;
  const seen = new Set<string>();
  for (let page = 1; page <= 200; page++) {
    const { data } = await load(page);
    if (Array.isArray(data)) {
      if (page !== 1) throw Error("Inconsistent collection response");
      return data;
    }
    if (
      !data ||
      !Array.isArray(data.items) ||
      !Number.isInteger(data.total) ||
      data.total < 0
    )
      throw Error("Incomplete collection data");
    if (total === undefined) total = data.total;
    else if (total !== data.total)
      throw Error("Records changed while loading. Try again.");
    if (!data.items.length && rows.length < total)
      throw Error("Incomplete collection page");
    for (const item of data.items) {
      const id = item.id ?? item.application_commission_id;
      if (id != null) {
        const key = String(id);
        if (seen.has(key)) throw Error("Repeated collection page. Try again.");
        seen.add(key);
      }
    }
    rows.push(...data.items);
    if (rows.length === total) return rows;
    if (rows.length > total) throw Error("Inconsistent collection total");
  }
  throw Error("Collection is too large to load completely. Narrow the filters and try again.");
}
