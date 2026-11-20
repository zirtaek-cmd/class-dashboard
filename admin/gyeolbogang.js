// 결보강 계획서(hwpx) 만들기 (DOM 없음, 브라우저·node 공용).
// 빈 양식(gyeolbogang-template.hwpx)의 section0.xml에서 칸 글자만 바꿔 새 hwpx로 묶는다.
// 양식: 표1 둘째 줄 = 기간 / 결강 교사·사유, 표2 = 11칸 × 데이터 8줄(행 2~9) + 마지막 행(행 10, 합친 칸).
// 8줄을 넘으면 마지막 데이터 줄을 복제해 이어 붙인다.

export const DAYS = ["월", "화", "수", "목", "금", "토", "일"];
const FIRST_ROW = 2;
const FORM_ROWS = 8;

const xmlEsc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function ymdDate(ymd) {
  return new Date(Number(ymd.slice(0, 4)), Number(ymd.slice(4, 6)) - 1, Number(ymd.slice(6, 8)));
}
export function dow(ymd) {
  return DAYS[(ymdDate(ymd).getDay() + 6) % 7];
}
const md = (ymd) => `${Number(ymd.slice(4, 6))}/${Number(ymd.slice(6, 8))}`;
const korDate = (ymd) => `${Number(ymd.slice(4, 6))}월 ${Number(ymd.slice(6, 8))}일`;

// "과학A" → "과학" (양식에는 A/B 반 구분 없이 과목명만)
export function formSubject(subj) {
  return String(subj ?? "").replace(/[AB]$/, "");
}

// "303" → "3-3"
export function formClass(cls) {
  return /^\d{3}$/.test(cls) ? `${cls[0]}-${Number(cls.slice(1))}` : cls;
}

// 결강 날짜들 → 기간 문구. 하루: "11월 24일 화요일", 이어진 날: "11월 24일 화요일 ~ 11월 26일 목요일", 띄엄띄엄: "11월 24일(화), 11월 27일(금)"
export function periodText(ymds) {
  const days = [...new Set(ymds)].sort();
  if (!days.length) return "";
  if (days.length === 1) return `${korDate(days[0])} ${dow(days[0])}요일`;
  const schoolDays = (a, b) => {
    // a~b 사이 평일 수가 날짜 수와 같으면 이어진 것으로 본다 (주말 건너뜀)
    let n = 0;
    for (let d = ymdDate(a); d <= ymdDate(b); d.setDate(d.getDate() + 1)) {
      if (d.getDay() !== 0 && d.getDay() !== 6) n++;
    }
    return n;
  };
  const first = days[0];
  const last = days[days.length - 1];
  if (schoolDays(first, last) === days.length) {
    return `${korDate(first)} ${dow(first)}요일 ~ ${korDate(last)} ${dow(last)}요일`;
  }
  return days.map((d) => `${korDate(d)}(${dow(d)})`).join(", ");
}

export const spacedName = (name) => [...String(name ?? "")].join(" ");

export function sortItems(items) {
  return [...items].sort((a, b) => (a.ymd + a.per).localeCompare(b.ymd + b.per));
}

// 계획서 한 줄의 11칸
export function rowCells(it) {
  return [
    md(it.ymd), dow(it.ymd), it.per, formClass(it.cls), formSubject(it.subj),
    formSubject(it.pSubj), it.teacher, "",
    md(it.pYmd), it.pPer, "",
  ];
}

// 칸 하나(<hp:tc>…</hp:tc>)의 첫 글자 칸을 text로.
// 양식에 글자 칸(<hp:t>)이 없는 칸도 있어서(행 8 서명, 행 9 교사) 그때는 첫 run 끝에 넣는다.
function setCellText(tcXml, text) {
  if (!/<hp:t>|<hp:t\/>/.test(tcXml)) {
    if (!text) return tcXml;
    return tcXml.replace("</hp:run>", `<hp:t>${xmlEsc(text)}</hp:t></hp:run>`);
  }
  let done = false;
  return tcXml.replace(/<hp:t>[^<]*<\/hp:t>|<hp:t\/>/g, () => {
    if (done) return "<hp:t></hp:t>";
    done = true;
    return `<hp:t>${xmlEsc(text)}</hp:t>`;
  });
}

function setRowCells(trXml, values) {
  return trXml.replace(/<hp:tc [\s\S]*?<\/hp:tc>/g, (tc) => {
    const col = Number(tc.match(/<hp:cellAddr colAddr="(\d+)"/)[1]);
    return col < values.length ? setCellText(tc, values[col]) : tc;
  });
}

const setRowAddr = (trXml, row) => trXml.replace(/rowAddr="\d+"/g, `rowAddr="${row}"`);

