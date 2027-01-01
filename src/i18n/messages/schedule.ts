/** Schedule page and its court and group views. Court, group and phase names are not translated. */
const en = {
  title: "Schedule",
  subtitle: "View the match schedule by court or group for each phase.",
  loadPhasesFailed: "Could not load phases.",
  selectPhase: "Select a phase to view the schedule.",
  restFailed: "Could not check rest times. Short rest labels are missing.",
  views: { court: "Court View", group: "Group View", bracket: "Bracket View" },
  loadCourtsFailed: "Could not load courts.",
  loadGroupsFailed: "Could not load groups.",
  court: "Court",
  time: "Time",
  noScheduled: "No scheduled matches with court assignments yet.",
  unscheduled: (count: number) => `Unscheduled / No Court (${count})`,
  noPhaseMatches: "No matches found for this phase.",
  noGroup: "No Group",
  matchCount: (count: number) => `${count} match${count !== 1 ? "es" : ""}`,
};

const id: typeof en = {
  title: "Jadwal",
  subtitle: "Lihat jadwal pertandingan per lapangan atau grup untuk setiap fase.",
  loadPhasesFailed: "Fase gagal dimuat.",
  selectPhase: "Pilih fase untuk melihat jadwal.",
  restFailed: "Waktu istirahat gagal diperiksa. Label istirahat singkat tidak ditampilkan.",
  views: { court: "Per lapangan", group: "Per grup", bracket: "Bagan" },
  loadCourtsFailed: "Lapangan gagal dimuat.",
  loadGroupsFailed: "Grup gagal dimuat.",
  court: "Lapangan",
  time: "Waktu",
  noScheduled: "Belum ada pertandingan yang punya jadwal dan lapangan.",
  unscheduled: (count) => `Belum dijadwalkan / tanpa lapangan (${count})`,
  noPhaseMatches: "Belum ada pertandingan di fase ini.",
  noGroup: "Tanpa grup",
  matchCount: (count) => `${count} pertandingan`,
};

export const schedule = { id, en };
