// node gen-md.mjs  -> writes ../browser-observations.md and ../../screenshots/INDEX.md from <role>.json
import fs from 'node:fs';
const D = 'd:/talent-hub/docs/system-audit/as-is';
const C = `${D}/_evidence/crawl`;
const order = ['sysadmin', 'hrbp1', 'hrbp2', 'head1', 'head2', 'quynhtrang', 'quangminh', 'hoaian', 'ducanh', 'thanhcong', 'quochuy', 'thihuong', 'haidang', 'giaphuc', 'haiyen', 'huutin', 'thanhtung'];
const recs = order.filter((r) => fs.existsSync(`${C}/${r}.json`)).map((r) => JSON.parse(fs.readFileSync(`${C}/${r}.json`, 'utf8')));
const missing = order.filter((r) => !fs.existsSync(`${C}/${r}.json`));
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const cut = (s, n = 140) => esc(s).slice(0, n);
const note = { huutin: 'empty-state (không nhiệm vụ, không vai trò)', thanhtung: 'chỉ Mentor (không PM/TL)', haiyen: 'chỉ Mentee (không nhiệm vụ)' };
const out = [];
const idx = [];
const tot = { roles: 0, routes: 0, tabs: 0, modals: 0, shots: 0, forbidden: 0 };
const notOpened = [];
const stateLines = (s) => {
  const L = [];
  if (!s) return L;
  if (s.forbidden) { L.push('- Hiển thị: ForbiddenPage (403)'); return L; }
  L.push(`- Tiêu đề h1: ${s.h1 || '(trống)'}${s.h2?.length ? ' | h2: ' + s.h2.join('; ') : ''}`);
  L.push(`- Mô tả/nội dung đầu: ${cut(s.desc, 220)}`);
  if (s.tabs.length) L.push(`- Tab: ${s.tabs.map((t) => t.text + (t.active ? ' [mặc định]' : '')).join(' / ')}`);
  if (s.buttons.length) L.push(`- Nút: ${[...new Set(s.buttons.map((b) => b.text + (b.disabled ? '(disabled)' : '')))].slice(0, 20).join(' / ')}`);
  const f = [...s.inputs.filter((i) => i.placeholder || i.label).map((i) => `ô "${i.placeholder || i.label}"${i.value ? '=' + i.value : ''}`), ...s.selects.map((x) => `select "${x.label || x.placeholder || ''}"=${x.value || '-'}`), ...s.segmented.map((g) => 'segmented[' + g.map((i) => i.text + (i.active ? '*' : '')).join(',') + ']'), ...s.radios.map((r) => 'radio ' + r.text + (r.checked ? '*' : ''))];
  if (f.length) L.push(`- Bộ lọc/điều khiển: ${f.slice(0, 14).join('; ')}`);
  s.tables.forEach((t, i) => L.push(`- Bảng ${i + 1}: cột [${t.headers.join(' | ')}]; ${t.rowCount} dòng hiển thị; cột sort=${t.sortable}${t.sample[0] ? '; mẫu: ' + cut(t.sample[0], 120) : ''}`));
  if (s.pagination.length) L.push(`- Phân trang: ${s.pagination.join(' / ')}`);
  if (s.empties.length) L.push(`- Empty/alert/result: ${s.empties.map((e) => cut(e, 120)).join(' ; ')}`);
  if (s.formLabels.length) L.push(`- Field label: ${s.formLabels.join(', ')}`);
  L.push(`- Scroll trang: ${s.pageScroll ? 'có' : 'không'}${s.contentScroll ? ' (content có scroll nội bộ)' : ''}`);
  return L;
};
const logLine = (l) => {
  if (!l) return null;
  const p = [];
  if (l.consoleErrors?.length) p.push('console: ' + l.consoleErrors.map((x) => cut(x, 100)).join(' ; '));
  if (l.pageErrors?.length) p.push('pageerror: ' + l.pageErrors.join(' ; '));
  if (l.apiErrors?.length) p.push('API lỗi: ' + l.apiErrors.join(' ; '));
  return p.length ? `- Lỗi: ${p.join(' || ')}` : null;
};