export function fillSection(xml, { teacher, reason, items }) {
  const list = sortItems(items);
  let nextId = Math.max(...[...xml.matchAll(/<hp:p id="(\d+)"/g)].map((m) => Number(m[1]))) + 1;

  // 표1: 기간, 결강 교사·사유
  xml = xml.replace(/<hp:t>기간:[^<]*<\/hp:t>/, `<hp:t>${xmlEsc(`기간:    ${periodText(list.map((i) => i.ymd))}`)}</hp:t>`);
  xml = xml.replace(/<hp:t>결강 교사 :[^<]*<\/hp:t>/,
    `<hp:t>${xmlEsc(`결강 교사 : ${spacedName(teacher)} (인)     결강 사유: ${reason ?? ""}`)}</hp:t>`);

  // 표2
  const start = xml.indexOf('rowCnt="11"');
  const tblStart = xml.lastIndexOf("<hp:tbl ", start);
  const tblEnd = xml.indexOf("</hp:tbl>", start) + "</hp:tbl>".length;
  let tbl = xml.slice(tblStart, tblEnd);
  const trs = tbl.match(/<hp:tr>[\s\S]*?<\/hp:tr>/g);
  const head = tbl.slice(0, tbl.indexOf("<hp:tr>"));
  const tail = tbl.slice(tbl.lastIndexOf("</hp:tr>") + "</hp:tr>".length);
  const header = trs.slice(0, FIRST_ROW);
  const dataRows = trs.slice(FIRST_ROW, FIRST_ROW + FORM_ROWS);
  const footer = trs.slice(FIRST_ROW + FORM_ROWS);

  const blank = dataRows[dataRows.length - 1];
  const rowH = Number(blank.match(/<hp:cellSz width="\d+" height="(\d+)"/)[1]);
  const extra = Math.max(0, list.length - FORM_ROWS);
  for (let k = 0; k < extra; k++) {
    // 복제한 줄의 문단 id는 새 번호로
    dataRows.push(blank.replace(/<hp:p id="\d+"/g, () => `<hp:p id="${nextId++}"`));
  }
  const filled = dataRows.map((tr, k) => {
    const row = setRowAddr(tr, FIRST_ROW + k);
    return list[k] ? setRowCells(row, rowCells(list[k])) : row;
  });
  const lastRow = FIRST_ROW + dataRows.length;
  const foot = footer.map((tr, k) => setRowAddr(tr, lastRow + k));

  let newHead = head.replace(/rowCnt="\d+"/, `rowCnt="${FIRST_ROW + dataRows.length + footer.length}"`);
  if (extra) {
    newHead = newHead.replace(/(<hp:sz width="\d+" widthRelTo="\w+" height=")(\d+)"/, (m, a, h) => `${a}${Number(h) + rowH * extra}"`);
    // 줄이 많아 한 쪽을 넘으면 다음 쪽으로 이어지도록 글자처럼 취급을 끈다
    if (FORM_ROWS + extra > 16) newHead = newHead.replace('treatAsChar="1"', 'treatAsChar="0"');
  }
  tbl = newHead + [...header, ...filled, ...foot].join("") + tail;
  return xml.slice(0, tblStart) + tbl + xml.slice(tblEnd);
}

export function fileName({ teacher, items }) {
  const days = [...new Set(items.map((i) => i.ymd))].sort();
  const when = days.length ? (days.length > 1 ? `${md(days[0])}~${md(days[days.length - 1])}` : md(days[0])) : "";
  return `결보강 계획서_${teacher}_${when.replace(/\//g, ".")}.hwpx`;
}

// JSZip 생성자와 빈 양식(ArrayBuffer/Uint8Array)을 받아 채운 hwpx를 Uint8Array로 돌려준다.
export async function buildHwpx(JSZip, template, plan) {
  const src = await JSZip.loadAsync(template);
  const out = new JSZip();
  // mimetype이 맨 앞, 압축 없이 (hwpx 규칙). 나머지는 원래 순서대로.
  const names = Object.keys(src.files).filter((n) => !src.files[n].dir);
  names.sort((a, b) => (a === "mimetype" ? -1 : b === "mimetype" ? 1 : 0));
  for (const n of names) {
    if (n === "Contents/section0.xml") {
      const xml = await src.file(n).async("string");
      out.file(n, fillSection(xml, plan), { compression: "DEFLATE" });
    } else {
      out.file(n, await src.file(n).async("uint8array"), { compression: n === "mimetype" ? "STORE" : "DEFLATE" });
    }
  }
  return out.generateAsync({ type: "uint8array", mimeType: "application/hwp+zip" });
}
