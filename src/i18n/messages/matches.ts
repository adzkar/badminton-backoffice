/**
 * Match setup terminology: Generate Bracket, target score and assigning pairs, plus the `tbd` and
 * `cancel` labels shared across the Matches and Schedule screens.
 */
const en = {
  cancel: "Cancel",
  tbd: "TBD",
  targetScore: "Target score",
  targetScoreHelp: "The score a pair must reach to win, for example 21.",
  bracket: {
    title: "Generate Bracket",
    submit: "Generate Bracket",
    rounds: "Rounds",
    addRound: "Add Round",
    removeRound: (row: number) => `Remove round ${row}`,
    roundName: "Round name",
    roundOrder: "Round order",
    matchCount: "Match count",
    targetScore: "Target score",
    rowField: (field: string, row: number) => `${field}, round ${row}`,
    help: [
      {
        title: "Round order and match count",
        body: "Round order and match count decide how matches are linked: winners of each round move to the round with the next higher order, two matches feeding one, so two semifinals feed one final.",
      },
      {
        title: "Target score",
        body: "The target score, for example 21, applies to every match generated in that round.",
      },
      {
        title: "Changing the order later",
        body: "Editing a round's order later on the Rounds page only changes the display order; it does not relink these matches.",
      },
    ],
    runnerUpSlots: "Direct knockout spots for group runners-up",
    runnerUpHelpTitle: "Runner-up spots",
    runnerUpSlotsHelp:
      "Entering 2 sends the two highest-ranked runners-up across all groups directly to knockout. Entering 0 sends none directly. The remaining runners-up enter the playoff if one is configured, or are eliminated otherwise.",
    thirdPlace: "Include 3rd place match",
    roundNameForSize: (pairs: number) =>
      ({ 2: "Final", 4: "Semifinal", 8: "Quarterfinal" })[pairs as 2 | 4 | 8] ??
      `Round of ${pairs}`,
    recommendation: {
      apply: "Use recommendation",
      summary: (winners: number, runnersUp: number, size: number) =>
        `Recommended: ${winners} group ${winners === 1 ? "winner" : "winners"} + ${runnersUp} ${runnersUp === 1 ? "runner-up" : "runners-up"} = ${size} pairs.`,
      noGroups: (pairCount?: number): string =>
        pairCount === 16
          ? "Create groups first to get a recommendation. For 16 pairs, try 4 groups of 4."
          : "Create groups first to get a bracket recommendation.",
      loadFailed: "Could not load groups for a recommendation. You can enter rounds manually.",
      loading: "Checking active groups for a recommendation…",
    },
    preview: {
      title: "Bracket preview",
      description:
        "Each match starts with empty positions A and B. The preview shows where winners advance.",
      round: (order: number, name: string) => `${order}. ${name}`,
      unnamedRound: "Unnamed round",
      roundDetails: (count: number, points: number) =>
        `${count} ${count === 1 ? "match" : "matches"} · Target score ${points}`,
      match: (number: number) => `Match ${number}`,
      advancesTo: (round: string, match: number, slot: string) =>
        `Winner advances to ${round}, match ${match}, position ${slot}.`,
      unlinked: "No match for the winner in the next round.",
      thirdPlace: "3rd place match (after the final)",
      thirdPlaceHelp: "This match starts without bracket links. You can assign its pairs manually.",
      checkSetup: "Check your bracket setup",
      duplicateOrder: "Give each round a different order to see how the matches connect.",
      invalidOrder: "Round orders must start at 1 or higher.",
      invalidCount: "Enter a match count between 1 and 32,767 for every round.",
      disconnected:
        "Each round needs twice as many matches as the next. Otherwise a winner may have nowhere to advance, or a position may have no match feeding it.",
      finalMatchCount: "The final round should have just one match.",
      qualifierMismatch: (positions: number, pairs: number) =>
        `The first round has ${positions} positions, but ${pairs} pairs qualify.`,
    },
  },
  assignPairs: {
    action: "Assign pairs",
    title: "Assign pairs",
    description: "Choose the pairs that will play in positions A and B.",
    pairA: "Pair A",
    pairB: "Pair B",
    mustDiffer: "Pair A and Pair B must be different",
    submit: "Assign pairs",
    success: "Pairs assigned",
    remove: (slot: string) => `Remove pair ${slot}`,
    removeBody: (slot: string, pairLabel: string) =>
      `This removes ${pairLabel} from slot ${slot}. A pair can be assigned to it again.`,
    removeSuccess: (slot: string) => `Pair ${slot} removed`,
    pairFallback: "the pair",
  },
};

