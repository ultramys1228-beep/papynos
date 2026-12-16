import { state, save, uid, partners, contacts, docs } from './store.js';
import { esc } from './ui.js';
const flows = {};
const key = 'papynos-flow-v04';
try {
    Object.assign(flows, JSON.parse(sessionStorage.getItem(key) || '{}'));
}
catch { }
;
const persist = () => sessionStorage.setItem(key, JSON.stringify(flows));
const get = (p) => flows[p] ?? (flows[p] = { step: 0, data: {} });
export const isFlow = (p) => ['공공문서', '전자약정', 'AI 개인계약'].includes(p);
const select = (name, label, values, value = '') => `<label>${label}<select name="${name}" required><option value="">선택해 주세요</option>${values.map(x => `<option ${x === value ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`;
const input = (name, label, value = '', placeholder = '') => `<label>${label}<input name="${name}" value="${esc(value)}" placeholder="${esc(placeholder)}" required></label>`;
const area = (name, label, value = '', placeholder = '') => `<label>${label}<textarea name="${name}" required placeholder="${esc(placeholder)}">${esc(value)}</textarea></label>`;
const check = (s) => `<label class="check"><input type="checkbox" required> ${s}</label>`;
const preview = (s) => `<div class="paper-preview"><small>DEMO · 문서 미리보기</small><pre>${esc(s)}</pre></div>`;
const labels = { '공공문서': ['문서 선택', '발급 확인', '문서 확인', '받는 분', '제출 확인', '완료'], '전자약정': ['업권·양식', '고객사', '신청 내용', '신청 확인', '접수 완료'], 'AI 개인계약': ['요청 입력', '초안 편집', '상대방', '내 서명', '발송 확인', '완료'] };
export function flowView(p) {
    const f = get(p), d = f.data, s = f.step, l = labels[p];
    let title = '', desc = '', body = '', next = '계속하기';
    const done = s === l.length - 1;
    if (p === '공공문서') {
        if (s === 0) {
            title = '어떤 서류가 필요하세요?';
            desc = '발급할 문서를 선택해 주세요.';
            body = select('doc', '발급 문서', docs, d.doc) + `<p class="hint">정부24 · 홈택스 · 건강보험 등 연계 예시</p>`;
            next = '발급 준비';
        }
        if (s === 1) {
            title = '발급 내용을 확인해 주세요';
            desc = '실제 기관 연결 없이 발급을 체험합니다.';
            body = preview(d.doc) + check('발급 목적을 확인했습니다. (모의 본인확인)');
            next = '모의 발급하기';
        }
        if (s === 2) {
            title = '서류가 준비됐어요';
            desc = '문서를 확인하고 바로 제출하거나 내 문서에 보관하세요.';
            body = preview(d.doc + '\n발급 상태: 모의 발급 완료\n실제 증명서가 아닙니다.') + `<button type="button" class="secondary" data-page="내 문서">내 문서에 보관하고 나가기</button>`;
            next = '제출하기';
        }
        if (s === 3) {
            title = '누구에게 제출할까요?';
            desc = '입점 고객사 또는 데모 연락처를 선택하세요.';
            body = select('recipient', '받는 분', [...partners, ...contacts], d.recipient) + input('purpose', '제출 목적', d.purpose, '예: 렌탈 신청');
            next = '제출 내용 확인';
        }
        if (s === 4) {
            title = '제출하기 전 확인해 주세요';
            desc = '받는 분과 제출 목적을 다시 확인하세요.';
            body = preview(`${d.doc}\n받는 분: ${d.recipient}\n목적: ${d.purpose}`) + check('수신자와 제출 목적을 확인했습니다.');
            next = '모의 제출하기';
        }
    }
    if (p === '전자약정') {
        if (s === 0) {
            title = '어떤 계약을 신청할까요?';
            desc = '업권별 표준 양식을 선택하세요.';
            body = select('template', '계약 양식', state.templates.filter(t => t.active && t.category !== '개인').map(t => t.category + ' · ' + t.title), d.template);
            next = '고객사 선택';
        }
        if (s === 1) {
            title = '계약할 고객사를 선택하세요';
            desc = '선택한 고객사가 신청을 검토합니다.';
            body = select('recipient', '입점 고객사', partners, d.recipient);
            next = '신청서 작성';
        }
        if (s === 2) {
            title = '신청 내용을 작성해 주세요';
            desc = '고객사가 검토할 조건을 입력하세요. 실제 개인정보는 입력하지 마세요.';
            body = area('body', '신청 내용', d.body) + `<label>첨부할 발급 문서 (선택)<select name="attachment"><option value="">첨부하지 않음</option>${state.issued.map(x => `<option ${x === d.attachment ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`;
            next = '신청 내용 확인';
        }
        if (s === 3) {
            title = '고객사에 신청할까요?';
            desc = '아직 계약이 체결되는 단계가 아닙니다.';
            body = preview(`${d.template}\n고객사: ${d.recipient}\n${d.body}\n첨부: ${d.attachment || '없음'}`) + check('신청 내용 및 제출 대상을 확인했습니다.');
            next = '약정 신청하기';
        }
    }
    if (p === 'AI 개인계약') {
        if (s === 0) {
            title = '어떤 계약서를 만들까요?';
            desc = '필요한 내용을 일상적인 말로 설명해 주세요.';
            body = area('prompt', '계약서 요청', d.prompt, '예: 친구에게 돈을 빌려주는 차용증을 만들고 싶어요') + `<div class="hint">차용증 · 각서 · 개인 합의서 / 키워드 기반 모의 AI</div>`;
            next = '초안 만들기';
        }
        if (s === 1) {
            title = '초안을 확인하고 수정하세요';
            desc = '법률 검토 전 예시입니다. 빈 항목과 조건을 직접 확인하세요.';
            body = input('title', '계약서 제목', d.title) + area('body', '계약서 내용', d.body);
            next = '상대방 선택';
        }
        if (s === 2) {
            title = '누구와 계약할까요?';
            desc = '데모 연락처에서 상대방을 선택하세요.';
            body = select('recipient', '계약 상대방', contacts, d.recipient);
            next = '내 서명 준비';
        }
        if (s === 3) {
            title = '내 계약 내용을 확인하세요';
            desc = '발송 전 본인의 계약 의사를 확인하는 모의 단계입니다.';
            body = preview(d.title + '\n' + d.body) + check('계약 내용을 확인했으며 모의 서명에 동의합니다.');
            next = '내 모의 서명';
        }
        if (s === 4) {
            title = '상대방에게 보낼까요?';
            desc = '상대방이 서명해야 계약이 완료됩니다.';
            body = preview(`${d.title}\n받는 분: ${d.recipient}\n내 서명: 모의 완료`) + check('수신자를 확인했습니다.');
            next = '모의 계약 발송';
        }
    }
    if (done) {
        title = p === '공공문서' ? '서류를 제출했어요' : p === '전자약정' ? '신청이 접수됐어요' : '계약서를 보냈어요';
        desc = p === '공공문서' ? '내 문서에서 제출 상태를 확인할 수 있어요.' : p === '전자약정' ? '고객사 검토 후 약정서가 도착하면 서명해 주세요.' : '상대방 서명이 완료되면 내 문서에서 확인할 수 있어요.';
        body = `<div class="success-mark">✓</div><div class="summary-line">${esc(d.recipient || '')} · ${esc(d.doc || d.title || d.template || '')}</div><button type="button" class="primary" data-page="내 문서">진행 내역 확인</button><button type="button" class="secondary" data-action="flow-reset">새로 시작하기</button>`;
    }
    return `<section class="journey"><div class="step-label"><span>${l[s]}</span><span>${s + 1} / ${l.length}</span></div><div class="step-track">${l.map((_, i) => `<i class="${i <= s ? 'filled' : ''}"></i>`).join('')}</div><h2>${title}</h2><p class="journey-desc">${desc}</p><form data-action="flow-next">${body}${done ? '' : `<div class="journey-actions"><button class="primary">${next}</button>${s ? '<button type="button" class="secondary" data-action="flow-back">이전 단계</button>' : ''}</div>`}</form></section>`;
}
export function flowAction(p, a) { const f = get(p); if (a === 'flow-reset') {
    delete flows[p];
}
else if (a === 'flow-back') {
    if (f.step > 0 && f.step < labels[p].length - 1)
        f.step--;
} persist(); }
export function flowNext(p, form) {
    const f = get(p), d = f.data;
    new FormData(form).forEach((v, k) => d[k] = String(v));
    const s = f.step;
    if (s >= labels[p].length - 1)
        return;
    if (p === '공공문서' && s === 1) {
        if (!state.issued.includes(d.doc))
            state.issued.push(d.doc);
        save('모의 발급: ' + d.doc);
    }
    if (p === '공공문서' && s === 4) {
        state.cases.unshift({ id: uid(), kind: '서류', title: d.doc, recipient: d.recipient, status: partners.includes(d.recipient) ? '접수' : '모의 발송', body: '모의 발급 문서 · 목적: ' + d.purpose });
        save('모의 제출');
    }
    if (p === '전자약정' && s === 0) {
        const t = state.templates.find(t => t.active && t.category + ' · ' + t.title === d.template);
        if (!t)
            return;
        d.templateId = t.id;
        d.body = t.body;
        d.title = t.title;
        d.version = String(t.version);
    }
    if (p === '전자약정' && s === 3) {
        state.cases.unshift({ id: uid(), kind: '약정', title: d.title, recipient: d.recipient, status: '접수', body: d.body + '\n첨부: ' + (d.attachment || '없음'), version: Number(d.version) });
        save('약정 신청');
    }
    if (p === 'AI 개인계약' && s === 0) {
        d.title = /차용|금전|빌려|대여/.test(d.prompt) ? '차용증' : /각서/.test(d.prompt) ? '각서' : '개인 합의서';
        d.body = d.title === '차용증' ? '채권자: 테스트 A\n채무자: 테스트 B\n원금: [금액]\n상환기한: [날짜]\n이자 및 상환방법: [조건]' : '당사자: 테스트 A / B\n합의 목적: [목적]\n합의 내용: [내용]\n이행기한: [날짜]';
    }
    if (p === 'AI 개인계약' && s === 4) {
        state.cases.unshift({ id: uid(), kind: '개인', title: d.title, recipient: d.recipient, status: '서명 대기', body: d.body + '\n내 서명: 모의 완료' });
        save('개인 계약 발송');
    }
    f.step++;
    persist();
}
