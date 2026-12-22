// Subject labels of the contact mail links, so the inbox shows which place on the site a mail came from.
// The founder's own address carries no label.
const subjects = {
  partnership: { ko: '[홈페이지] 스포티큐 협업 문의', en: '[Website] SportiQue partnership inquiry' },
  support: { ko: '[홈페이지] 스포티큐 제품 이용 문의', en: '[Website] SportiQue product support' },
  institution: { ko: '[홈페이지] 스포티큐 기관 계정 문의', en: '[Website] SportiQue institution account inquiry' },
  footer: { ko: '[홈페이지] 스포티큐 문의', en: '[Website] SportiQue inquiry' },
};
export const subject = place => encodeURIComponent(subjects[place].ko);

// The English build reads the Korean pages and swaps each subject for the English one.
export function englishMail(href) {
  for (const { ko, en } of Object.values(subjects)) {
    const korean = encodeURIComponent(ko);
    if (!href.endsWith(`=${korean}`)) continue;
    return href.slice(0, -korean.length) + encodeURIComponent(en);
  }
  return href;
}
