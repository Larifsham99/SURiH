/**
 * Misi Karakter (Fasa C): 3 aktiviti sedia ada + cerita pendek.
 * step: { m: modul, i: id aktiviti, text: arahan ringkas }
 * reward: objek dalam src/ui/alive.js (dipapar semasa misi tamat)
 */
export const MISSIONS = [
  {
    id: 'taman-mimi', host: 'mimi', color: 'mimi', title: 'Selamatkan Taman Mimi',
    intro: 'Taman Mimi layu. Jom bantu!',
    outro: 'Yeay! Taman Mimi berbunga semula!',
    reward: { obj: 'bunga', text: 'Bunga untuk taman!' },
    steps: [
      { m: 'garisan', i: 'mendatar', text: 'Buka jalan ke taman' },
      { m: 'bentuk', i: 'bulatan', text: 'Panggil matahari' },
      { m: 'nombor', i: 'N3', text: 'Kira tiga belon' },
    ],
  },
  {
    id: 'rumah-hana', host: 'hana', color: 'hana', title: 'Hana Bina Rumah',
    intro: 'Jom bina rumah bersama Hana!',
    outro: 'Rumah Hana sudah siap!',
    reward: { obj: 'rumah', text: 'Rumah baharu!' },
    steps: [
      { m: 'garisan', i: 'menegak', text: 'Pasang tiang rumah' },
      { m: 'bentuk', i: 'segitiga', text: 'Letak bumbung' },
      { m: 'bentuk', i: 'segiempat', text: 'Buat tingkap' },
    ],
  },
  {
    id: 'pesta-yaya', host: 'yaya', color: 'yaya', title: 'Yaya ke Pesta Belon',
    intro: 'Yaya perlukan belon untuk pesta!',
    outro: 'Pesta belon Yaya meriah!',
    reward: { obj: 'belon', count: 3, text: 'Belon untuk pesta!' },
    steps: [
      { m: 'nombor', i: 'N1', text: 'Tiup belon pertama' },
      { m: 'nombor', i: 'N2', text: 'Tiup belon kedua' },
      { m: 'nombor', i: 'N3', text: 'Tiup belon ketiga' },
    ],
  },
  {
    id: 'bintang-dina', host: 'dina', color: 'dina', title: 'Dina Cari Bintang',
    intro: 'Bintang Dina hilang. Jom cari!',
    outro: 'Bintang Dina bersinar semula!',
    reward: { obj: 'bintang', text: 'Bintang untuk Dina!' },
    steps: [
      { m: 'garisan', i: 'lengkung', text: 'Naik bukit' },
      { m: 'bentuk', i: 'bintang', text: 'Cari bintang' },
      { m: 'abc', i: 'UB', text: 'B untuk bersinar' },
    ],
  },
];

export function getMission(id) {
  return MISSIONS.find((x) => x.id === id) || null;
}
