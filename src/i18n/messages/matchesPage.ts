/**
 * Matches page, its list and filters, and the knockout bracket (also shown on Schedule). Court,
 * community, phase, round and player names are not translated, and neither are API error messages.
 */
const en = {
  title: "Matches",
  subtitle: "Manage matches by phase for the active tournament.",
  newMatch: "New Match",
  selectPhase: "Select a phase to view matches",
  noPhases: "No phases found. Create phases first.",
  bracketGenerated: "Bracket generated successfully",
  empty: "No matches found.",
  columns: {
    status: "Status",
    players: "Players",
    score: "Score",
    scheduled: "Scheduled",
    court: "Court",
    shuttles: "Shuttles",
  },
  notScheduled: "Not scheduled",
  filters: {
    status: "Status",
    court: "Court",
    community: "Community",
    allStatus: "All Status",
    allCourts: "All Courts",
    allCommunities: "All Communities",
  },
  views: { bracket: "Bracket", list: "List" },
  bracket: {
    loadMatchesFailed: "Could not load matches.",
    loadRoundsFailed: "Could not load bracket rounds.",
    notGenerated: "No bracket generated yet.",
    noData: "No bracket data available.",
    matchCount: (count: number) => `${count} match${count !== 1 ? "es" : ""}`,
    match: "Match",
    waiting: "Waiting for opponent...",
  },
};

const id: typeof en = {
  title: "Pertandingan",
  subtitle: "Kelola pertandingan per fase untuk turnamen aktif.",
  newMatch: "Pertandingan baru",
  selectPhase: "Pilih fase untuk melihat pertandingan",
  noPhases: "Belum ada fase. Buat fase terlebih dahulu.",
  bracketGenerated: "Bagan berhasil dibuat",
  empty: "Pertandingan tidak ditemukan.",
  columns: {
    status: "Status",
    players: "Pemain",
    score: "Skor",
    scheduled: "Jadwal",
    court: "Lapangan",
    shuttles: "Kok",
  },
  notScheduled: "Belum dijadwalkan",
  filters: {
    status: "Status",
    court: "Lapangan",
    community: "Komunitas",
    allStatus: "Semua status",
    allCourts: "Semua lapangan",
    allCommunities: "Semua komunitas",
  },
  views: { bracket: "Bagan", list: "Daftar" },
  bracket: {
    loadMatchesFailed: "Pertandingan gagal dimuat.",
    loadRoundsFailed: "Babak pada bagan gagal dimuat.",
    notGenerated: "Bagan belum dibuat.",
    noData: "Belum ada data bagan.",
    matchCount: (count) => `${count} pertandingan`,
    match: "Pertandingan",
    waiting: "Menunggu lawan...",
  },
};

export const matchesPage = { id, en };
