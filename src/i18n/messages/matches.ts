/**
 * Match setup terminology: Generate Bracket, target score and assigning pairs. The Matches and
 * Schedule pages are not in `localizedPaths` yet, so this copy renders in English there until
 * those screens are translated.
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
      "Round order and match count decide how matches are linked: winners of each round move to the round with the next higher order, two matches feeding one, so two semifinals feed one final.",
      "The target score, for example 21, applies to every match generated in that round.",
      "Editing a round's order later on the Rounds page only changes the display order; it does not relink these matches.",
    ],
    runnerUpSlots: "Direct knockout spots for group runners-up",
    runnerUpSlotsHelp:
      "Entering 2 sends the two highest-ranked runners-up across all groups directly to knockout. Entering 0 sends none directly. The remaining runners-up enter the playoff if one is configured, or are eliminated otherwise.",
    thirdPlace: "Include 3rd place match",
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
      "Tahap ke- adalah nomor tiap babak. Angka lebih kecil berarti lebih awal. Pemenang maju ke babak dengan angka berikutnya yang lebih besar. Pemenang dari dua pertandingan bertemu di satu pertandingan, jadi dua semifinal menuju satu final.",
      "Target poin, misalnya 21, berlaku untuk setiap pertandingan di babak itu.",
      "Mengubah Tahap ke- nanti di halaman Babak hanya mengubah urutan tampilan. Pertandingan tidak dihubungkan ulang.",
    ],
    runnerUpSlots: "Kuota runner-up yang langsung lolos",
    runnerUpSlotsHelp:
      "Isi 2 untuk meloloskan dua runner-up dengan peringkat tertinggi dari semua grup langsung ke babak gugur. Isi 0 jika tidak ada yang langsung lolos. Runner-up lainnya masuk play-off jika ada, atau tersingkir jika tidak ada.",
    thirdPlace: "Sertakan perebutan juara 3",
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
