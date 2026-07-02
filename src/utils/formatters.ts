export function formatFollowers(count: number, decimals: number = 1): string {
  if (count >= 1000000) {
    const value = count / 1000000;
    return (value % 1 === 0 ? value.toFixed(0) : value.toFixed(decimals)) + "M";
  }
  if (count >= 1000) {
    const value = count / 1000;
    return (value % 1 === 0 ? value.toFixed(0) : value.toFixed(decimals)) + "K";
  }
  return count.toLocaleString();
}

export function formatEngagementRate(rate: number | undefined): string {
  if (rate === undefined) return "N/A";
  return (rate * 100).toFixed(2) + "%";
}