for (const r of recs) {
  tot.roles++;
  out.push(`\n# Role: ${r.role} — ${r.user.name} (${r.user.title}, ${r.user.grade})${note[r.role] ? ' — ' + note[r.role] : ''}`);
  out.push(`- rolesMask=${r.user.rolesMask}; capabilities(login)=${JSON.stringify(r.user.caps)}`);
  out.push(`- Header: tên="${r.sidebar?.headerName}", role badge="${r.sidebar?.headerRole}", brand phụ="${r.sidebar?.brandSub}"`);
  out.push(`- Menu avatar: ${(r.accountMenu || []).slice(1).join(' | ')}  (ảnh: ${r.accountMenuShot || '-'})`);
  if (r.changePasswordModal) out.push(`- Modal Đổi mật khẩu: tiêu đề "${r.changePasswordModal.modalTitle}", field [${r.changePasswordModal.formLabels.join(', ')}], nút [${r.changePasswordModal.buttons.map((b) => b.text).join(', ')}] (ảnh ${r.changePasswordModal.shot}) — đã Hủy`);
  out.push(`- Chặn ghi: ${r.blockedWrites.length} request ghi bị chặn${r.blockedWrites.length ? ': ' + [...new Set(r.blockedWrites)].join(' ; ') : ''}`);
  out.push(`\n## Sidebar thật (${r.role})\n| Nhóm (mở?) | Menu | Route | Badge | Selected@dashboard |\n|---|---|---|---|---|`);
  for (const n of r.sidebar?.tree || []) {
    if (n.type === 'item') out.push(`| (không nhóm) | ${esc(n.label)} | ${n.route} | ${n.badge ?? ''} | ${n.selected ? 'x' : ''} |`);
    else for (const i of n.items) out.push(`| ${esc(n.label)} (${n.open ? 'mở' : 'đóng'}) | ${esc(i.label)} | ${esc(i.route)} | ${i.badge ?? ''} | ${i.selected ? 'x' : ''} |`);
  }
  out.push(`\n## Tổng hợp route (${r.role})\n| Route | Kết quả FE | h1 | Tab | Redirect | Lỗi API (FE) |\n|---|---|---|---|---|---|`);
  for (const e of r.routes) {
    const res = e.error ? 'LỖI SCRIPT' : e.state?.forbidden ? '403 ForbiddenPage' : e.redirected ? 'redirect → ' + e.finalUrl : 'mở được';
    out.push(`| \`${esc(e.requested)}\` (${e.slug}) | ${res} | ${cut(e.state?.h1, 40)} | ${e.state?.tabs?.length ? e.state.tabs.length : ''} | ${e.redirected ? e.finalUrl : ''} | ${esc((e.logs?.apiErrors || []).map((x) => x.split(' ').slice(0, 3).join(' ').replace(/\/[0-9a-f-]{36}/g, '/:id')).join('; '))} |`);
  }
  out.push(`\n## Chi tiết route (${r.role})`);
  for (const e of r.routes) {
    tot.routes++;
    const isF = e.state?.forbidden;
    if (isF) tot.forbidden++;
    out.push(`\n### [${r.role}] \`${e.requested}\` — ${e.kind}${e.slug ? ' — ' + e.slug : ''}`);
    if (e.error) { out.push(`- KHÔNG duyệt được: ${e.error}`); continue; }
    out.push(`- Ảnh: ${e.shot}${e.redirected ? ' | redirect tới ' + e.finalUrl : ''}`);
    idx.push([r.role, e.slug, e.shot, `${e.requested} — ${isF ? '403 ForbiddenPage' : e.redirected ? 'redirect' : cut(e.state?.h1 || e.state?.desc, 60)}`]);
    out.push(...stateLines(e.state));
    const l1 = logLine(e.logs); if (l1) out.push(l1);
    if (e.defaultTab) out.push(`- Tab mặc định: ${e.defaultTab}`);
    for (const t of e.tabStates || []) {
      if (t.error) { out.push(`  - Tab "${t.tab}": lỗi ${t.error}`); continue; }
      tot.tabs++;
      out.push(`  - Tab "${t.tab}": URL ${t.urlBefore} → ${t.urlAfter}${t.urlAfter === t.urlBefore ? ' (URL KHÔNG đổi)' : ''}; ảnh ${t.shot}${t.searchValueKept ? '; ô tìm sau khi gõ "an" ở tab đầu = ' + JSON.stringify(t.searchValueKept) : ''}`);
      idx.push([r.role, `${e.slug}__tab-${t.tab}`, t.shot, `Tab "${t.tab}" của ${e.requested}`]);
      stateLines(t.state).slice(1).forEach((x) => out.push('    ' + x));
      const l2 = logLine(t.logs); if (l2) out.push('    ' + l2);
      for (const m of t.modals?.opened || []) { if (m.shot) { tot.modals++; idx.push([r.role, `${e.slug}__tab-${t.tab}__modal-${m.button}`, m.shot, `Modal "${m.button}" (tab ${t.tab}) ${e.requested}`]); out.push(`    - Modal "${m.button}": tiêu đề "${m.modalTitle}", field [${m.formLabels.join(', ')}], nút [${m.buttons.map((b) => b.text).join(', ')}]; ảnh ${m.shot}`); } else out.push(`    - Nút "${m.button}": ${m.note || m.navigatedTo || m.error}`); }
      for (const s of t.subTabs || []) { if (s.error) { out.push(`    - Sub-tab "${s.tab}": ${s.error}`); continue; } tot.tabs++; idx.push([r.role, `${e.slug}__tab-${t.tab}__${s.tab}`, s.shot, `Sub-tab "${s.tab}" (${t.tab}) ${e.requested}`]); out.push(`    - Sub-tab "${s.tab}": URL ${s.urlAfter}; ảnh ${s.shot}; ${cut(s.state?.desc, 100)}`); }
    }
    if (e.modals) {
      for (const m of e.modals.opened) {
        if (m.shot) { tot.modals++; idx.push([r.role, `${e.slug}__modal-${m.button}`, m.shot, `Modal/Drawer "${m.button}" của ${e.requested}`]); out.push(`- Modal/Drawer "${m.button}": tiêu đề "${m.modalTitle}"; field [${m.formLabels.join(', ')}]; nút [${m.buttons.map((b) => b.text).join(', ')}]; ảnh ${m.shot} (đã đóng, không lưu)`); }
        else out.push(`- Nút "${m.button}": ${m.note || (m.navigatedTo ? 'điều hướng → ' + m.navigatedTo : m.error)}`);
      }
      if (e.modals.skippedButtons.length) out.push(`- Nút KHÔNG bấm (không thuộc nhóm mở form / có thể ghi): ${e.modals.skippedButtons.join(' / ')}`);
    }
    if (e.clickThrough) out.push(`- Click-through: ${JSON.stringify(e.clickThrough)}`);
    const l3 = logLine(e.logsAfter); if (l3) out.push('- (sau tương tác) ' + l3.slice(2));
  }
  out.push(`\n## Đối chiếu API GET (${r.role})\n| Endpoint | HTTP | Số dòng |\n|---|---|---|`);
  for (const p of r.apiProbes) out.push(`| ${esc(p.path.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, (m) => m.slice(0, 8) + '…'))} | ${p.status} | ${p.count ?? ''} |`);
  tot.shots += r.stats.shots;
  for (const n of r.notVisited) notOpened.push(`${r.role} ${n.route}: ${n.reason}`);
}
const head = `# Browser observations (AS-IS) — PeopleCore\nSinh tự động từ JSON thô \`_evidence/crawl/<role>.json\` bằng Playwright (1440x900, chỉ đọc; mọi request ghi bị chặn ở trình duyệt). Ngày: ${new Date().toISOString().slice(0, 10)}.\n\n## Thống kê\n- Role đã duyệt: ${tot.roles}${missing.length ? ' (thiếu: ' + missing.join(', ') + ')' : ''}\n- Lượt mở route bằng browser: ${tot.routes} (trong đó hiển thị ForbiddenPage: ${tot.forbidden})\n- Lượt chuyển tab/sub-tab: ${tot.tabs}\n- Modal/drawer đã mở rồi đóng: ${tot.modals}\n- Ảnh: ${tot.shots}\n- Chưa duyệt được: ${notOpened.length ? '\n  - ' + notOpened.join('\n  - ') : 'không có route lỗi script.'}\n`;
fs.writeFileSync(`${D}/_evidence/browser-observations.md`, head + out.join('\n') + '\n' + fs.readFileSync(`${C}/_findings.md`, 'utf8'));
const ix = [`# INDEX ảnh chụp màn hình\nTổng số ảnh: ${tot.shots}. Đường dẫn tương đối từ thư mục \`as-is/\`.\n\n| Role | Màn | Ảnh | Mô tả |\n|---|---|---|---|`];
for (const [role, slug, shot, d] of idx) ix.push(`| ${role} | ${esc(slug)} | ${shot} | ${esc(d)} |`);
fs.writeFileSync(`${D}/screenshots/INDEX.md`, ix.join('\n') + '\n');
console.log(JSON.stringify(tot), 'missing', missing, 'index rows', idx.length);
