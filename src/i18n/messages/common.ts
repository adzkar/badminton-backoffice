/** Copy built into shared components. */
const en = {
  close: "Close",
  dismissAlert: "Dismiss alert",
  find: "Find",
  noOptions: "No options",
  selectValue: "Select a value",
  search: (name: string) => `Search ${name}`,
};

const id: typeof en = {
  close: "Tutup",
  dismissAlert: "Tutup pemberitahuan",
  find: "Cari",
  noOptions: "Tidak ada pilihan",
  selectValue: "Pilih nilai",
  search: (name) => `Cari ${name}`,
};

export const common = { id, en };