const id: typeof en = {
  cancel: "Batal",
  tbd: "Belum ditentukan",
  targetScore: "Target poin",
  targetScoreHelp: "Skor yang harus dicapai pasangan untuk menang, misalnya 21.",
  bracket: {
    title: "Buat Bagan",
    submit: "Buat Bagan",
    rounds: "Babak",
    addRound: "Tambah Babak",
    removeRound: (row) => `Hapus babak ${row}`,
    roundName: "Nama babak",
    roundOrder: "Tahap ke-",
    matchCount: "Jumlah pertandingan",
    targetScore: "Target poin",
    rowField: (field, row) => `${field}, babak ${row}`,
    help: [
      {
        title: "Urutan babak dan jumlah pertandingan",
        body: "Tahap ke- adalah nomor tiap babak. Angka lebih kecil berarti lebih awal. Pemenang maju ke babak dengan angka berikutnya yang lebih besar. Pemenang dari dua pertandingan bertemu di satu pertandingan, jadi dua semifinal menuju satu final.",
      },
      {
        title: "Target poin",
        body: "Target poin, misalnya 21, berlaku untuk setiap pertandingan di babak itu.",
      },
      {
        title: "Mengubah urutan babak",
        body: "Mengubah Tahap ke- nanti di halaman Babak hanya mengubah urutan tampilan. Pertandingan tidak dihubungkan ulang.",
      },
    ],
    runnerUpSlots: "Kuota runner-up yang langsung lolos",
    runnerUpHelpTitle: "Kuota runner-up",
    runnerUpSlotsHelp:
      "Isi 2 untuk meloloskan dua runner-up dengan peringkat tertinggi dari semua grup langsung ke babak gugur. Isi 0 jika tidak ada yang langsung lolos. Runner-up lainnya masuk play-off jika ada, atau tersingkir jika tidak ada.",
    thirdPlace: "Sertakan perebutan juara 3",
    roundNameForSize: (pairs) =>
      ({ 2: "Final", 4: "Semifinal", 8: "Perempat Final" })[pairs as 2 | 4 | 8] ??
      `Babak ${pairs} Besar`,
    recommendation: {
      apply: "Pakai rekomendasi",
      summary: (winners, runnersUp, size) =>
        `Rekomendasi: ${winners} juara grup + ${runnersUp} runner-up = ${size} pasangan.`,
      noGroups: (pairCount) =>
        pairCount === 16
          ? "Buat grup dulu untuk mendapatkan rekomendasi. Untuk 16 pasangan, coba buat 4 grup berisi 4 pasangan."
          : "Buat grup dulu untuk mendapatkan rekomendasi bagan.",
      loadFailed: "Grup gagal dimuat. Kamu bisa mengisi babak secara manual.",
      loading: "Memeriksa grup aktif untuk rekomendasi…",
    },
    preview: {
      title: "Pratinjau bagan",
      description:
        "Posisi A dan B di setiap pertandingan masih kosong. Pratinjau ini menunjukkan tujuan pemenang.",
      round: (order, name) => `${order}. ${name}`,
      unnamedRound: "Babak tanpa nama",
      roundDetails: (count, points) => `${count} pertandingan · Target poin ${points}`,
      match: (number) => `Pertandingan ${number}`,
      advancesTo: (round, match, slot) =>
        `Pemenang maju ke ${round}, pertandingan ${match}, posisi ${slot}.`,
      unlinked: "Tidak ada pertandingan tujuan untuk pemenang di babak berikutnya.",
      thirdPlace: "Perebutan juara 3 (setelah final)",
      thirdPlaceHelp:
        "Pertandingan ini dibuat terpisah dari alur bagan. Kamu bisa menentukan pasangannya secara manual.",
      checkSetup: "Periksa pengaturan bagan",
      duplicateOrder:
        "Gunakan nomor tahap yang berbeda untuk setiap babak agar alur pertandingan terlihat.",
      invalidOrder: "Nomor tahap harus 1 atau lebih.",
      invalidCount: "Isi jumlah pertandingan antara 1 dan 32.767 untuk setiap babak.",
      disconnected:
        "Jumlah pertandingan di tiap babak harus dua kali jumlah di babak berikutnya. Jika tidak, ada pemenang yang tidak bisa maju atau posisi yang tidak terisi dari babak sebelumnya.",
      finalMatchCount: "Babak final seharusnya hanya punya satu pertandingan.",
      qualifierMismatch: (positions, pairs) =>
        `Babak pertama punya ${positions} posisi, tetapi ada ${pairs} pasangan yang lolos.`,
    },
  },
  assignPairs: {
    action: "Tentukan pasangan",
    title: "Tentukan pasangan",
    description: "Pilih pasangan yang akan bermain di posisi A dan B.",
    pairA: "Pasangan A",
    pairB: "Pasangan B",
    mustDiffer: "Pasangan A dan Pasangan B harus berbeda",
    submit: "Tentukan pasangan",
    success: "Pasangan ditentukan",
    remove: (slot) => `Lepas pasangan ${slot}`,
    removeBody: (slot, pairLabel) =>
      `Tindakan ini melepas ${pairLabel} dari posisi ${slot}. Pasangan dapat ditentukan lagi untuk posisi itu.`,
    removeSuccess: (slot) => `Pasangan ${slot} dilepas`,
    pairFallback: "pasangan",
  },
};

export const matches = { id, en };
