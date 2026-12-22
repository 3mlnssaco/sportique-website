// Subject labels of the contact mail links, so the inbox shows which place on the site a mail came from.
// The founder's own address carries no label. A place without an English label keeps the plain address in English.
const subjects = {
  partnership: { ko: '[홈페이지] 스포티큐 협업 문의', en: '[Website] SportiQue partnership inquiry' },
  support: { ko: '[홈페이지] 스포티큐 제품 이용 문의', en: '[Website] SportiQue product support' },
  institution: { ko: '[홈페이지] 스포티큐 기관 계정 문의' },
  footer: { ko: '[홈페이지] 스포티큐 문의', en: '[Website] SportiQue inquiry' },
};
export const subject = place => encodeURIComponent(subjects[place].ko);

// The English build reads the Korean pages and swaps each subject for the English one.
export function englishMail(href) {
  for (const { ko, en } of Object.values(subjects)) {
    const korean = encodeURIComponent(ko);
    if (!href.endsWith(`=${korean}`)) continue;
    return en ? href.slice(0, -korean.length) + encodeURIComponent(en) : href.replace(/\?subject=.*$/, '');
  }
  return href;
}
