// The lesson id determines the initial view. Related algorithms can share one input.
export const sorting = [
  'bubble',
  'selection',
  'insertion',
  'quick',
  'merge',
  'heap',
  'counting',
  'radix',
]
export const catalog = {
  bubble: [
    'Bubble Sort',
    'Sắp xếp nổi bọt',
    'So sánh hai phần tử kề nhau. Nếu số bên trái lớn hơn, đổi chỗ để đẩy số lớn về cuối dãy.',
    'O(n²)',
  ],
  selection: [
    'Selection Sort',
    'Sắp xếp chọn',
    'Tìm số nhỏ nhất trong phần chưa sắp xếp rồi đưa nó về đầu phần đó.',
    'O(n²)',
  ],
  insertion: [
    'Insertion Sort',
    'Sắp xếp chèn',
    'Lần lượt chèn từng số vào đúng chỗ trong phần bên trái đã có thứ tự.',
    'O(n²)',
  ],
  quick: [
    'Quick Sort',
    'Sắp xếp nhanh',
    'Chọn phần tử cuối làm chốt. Chuyển các số nhỏ hơn sang trái, rồi xử lý riêng hai bên.',
    'O(n²)',
  ],
  merge: [
    'Merge Sort',
    'Sắp xếp trộn',
    'Chia đôi dãy đến khi mỗi phần chỉ còn một số. Khi trộn, luôn lấy số nhỏ hơn ở đầu hai nửa.',
    'O(n log n)',
  ],
  heap: [
    'Heap Sort',
    'Sắp xếp vun đống',
    'Dựng max-heap để số lớn nhất ở gốc. Đổi gốc với phần tử cuối rồi vun lại phần còn lại.',
    'O(n log n)',
  ],
  counting: [
    'Counting Sort',
    'Sắp xếp đếm',
    'Đếm số lần xuất hiện của từng giá trị. Lần lượt ghi lại các nhóm theo thứ tự tăng.',
    'O(n + k)',
  ],
  radix: [
    'Radix Sort',
    'Sắp xếp cơ số',
    'Xếp theo từng chữ số từ hàng đơn vị đến hàng chục. Trong mỗi nhóm, giữ thứ tự từ lượt trước.',
    'O(d · (n + 10))',
  ],
  binary: [
    'Binary Search',
    'Tìm kiếm nhị phân',
    'Tìm vị trí đầu tiên có giá trị bằng x trên dãy đã sắp xếp. Sau mỗi phép so sánh, loại một nửa khoảng tìm kiếm.',
    'O(log n)',
  ],
  two: [
    'Two Pointers',
    'Hai con trỏ',
    'Bắt đầu từ hai đầu dãy tăng. Tăng đầu trái nếu tổng còn nhỏ và giảm đầu phải nếu tổng quá lớn.',
    'O(n)',
  ],
  lis: [
    'LIS',
    'Dãy con tăng dài nhất',
    'Mỗi ô trong bảng lưu đuôi nhỏ nhất có thể của một dãy con tăng với độ dài tương ứng.',
    'O(n log n)',
  ],
  prefix: [
    'Prefix Sum',
    'Mảng cộng dồn',
    'Cộng dần từ trái sang phải. Mỗi tổng tiền tố bao gồm tất cả các số từ đầu dãy đến vị trí đang xét.',
    'O(n)',
  ],
  stack: [
    'Stack',
    'Ngăn xếp',
    'Lần lượt thêm dữ liệu vào ngăn xếp. Phần tử vào cuối cùng được lấy ra trước.',
    'O(n)',
  ],
  queue: [
    'Queue',
    'Hàng đợi',
    'Lần lượt đưa dữ liệu vào hàng đợi. Phần tử vào trước được lấy ra trước.',
    'O(n)',
  ],
  sieve: [
    'Sieve of Eratosthenes',
    'Sàng Eratosthenes',
    'Xét các số từ 2. Với mỗi số nguyên tố p, gạch các bội của p bắt đầu từ p².',
    'O(n log log n)',
  ],
  bfs: [
    'BFS',
    'Duyệt theo chiều rộng',
    'Dùng hàng đợi để khám phá lần lượt các đỉnh cách nguồn 1 cạnh, 2 cạnh và xa hơn.',
    'O(V + E)',
  ],
  dfs: [
    'DFS',
    'Duyệt theo chiều sâu',
    'Đi theo một nhánh đến khi không còn đỉnh mới. Quay về đỉnh trước và thử nhánh tiếp theo.',
    'O(V + E)',
  ],
  zeroOne: [
    '0-1 BFS',
    'BFS 0-1',
    'Với cạnh có giá 0, đưa đỉnh vừa cải thiện vào đầu deque. Với cạnh có giá 1, đưa vào cuối.',
    'O(V + E)',
  ],
  dijkstra: [
    'Dijkstra',
    'Đường đi ngắn nhất',
    'Chọn đỉnh chưa chốt có khoảng cách nhỏ nhất. Thử cải thiện khoảng cách đến từng đỉnh kề.',
    'O(V² + E)',
  ],
  kruskal: [
    'Kruskal',
    'Cây khung nhỏ nhất',
    'Xét cạnh theo trọng số tăng dần. Chỉ lấy cạnh nối hai thành phần khác nhau để tránh chu trình.',
    'O(E log E)',
  ],
  prim: [
    'Prim',
    'Cây khung nhỏ nhất',
    'Từ một đỉnh, chọn cạnh nhẹ nhất nối một đỉnh trong cây với một đỉnh ngoài cây.',
    'O(V · E)',
  ],
}
export const defaults = {
  '03-02': 'sieve',
  '04-01': 'bubble',
  '04-02': 'quick',
  '04-03': 'merge',
  '04-04': 'counting',
  '06-01': 'two',
  '06-02': 'binary',
  '06-03': 'lis',
  '07-01': 'stack',
  '07-02': 'stack',
  '07-03': 'queue',
  '07-04': 'prefix',
  '09-01': 'bfs',
  '09-02': 'bfs',
  '09-03': 'zeroOne',
  '09-04': 'dfs',
  '10-03': 'dijkstra',
  '11-02': 'kruskal',
}
export const graphs = ['bfs', 'dfs', 'zeroOne', 'dijkstra', 'kruskal', 'prim']
export function options(id) {
  if (sorting.includes(id)) return sorting
  if (graphs.includes(id)) return graphs
  if (['stack', 'queue'].includes(id)) return ['stack', 'queue']
  if (['binary', 'two'].includes(id)) return ['binary', 'two']
  return [id]
}
export const simUrl = (id, algo = '') =>
  '#/bai/' + id + '/mo-phong' + (algo ? '/' + algo : '')
export const matchesTopic = (lesson) => {
  const a = defaults[lesson.id]
  if (!a) return 'mô phỏng Python'
  const primary = {
    '04-01': sorting,
    '04-04': ['counting', 'radix'],
    '07-01': ['queue', 'stack'],
    '09-01': ['dfs', 'bfs'],
    '11-02': ['kruskal', 'prim'],
  }
  return (
    'mô phỏng ' +
    (primary[lesson.id] || [a])
      .map((k) => catalog[k].slice(0, 2).join(' '))
      .join(' ')
  )
}
