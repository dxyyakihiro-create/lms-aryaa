// Logo sekolah (data URI). Ini placeholder supaya app langsung jalan.
// Ganti isinya dengan base64 logo kamu: export default "data:image/png;base64,....";
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#3B5B7A" stroke-width="6"/><text x="50" y="62" font-family="Arial" font-size="34" font-weight="700" text-anchor="middle" fill="#3B5B7A">CN</text></svg>';
export default "data:image/svg+xml;utf8," + encodeURIComponent(svg);