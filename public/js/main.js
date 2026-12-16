import { isFlow, flowView, flowAction, flowNext } from './flows.js';
import { state, save, reset, uid, partners, contacts } from './store.js';
import { user, mobileIcon } from './user.js';
import { partner, operator } from './admin.js';
import { esc, options, form, consent } from './ui.js';
const menus = { user: ['홈', '공공문서', '전자약정', 'AI 개인계약', '양식 요청', '내 문서'], partner: ['대시보드', '서류 요청', '서류 접수·심사', '전자약정 관리', '문서 보관함'], operator: ['전체 현황·통계', '고객사 관리', '표준 양식 관리', '컴플라이언스'] };
let role = 'user', page = '홈', tenant = partners[0];
const app = document.querySelector('#app');
function render() { app.className = role === 'user' ? 'consumer' : 'admin'; if (role === 'user') {
    app.innerHTML = `<div class="mobile-shell"><header class="mobile-header"><a href="/" class="brand">papynos<span class="brand-dot">.</span></a><button class="demo-switch" data-page="더보기">체험 메뉴</button></header><main class="mobile-main">${page === '홈' ? '' : `<button class="back" data-page="홈">← 홈</button><h1 class="page-title">${page}</h1>`}${isFlow(page) ? flowView(page) : user(page)}${page === '내 문서' ? state.cases.filter(c => c.status === '서류 요청').map(c => `<section class="card">${esc(c.title)} — ${esc(c.recipient)} 요청 <button data-action="fulfill" data-id="${c.id}">모의 제출</button></section>`).join('') : ''}</main><nav class="bottom-nav" aria-label="주 메뉴">${[['홈', 'home'], ['내 문서', 'folder'], ['전자약정', 'contract'], ['더보기', 'more']].map(([p, i]) => `<button data-page="${p}" class="${page === p ? 'current' : ''}">${mobileIcon(i)}<span>${p === '전자약정' ? '계약' : p}</span></button>`).join('')}</nav></div>`;
    return;
} app.innerHTML = `<header><a href="/" class="brand">PAPYNOS<span> DIGITAL WORKSPACE</span></a><div class="roles">${['user', 'partner', 'operator'].map((r, i) => `<button data-role="${r}" class="${role === r ? 'active' : ''}">${['사용자', '고객사 어드민', '운영 어드민'][i]}</button>`).join('')}</div></header><div class="layout"><aside><small>${role.toUpperCase()} SPACE</small>${menus[role].map(p => `<button data-page="${p}" class="${p === page ? 'selected' : ''}">${p}</button>`).join('')}<button data-action="reset" class="muted">데모 초기화</button></aside><main><div class="notice">DEMO · 실제 발급·전송·서명·AI 호출 없음 · 개인정보 입력 금지</div><div class="heading"><h1>${page}</h1>${role === 'partner' ? `<select id="tenant">${options(partners)}</select>` : ''}</div>${role === 'partner' ? partner(page, tenant) : operator(page)}</main></div>`; const t = document.querySelector('#tenant'); if (t)
    t.value = tenant; }
