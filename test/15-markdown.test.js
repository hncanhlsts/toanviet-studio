// mở tệp Markdown thường (không phải bài giải AI) → nội dung chuẩn
nhom('Markdown → Word');
{
  const md = '# Tài liệu\n\n- Ý *một*\n- Xem [trang](https://example.com/a_b)\n\n> Ghi chú\n\n![Sơ đồ](C:/a%20b/h_1.png)\n\n```python\n# chú thích\nx = a*b*c\n```';
  thu('giữ dấu đầu dòng, liên kết, đường dẫn ảnh và mã nguồn', () => {
    bang(BaiGiai.fromText(md, { taiLieu: true }).markup, '#T Tài liệu\n- Ý một\n- Xem trang (https://example.com/a_b)\nGhi chú\n![Sơ đồ](C:/a%20b/h_1.png)\n# chú thích\nx = a*b*c');
  });
  thu('bài giải AI (dán) vẫn bỏ dấu đầu dòng; đường dẫn ảnh không bị sửa', () => {
    bang(BaiGiai.fromText('- Ta có $x=1$\n\n![h](C:/x/*a*.png)').markup, 'Ta có $x=1$\n![h](C:/x/*a*.png)');
  });
}
