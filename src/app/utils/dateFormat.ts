// utils/dateFormat.ts
export const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day:   "2-digit",
  month: "2-digit",
  year:  "numeric",
  hour:   "2-digit",
  minute: "2-digit",
  hour12: false,        // 24‑hour clock
});

export const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour:   "2-digit",
  minute: "2-digit",
  hour12: false,
});
