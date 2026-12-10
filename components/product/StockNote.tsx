/** Stock line beside the price: every piece is one of a kind, so this says how many can be bought. */
export function StockNote({ stock, className = "" }: { stock: number; className?: string }) {
  if (stock <= 0) return null;
  return (
    <span className={`block font-mono text-xs ${className}`}>
      {stock === 1 ? "stokta 1 adet · tek parça" : `stokta ${stock} adet`}
    </span>
  );
}
