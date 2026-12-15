// Usage (from d:\talent-hub\e2e):  node ../docs/system-audit/as-is/_evidence/crawl/crawl.mjs role1,role2,...
// READ-ONLY crawl: every non-GET /api request (except auth) is aborted at the browser level.
import { createRequire } from 'node:module';
const { chromium } = createRequire('d:/talent-hub/e2e/package.json')('@playwright/test');
import fs from 'node:fs';
import path from 'node:path';

const WEB = 'http://localhost:5271';
const API = 'http://localhost:5270/api/v1';
const ROOT = 'd:/talent-hub/docs/system-audit/as-is';
const SHOTS = `${ROOT}/screenshots`;
const OUT = `${ROOT}/_evidence/crawl`;
const roles = (process.argv[2] || '').split(',').filter(Boolean);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const safe = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
  .replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 40) || 'x';

// ---------- API helpers (GET only + login) ----------
async function login(u) {
  const r = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: `${u}@dev8.example.test`, password: '123456' }) });
  return r.ok ? r.json() : null;
}
async function get(token, p) {
  try {
    const r = await fetch(API + p, { headers: { Authorization: 'Bearer ' + token } });
    const j = await r.json().catch(() => null);
    return { status: r.status, json: j };
  } catch (e) { return { status: 0, json: null, err: String(e) }; }
}
const countOf = (j) => (j == null ? null : Array.isArray(j) ? j.length : j.total ?? j.items?.length ?? (typeof j === 'object' ? 'object' : null));
const first = (j) => (Array.isArray(j) ? j[0] : j?.items?.[0]);

// shared pool of ids (from hrbp1/head1/haidang tokens)
async function buildPool() {
  const h = (await login('hrbp1')).accessToken;
  const hd = (await login('haidang')).accessToken;
  const pool = {};
  const cyc = (await get(h, '/cycles?pageSize=20')).json?.items || [];
  pool.cycles = cyc.map((c) => ({ id: c.id, name: c.name, status: c.status, tag: /Q(\d)/.exec(c.name)?.[0]?.toLowerCase() || safe(c.name) }));
  const q3 = pool.cycles.find((c) => c.tag === 'q3') || pool.cycles[0];
  pool.project = first((await get(h, '/projects?pageSize=1')).json)?.id;
  pool.mentoring = first((await get(h, '/mentor-assignments?pageSize=1')).json)?.id;
  pool.goal = first((await get(h, '/goals?pageSize=1')).json)?.id;
  pool.plan = first((await get(h, '/development-plans?pageSize=1')).json)?.id;
  pool.result = first((await get(h, `/cycles/${q3?.id}/results?pageSize=1`)).json)?.resultId ?? first((await get(h, `/cycles/${q3?.id}/results?pageSize=1`)).json)?.id;
  const dir = (await get(h, '/employees/directory?pageSize=5')).json?.items || [];
  pool.employees = dir.map((e) => e.id);
  const mg = (await get(hd, '/assessment-tasks/my-grouped')).json || [];
  pool.task = mg[0]?.tasks?.[0]?.id; pool.participant = mg[0]?.participantId;
  return pool;
}

