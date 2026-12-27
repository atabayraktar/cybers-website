const KEY = "cybers-odeme";

/** Random key of this browser tab, so trying to pay again gives back what the earlier try held. */
export function visitorKey() {
  let k = sessionStorage.getItem(KEY);
  if (!k) sessionStorage.setItem(KEY, (k = crypto.randomUUID()));
  return k;
}
