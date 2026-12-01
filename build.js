// Gom các bài viết Markdown trong content/bai-viet thành data/articles.json để trang chủ đọc.
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');

const DIR = path.join(__dirname, 'content', 'bai-viet');
const OUT = path.join(__dirname, 'data', 'articles.json');

marked.use({ gfm: true, breaks: false });
// Không cho chèn HTML thô từ bài viết: chỉ dùng cú pháp Markdown.
const renderer = new marked.Renderer();
renderer.html = (t) => '';
// Ảnh chèn trong nội dung: hiển thị thành khung ảnh có chú thích (lấy từ Tiêu đề, nếu trống thì lấy Mô tả)
renderer.image = (href, title, text) => {
  const src = String(href || '');
  if (/^\s*(javascript|data|vbscript):/i.test(src)) return '';
  const cap = title || text || '';
  return `<figure class="inl"><img src="${esc(src)}" alt="${esc(text || '')}" loading="lazy">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
};
marked.use({ renderer });

const strip = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bool = (v) => v === true || v === 'true';

const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith('.md')) : [];
const items = [];
for (const f of files) {
  const { data: d, content } = matter(fs.readFileSync(path.join(DIR, f), 'utf8'));
  if (d.nhap === true) continue; // bài nháp không xuất bản
  if (!d.title) { console.warn('Bỏ qua (thiếu tiêu đề):', f); continue; }
  let html = marked.parse(content || '');
  html = html.replace(/<p>\s*(<figure class="inl">[\s\S]*?<\/figure>)\s*<\/p>/g, '$1');
  html = html.replace(/(href|src)="\s*(javascript|data|vbscript):[^"]*"/gi, '$1="#"');
  // Chèn ảnh phụ sau đoạn văn thứ 3 (nếu có)
  if (d.anh_phu) {
    let n = 0;
    html = html.replace(/<\/p>/g, (m) => (++n === 3 ? `</p><figure><div class="th" style="aspect-ratio:16/9"><img src="${esc(d.anh_phu)}" alt="" loading="lazy"></div><figcaption>${esc(d.chu_thich_anh_phu || '')}</figcaption></figure>` : m));
  }
  const text = strip(html);
  const words = text ? text.split(' ').length : 0;
  const date = d.ngay ? new Date(d.ngay) : fs.statSync(path.join(DIR, f)).mtime;
  items.push({
    id: f.replace(/\.md$/, ''),
    t: String(d.title),
    p: String(d.sapo || ''),
    c: String(d.chuyen_muc || 'xa-hoi'),
    sub: String(d.chuyen_muc_con || ''),
    au: String(d.tac_gia || 'The Viet Times'),
    d: date.toISOString(),
    img: d.anh || '',
    cap: d.chu_thich_anh || '',
    img2: d.anh_phu || '',
    top: bool(d.tieu_diem),
    ps: bool(d.phong_su),
    gn: bool(d.goc_nhin),
    mm: d.multimedia && d.multimedia !== 'Không' ? String(d.multimedia) : '',
    mau: bool(d.bai_mau),
    w: words,
    rt: Math.max(1, Math.round(words / 200)),
    html,
    x: text.slice(0, 4000),
  });
}
items.sort((a, b) => b.d.localeCompare(a.d));
fs.writeFileSync(OUT, JSON.stringify(items));
console.log(`Đã tạo ${path.relative(__dirname, OUT)} với ${items.length} bài.`);