// ---------- DOM extraction ----------
const EXTRACT = () => {
  const vis = (el) => !!(el && (el.offsetWidth || el.offsetHeight || el.getClientRects().length));
  const txt = (el) => (el?.innerText || el?.textContent || '').replace(/\s+/g, ' ').trim();
  const modal = [...document.querySelectorAll('.ant-modal-wrap, .ant-drawer')].filter(vis).pop();
  const root = (modal && modal.querySelector('.ant-modal-content, .ant-drawer-content')) || document.querySelector('.th-workspace-content') || document.body;
  const q = (s) => [...root.querySelectorAll(s)].filter(vis);
  const tabs = q('[role=tab]').map((t) => ({ text: txt(t), active: t.getAttribute('aria-selected') === 'true', disabled: t.getAttribute('aria-disabled') === 'true' }));
  const buttons = q('button, a.ant-btn, [role=button]').map((b) => ({ text: txt(b) || b.getAttribute('aria-label') || b.getAttribute('title') || '', disabled: b.disabled || b.getAttribute('aria-disabled') === 'true', cls: b.className.includes('ant-btn-primary') ? 'primary' : b.className.includes('ant-btn-dangerous') ? 'danger' : '' }))
    .filter((b) => b.text && !tabs.some((t) => t.text === b.text));
  const tables = q('.ant-table').map((tb) => {
    const heads = [...tb.querySelectorAll('thead th')].map(txt).filter(Boolean);
    const rows = [...tb.querySelectorAll('tbody tr.ant-table-row')];
    return { headers: heads, rowCount: rows.length, sample: rows.slice(0, 2).map((r) => [...r.querySelectorAll('td')].map((c) => txt(c).slice(0, 50)).join(' | ')), sortable: tb.querySelectorAll('.ant-table-column-has-sorters').length };
  });
  const inputs = q('input:not([type=hidden]):not([role=combobox]), textarea').map((i) => ({ type: i.type, placeholder: i.placeholder || '', value: i.value || '', label: txt(i.closest('.ant-form-item')?.querySelector('label')) || i.getAttribute('aria-label') || '' }));
  const selects = q('.ant-select').map((s) => ({ placeholder: txt(s.querySelector('.ant-select-selection-placeholder')), value: txt(s.querySelector('.ant-select-selection-item')), label: txt(s.closest('.ant-form-item')?.querySelector('label')) }));
  const segmented = q('.ant-segmented').map((s) => [...s.querySelectorAll('.ant-segmented-item')].map((i) => ({ text: txt(i), active: i.classList.contains('ant-segmented-item-selected') })));
  const radios = q('.ant-radio-button-wrapper').map((r) => ({ text: txt(r), checked: r.classList.contains('ant-radio-button-wrapper-checked') }));
  const labels = q('.ant-form-item-label label').map(txt);
  const pag = q('.ant-pagination').map((p) => txt(p).slice(0, 120));
  const empties = q('.ant-empty, .ant-result, .ant-alert, [class*=empty], [class*=state]').map((e) => `${e.className.toString().split(' ')[0]}: ${txt(e).slice(0, 200)}`).filter((s, i, a) => a.indexOf(s) === i).slice(0, 8);
  const links = q('a[href^="/"]').map((a) => a.getAttribute('href')).filter((h, i, a) => a.indexOf(h) === i).slice(0, 12);
  const title = txt(root.querySelector('.ant-modal-title, .ant-drawer-title'));
  const content = document.querySelector('.th-workspace-content');
  const forbidden = !!document.querySelector('.ant-result-403') || /403|không có quyền|không được phép truy cập/i.test(txt(document.querySelector('.ant-result')));
  return {
    url: location.pathname + location.search,
    h1: txt(document.querySelector('.th-workspace-content h1')),
    h2: [...document.querySelectorAll('.th-workspace-content h2')].filter(vis).slice(0, 6).map(txt),
    modalTitle: modal ? title : null,
    desc: txt(root).slice(0, 350),
    tabs, buttons: buttons.slice(0, 40), tables, inputs: inputs.slice(0, 20), selects: selects.slice(0, 20), segmented, radios: radios.slice(0, 12), formLabels: labels, pagination: pag, empties, links,
    forbidden,
    pageScroll: document.documentElement.scrollHeight > innerHeight + 2,
    contentScroll: content ? content.scrollHeight > content.clientHeight + 2 : null,
    scrollH: document.documentElement.scrollHeight,
  };
};

