/** Copy built into shared components. */
const en = {
  close: "Close",
  dismissAlert: "Dismiss alert",
  find: "Find",
  noOptions: "No options",
  selectValue: "Select a value",
  search: (name: string) => `Search ${name}`,
  noData: "No data yet",
  retry: "Retry",
  deleted: "Deleted",
  showDeleted: "Show deleted",
  pagination: {
    label: "Pagination",
    range: (first: number, last: number, total: number) => `${first} - ${last} of ${total}`,
    pageSize: "Show",
    previous: "go to the prev page",
    next: "go to the next page",
    page: (page: number) => `go to the ${page}`,
  },
  validation: {
    required: "This field is required",
    minLength: (min?: number) => `Must be at least ${min} characters`,
    maxLength: (max?: number) => `Must be no more than ${max} characters`,
    containsUrl: "URLs are not allowed",
    containsHtmlOrScript: "HTML or script content is not allowed",
    containsSuspiciousPattern: "Contains suspicious patterns",
    containsDisallowedCharacters: "Contains disallowed characters",
    invalidEmail: "Please enter a valid email address",
  },
};

const id: typeof en = {
  close: "Tutup",
  dismissAlert: "Tutup pemberitahuan",
  find: "Cari",
  noOptions: "Tidak ada pilihan",
  selectValue: "Pilih nilai",
  search: (name) => `Cari ${name}`,
  noData: "Belum ada data",
  retry: "Coba lagi",
  deleted: "Dihapus",
  showDeleted: "Tampilkan yang dihapus",
  pagination: {
    label: "Navigasi halaman",
    range: (first, last, total) => `${first} - ${last} dari ${total}`,
    pageSize: "Tampilkan",
    previous: "ke halaman sebelumnya",
    next: "ke halaman berikutnya",
    page: (page) => `ke halaman ${page}`,
  },
  validation: {
    required: "Wajib diisi",
    minLength: (min) => `Minimal ${min} karakter`,
    maxLength: (max) => `Maksimal ${max} karakter`,
    containsUrl: "URL tidak diperbolehkan",
    containsHtmlOrScript: "Konten HTML atau skrip tidak diperbolehkan",
    containsSuspiciousPattern: "Mengandung pola mencurigakan",
    containsDisallowedCharacters: "Mengandung karakter yang tidak diperbolehkan",
    invalidEmail: "Masukkan alamat email yang valid",
  },
};

export const common = { id, en };
