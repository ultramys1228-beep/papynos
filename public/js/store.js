export const partners = ['데모 렌탈', '데모 금융', '데모 구독'];
export const contacts = ['테스트 연락처 A', '테스트 연락처 B'];
export const docs = ['주민등록등본', '주민등록초본', '소득금액증명', '건강보험 자격득실확인서', '사업자등록증명'];
export const uid = () => crypto.randomUUID();
const seed = { cases: [], issued: [], requests: [], logs: [], templates: [{ id: 't1', category: '대부업', title: '대부계약서 예시', body: '대부금액: [금액]\n이자율: [연 이자율]\n상환일: [날짜]\n※ 검토 전 예시', version: 1, active: true }, { id: 't2', category: '렌탈', title: '렌탈 이용계약서 예시', body: '렌탈 품목: [품목]\n이용기간: [기간]\n이용료: [금액]', version: 1, active: true }, { id: 't3', category: '구독', title: '구독 이용약정서 예시', body: '구독 상품: [상품]\n요금: [금액]\n해지 조건: [조건]', version: 1, active: true }] };
export let state;
try {
    state = JSON.parse(localStorage.getItem('papynos-v02') || 'null') || structuredClone(seed);
}
catch {
    state = structuredClone(seed);
}
export function save(message) { state.logs.unshift(new Date().toLocaleString('ko-KR') + ' · ' + message); localStorage.setItem('papynos-v02', JSON.stringify(state)); }
export function reset() { state = structuredClone(seed); save('데모 초기화'); }