const SIDEBAR = () => {
  const vis = (el) => el && (el.offsetWidth || el.offsetHeight);
  const txt = (el) => (el?.innerText || '').replace(/\s+/g, ' ').trim();
  const keyOf = (li) => { const id = li.getAttribute('data-menu-id') || ''; const m = /^.*?-(\/.*)$/.exec(id); return m ? m[1] : id; };
  const menu = document.querySelector('.th-workspace-nav .ant-menu');
  if (!menu) return null;
  const top = [...menu.children];
  const tree = top.map((li) => {
    if (li.classList.contains('ant-menu-submenu')) {
      return {
        type: 'group', label: txt(li.querySelector('.ant-menu-submenu-title')), open: li.classList.contains('ant-menu-submenu-open'),
        items: [...li.querySelectorAll('li.ant-menu-item')].map((i) => ({ label: txt(i), route: keyOf(i), badge: txt(i.querySelector('.ant-badge-count')) || null, selected: i.classList.contains('ant-menu-item-selected') })),
      };
    }
    return { type: 'item', label: txt(li), route: keyOf(li), badge: txt(li.querySelector('.ant-badge-count')) || null, selected: li.classList.contains('ant-menu-item-selected') };
  });
  return {
    brandSub: txt(document.querySelector('.th-workspace-brand small')),
    headerName: txt(document.querySelector('.th-header-account-name')),
    headerRole: txt(document.querySelector('.th-header-account-role')),
    tree,
  };
};