app.addEventListener('change', e => { const t = e.target; if (t.id === 'tenant') {
    tenant = t.value;
    render();
} });
app.addEventListener('input', e => { const t = e.target; if (t.id === 'contactSearch') {
    const select = app.querySelector('select[name=recipient]');
    for (const o of Array.from(select.options))
        o.hidden = contacts.includes(o.value) && !o.value.includes(t.value);
    const match = contacts.find(x => x.includes(t.value));
    if (t.value && match)
        select.value = match;
} });
app.addEventListener('click', e => { const b = e.target.closest('button'); if (!b)
    return; if (b.dataset.role) {
    role = b.dataset.role;
    page = menus[role][0];
    render();
    return;
} if (b.dataset.page) {
    page = b.dataset.page;
    render();
    window.scrollTo(0, 0);
    return;
} const a = b.dataset.action, id = b.dataset.id; if (!a)
    return; if (a.startsWith('flow-')) {
    flowAction(page, a);
    render();
    window.scrollTo(0, 0);
    return;
} if (a === 'reset') {
    if (confirm('데모 데이터를 초기화할까요?')) {
        reset();
        render();
    }
    return;
} if (a === 'choose') {
    const t = state.templates.find(x => x.id === id && x.active);
    if (t)
        document.querySelector('#chosen').innerHTML = form('agreement', `<input type="hidden" name="id" value="${esc(t.id)}"><label>고객사<select name="recipient">${options(partners)}</select></label><label>약정 신청 내용<textarea name="body" required>${esc(t.body)}</textarea></label>${consent}`, '고객사에 신청');
    return;
} const c = state.cases.find(x => x.id === id); if (c) {
    const transitions = { review: ['접수', c.kind === '서류' ? '완료' : '검토 완료'], return: ['접수', '보완 요청'], invite: ['검토 완료', '서명 대기'], sign: ['서명 대기', '완료'], fulfill: ['서류 요청', '접수'], resubmit: ['보완 요청', '접수'] };
    const tr = transitions[a];
    if (tr && c.status === tr[0]) {
        if (a === 'sign' && !confirm('문서 내용을 확인하고 모의 서명을 완료할까요?'))
            return;
        c.status = tr[1];
        save(c.title + ' · ' + c.status);
    }
} if (a === 'reject') {
    const r = state.requests.find(x => x.id === id && x.status === '검토 대기');
    if (r) {
        r.status = '반려';
        save('양식 반려');
    }
} if (a === 'toggle') {
    const t = state.templates.find(x => x.id === id);
    if (t) {
        t.active = !t.active;
        save('양식 게시 상태 변경');
    }
} render(); });
app.addEventListener('submit', e => { e.preventDefault(); const f = e.target; const d = new FormData(f), v = (k) => String(d.get(k) || ''); const a = f.dataset.action; if (a === 'flow-next') {
    flowNext(page, f);
    render();
    window.scrollTo(0, 0);
    return;
} const add = (kind, title, recipient, status, body, version) => state.cases.unshift({ id: uid(), kind, title, recipient, status, body, version }); if (a === 'issue') {
    if (!state.issued.includes(v('doc')))
        state.issued.push(v('doc'));
}
else if (a === 'send') {
    add('서류', v('doc'), v('recipient'), partners.includes(v('recipient')) ? '접수' : '모의 발송', '모의 발급 문서 · 원본 없음');
}
else if (a === 'agreement') {
    const t = state.templates.find(x => x.id === v('id') && x.active);
    if (!t)
        return;
    add('약정', t.title, v('recipient'), '접수', v('body'), t.version);
}
else if (a === 'ask') {
    add('서류', v('title'), tenant, '서류 요청', '고객사 요청');
}
else if (a === 'request') {
    state.requests.unshift({ id: uid(), title: v('title'), body: v('body'), status: '검토 대기' });
}
else if (a === 'approve') {
    const r = state.requests.find(x => x.id === v('id') && x.status === '검토 대기');
    if (!r)
        return;
    r.status = '데모 등록 완료';
    state.templates.push({ id: uid(), title: r.title, category: v('category'), body: v('body'), version: 1, active: true });
}
else if (a === 'generate') {
    const p = v('prompt');
    const title = /차용|금전|대여/.test(p) ? '차용증' : /각서/.test(p) ? '각서' : '개인 합의서';
    const body = title === '차용증' ? '채권자: [이름]\n채무자: [이름]\n원금: [금액]\n이자 및 상환일: [조건]\n당사자 확인: [서명]' : '당사자: [이름]\n합의 목적: [목적]\n합의 내용: [내용]\n이행 기한: [날짜]';
    document.querySelector('#draft').innerHTML = form('personal', `<label>제목<input name="title" value="${title}" required></label><label>초안 수정<textarea name="body" required>${esc(body)}</textarea></label><label>수신자<select name="recipient">${options(contacts)}</select></label>${consent}`, '상대방에게 모의 발송');
    return;
}
else if (a === 'personal') {
    add('개인', v('title'), v('recipient'), '서명 대기', v('body'));
}
else
    return; save('데모 처리: ' + a); render(); });
render();
