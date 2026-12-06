/**
 * Surih & Hidupkan (Fasa B, prototaip): objek yang "hidup" selepas anak
 * siap menyurih. Kunci = `${modul}/${idItem}`. Aktiviti tanpa entri
 * kekal dengan skrin tahniah biasa.
 * obj: nama lukisan dalam src/ui/alive.js; text: kapsyen (≤ 5 perkataan)
 */
export const ALIVE = {
  'abc/UA': { obj: 'arnab', text: 'A untuk Arnab!' },
  'abc/UB': { obj: 'ramarama', text: 'B untuk Rama-rama!' },
  'nombor/N3': { obj: 'belon', count: 3, text: 'Tiga biji belon!' },
  'bentuk/bulatan': { obj: 'matahari', text: 'Matahari bersinar!' },
  'bentuk/bintang': { obj: 'bintang', text: 'Bintang berkelip!' },
};

/** @returns {{obj:string,text:string,count?:number}|null} */
export function getAlive(moduleId, itemId) {
  return ALIVE[`${moduleId}/${itemId}`] || null;
}