// ---------- crawl ----------
async function run(role) {
  const t0 = Date.now();
  const L = await login(role);
  if (!L) { console.log(role, 'LOGIN FAILED'); return null; }
  const token = L.accessToken;
  const caps = L.user.capabilities;
  const dirShots = `${SHOTS}/${role}`;
  fs.mkdirSync(dirShots, { recursive: true });
  const rec = { role, user: { name: L.user.fullName, email: L.user.email, title: L.user.title, grade: L.user.grade, rolesMask: L.user.rolesMask, caps }, sidebar: null, accountMenu: null, changePasswordModal: null, routes: [], apiProbes: [], blockedWrites: [], stats: { routes: 0, tabs: 0, modals: 0, shots: 0 }, notVisited: [] };

  const browser = chromium; // eslint-disable-line
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  let cons = [], perr = [], apierr = [];
  page.on('console', (m) => { if (m.type() === 'error') cons.push(m.text().slice(0, 300)); });
  page.on('pageerror', (e) => perr.push(String(e.message).slice(0, 300)));
  page.on('response', (r) => { const u = r.url(); if (u.includes('/api/') && r.status() >= 400) apierr.push(`${r.status()} ${r.request().method()} ${u.replace(/^https?:\/\/[^/]+/, '')}`); });
  await page.route('**/api/**', (route) => {
    const req = route.request();
    if (req.method() !== 'GET' && !/\/auth\/(login|logout|refresh)/.test(req.url()) && req.method() !== 'OPTIONS') {
      rec.blockedWrites.push(`${req.method()} ${req.url().replace(/^https?:\/\/[^/]+/, '')} (during ${rec.__cur || '?'})`);
      return route.abort();
    }
    return route.continue();
  });
  const drain = () => { const o = { consoleErrors: [...new Set(cons)], pageErrors: perr, apiErrors: [...new Set(apierr)] }; cons = []; perr = []; apierr = []; return o; };

  const settle = async () => {
    await page.waitForLoadState('domcontentloaded').catch(() => {});
    await page.waitForLoadState('networkidle', { timeout: 2500 }).catch(() => {});
    await page.waitForFunction(() => !document.querySelector('.ant-spin-spinning'), null, { timeout: 2500 }).catch(() => {});
    await sleep(350);
  };
  const shot = async (name) => {
    const f = `${dirShots}/${name}.png`;
    try { await page.screenshot({ path: f, fullPage: true, timeout: 15000 }); rec.stats.shots++; return `screenshots/${role}/${name}.png`; }
    catch { try { await page.screenshot({ path: f, timeout: 8000 }); rec.stats.shots++; return `screenshots/${role}/${name}.png`; } catch { return null; } }
  };
  const closeOverlays = async () => {
    for (let i = 0; i < 3; i++) {
      const open = await page.locator('.ant-modal-wrap:visible, .ant-drawer-open, .ant-popover:not(.ant-popover-hidden), .ant-dropdown:not(.ant-dropdown-hidden), .ant-popconfirm:not(.ant-popover-hidden), .ant-select-dropdown:not(.ant-select-dropdown-hidden)').count().catch(() => 0);
      if (!open) return;
      await page.keyboard.press('Escape').catch(() => {});
      await sleep(350);
      const cancel = page.locator('.ant-modal-wrap:visible .ant-modal-close, .ant-drawer-open .ant-drawer-close').first();
      if (await cancel.count().catch(() => 0)) await cancel.click({ timeout: 2000 }).catch(() => {});
      await sleep(250);
    }
  };

  // login via UI
  await page.goto(WEB + '/login');
  await page.getByPlaceholder('Nhập email công việc').fill(`${role}@dev8.example.test`);
  await page.getByPlaceholder('Nhập mật khẩu').fill('123456');
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await page.waitForURL(/\/$/, { timeout: 20000 }).catch(() => console.log(role, 'ui login not at /'));
  await settle();
  drain();

  // sidebar + account menu on dashboard
  rec.sidebar = await page.evaluate(SIDEBAR).catch(() => null);
  const trig = page.getByTestId('account-menu-trigger');
  try {
    await trig.click();
    await sleep(500);
    rec.accountMenu = await page.evaluate(() => [...document.querySelectorAll('.ant-dropdown:not(.ant-dropdown-hidden) li, .ant-dropdown:not(.ant-dropdown-hidden) .th-header-identity')].map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean));
    rec.accountMenuShot = await shot('_account-menu');
    const pw = page.locator('.ant-dropdown:not(.ant-dropdown-hidden) li', { hasText: 'Đổi mật khẩu' });
    if (await pw.count()) {
      await pw.first().click();
      await sleep(600);
      rec.changePasswordModal = await page.evaluate(EXTRACT);
      rec.changePasswordModal.shot = await shot('_modal-change-password');
      rec.stats.modals++;
      const cancel = page.locator('.ant-modal-wrap:visible button', { hasText: 'Hủy' });
      if (await cancel.count()) await cancel.first().click().catch(() => {});
    }
  } catch (e) { rec.accountMenuErr = String(e.message).slice(0, 200); }
  await closeOverlays();

  // ---- route list ----
  const R = (p, slug, kind = 'static', extra = {}) => ({ path: p, slug, kind, ...extra });
  const cycs = POOL.cycles;
  const routes = [
    R('/', 'dashboard'), R('/employees', 'employees'), R('/accounts', 'accounts'), R('/audit-logs', 'audit-logs'),
    R('/projects', 'projects'), R('/mentoring', 'mentoring'), R('/goals', 'goals'), R('/cycles', 'cycles'),
    R('/tasks', 'tasks'), R('/my/results', 'my-results'), R('/plans', 'plans'), R('/my/history', 'my-history'), R('/reports', 'reports'),
    R(`/employees/${L.user.employeeId}`, 'employees-ID__self', 'detail'),
  ];
  const other = POOL.employees.find((e) => e !== L.user.employeeId);
  if (other) routes.push(R(`/employees/${other}`, 'employees-ID__other', 'detail-xscope'));
  const isPeople = caps.isHrbp || caps.isHead;
  const myCycles = (await get(token, '/assessment-tasks/my-cycles')).json || [];
  const cycList = isPeople ? cycs : cycs.filter((c) => c.tag === 'q3');
  for (const c of cycList) for (const v of ['setup', 'progress', 'results', 'nine-box']) routes.push(R(`/cycles/${c.id}/${v}`, `cycles-${c.tag}-${v}`, 'detail'));
  // own ids
  const own = {
    project: first((await get(token, '/projects?pageSize=1')).json)?.id,
    mentoring: first((await get(token, '/mentor-assignments?pageSize=1')).json)?.id,
    goal: first((await get(token, '/goals?pageSize=1')).json)?.id,
    plan: first((await get(token, '/development-plans?pageSize=1')).json)?.id,
  };
  const mg = (await get(token, '/assessment-tasks/my-grouped')).json;
  const mgArr = Array.isArray(mg) ? mg : [];
  own.task = mgArr[0]?.tasks?.[0]?.id; own.participant = mgArr[0]?.participantId;
  const spec = [['projects', 'project'], ['mentoring', 'mentoring'], ['goals', 'goal'], ['plans', 'plan']];
  for (const [seg, k] of spec) {
    if (own[k]) routes.push(R(`/${seg}/${own[k]}`, `${seg}-ID__own`, 'detail'));
    if (POOL[k] && POOL[k] !== own[k]) routes.push(R(`/${seg}/${POOL[k]}`, `${seg}-ID__pool`, 'detail-xscope'));
  }
  if (own.task) routes.push(R(`/tasks/${own.task}`, 'tasks-ID__own', 'detail'));
  if (own.participant) routes.push(R(`/tasks/participant/${own.participant}`, 'tasks-participant-ID__own', 'detail'));
  if (POOL.task && POOL.task !== own.task) routes.push(R(`/tasks/${POOL.task}`, 'tasks-ID__pool', 'detail-xscope'));
  if (POOL.participant && POOL.participant !== own.participant) routes.push(R(`/tasks/participant/${POOL.participant}`, 'tasks-participant-ID__pool', 'detail-xscope'));
  if (POOL.result) routes.push(R(`/results/${POOL.result}/review`, 'results-ID-review__pool', 'detail-xscope'));
  routes.push(R('/khong-ton-tai', 'unknown-route-catchall', 'catchall'));
  rec.idsUsed = { own, pool: { ...POOL, cycles: undefined, employees: undefined }, cycles: cycs.map((c) => `${c.tag}=${c.id}`) };

  const ALLOW = /^(Thêm|Tạo|Sửa|Chỉnh sửa|Xem|Gán|Phân công|Bổ nhiệm|Chuyển|Thay|Cập nhật|Đổi|Chi tiết|Thiết lập|Cấu hình|Mời|Gia hạn|Điều chỉnh|Nhập|Đề xuất|Ghi nhận|Mở|Yêu cầu|Phản hồi|Đánh giá|Calibrat|Hiệu chỉnh|Bình luận|Đính kèm|Báo cáo|Cập nhật tiến độ|Kết thúc|Thay thế|Phân bổ|Cấp|Reset|Đặt lại|Vai trò|Phân quyền)/i;
  const DENY = /(Lưu|Gửi|Xóa|Xoá|Phê duyệt|Công bố|Đóng kỳ|Hủy kỳ|Kích hoạt|Xác nhận|Hoàn thành|Nộp|Từ chối|Khóa|Đăng xuất|Xuất|Tải|Export|Approve|Submit|Delete|Save|Duyệt|Trả lại|Hủy$|Hủy bỏ|Chốt|Bắt đầu|Khởi động|Hoàn tất)/i;

  async function modalsFor(slug, tag) {
    const done = [];
    const names = await page.evaluate(() => {
      const vis = (el) => el && (el.offsetWidth || el.offsetHeight);
      return [...document.querySelectorAll('.th-workspace-content button, .th-workspace-content a.ant-btn')].filter(vis).map((b) => (b.innerText || '').replace(/\s+/g, ' ').trim() || b.getAttribute('aria-label') || b.getAttribute('title') || '').filter(Boolean);
    });
    const cand = [...new Set(names)].filter((n) => ALLOW.test(n) && !DENY.test(n)).slice(0, 5);
    const skipped = [...new Set(names)].filter((n) => !(ALLOW.test(n) && !DENY.test(n)));
    for (const name of cand) {
      const before = page.url();
      try {
        const btn = page.locator('.th-workspace-content button, .th-workspace-content a.ant-btn').filter({ hasText: name }).first();
        if (!(await btn.count())) continue;
        rec.__cur = `${slug}${tag} click "${name}"`;
        await btn.click({ timeout: 3000 });
        await sleep(700);
        const hasModal = await page.locator('.ant-modal-wrap:visible, .ant-drawer-open').count();
        if (hasModal) {
          const info = await page.evaluate(EXTRACT);
          info.button = name;
          info.shot = await shot(`${slug}${tag}__modal-${safe(name)}`);
          rec.stats.modals++;
          done.push(info);
        } else if (page.url() !== before) {
          done.push({ button: name, navigatedTo: page.url().replace(WEB, '') });
          await page.goBack().catch(() => {}); await settle();
        } else {
          const pop = await page.locator('.ant-popover:not(.ant-popover-hidden), .ant-dropdown:not(.ant-dropdown-hidden)').count();
          done.push({ button: name, noModal: true, popoverOrDropdown: pop > 0, note: pop ? 'mở popover/dropdown (đã đóng, không xác nhận)' : 'không mở gì' });
        }
      } catch (e) { done.push({ button: name, error: String(e.message).slice(0, 120) }); }
      await closeOverlays();
      if (!page.url().startsWith(before.split('?')[0])) { await page.goto(before).catch(() => {}); await settle(); }
    }
    return { opened: done, skippedButtons: skipped.slice(0, 20) };
  }

  for (const r of routes) {
    rec.__cur = r.path;
    const entry = { ...r, requested: r.path };
    drain();
    try {
      await page.goto(WEB + r.path, { waitUntil: 'domcontentloaded' });
      await settle();
      entry.finalUrl = page.url().replace(WEB, '');
      entry.redirected = entry.finalUrl.split('?')[0] !== r.path;
      entry.state = await page.evaluate(EXTRACT);
      entry.shot = await shot(r.slug);
      entry.logs = drain();
      rec.stats.routes++;
      // tabs
      const tabsTop = entry.state.tabs;
      entry.tabStates = [];
      if (tabsTop.length) {
        entry.defaultTab = tabsTop.find((t) => t.active)?.text ?? null;
        // filter persistence probe: type into first search box
        let probe = null;
        const search = page.locator('.th-workspace-content input[placeholder*="Tìm"]:visible').first();
        if (await search.count()) { await search.fill('an').catch(() => {}); await sleep(600); probe = { typed: 'an' }; }
        const topNames = tabsTop.map((t) => t.text);
        for (const tn of topNames) {
          try {
            const urlBefore = page.url();
            await page.locator('.th-workspace-content [role=tab]').filter({ hasText: tn }).first().click({ timeout: 3000 });
            await settle();
            const st = await page.evaluate(EXTRACT);
            const ts = { tab: tn, urlBefore: urlBefore.replace(WEB, ''), urlAfter: page.url().replace(WEB, ''), state: st, shot: await shot(`${r.slug}__tab-${safe(tn)}`), logs: drain() };
            if (probe) ts.searchValueKept = st.inputs.filter((i) => /Tìm/.test(i.placeholder)).map((i) => i.value);
            rec.stats.tabs++;
            ts.modals = await modalsFor(r.slug, `__tab-${safe(tn)}`);
            // sub tabs
            const subs = st.tabs.filter((t) => !topNames.includes(t.text));
            ts.subTabs = [];
            for (const sn of subs.map((s) => s.text)) {
              try {
                await page.locator('.th-workspace-content [role=tab]').filter({ hasText: sn }).first().click({ timeout: 3000 });
                await settle();
                ts.subTabs.push({ tab: sn, urlAfter: page.url().replace(WEB, ''), state: await page.evaluate(EXTRACT), shot: await shot(`${r.slug}__tab-${safe(tn)}__${safe(sn)}`), logs: drain() });
                rec.stats.tabs++;
              } catch (e) { ts.subTabs.push({ tab: sn, error: String(e.message).slice(0, 100) }); }
            }
            entry.tabStates.push(ts);
          } catch (e) { entry.tabStates.push({ tab: tn, error: String(e.message).slice(0, 120) }); }
        }
        if (probe) entry.filterPersistProbe = 'typed "an" in first search box on default tab; see searchValueKept per tab';
        // back to default state for modals/clickthrough
        await page.goto(WEB + r.path); await settle();
      } else {
        entry.defaultTab = null;
      }
      if (!entry.state.forbidden && !entry.redirected && r.kind !== 'catchall') {
        entry.modals = await modalsFor(r.slug, '');
        // click-through first row/link
        const before = page.url();
        const row = page.locator('.th-workspace-content tr.ant-table-row').first();
        let ct = null;
        if (await row.count()) {
          const a = row.locator('a[href^="/"]').first();
          const href = (await a.count()) ? await a.getAttribute('href') : null;
          rec.__cur = `${r.path} clickthrough row`;
          try {
            if (href) await a.click({ timeout: 3000 }); else await row.locator('td').nth(1).click({ timeout: 3000 });
            await sleep(800); await settle();
            const modalOpen = await page.locator('.ant-modal-wrap:visible, .ant-drawer-open').count();
            ct = { via: href ? 'link-in-first-row' : 'click-first-row', href, to: page.url().replace(WEB, ''), modalOrDrawer: modalOpen > 0 };
            if (modalOpen) { ct.overlayTitle = (await page.evaluate(EXTRACT)).modalTitle; await closeOverlays(); }
          } catch (e) { ct = { error: String(e.message).slice(0, 100) }; }
        } else {
          const lk = page.locator('.th-workspace-content a[href^="/"]:visible').first();
          if (await lk.count()) {
            const href = await lk.getAttribute('href');
            try { await lk.click({ timeout: 3000 }); await sleep(800); await settle(); ct = { via: 'first-content-link', href, to: page.url().replace(WEB, '') }; }
            catch (e) { ct = { error: String(e.message).slice(0, 100) }; }
          }
        }
        entry.clickThrough = ct;
        if (ct && page.url() !== before) { await page.goto(before).catch(() => {}); await settle(); }
      }
      entry.logsAfter = drain();
    } catch (e) {
      entry.error = String(e.message).slice(0, 300);
      rec.notVisited.push({ route: r.path, reason: entry.error });
    }
    rec.routes.push(entry);
    console.log(role, r.slug, entry.finalUrl, entry.state?.forbidden ? 'FORBIDDEN' : '', entry.state?.h1 ?? '', 'tabs', entry.tabStates?.length ?? 0);
  }

  // ---- API probes (GET) ----
  const pr = [
    '/dashboard', '/employees?pageSize=5', '/employees/directory?pageSize=5', '/users?pageSize=5', '/audit-logs?pageSize=5', '/cycles?pageSize=5', '/projects?pageSize=5', '/goals?pageSize=5',
    '/development-plans?pageSize=5', '/mentor-assignments?pageSize=5', '/mentor-assignments/my-mentees', '/mentors?pageSize=5', '/mentors/coverage?withoutMentorOnly=true&page=1&pageSize=5',
    '/assessment-tasks/my-grouped', '/assessment-tasks/my-cycles', '/me/results', '/reports/talent', '/reports/development',
  ];
  const q3 = POOL.cycles.find((c) => c.tag === 'q3') || POOL.cycles[0];
  if (q3) pr.push(`/cycles/${q3.id}`, `/cycles/${q3.id}/results?pageSize=5`, `/cycles/${q3.id}/nine-box`, `/cycles/${q3.id}/progress`, `/cycles/${q3.id}/preview`);
  if (POOL.goal) pr.push(`/goals/${POOL.goal}`);
  if (POOL.project) pr.push(`/projects/${POOL.project}`);
  if (POOL.plan) pr.push(`/development-plans/${POOL.plan}`);
  if (POOL.mentoring) pr.push(`/mentor-assignments/${POOL.mentoring}`);
  if (POOL.result) pr.push(`/results/${POOL.result}`);
  if (POOL.task) pr.push(`/assessment-tasks/${POOL.task}`);
  if (other) pr.push(`/employees/${other}`);
  for (const p of pr) { const x = await get(token, p); rec.apiProbes.push({ path: p, status: x.status, count: countOf(x.json) }); }

  rec.__cur = undefined; delete rec.__cur;
  rec.seconds = Math.round((Date.now() - t0) / 1000);
  fs.writeFileSync(`${OUT}/${role}.json`, JSON.stringify(rec, null, 1));
  await br.close();
  console.log(role, 'DONE', JSON.stringify(rec.stats), rec.seconds + 's');
  return rec;
}

const POOL = await buildPool();
fs.writeFileSync(`${OUT}/_pool.json`, JSON.stringify(POOL, null, 1));
for (const r of roles) {
  try { await run(r); } catch (e) { console.log(r, 'FATAL', e.message); fs.writeFileSync(`${OUT}/${r}.FATAL.txt`, String(e.stack)); }
}
