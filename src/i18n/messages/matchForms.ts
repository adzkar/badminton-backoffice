/**
 * Match create/update forms, match detail and short-rest text. Pair and target score copy stays
 * in `matches.ts`. Pair, player, court and round names are not translated.
 */
const en = {
  createTitle: "Create Match",
  updateTitle: "Update Match",
  created: "Match created successfully",
  updated: "Match updated successfully",
  save: "Save",
  round: "Round",
  roundPlaceholder: "Select round",
  pairAPlaceholder: "Select pair A (optional)",
  pairBPlaceholder: "Select pair B (optional)",
  court: "Court",
  courtPlaceholder: "Select court (optional)",
  scheduledAt: "Scheduled At",
  datePlaceholder: "Select date",
  shuttlesUsed: "Shuttles Used",
  shuttlesPlaceholder: "Shuttles used",
  detail: {
    title: "Match Detail",
    status: "Status",
    unknownStatus: "Unknown",
    players: "Players",
    score: "Score",
    scheduled: "Scheduled",
    notScheduled: "Not scheduled",
    notAssigned: "Not assigned",
    createdAt: "Created",
    updatedAt: "Updated",
    notFound: "Match not found",
    close: "Close",
  },
  shortRest: {
    label: "Short rest",
    checking: "Checking rest times...",
    refreshFailed: "Could not refresh rest times, so they may be out of date. You can still save.",
    checkFailed: "Could not check rest times. You can still save.",
    /** `isAfter`: the rest is after the named match, so the edited match follows it. */
    rest: (minutes: number, isEstimated: boolean, isAfter: boolean) =>
      `${minutes} min rest${isEstimated ? " (estimated)" : ""} ${isAfter ? "after" : "before"}`,
    recommended: (minutes: number) => `Recommended rest is ${minutes} minutes. You can still save.`,
    cardBefore: (name: string, minutes: number, isEstimated: boolean) =>
      `${name}: ${minutes} min before${isEstimated ? " (estimated)" : ""}`,
    cardAfter: (name: string, minutes: number, isEstimated: boolean) =>
      `${name}: ${minutes} min after${isEstimated ? " (estimated)" : ""}`,
  },
};

const id: typeof en = {
  createTitle: "Buat pertandingan",
  updateTitle: "Ubah pertandingan",
  created: "Pertandingan berhasil dibuat",
  updated: "Pertandingan berhasil diubah",
  save: "Simpan",
  round: "Babak",
  roundPlaceholder: "Pilih babak",
  pairAPlaceholder: "Pilih pasangan A (opsional)",
  pairBPlaceholder: "Pilih pasangan B (opsional)",
  court: "Lapangan",
  courtPlaceholder: "Pilih lapangan (opsional)",
  scheduledAt: "Waktu main",
  datePlaceholder: "Pilih tanggal",
  shuttlesUsed: "Kok terpakai",
  shuttlesPlaceholder: "Kok terpakai",
  detail: {
    title: "Detail pertandingan",
    status: "Status",
    unknownStatus: "Tidak diketahui",
    players: "Pemain",
    score: "Skor",
    scheduled: "Jadwal",
    notScheduled: "Belum dijadwalkan",
    notAssigned: "Belum ditentukan",
    createdAt: "Dibuat",
    updatedAt: "Diubah",
    notFound: "Pertandingan tidak ditemukan",
    close: "Tutup",
  },
  shortRest: {
    label: "Istirahat singkat",
    checking: "Memeriksa waktu istirahat...",
    refreshFailed:
      "Waktu istirahat gagal diperbarui, jadi mungkin sudah tidak sesuai. Anda tetap bisa menyimpan.",
    checkFailed: "Waktu istirahat gagal diperiksa. Anda tetap bisa menyimpan.",
    rest: (minutes, isEstimated, isAfter) =>
      `istirahat ${minutes} menit${isEstimated ? " (perkiraan)" : ""} ${isAfter ? "setelah" : "sebelum"}`,
    recommended: (minutes) =>
      `Istirahat yang disarankan ${minutes} menit. Anda tetap bisa menyimpan.`,
    cardBefore: (name, minutes, isEstimated) =>
      `${name}: ${minutes} menit sebelumnya${isEstimated ? " (perkiraan)" : ""}`,
    cardAfter: (name, minutes, isEstimated) =>
      `${name}: ${minutes} menit sesudahnya${isEstimated ? " (perkiraan)" : ""}`,
  },
};

export const matchForms = { id, en };
