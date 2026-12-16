export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const options = (a) => a.map(x => `<option>${esc(x)}</option>`).join('');
export const btn = (label, action, id = '') => `<button data-action="${esc(action)}" data-id="${esc(id)}">${esc(label)}</button>`;
export const card = (title, body) => `<section class="card"><h2>${title}</h2>${body}</section>`;
export const field = (label, name, content = '') => `<label>${label}<input name="${name}" value="${esc(content)}" required></label>`;
export const consent = `<label class="check"><input type="checkbox" required> 데모 수신자와 제출 목적을 확인했습니다. 실제 개인정보는 입력하지 않습니다.</label>`;
export const form = (action, body, label) => `<form data-action="${action}">${body}<button>${label}</button></form>`;
