/* Trạng thái dùng chung giữa các vai trong cùng một app (lưu trong trình duyệt).
   Ở Phương án 2, Giảng viên và Học viên dùng chung kho này nên thao tác của vai này hiện ở vai kia. */
(function () {
  const D = window.DATA, { store } = window.U;
  const S = {
    assignments() { return D.assignments.concat(store.get('newAsg', [])); },
    addAssignment(a) { store.set('newAsg', store.get('newAsg', []).concat([a])); },
    subs() { return store.get('subs', {}); },
    setSub(id, v) { const s = S.subs(); s[id] = v; store.set('subs', s); },
    grades() { return store.get('grades', {}); },
    setGrade(id, v) { const g = S.grades(); g[id] = v; store.set('grades', g); },
    questions() { return D.video.questions.concat(store.get('newQ', [])).sort((a, b) => a.t - b.t); },
    addQuestion(q) { store.set('newQ', store.get('newQ', []).concat([q])); },
    answered() { return store.get('answered', {}); },
    setAnswered(t, ok) { const a = S.answered(); a[t] = ok; store.set('answered', a); },
    mainFlags() { return store.get('mainFlags', D.video.chapters.map((c) => c.main)); },
    chapters() { const f = S.mainFlags(); return D.video.chapters.map((c, i) => ({ ...c, main: !!f[i] })); },
    rubric() { return store.get('rubric', [
      { name: 'Nghiên cứu có bằng chứng', w: 25 }, { name: 'Định nghĩa vấn đề rõ', w: 20 },
      { name: 'Giải pháp và prototype', w: 35 }, { name: 'Trình bày', w: 20 }]); },
    setRubric(r) { store.set('rubric', r); },
    slots() { return store.get('slots', [
      { id: 'sl1', when: 'T5 07/01 · 19:00–19:20', by: null }, { id: 'sl2', when: 'T5 07/01 · 19:20–19:40', by: 'Vũ Ngọc Lan' },
      { id: 'sl3', when: 'T5 07/01 · 19:40–20:00', by: null }, { id: 'sl4', when: 'T7 09/01 · 10:00–10:20', by: null }]); },
    setSlots(s) { store.set('slots', s); },
    games() { return D.games.concat(store.get('newGames', [])); },
    addGame(g) { store.set('newGames', store.get('newGames', []).concat([g])); },
    intake() { return store.get('intake', null); },
    setIntake(v) { store.set('intake', v); },
    crit() { return store.get('crit', { pct: D.course.gradRule.exercisePct, final: true, extra: D.course.gradRule.extra }); },
    makeup() { return store.get('makeup', {}); },
    setMakeup(k, v) { const m = S.makeup(); m[k] = v; store.set('makeup', m); },
    earlyReq() { return store.get('earlyReq', []); },
    tickets() { return store.get('tickets', []); },
    addTicket(t) { store.set('tickets', S.tickets().concat([t])); },
    notifs(to = 'hv') { return store.get('notifs', []).filter((n) => n.to === to).concat(to === 'hv' ? D.notifications : []); },
    pushNotif(n) { store.set('notifs', [{ t: 'Vừa xong', unread: true, to: 'hv', ...n }].concat(store.get('notifs', []))); },
    classes() { return store.get('classes', ['ux12']); },
    addClass(id) { const c = S.classes(); if (!c.includes(id)) store.set('classes', c.concat([id])); },
    curClass() { return store.get('curClass', 'ux12'); },
    setCurClass(id) { store.set('curClass', id); },
  };
  window.S = S;
})();
