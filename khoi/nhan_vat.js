// Lead characters that must look and sound the same in every film. No three.js here, so node can test it.
// A script names one with "VAI: Tôi = Tôm, áo mưa vàng": hair, face, headphones and voice come from here; only clothes, hats and bags may change.
export const NHAN_VAT = {
  tom: {
    ten: /(^|[^\p{L}])(tôm|tom)([^\p{L}]|$)/iu, vi: 'Tôm', en: 'Tom',
    // fixed looks: navy hair with two curved shrimp feelers, a plaster across the nose, freckles, coral headphones round the neck
    khoa: { toc: 'tom', tocMau: '#24457a', bang: '#ff7d5c', tan_nhang: 1, mauMat: '#2f86b8', tai_nghe: '#ff6b4a', co: .9 },
    mac: { ao: '#ffb81f', quan: '#2b4a86', giay: '#f6f1e6', mu_ao: 1 },
    giong: { vi: 'Minh Quân', en: 'Giọng nam năng động II' },
  },
};
/** The lead named in a cast line ("Tôm, áo mưa vàng") or null. */
export const timNhanVat = (vai, ta) => Object.values(NHAN_VAT).find(n => n.ten.test(ta.split(/[,;]/)[0] || '') || n.ten.test(vai)) || null;
