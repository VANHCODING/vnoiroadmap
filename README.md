# PyRoad

Học lập trình thi đấu bằng Python 3 theo [lộ trình tổng quát của VNOI Wiki](https://wiki.vnoi.info/roadmap/general-roadmap). Đây là dự án tự học độc lập.

## GitHub Pages

Đặt `index.html`, `lessons.json`, `public/` và `site/` ở gốc nhánh `main`. Bốn mục này chứa toàn bộ phần chạy trên trình duyệt, gồm cả Python. Trong **Settings → Pages**, chọn **Deploy from a branch**, nhánh **main**, thư mục **/(root)**. Đường dẫn tương đối hỗ trợ cả trang dự án như `/vnoiroadmap/`.

Để lưu cả mã nguồn, đưa thêm `src/`, `scripts/`, các tệp cấu hình, tài liệu và tệp khởi động lên cùng cấp. Bỏ qua `.git/` và các thư mục sinh ra khi phát triển như `node_modules/`, `examples/` và `public/steps/`.

## Mở trên Windows

Nhấp đúp **Mo-PyRoad.cmd**. Trang mở tại [127.0.0.1:5173](http://127.0.0.1:5173/). Giữ cửa sổ máy chủ mở trong lúc học. Bản đã biên dịch chỉ cần Node.js và trình duyệt. Dự án được kiểm thử với Node.js 24.

Nhấn **Ctrl + K** để tìm không dấu. Mở một bài rồi chọn **Ví dụ Python** để xem các cách cài đặt. Chọn **Chạy thử**, sửa mã, nhập dữ liệu cho `input()` nếu cần và nhấn **Ctrl + Enter**. Mỗi lần chạy dùng một trình thông dịch Pyodide mới trong Web Worker. Nút dừng và giới hạn 25 giây giúp thoát khỏi vòng lặp dài. Mã do bạn nhập chạy trong trình duyệt. Chỉ chạy mã mà bạn tin cậy.

Tiến độ, dấu trang và bản nháp của Python Lab được lưu trên trình duyệt theo địa chỉ trang. Bấm ảnh đại diện để sao lưu và nhập lại tiến độ, dấu trang. Hãy sao lưu trước khi xóa dữ liệu trình duyệt.

## Mô phỏng thuật toán

Tất cả 126 bài có thẻ **Mô phỏng** nằm giữa **Bài giảng** và **Ví dụ Python**. Bật **Mô phỏng** cạnh bộ lọc độ khó để tên bài trên lộ trình mở thẳng mô phỏng. Bạn có thể dùng mô phỏng khi máy chủ VNOI không phản hồi.

### Theo dõi 232 ví dụ Python

Trong thẻ **Ví dụ Python**, chọn ví dụ và bấm **Mô phỏng ví dụ này**. Nếu bài có nhiều cách giải, bấm tên ví dụ ở đầu khung mô phỏng để chuyển. Dòng lệnh đang xem được tô sáng ở bên phải hoặc bên dưới trên điện thoại. Mỗi bước hiển thị trạng thái sau lệnh tương ứng. Mở **Tất cả biến ở bước này** để xem thêm.

- [KMP](http://127.0.0.1:5173/#/bai/13-02/mo-phong), [LCS](http://127.0.0.1:5173/#/bai/06-05/mo-phong) và [cái túi](http://127.0.0.1:5173/#/bai/06-06/mo-phong) có các ô chỉ số, ký tự hoặc bảng quy hoạch động. [Floyd–Warshall](http://127.0.0.1:5173/#/bai/10-02/mo-phong) và [luồng cực đại](http://127.0.0.1:5173/#/bai/23-01/mo-phong) đặt sơ đồ cạnh ma trận. Những ví dụ khác dùng sơ đồ, cột, dãy ô, lời gọi hàm hoặc giá trị biến tùy dữ liệu.
- Bấm **Sửa dữ liệu**, sửa tham số hoặc chọn **Sửa toàn bộ mã** rồi **Áp dụng**. Python chạy trong trình duyệt và tạo lại các bước cho lần chạy đó. Sơ đồ chuyên biệt dựa vào tên và cấu trúc biến của ví dụ. Khi đổi hẳn chương trình, nên xem bảng biến. Thay đổi tại đây có hiệu lực cho đến khi đổi ví dụ hoặc tải lại trang.
- Mỗi lượt ghi tối đa 1.400 bước và có giới hạn dung lượng. Khi vượt giới hạn, ví dụ như bài stress test 1.000 bộ dữ liệu, trang báo rõ và hiển thị kết quả sau khi chạy xong. Đầu ra trong khung mô phỏng lấy 2.400 ký tự đầu. Dữ liệu lớn được rút gọn. Không thể bước vào phần cài đặt nội bộ của các hàm thư viện Python.

### 21 mô phỏng có bộ điều khiển riêng

- [Sắp xếp](http://127.0.0.1:5173/#/bai/04-01/mo-phong) có Bubble Sort, Selection Sort, Insertion Sort, Quick Sort, Merge Sort, Heap Sort, Counting Sort và Radix Sort. Nhập 2–64 số nguyên từ 0 đến 99, hoặc dùng bộ tạo dãy ngẫu nhiên, tăng dần, giảm dần, gần có thứ tự hoặc nhiều số trùng. Chọn tên thuật toán ở trên biểu đồ để giữ dãy đầu vào khi đổi thuật toán. Mở bảng so sánh dưới biểu đồ để xem số phép so sánh, đổi chỗ và ghi lại của cả 8 cách.
- [Tìm kiếm nhị phân](http://127.0.0.1:5173/#/bai/06-02/mo-phong) và hai con trỏ tự sắp xếp dữ liệu trước khi bắt đầu. Bạn có thể chọn giá trị hoặc tổng cần tìm. Các mô phỏng khác gồm dãy con tăng dài nhất, mảng cộng dồn, ngăn xếp, hàng đợi và sàng nguyên tố.
- [Đồ thị](http://127.0.0.1:5173/#/bai/10-03/mo-phong) có BFS, DFS, 0-1 BFS, Dijkstra, Kruskal và Prim. Đồ thị vô hướng liên thông gồm 4–10 đỉnh. Chọn điểm đầu và đích với những thuật toán có hỗ trợ. Mỗi ví dụ minh họa một cách cài đặt cụ thể. Dijkstra ở đây quét các đỉnh để chọn khoảng cách nhỏ nhất, còn ví dụ chính trong bài dùng heap.
- Bấm **Chạy** để phát, **Tạm dừng** để xem một bước, hoặc kéo thanh thời gian để quay lại. Tốc độ từ 0,25× đến 64×. Khi chọn tốc độ cao, trình duyệt có thể bỏ qua một số khung hình hiển thị. Bạn vẫn có thể xem từng bước bằng hai nút bên cạnh nút chạy. Trên màn hình nhỏ, chạm vào hàng số phần tử hoặc số đỉnh để mở phần cấu hình.
- Nút **Mở trong Python Lab** tạo chương trình sử dụng chính dữ liệu ban đầu trên biểu đồ. Có thể sửa mã rồi chạy độc lập. Mô phỏng không tự thay đổi theo các chỉnh sửa đó.

## Nội dung

- Danh mục gồm 26 chương, 126 mục, theo thứ tự và mức độ của [VNOI Wiki](https://wiki.vnoi.info/roadmap/general-roadmap) ngày 16/12/2026.
- 119 mục dẫn đến 109 bài Wiki khác nhau. Trình duyệt tải bài theo yêu cầu từ [kho nội dung VNOI](https://github.com/VNOI-Admin/vnoi_wiki), chỉ chấp nhận đường dẫn trong danh mục. Lý thuyết và ảnh bên ngoài cần kết nối mạng. Nội dung gốc thuộc các tác giả ghi trong bài.
- Sáu mục không có liên kết bài viết và mục Hàng đợi dẫn đến tài liệu C++ được bổ sung bài tiếng Việt riêng trong `src/guides.js`.
- Có 232 chương trình và bản ghi mô phỏng trong `lessons.json`. Mỗi mục có ít nhất một chương trình, ví dụ `10-03` là Dijkstra. Những mã có hậu tố như `03-01_3` là ví dụ bổ sung. Một số đoạn được gộp, rút gọn hoặc thay bằng ví dụ mới cùng chủ đề. Phần văn xuôi gốc có thể nhắc đến cú pháp và thư viện C++. Hãy xem liên kết nguồn nếu cần đối chiếu một biến thể chưa được chuyển.
- Các ví dụ dùng dữ liệu nhỏ để minh họa. Khi nộp bài cần điều chỉnh cách đọc, ghi và tối ưu theo giới hạn thời gian, bộ nhớ và độ sâu đệ quy.
- Tranh đầu trang và thông tin tạo ảnh được lưu trong [ART.md](ART.md).

## Phát triển

```powershell
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1
```

Để chỉnh ví dụ Python, chạy `node scripts/lessons.mjs` để tạo thư mục `examples/`. Sau khi sửa ví dụ hoặc `src/sim/record.py`, chạy `npm.cmd run steps` để cập nhật `lessons.json`. Thao tác này thực thi mọi mã trong `examples/` trên máy, hãy kiểm tra mã trước khi chạy. Dùng Python 3.10 trở lên để kiểm thử.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd start
```

Sau mỗi lần chỉnh mã giao diện, chạy `npm.cmd run build` và đưa thư mục `site/` đã cập nhật lên GitHub. Khi Wiki thay đổi cấu trúc hoặc thứ tự các khối mã, kiểm tra các ánh xạ trong `src/Reader.jsx`.
