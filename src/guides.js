// Bảy mục không có bài lý thuyết trên Wiki.
export default {
  '01-01': [
    [
      'Chia trường hợp là gì?',
      'Một số bài toán có quy tắc thay đổi theo dữ liệu đầu vào. Ta tách chúng thành các trường hợp, rồi viết cách xử lý riêng cho từng trường hợp. Trong Python, if kiểm tra điều kiện đầu tiên, elif kiểm tra điều kiện kế tiếp khi các điều kiện trước đều sai, còn else xử lý phần còn lại.',
    ],
    [
      'Ví dụ phân loại tam giác',
      'Cho ba số nguyên dương a, b, c. Hãy xác định chúng có thể là ba cạnh của một tam giác hay không. Nếu có, hãy cho biết tam giác đều, cân hay thường.',
      'Sắp xếp để a ≤ b ≤ c. Nếu a + b ≤ c, hai cạnh ngắn không thể khép kín cùng cạnh dài nhất. Hãy loại trường hợp này trước, vì bộ (1, 1, 2) cũng có hai cạnh bằng nhau.',
      'Tiếp theo, nếu a = c thì cả ba cạnh bằng nhau. Nếu chưa rơi vào trường hợp này, chỉ cần kiểm tra a = b hoặc b = c để nhận biết tam giác cân. Các bộ còn lại tạo thành tam giác thường.',
    ],
    [
      'Tự kiểm tra',
      'Thử lần lượt (2, 3, 5), (3, 3, 3), (5, 3, 5) và (3, 4, 5). Nếu đổi thứ tự hai phép kiểm tra đều và cân thì kết quả nào sẽ thay đổi?',
      'Vì số cạnh luôn là ba, cả thời gian và bộ nhớ phụ đều là O(1).',
    ],
  ],
  '01-02': [
    [
      'Từ đề bài đến chương trình',
      'Khi đã biết thuật toán, bước tiếp theo là biểu diễn đúng từng thao tác. Trước khi viết mã, hãy ghi rõ dữ liệu đầu vào, trạng thái cần lưu và thứ tự cập nhật. Dùng một ví dụ nhỏ để đối chiếu sau mỗi bước.',
    ],
    [
      'Mô phỏng đồng hồ',
      'Đồng hồ hiển thị 23 giờ 58 phút. Sau 125 phút, đồng hồ chỉ mấy giờ? Thay vì mô phỏng từng phút, hãy đổi thời điểm ban đầu sang tổng số phút tính từ nửa đêm.',
      'Một ngày có 1.440 phút. Chia lấy dư cho 1.440 để loại những ngày trọn vẹn, sau đó dùng divmod để nhận cùng lúc số giờ và số phút.',
    ],
    [
      'Thử trường hợp biên',
      'Kết quả ví dụ là 02:03. Hãy thử cộng 0, 1 và 1.440 phút vào thời điểm 23:59. Định dạng 02d thêm số 0 ở đầu để mỗi thành phần luôn có hai chữ số.',
    ],
  ],
  '01-03': [
    [
      'Khi nào nên dùng bảng tra?',
      'Một số tập dữ liệu có ít giá trị và không thay đổi theo đầu vào. Viết chúng trực tiếp thành một bộ giá trị giúp chương trình rõ ràng hơn một chuỗi điều kiện dài. Luôn kiểm tra xem quy luật có ngoại lệ hay không.',
    ],
    [
      'Số ngày trong tháng',
      'Lưu số ngày của 12 tháng trong một tuple. Tháng 1 có chỉ số 0 nên tháng m nằm ở vị trí m − 1. Riêng tháng 2 có thêm một ngày trong năm nhuận.',
      'Năm chia hết cho 400 là năm nhuận. Với những năm còn lại, năm đó phải chia hết cho 4 nhưng không chia hết cho 100.',
    ],
    [
      'Tự kiểm tra',
      'So sánh tháng 2 của các năm 1900, 2000 và 2024. Ba kết quả lần lượt là 28, 29 và 29. Bảng tra dùng bộ nhớ cố định và mỗi truy vấn chỉ cần O(1) thời gian.',
    ],
  ],
  '01-04': [
    [
      'Truy vấn là gì?',
      'Một bài toán truy vấn đưa ra dữ liệu ban đầu và một dãy yêu cầu. Mỗi yêu cầu có thể đọc một thông tin hoặc thay đổi dữ liệu. Thứ tự thực hiện rất quan trọng vì một thay đổi có thể ảnh hưởng đến mọi kết quả phía sau.',
    ],
    [
      'Cập nhật và tính tổng',
      'Xét hai thao tác trên một dãy. SET i x gán phần tử thứ i bằng x. SUM l r trả về tổng các phần tử từ l đến r, tính cả hai đầu. Đề bài đánh số từ 1.',
      'Python đánh số từ 0 và bỏ đầu phải khi cắt danh sách. Do đó đoạn cần lấy là a[l - 1:r]. Với dãy [2, 5, 1, 4], tổng từ vị trí 2 đến 4 bằng 10. Sau khi gán phần tử thứ 3 bằng 7, tổng mới bằng 16.',
    ],
    [
      'Khi số truy vấn tăng',
      'Một phép gán mất O(1), còn một lần lấy tổng có thể mất O(n). Khi dãy cố định, mảng cộng dồn giúp tính tổng trong O(1). Khi vừa có cập nhật vừa có truy vấn tổng, hãy xem chương về cây Fenwick.',
    ],
  ],
  '02-06': [
    [
      'Dừng một nhánh từ sớm',
      'Với bài toán tối thiểu hóa, hãy lưu chi phí tốt nhất đã biết. Ở mỗi nút tìm kiếm, ước lượng một cận dưới cho mọi phương án đi qua nút đó. Nếu cận dưới không nhỏ hơn đáp án hiện có, ta có thể bỏ qua cả nhánh khi chỉ cần một nghiệm tối ưu.',
    ],
    [
      'Bài toán phân công',
      'Có n người và n công việc. Mỗi người nhận một công việc khác nhau. Chi phí nhỏ nhất của từng người còn lại là một cận dưới hợp lệ, kể cả khi nhiều người cùng chọn một việc trong ước lượng. Lý do là bỏ điều kiện khác nhau chỉ có thể làm tổng chi phí nhỏ đi.',
    ],
    [
      'Độ phức tạp',
      'Trong trường hợp xấu vẫn phải duyệt tới n! cách phân công. Thử việc rẻ trước thường giúp tìm được một nghiệm tốt sớm hơn.',
    ],
  ],
  '07-03': [
    [
      'Vào trước, ra trước',
      'Hãy hình dung một hàng người chờ mua vé. Người đến trước sẽ được phục vụ trước. Trong hàng đợi, thêm phần tử ở cuối và lấy phần tử ở đầu giúp duy trì thứ tự này.',
    ],
    [
      'Hàng đợi trong Python',
      'Dùng deque của collections. Phương thức append thêm vào cuối, popleft lấy và xóa phần tử đầu. Cả hai đều chạy trong O(1). Dùng pop(0) trên list sẽ phải dịch các phần tử còn lại.',
    ],
    [
      'Ứng dụng',
      'Thử thêm một người mới sau mỗi lượt phục vụ. Khi duyệt đồ thị theo chiều rộng, hàng đợi cũng cho phép xử lý các đỉnh gần nguồn trước.',
    ],
  ],
  '08-03': [
    [
      'Giữ thứ tự khi cập nhật',
      'Cây đỏ đen là cây tìm kiếm nhị phân tự cân bằng. Mỗi nút có màu đỏ hoặc đen. Gốc và các lá rỗng màu đen, một nút đỏ không có con đỏ, và mọi đường từ cùng một nút xuống các lá rỗng chứa cùng số nút đen. Nhờ vậy chiều cao là O(log n).',
    ],
    [
      'Tập hợp có thứ tự trong Python',
      'set và dict dùng bảng băm. Nếu cần tìm khóa nhỏ nhất lớn hơn hoặc bằng x, ta có thể giữ một danh sách đã sắp xếp và dùng bisect_left để tìm vị trí đầu tiên có giá trị ít nhất bằng x.',
    ],
    [
      'Chi phí',
      'Tìm kiếm nhị phân trên danh sách mất O(log n), còn chèn vào giữa có thể tốn O(n) vì phải dịch phần tử. Cây đỏ đen thực thụ dùng phép xoay và đổi màu để bảo đảm chèn, xóa và tìm kiếm trong O(log n).',
    ],
  ],
}
