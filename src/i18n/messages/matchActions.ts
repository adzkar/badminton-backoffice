/**
 * Match statuses, row actions, confirmations, result modals and their alerts. Pair assignment
 * copy stays in `matches.ts`. Pair and player names are not translated.
 */
const en = {
  status: {
    created: "Created",
    pending: "Pending",
    ongoing: "Ongoing",
    completed: "Completed",
    walkover: "Walkover",
  },
  menu: {
    trigger: "Actions",
    label: "Match actions",
    result: "Result",
    schedule: "Schedule",
    slots: "Slots",
    start: "Start",
    enterScore: "Enter score",
    correctScore: "Correct score",
    walkover: "Walkover",
    undoStart: "Undo start",
    reset: "Reset match",
    edit: "Edit match",
    clearSchedule: "Clear schedule",
    viewDetail: "View detail",
  },
  cancel: "Cancel",
  undoStart: {
    title: "Undo start",
    body: "The match goes back to pending, as if it had not been started. Start it again when the pairs are ready.",
    confirm: "Undo start",
    success: "Match start undone",
  },
  reset: {
    title: "Reset match",
    body: "This clears the result and puts the match back to pending.",
    warning:
      "It does NOT reverse what already followed from the result: winner advancement into later matches, standings, rankings and prize effects stay as they are and must be fixed by hand.",
    correctInstead: "To fix a wrong score, use Correct score instead.",
    confirm: "Reset match",
    success: "Match reset",
  },
  clearSchedule: {
    title: "Clear schedule",
    body: "This removes the court and time from the match. It stays in the draw and can be scheduled again.",
    confirm: "Clear schedule",
    success: "Schedule cleared",
  },
  success: {
    started: "Match started",
    completed: "Match completed",
    walkover: "Walkover recorded",
    corrected: "Score corrected",
  },
  prizeReview: {
    message: (pairA: string, pairB: string) =>
      `Check prize payouts: the corrected score for ${pairA} vs ${pairB} needs a manual prize review.`,
    action: "Open Prize ranks",
  },
  form: {
    winner: "Winner",
    winnerRequired: "Winner is required",
    winnerScore: "Winner Score",
    winnerScoreInvalid: "Winner score must be greater than 0",
    loserScore: "Loser Score",
    loserScoreInvalid: "Loser score cannot be negative",
    shuttlesUsed: "Shuttles Used",
  },
  complete: { title: "Complete Match", submit: "Complete Match" },
  correct: {
    title: "Correct Score",
    submit: "Update Score",
    currentScore: (winner: number, loser: number) => `Current score: ${winner} - ${loser}`,
  },
  walkover: {
    title: "Walkover Match",
    submit: "Confirm Walkover",
    reason: "Walkover Reason",
    reasonPlaceholder: "Enter the reason for walkover...",
    reasonRequired: "Reason is required",
  },
};

const id: typeof en = {
  status: {
    created: "Dibuat",
    pending: "Menunggu",
    ongoing: "Berlangsung",
    completed: "Selesai",
    walkover: "WO",
  },
  menu: {
    trigger: "Aksi",
    label: "Aksi pertandingan",
    result: "Hasil",
    schedule: "Jadwal",
    slots: "Posisi",
    start: "Mulai",
    enterScore: "Isi skor",
    correctScore: "Koreksi skor",
    walkover: "Menang WO",
    undoStart: "Batalkan mulai",
    reset: "Reset pertandingan",
    edit: "Ubah pertandingan",
    clearSchedule: "Hapus jadwal",
    viewDetail: "Lihat detail",
  },
  cancel: "Batal",
  undoStart: {
    title: "Batalkan mulai",
    body: "Pertandingan kembali ke status Menunggu, seolah belum dimulai. Mulai lagi saat pasangan sudah siap.",
    confirm: "Batalkan mulai",
    success: "Mulai pertandingan dibatalkan",
  },
  reset: {
    title: "Reset pertandingan",
    body: "Tindakan ini menghapus hasil dan mengembalikan pertandingan ke status Menunggu.",
    warning:
      "Dampak hasil sebelumnya TIDAK ikut dibatalkan: pemenang yang sudah maju ke pertandingan berikutnya, klasemen, peringkat, dan hadiah tetap seperti sekarang dan harus diperbaiki secara manual.",
    correctInstead: "Untuk memperbaiki skor yang salah, gunakan Koreksi skor.",
    confirm: "Reset pertandingan",
    success: "Pertandingan direset",
  },
  clearSchedule: {
    title: "Hapus jadwal",
    body: "Tindakan ini menghapus lapangan dan waktu dari pertandingan. Pertandingan tetap ada di bagan dan bisa dijadwalkan lagi.",
    confirm: "Hapus jadwal",
    success: "Jadwal dihapus",
  },
  success: {
    started: "Pertandingan dimulai",
    completed: "Pertandingan selesai",
    walkover: "WO dicatat",
    corrected: "Skor dikoreksi",
  },
  prizeReview: {
    message: (pairA, pairB) =>
      `Periksa pembayaran hadiah: koreksi skor ${pairA} vs ${pairB} memerlukan pemeriksaan hadiah secara manual.`,
    action: "Buka Pemenang Hadiah",
  },
  form: {
    winner: "Pemenang",
    winnerRequired: "Pemenang wajib dipilih",
    winnerScore: "Skor pemenang",
    winnerScoreInvalid: "Skor pemenang harus lebih dari 0",
    loserScore: "Skor yang kalah",
    loserScoreInvalid: "Skor yang kalah tidak boleh negatif",
    shuttlesUsed: "Kok terpakai",
  },
  complete: { title: "Selesaikan pertandingan", submit: "Selesaikan" },
  correct: {
    title: "Koreksi skor",
    submit: "Simpan skor",
    currentScore: (winner, loser) => `Skor saat ini: ${winner} - ${loser}`,
  },
  walkover: {
    title: "Menang WO",
    submit: "Konfirmasi WO",
    reason: "Alasan WO",
    reasonPlaceholder: "Tulis alasan WO...",
    reasonRequired: "Alasan wajib diisi",
  },
};

export const matchActions = { id, en };
