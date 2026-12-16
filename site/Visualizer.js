import{A as e,F as t,M as n,O as r,T as i,a,b as o,c as s,d as c,l,n as u,o as d}from"./app.js";import{r as f}from"./Lab.js";import{a as p,i as m,n as h,r as g,t as _}from"./Playback.js";import{r as v}from"./Reader.js";var y={name:`keyboard`,size:24,node:[[`path`,{d:`M10 8h.01`,key:`1r9ogq`}],[`path`,{d:`M12 12h.01`,key:`1mp3jc`}],[`path`,{d:`M14 8h.01`,key:`1primd`}],[`path`,{d:`M16 12h.01`,key:`1l6xoz`}],[`path`,{d:`M18 8h.01`,key:`emo2bl`}],[`path`,{d:`M6 8h.01`,key:`x9i8wu`}],[`path`,{d:`M7 16h10`,key:`wp8him`}],[`path`,{d:`M8 12h.01`,key:`czm47f`}],[`rect`,{width:`20`,height:`16`,x:`2`,y:`4`,rx:`2`,key:`18n3k1`}]]};y.node;var b=e(y),x={name:`shuffle`,size:24,node:[[`path`,{d:`m18 14 4 4-4 4`,key:`10pe0f`}],[`path`,{d:`m18 2 4 4-4 4`,key:`pucp1d`}],[`path`,{d:`M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22`,key:`1ailkh`}],[`path`,{d:`M2 6h1.972a4 4 0 0 1 3.6 2.2`,key:`km57vx`}],[`path`,{d:`M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45`,key:`os18l9`}]]};x.node;var S=e(x),C=t(n(),1),w=(e,t)=>e-t,T=e=>e===`two`||e===`binary`,E=[41,19,64,32,88,55,13,73,26,95,47,79];function D(e,t=`random`){let n=Array.from({length:95},(e,t)=>t+5);for(let t=0;t<e;t++){let e=t+Math.floor(Math.random()*(n.length-t));[n[t],n[e]]=[n[e],n[t]]}let r=n.slice(0,e);if(t===`repeat`)return r.map(e=>10+e%5*20);if(t===`random`)return r;if(r.sort(w),t===`reverse`&&r.reverse(),t===`almost`){let t=Math.floor(e/3),n=Math.min(e-1,t+Math.ceil(e/5));[r[t],r[n]]=[r[n],r[t]]}return r}function O(e){let t=e.trim().split(/[\s,;]+/);if(!t.every(e=>/^\d+$/.test(e)&&Number(e)<=99))throw Error(`Chỉ nhập số nguyên từ 0 đến 99, cách nhau bằng dấu phẩy hoặc khoảng trắng.`);if(t.length<2||t.length>64)throw Error(`Cần từ 2 đến 64 số.`);return t.map(Number)}function k(e,t,n){let r=t.length,i=[],a=(e,t={})=>i.push({text:e,...t}),o=t.map((e,t)=>t);if(a(d[e][2]),e===`binary`){let e=0,i=r;for(;e<i;){let r=e+i>>1,o=t[r]<n;a(`Giữa đoạn là a[`+r+`] = `+t[r]+(o?` < `:` ≥ `)+n+(o?`. Bỏ từ đầu đoạn đến giữa.`:`. Giữ vị trí này làm cận phải, tìm tiếp bên trái.`),{range:[e,i-1],active:[e,i-1],keyIndex:r}),o?e=r+1:i=r}let o=e<r&&t[e]===n;a(o?`Tìm thấy `+n+` lần đầu ở chỉ số `+e+`.`:`Không có `+n+` trong dãy. Vị trí chèn là `+e+`.`,{done:o?[e]:[],result:o?e:-1,range:[e,e]})}else if(e===`two`){let e=0,o=r-1;for(;e<o;){let r=t[e]+t[o],s=t[e]+` + `+t[o]+` = `+r;if(r===n)return a(s+`. Hai chỉ số cần tìm là `+e+` và `+o+`.`,{done:[e,o],result:[e,o],range:[e,o]}),i;a(s+(r<n?` < `+n+`. Dịch con trỏ trái sang phải để tăng tổng.`:` > `+n+`. Dịch con trỏ phải sang trái để giảm tổng.`),{active:[e,o],range:[e,o]}),r<n?e++:o--}a(`Hai con trỏ gặp nhau. Không có cặp nào có tổng bằng `+n+`.`,{result:null})}else if(e===`lis`){let e=[],n=[];for(let[r,i]of t.entries()){let o=0,s=e.length;for(;o<s;){let n=o+s>>1;a(`Tìm chỗ chèn `+i+`. So sánh với đuôi `+t[e[n]]+` của dãy dài `+(n+1)+`.`,{active:[r,e[n]],aux:`Đuôi nhỏ nhất`,items:e.map(e=>t[e]),focus:n}),t[e[n]]<i?o=n+1:s=n}n[r]=e[o-1]??-1,e[o]=r,a(`Đặt `+i+` làm đuôi nhỏ nhất của dãy tăng dài `+(o+1)+`.`,{keyIndex:r,aux:`Đuôi nhỏ nhất`,items:e.map(e=>t[e]),focus:o})}let r=[];for(let t=e.at(-1);t!==-1;t=n[t])r.unshift(t);a(`Truy vết được một dãy con tăng dài nhất gồm `+r.length+` phần tử.`,{done:r,aux:`Dãy con`,items:r.map(e=>t[e]),result:r.length})}else if(e===`prefix`){let e=[0];for(let n=0;n<r;n++)e.push(e[n]+t[n]),a(`Tổng của `+(n+1)+` số đầu bằng `+e[n]+` + `+t[n]+` = `+e[n+1]+`.`,{active:[n],done:o.slice(0,n),aux:`Tổng tiền tố`,items:[...e]});a(`Tổng cả dãy là `+e[r]+`. Trừ hai tổng tiền tố để tính tổng của một đoạn bất kỳ.`,{done:o,aux:`Tổng tiền tố`,items:e,result:e})}else if(e===`stack`||e===`queue`){let n=e===`stack`,r=n?`Đáy → đỉnh`:`Đầu → cuối`,i=[],s=[];for(let e of o)i.push(e),a(`Thêm `+t[e]+` vào `+(n?`đỉnh ngăn xếp.`:`cuối hàng đợi.`),{active:[e],aux:r,items:i.map(e=>t[e]),range:[0,e]});for(;i.length;){let e=n?i.pop():i.shift();s.push(e),a(`Lấy `+t[e]+` từ `+(n?`đỉnh ngăn xếp.`:`đầu hàng đợi.`)+` Còn `+i.length+` phần tử.`,{moved:[e],done:[...s],aux:r,items:i.map(e=>t[e])})}a(n?`Thứ tự lấy ra ngược với thứ tự thêm vào.`:`Thứ tự lấy ra giống thứ tự thêm vào.`,{done:o,aux:`Kết quả`,items:s.map(e=>t[e]),result:s.map(e=>t[e])})}return i}function A(e){let t=new Set([1]),n=[],r=[],i=(e,i={})=>r.push({text:e,excluded:[...t],done:[...n],...i});i(`Số 1 không phải số nguyên tố. Bắt đầu xét từ 2.`);for(let r=2;r*r<=e;r++)if(!t.has(r)){n.push(r),i(r+` là số nguyên tố. Gạch các bội chưa bị loại từ `+r+`² = `+r*r+`.`,{keyIndex:r});for(let n=r*r;n<=e;n+=r)t.has(n)||(t.add(n),i(`Loại `+n+` vì `+n+` = `+r+` × `+n/r+`.`,{keyIndex:r,active:[n]}))}let a=Array.from({length:e},(e,t)=>t+1).filter(e=>!t.has(e));return i(`Còn `+a.length+` số nguyên tố từ 1 đến `+e+`. Mọi hợp số đều có một ước nguyên tố không vượt quá √`+e+`.`,{done:a,result:a}),r}function j(e,t){let n=t.length,r=t.map((e,t)=>t),i=[],a=new Set,o=e=>t[r[e]],s=0,c=0,l=0,u=(e,t={})=>{i.push({order:r.slice(),done:[...a],text:e,compares:s,swaps:c,writes:l,...t})};function f(e,t,n,r={}){s++,u(n,{active:[e,t],...r})}function p(e,t,n={}){if(e===t)return;let i=`Đổi chỗ `+o(e)+` và `+o(t)+` ở vị trí `+e+` và `+t+`.`;[r[e],r[t]]=[r[t],r[e]],c++,u(i,{moved:[e,t],...n})}let m=(e,t)=>Array.from({length:t-e},(t,n)=>e+n),h=e=>e.map(e=>t[e]);u(d[e][2]);function g(e,t){if(e>t)return;if(e===t){a.add(e);return}let n=o(t),r=e,i={range:[e,t],keyIndex:t};u(`Xét đoạn [`+e+`, `+t+`]. Chọn `+n+` ở cuối đoạn làm chốt.`,i);for(let a=e;a<t;a++){let e=o(a)<n;f(a,t,o(a)+(e?` < `:` ≥ `)+n+(e?`. Đưa vào nhóm nhỏ hơn chốt ở vị trí `+r+`.`:`. Giữ trong nhóm lớn hơn hoặc bằng chốt.`),i),e&&(p(r,a,i),r++)}p(r,t,{range:[e,t]}),a.add(r),u(`Chốt `+n+` cố định ở vị trí `+r+`. Tiếp tục với hai đoạn con.`),g(e,r-1),g(r+1,t)}function _(e,t){if(e>=t)return;let n=e+t>>1,i={range:[e,t],split:n};u(`Chia đoạn [`+e+`, `+t+`] thành hai nửa ở sau vị trí `+n+`.`,i),_(e,n),_(n+1,t);let a=[],c=e,d=n+1;for(;c<=n||d<=t;){let e=c,l=d,f=e<=n&&l<=t;f&&s++;let p=l>t||e<=n&&o(e)<=o(l),m=p?c++:d++;a.push(r[m]);let g=f?`So sánh `+o(e)+` với `+o(l)+`. `:`Một nửa đã hết. `;u(g+`Lấy `+o(m)+` từ nửa `+(p?`trái`:`phải`)+` vào bộ đệm.`,{...i,active:f?[e,l]:[m],keyIndex:m,aux:`Bộ đệm`,items:h(a)})}r.splice(e,a.length,...a),l+=a.length,u(`Ghi `+a.length+` phần tử đã trộn vào đoạn [`+e+`, `+t+`].`,{moved:m(e,t+1),range:[e,t]})}function v(e,t){for(;2*e+1<t;){let n=e;for(let r=2*e+1;r<=Math.min(2*e+2,t-1);r++){let t=n;o(r)>o(t)&&(n=r),f(t,r,`Xét nút `+e+` và các con. Giá trị lớn nhất đang xét là `+o(n)+`.`,{keyIndex:n})}if(n===e)break;p(e,n),e=n}}function y(i){let s=e===`radix`,c=s?`Hàng `+(i===1?`đơn vị`:`chục`):`Tần suất`,d=Array.from({length:s?10:Math.max(...t)+1},()=>[]);function f(){return d.flatMap((e,t)=>e.length||s?[t+` × `+e.length]:[])}for(let e=0;e<n;e++){let t=s?Math.floor(o(e)/i)%10:o(e);d[t].push(r[e]),u(s?`Đọc `+o(e)+`, đưa vào nhóm chữ số `+t+` ở `+c.toLowerCase()+`.`:`Gặp `+t+`. Số lần xuất hiện tăng lên `+d[t].length+`.`,{active:[e],aux:c,items:f(),bucket:t,focus:f().findIndex(e=>e.startsWith(t+` × `))})}let p=d.flat();p.forEach((e,t)=>{let n=r.indexOf(e,t);r.splice(n,1),r.splice(t,0,e),l++,s||a.add(t),u(`Ghi `+o(t)+` vào vị trí `+t+(s?` theo thứ tự nhóm chữ số.`:` theo thứ tự giá trị tăng dần.`),{moved:[t],aux:`Đã ghi`,items:h(p.slice(0,t+1))})})}return{bubble:function(){for(let e=n-1;e>0;e--){let t=!1;for(let n=0;n<e;n++){let e=o(n)>o(n+1);f(n,n+1,o(n)+(e?` > `:` ≤ `)+o(n+1)+(e?` nên cần đổi chỗ.`:` nên giữ nguyên thứ tự.`)),e&&(p(n,n+1),t=!0)}if(!t)break;a.add(e),u(o(e)+` đã ở đúng vị trí. Lượt tiếp theo chỉ xét `+e+` phần tử đầu.`)}},selection:function(){for(let e=0;e<n-1;e++){let t=e;for(let r=e+1;r<n;r++){let e=t;o(r)<o(t)&&(t=r),f(e,r,`So sánh `+o(e)+` với `+o(r)+`. Giá trị nhỏ nhất đến lúc này là `+o(t)+`.`,{keyIndex:t})}p(e,t),a.add(e),u(`Đặt số nhỏ nhất của đoạn còn lại là `+o(e)+` vào vị trí `+e+`.`)}},insertion:function(){for(let e=1;e<n;e++){let t=e;for(;t>0;){let n=o(t)<o(t-1);if(f(t-1,t,o(t)+(n?` nhỏ hơn `+o(t-1)+`, dịch sang trái một vị trí.`:` đã nằm sau `+o(t-1)+` theo đúng thứ tự.`),{keyIndex:t,range:[0,e]}),!n)break;p(t-1,t,{range:[0,e]}),t--}u(`Chèn xong `+o(t)+`. `+(e+1)+` số đầu đã có thứ tự tăng dần.`,{keyIndex:t,range:[0,e]})}},quick:()=>g(0,n-1),merge:()=>_(0,n-1),heap:function(){for(let e=Math.floor(n/2)-1;e>=0;e--)v(e,n);for(let e=n-1;e>0;e--)u(`Gốc `+o(0)+` là giá trị lớn nhất còn lại. Chuyển nó đến cuối heap.`,{keyIndex:0,active:[e]}),p(0,e),a.add(e),v(0,e)},counting:()=>y(1),radix:()=>{y(1),Math.max(...t)>=10&&y(10)}}[e](),u(`Đã sắp xếp `+n+` phần tử theo thứ tự tăng dần. Số nhỏ nhất là `+o(0)+`, lớn nhất là `+o(n-1)+`.`,{done:m(0,n),result:h(r)}),i}var M=[`bfs`,`dijkstra`,`zeroOne`],N=[`dijkstra`,`prim`,`kruskal`,`zeroOne`],P=[`prim`,`kruskal`],F=e=>String.fromCharCode(65+e);function I(e,t=!1){let n=[],r=t?Math.floor(Math.random()*e):0;function i(e,r){let i=t?1+Math.floor(Math.random()*9):[4,2,6,3,1,7,5,8,2,3,1,6,4,7,5,2,4][n.length];n.push([e,r,i])}for(let t=0;t<e;t++)i(t,(t+1)%e);for(let n=2;n<e-1;n++)(n===Math.floor(e/2)||(t?Math.random()<.4:n%2==0))&&i(r,(r+n)%e);return n}function L(e,t,n,r,i){let a=n.map(([t,n,r],i)=>({u:t,v:n,id:i,w:e===`zeroOne`?r%2:N.includes(e)?r:1})),o=Array.from({length:t},()=>[]);for(let{u:e,v:t,w:n,id:r}of a)o[e].push([t,n,r]),o[t].push([e,n,r]);o.forEach(e=>e.sort((e,t)=>e[0]-t[0]));let s=[],c=new Set,l=new Set,u=[],f=Array(t).fill(1/0),p=F,m=0;f[r]=0;function h(e,t={}){s.push({text:e,edges:a,done:[...c],chosen:[...l],dist:f.slice(),cost:m,...t})}if(h(d[e][2]),P.includes(e)){let n=o.map((e,t)=>t),i=e=>n[e]===e?e:n[e]=i(n[e]),u=[...a].sort((e,t)=>e.w-t.w);for(e===`prim`&&(c.add(r),h(`Bắt đầu cây tại `+p(r)+`.`,{keyIndex:r}));l.size<t-1;){let{u:t,v:r,w:a,id:o}=e===`prim`?u.find(({u:e,v:t})=>c.has(e)!==c.has(t)):u.shift(),s=p(t)+`–`+p(r),d=i(t)===i(r);h(`Xét `+s+` có trọng số `+a+`. `+(d?`Bỏ qua vì cạnh này tạo chu trình.`:`Cạnh này nối hai phần rời nhau.`),{edge:o,active:[t,r]}),d||(n[i(t)]=i(r),c.add(t),c.add(r),l.add(o),m+=a,h(`Chọn `+s+`. Tổng trọng số tăng lên `+m+`.`))}return h(`Cây khung nhỏ nhất có `+(t-1)+` cạnh và tổng trọng số bằng `+m+`.`,{result:m}),s}if(e===`dfs`){let e=[],n=[];function i(t){c.add(t),e.push(t),n.push(t),h(`Thăm `+p(t)+`. Tìm đỉnh kề chưa thăm theo thứ tự chữ cái.`,{keyIndex:t,aux:`Ngăn xếp`,items:e.map(p)});for(let[n,,r]of o[t])c.has(n)||(l.add(r),h(`Đi sâu từ `+p(t)+` sang `+p(n)+`.`,{edge:r,active:[n],aux:`Ngăn xếp`,items:e.map(p)}),i(n));e.pop(),e.length&&h(`Đã xét hết các cạnh từ `+p(t)+`. Quay lại `+p(e.at(-1))+`.`,{keyIndex:e.at(-1),aux:`Ngăn xếp`,items:e.map(p)})}return i(r),h(`Đã duyệt hết `+t+` đỉnh. Các cạnh màu xanh tạo thành cây DFS.`,{aux:`Thứ tự thăm`,items:n.map(p),result:n}),s}let g=e===`dijkstra`,_=e===`bfs`,v=[r],y=g?`Chưa chốt`:_?`Hàng đợi`:`Deque`;function b(){return g?o.map((e,t)=>t).filter(e=>!c.has(e)&&f[e]<1/0).sort((e,t)=>f[e]-f[t]).map(e=>p(e)+`·`+f[e]):v.map(p)}for(;c.size<t;){let e;if(g)for(let n=0;n<t;n++)!c.has(n)&&(e===void 0||f[n]<f[e])&&(e=n);else if(e=v.shift(),c.has(e))continue;c.add(e),h((g?`Chốt `:`Lấy `)+p(e)+` với khoảng cách `+f[e]+`. Xét các đỉnh kề.`,{keyIndex:e,aux:y,items:b()});for(let[t,n,r]of o[e]){if(c.has(t))continue;let i=f[e]+n;if(i>=f[t]){h(`Qua `+p(e)+` tới `+p(t)+` mất `+i+`, không tốt hơn `+f[t]+`. Giữ đường cũ.`,{edge:r,active:[e,t],aux:y,items:b()});continue}f[t]=i,u[t]&&l.delete(u[t][1]),u[t]=[e,r],l.add(r),g||(n===0?v.unshift(t):v.push(t));let a=g?``:n===0?` Đưa vào đầu deque.`:` Đưa vào cuối hàng.`;h(`Cập nhật `+p(t)+` qua `+p(e)+`. Khoảng cách mới là `+f[e]+` + `+n+` = `+i+`.`+a,{edge:r,active:[e,t],aux:y,items:b()})}}let x=[i];l.clear();for(let e=i;e!==r;){let[t,n]=u[e];l.add(n),x.unshift(t),e=t}return h(`Đường đi ngắn nhất từ `+p(r)+` đến `+p(i)+` có độ dài `+f[i]+`.`,{done:x,aux:`Đường đi`,items:x.map(p),result:f[i]}),s}var R={bubble:`for end in range(len(a) - 1, 0, -1):
    changed = False
    for i in range(end):
        if a[i] > a[i + 1]:
            a[i], a[i + 1] = a[i + 1], a[i]
            changed = True
    if not changed:
        break
print(a)`,selection:`for i in range(len(a) - 1):
    smallest = i
    for j in range(i + 1, len(a)):
        if a[j] < a[smallest]:
            smallest = j
    a[i], a[smallest] = a[smallest], a[i]
print(a)`,insertion:`for i in range(1, len(a)):
    j = i
    while j > 0 and a[j] < a[j - 1]:
        a[j], a[j - 1] = a[j - 1], a[j]
        j -= 1
print(a)`,quick:`def quick_sort(lo, hi):
    if lo >= hi:
        return
    pivot, i = a[hi], lo
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    quick_sort(lo, i - 1)
    quick_sort(i + 1, hi)


quick_sort(0, len(a) - 1)
print(a)`,merge:`def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = (len(arr) + 1) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    buf = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            buf.append(left[i])
            i += 1
        else:
            buf.append(right[j])
            j += 1
    return buf + left[i:] + right[j:]


print(merge_sort(a))`,heap:`def sift(i, size):
    while 2*i + 1 < size:
        largest = i
        for child in (2*i + 1, 2*i + 2):
            if child < size and a[child] > a[largest]:
                largest = child
        if i == largest:
            return
        a[i], a[largest] = a[largest], a[i]
        i = largest


n = len(a)
for i in range(n//2 - 1, -1, -1):
    sift(i, n)
for end in range(n - 1, 0, -1):
    a[0], a[end] = a[end], a[0]
    sift(0, end)
print(a)`,counting:`counts = [0] * (max(a) + 1)
for x in a:
    counts[x] += 1
out = []
for x, k in enumerate(counts):
    out.extend([x] * k)
print(out)`,radix:`place = 1
while place <= max(1, max(a)):
    groups = [[] for _ in range(10)]
    for x in a:
        groups[(x // place) % 10].append(x)
    a = [v for group in groups for v in group]
    place *= 10
print(a)`,binary:`l, r = 0, len(a)
while l < r:
    mid = (l + r) // 2
    if a[mid] < x:
        l = mid + 1
    else:
        r = mid
print(l if l < len(a) and a[l] == x else -1)`,two:`l, r = 0, len(a) - 1
while l < r:
    total = a[l] + a[r]
    if total == x:
        print([l, r])
        break
    if total < x:
        l += 1
    else:
        r -= 1
else:
    print(None)`,lis:`from bisect import bisect_left

tails = []
for x in a:
    j = bisect_left(tails, x)
    if j == len(tails):
        tails.append(x)
    else:
        tails[j] = x
print(len(tails))`,prefix:`sums = [0]
for x in a:
    sums.append(sums[-1] + x)
print(sums)`,stack:`stack = []
for x in a:
    stack.append(x)
out = []
while stack:
    out.append(stack.pop())
print(out)`,queue:`from collections import deque

q = deque()
for x in a:
    q.append(x)
out = []
while q:
    out.append(q.popleft())
print(out)`,sieve:`from math import isqrt

prime = [False, False] + [True] * (n - 1)
for p in range(2, isqrt(n) + 1):
    if prime[p]:
        for i in range(p*p, n+1, p):
            prime[i] = False
print([i for i in range(n+1) if prime[i]])`,dfs:`order = []
seen = set()


def visit(u):
    seen.add(u)
    order.append(u)
    for v, _ in g[u]:
        if v not in seen:
            visit(v)


visit(start)
print(order)`,bfs:`from collections import deque

d = {start: 0}
queue = deque([start])
while queue:
    u = queue.popleft()
    for v, _ in g[u]:
        if v not in d:
            d[v] = d[u] + 1
            queue.append(v)
print(d[target])`,zeroOne:`from collections import deque

d = {v: float("inf") for v in g}
d[start] = 0
queue = deque([start])
seen = set()
while queue:
    u = queue.popleft()
    if u in seen:
        continue
    seen.add(u)
    for v, w in g[u]:
        if d[v] > d[u] + w:
            d[v] = d[u] + w
            if w == 0:
                queue.appendleft(v)
            else:
                queue.append(v)
print(d[target])`,dijkstra:`d = {v: float("inf") for v in g}
d[start] = 0
seen = set()
for _ in g:
    u = min((v for v in g if v not in seen), key=d.get)
    seen.add(u)
    for v, w in g[u]:
        d[v] = min(d[v], d[u] + w)
print(d[target])`,kruskal:`parent = {v: v for v in vertices}


def root(v):
    if v != parent[v]:
        parent[v] = root(parent[v])
    return parent[v]


total = 0
for u, v, w in sorted(edges, key=lambda e: e[2]):
    a, b = root(u), root(v)
    if a != b:
        total += w
        parent[a] = b
print(total)`,prim:`seen = {start}
total = 0
while len(seen) < len(vertices):
    candidates = (e for e in edges if (e[0] in seen) != (e[1] in seen))
    u, v, w = min(candidates, key=lambda e: e[2])
    seen.update([u, v])
    total += w
print(total)`};function z(e,{values:t,target:n,n:r,start:i,end:a},o){let s=``;return o.edges?(s=`vertices = "`+Array.from({length:r},(e,t)=>F(t)).join(``)+`"
`,s+=`edges = [
`+o.edges.map(({u:e,v:t,w:n})=>`    ("`+F(e)+`", "`+F(t)+`", `+n+`),`).join(`
`)+`
]
`,e!==`kruskal`&&(s+=`start = "`+F(i)+`"
`),M.includes(e)&&(s+=`target = "`+F(a)+`"
`),P.includes(e)||(s+=`
g = {v: [] for v in vertices}
for u, v, w in edges:
    g[u].append((v, w))
    g[v].append((u, w))
for row in g.values():
    row.sort()
`)):e===`sieve`?s=`n = `+r+`
`:(s=`a = [`+t.join(`, `)+`]
`,T(e)&&(s+=`x = `+n+`
`)),s+`
`+R[e]}var B=a();function V(e,t){return e.moved?.includes(t)?`moved`:e.keyIndex===t?`key`:e.active?.includes(t)?`active`:e.done?.includes(t)?`done`:e.range&&(t<e.range[0]||t>e.range[1])||e.excluded?.includes(t)?`dim`:``}function H({values:e,frame:t}){let n=Math.max(...e,1),r=t.order||e.map((e,t)=>t),i=e.length;return B.jsx(`div`,{className:`sim-array `+(i>32?`dense `:i>17?`medium `:``)+(i>46?`tiny `:``)+(i>11?`many`:``),role:`img`,"aria-label":`Dãy hiện tại `+r.map(t=>e[t]).join(`, `),children:B.jsxs(`div`,{className:`sim-baseline`,children:[r.map((r,a)=>{let o=e[r],s=100/i,c=V(t,a);return B.jsx(`div`,{className:`sim-slot `+c,style:{width:s+`%`,transform:`translateX(`+100*a+`%)`},title:`a[`+a+`] = `+o,children:B.jsx(`div`,{className:`sim-bar`,style:{height:3+o/n*97+`%`},children:B.jsx(`b`,{children:o})})},r)}),i<=17&&B.jsx(`div`,{className:`sim-indices`,children:r.map((e,t)=>B.jsx(`small`,{children:t},t))}),t.split!==void 0&&B.jsx(`div`,{className:`sim-divider`,style:{left:100*(t.split+1)/i+`%`}})]})})}function U({n:e,frame:t,type:n,start:r,end:i}){let a=M.includes(n),o=Array.from({length:e},(t,n)=>{let r=n*2*Math.PI/e+Math.PI;return{x:301+237*Math.cos(r),y:152+113*Math.sin(r)}}),s=t.edges.map(({u:e,v:t,w:r})=>F(e)+` đến `+F(t)+(N.includes(n)?` giá `+r:``)).join(`, `);return B.jsxs(`svg`,{viewBox:`0 0 602 304`,role:`img`,"aria-label":`Đồ thị vô hướng. `+s,className:`sim-graph`,children:[t.edges.map(({id:e,u:n,v:r})=>B.jsx(`line`,{className:t.edge===e?`active`:t.chosen.includes(e)?`done`:``,x1:o[n].x,x2:o[r].x,y1:o[n].y,y2:o[r].y},e)),N.includes(n)&&t.edges.map(({id:n,u:r,v:i,w:a})=>{let s=n<e?.5:.61;return B.jsxs(`g`,{transform:`translate(`+((1-s)*o[r].x+s*o[i].x)+`,`+((1-s)*o[r].y+s*o[i].y)+`)`,className:`sim-weight `+(t.edge===n?`active`:t.chosen.includes(n)?`done`:``),children:[B.jsx(`circle`,{r:`13`}),B.jsx(`text`,{y:`1`,children:a})]},n)}),o.map(({x:e,y:o},s)=>{let c=V(t,s);return B.jsxs(`g`,{className:`sim-node `+c,transform:`translate(`+e+`,`+o+`)`,children:[(s===r&&n!==`kruskal`||a&&s===i)&&B.jsx(`circle`,{className:`sim-halo`,r:`31`}),B.jsx(`circle`,{r:`25`}),B.jsx(`text`,{y:a?-7:1,children:F(s)}),a&&B.jsx(`text`,{className:`dist`,y:`11`,children:t.dist[s]===1/0?`∞`:t.dist[s]})]},s)})]})}function W({n:e,frame:t}){return B.jsx(`div`,{className:`sim-sieve `+(e>60?`compact`:``),children:Array.from({length:e},(e,n)=>B.jsx(`span`,{className:V(t,n+1),children:n+1},n))})}function G({frame:e}){let t=C.useRef(null);return C.useLayoutEffect(()=>{let n=t.current;if(!n||!e.items?.length)return;let r=n.children[e.focus??e.items.length-1];r&&(n.scrollLeft=r.offsetLeft+r.offsetWidth/2-n.clientWidth/2)},[e]),B.jsxs(`div`,{className:`sim-aux`,children:[B.jsx(`span`,{children:e.aux||`Bộ đệm`}),B.jsx(`div`,{ref:t,children:e.items?.length?e.items.map((t,n)=>B.jsx(`b`,{className:e.focus===n?`focus`:``,children:t},n)):B.jsx(`span`,{children:`Trống`})})]})}function K(e){let{type:t,frame:n,delay:r}=e,i=!!n.edges,a=i&&!P.includes(t)||[`merge`,`counting`,`radix`,`prefix`,`stack`,`queue`,`lis`].includes(t),o=i?[[`active`,`Đang xét`],[`key`,`Đỉnh hiện tại`],[`done`,`Đã chọn`],...M.includes(t)?[[``,`Số dưới đỉnh là khoảng cách`]]:[]]:t===`sieve`?[[`active`,`Đang loại`],[`key`,`Đang sàng`],[`done`,`Nguyên tố`],[`dim`,`Đã loại`]]:[[`active`,`Đang xét`],...[`quick`,`heap`,`selection`,`insertion`,`binary`,`lis`].includes(t)?[[`key`,t===`quick`?`Chốt`:t===`binary`?`Ở giữa`:`Đang chọn`]]:[],...[`binary`,`two`,`lis`,`prefix`].includes(t)?[]:[[`moved`,`Di chuyển`]],[`done`,t===`two`||t===`binary`?`Tìm thấy`:`Hoàn tất`]];return B.jsxs(`div`,{className:`sim-board`,style:{"--move-time":Math.min(340,r*.76)+`ms`},children:[i?B.jsx(U,{...e}):t===`sieve`?B.jsx(W,{...e}):B.jsx(H,{...e}),n.order&&e.values.length>17&&B.jsx(G,{frame:{aux:`Dãy hiện tại`,items:n.order.map(t=>e.values[t]),focus:n.active?.[0]??n.moved?.[0]??n.keyIndex}}),a&&B.jsx(G,{frame:n.aux?n:{...n,aux:{radix:`Nhóm chữ số`,counting:`Tần suất`,prefix:`Tổng tiền tố`,lis:`Đuôi nhỏ nhất`,stack:`Ngăn xếp`,queue:`Hàng đợi`,bfs:`Hàng đợi`,dfs:`Ngăn xếp`,zeroOne:`Deque`,dijkstra:`Chưa chốt`}[t]||`Bộ đệm`}}),B.jsx(`div`,{className:`sim-legend`,children:o.map(([e,t])=>B.jsxs(`span`,{children:[e&&B.jsx(`i`,{className:e}),t]},e))})]})}var q={random:`Ngẫu nhiên`,increasing:`Tăng dần`,reverse:`Giảm dần`,almost:`Gần có thứ tự`,repeat:`Nhiều số trùng`},J=(e,t)=>e===`two`?t[1]+t[t.length>3?t.length-2:0]:t[Math.floor(t.length*.65)],Y=(e,t)=>T(e)?[...t].sort(w):t;function ee(e,t){let{values:n,target:r,n:i,edges:a,start:o,end:l}=t;return c.includes(e)?j(e,n):e===`sieve`?A(i):s.includes(e)?L(e,i,a,o,l):k(e,n,r)}function X({label:e,min:t,max:n,value:r,change:i}){let[a,o]=C.useState(String(r));return C.useEffect(()=>o(String(r)),[r]),B.jsx(`input`,{type:`number`,"aria-label":e,value:a,min:t,max:n,onChange:e=>{let a=e.target.value;o(a),a!==``&&Number.isInteger(+a)&&+a>=t&&+a<=n&&+a!==r&&i(+a)},onBlur:function(){let e=Math.max(t,Math.min(n,Math.round(Number(a)||0))),s=a===``?r:e;o(String(s)),s!==r&&i(s)},onKeyDown:e=>{e.key===`Enter`&&e.target.blur()}})}function te({type:e,data:t,update:n,launch:i,pause:a}){let{mode:c,n:l,start:f,end:p,target:m,values:h}=t,g=s.includes(e),_=e===`sieve`,v=!g&&!_,[y,x]=C.useState(!1),[w,E]=C.useState(``),[k,A]=C.useState(``),j=g?`Số đỉnh`:_?`Giới hạn n`:`Số phần tử`,N=g?4:2,P=g?10:_?100:64;function L(e=l,t=c){if(x(!1),A(``),_)n({n:e});else if(g){let t=Math.min(f,e-1),r=Math.min(p,e-1);t===r&&(r=t===0?e-1:0),n({n:e,start:t,end:r,edges:I(e,!0)})}else t===`manual`&&(t=`random`),R(D(e,t),t)}function R(t,r){let i=Y(e,t);n({values:i,n:i.length,mode:r,target:J(e,i)})}function z(e,r){return B.jsxs(`label`,{className:`sim-vertex`,children:[r,B.jsx(`select`,{"aria-label":r,value:t[e],onChange:r=>{let i=Number(r.target.value),a=e===`end`?`start`:`end`;n({[e]:i,...i===t[a]?{[a]:t[e]}:{}})},children:Array.from({length:l},(e,t)=>B.jsx(`option`,{value:t,children:F(t)},t))})]})}return B.jsxs(`div`,{className:`sim-inputs`,children:[B.jsxs(`div`,{className:`sim-title`,children:[B.jsx(o,{size:17}),`Dữ liệu đầu vào`]}),B.jsxs(`div`,{className:`sim-setting`,children:[j,B.jsx(X,{value:l,label:j,min:N,max:P,change:e=>L(e)})]}),B.jsx(`input`,{className:`sim-range`,"aria-label":`Điều chỉnh `+j.toLowerCase(),type:`range`,value:l,min:N,max:P,style:{"--progress":(l-N)*100/(P-N)+`%`},onChange:e=>L(+e.target.value)}),B.jsxs(`div`,{className:`sim-ends`,children:[B.jsx(`span`,{children:N}),B.jsx(`span`,{children:P})]}),v&&!T(e)&&B.jsxs(`label`,{className:`sim-distribution`,children:[`Kiểu dữ liệu`,B.jsxs(`select`,{value:c,onChange:e=>L(l,e.target.value),children:[c===`manual`&&B.jsx(`option`,{value:`manual`,children:`Dãy tự nhập`}),Object.entries(q).map(([e,t])=>B.jsx(`option`,{value:e,children:t},e))]})]}),T(e)&&B.jsxs(B.Fragment,{children:[B.jsxs(`div`,{className:`sim-setting`,children:[e===`binary`?`Giá trị cần tìm`:`Tổng cần tìm`,B.jsx(X,{value:m,label:`Mục tiêu`,min:0,max:e===`binary`?99:198,change:e=>n({target:e})})]}),B.jsx(`small`,{children:`Dãy được xếp tăng dần trước khi chạy.`})]}),g&&e!==`kruskal`&&B.jsxs(`div`,{className:`sim-vertices`,children:[z(`start`,`Bắt đầu`),M.includes(e)&&z(`end`,`Đích`)]}),!_&&B.jsxs(`button`,{className:`secondary sim-new`,onClick:()=>L(),children:[B.jsx(S,{size:16}),g?`Tạo đồ thị mới`:`Tạo dãy mới`]}),v&&B.jsxs(`button`,{className:`sim-text-button`,"aria-expanded":y,onClick:()=>{a(),E(h.join(`, `)),x(!y),A(``)},children:[B.jsx(b,{size:16}),y?`Đóng ô nhập`:`Nhập dãy riêng`]}),y&&B.jsxs(`form`,{onSubmit:function(e){e.preventDefault();try{R(O(w),`manual`),x(!1),A(``)}catch(e){A(e.message)}},children:[B.jsxs(`label`,{children:[`Nhập 2–64 số từ 0 đến 99`,B.jsx(`textarea`,{"aria-label":`Dãy tùy chọn`,value:w,onChange:e=>E(e.target.value),rows:3})]}),k&&B.jsx(`div`,{className:`sim-warning`,role:`alert`,children:k}),B.jsx(`button`,{className:`primary`,type:`submit`,children:`Áp dụng`})]}),B.jsxs(`div`,{className:`sim-facts`,children:[B.jsxs(`div`,{children:[`Thời gian xấu nhất `,B.jsx(`b`,{children:d[e][3]})]}),e===`quick`&&B.jsx(`small`,{children:`Trung bình O(n log n).`}),e===`counting`&&B.jsx(`small`,{children:`k là số giá trị trong miền từ 0 đến số lớn nhất.`}),e===`radix`&&B.jsx(`small`,{children:`d là số chữ số của số lớn nhất.`}),g&&B.jsx(`small`,{children:`V là số đỉnh, E là số cạnh. Đồ thị vô hướng.`})]}),B.jsxs(`button`,{className:`sim-lab`,onClick:i,children:[B.jsx(u,{}),`Mở trong Python Lab `,B.jsx(r,{size:15})]})]})}function ne({values:e,selected:t,choose:n}){let r=C.useMemo(()=>c.map(t=>{let{compares:n,swaps:r,writes:i}=j(t,e).at(-1),a=[`counting`,`radix`].includes(t),o=a||t===`merge`;return{id:t,compares:a?null:n,swaps:o?null:r,writes:o?i:null}}),[e]);return B.jsxs(`div`,{className:`sim-comparison`,children:[B.jsxs(`table`,{children:[B.jsx(`thead`,{children:B.jsxs(`tr`,{children:[B.jsx(`th`,{children:`Thuật toán`}),B.jsx(`th`,{children:`So sánh`}),B.jsx(`th`,{children:`Đổi chỗ`}),B.jsx(`th`,{children:`Ghi lại`})]})}),B.jsx(`tbody`,{children:r.map(({id:e,compares:r,swaps:i,writes:a})=>B.jsxs(`tr`,{className:e===t?`current`:``,children:[B.jsx(`td`,{children:B.jsxs(`button`,{type:`button`,"aria-pressed":e===t,onClick:()=>n(e),children:[d[e][0],B.jsx(f,{size:12})]})}),B.jsx(`td`,{children:r??`–`}),B.jsx(`td`,{children:i??`–`}),B.jsx(`td`,{children:a??`–`})]},e))})]}),B.jsxs(`p`,{children:[`Chọn tên thuật toán để chạy lại trên cùng `,e.length,` số. Bảng tính cho cả lượt chạy. Cột “So sánh” chỉ đếm phép so sánh giữa các giá trị. Cột “Ghi lại” đếm số phần tử chép từ bộ đệm về dãy chính. Dấu “–” nghĩa là thao tác không áp dụng.`]})]})}function re({frame:e,type:t,n}){let{compares:r,swaps:i,writes:a}=e,o;return o=c.includes(t)?t===`counting`||t===`radix`?[[`Lần ghi`,a]]:[[`So sánh`,r],t===`merge`?[`Lần ghi`,a]:[`Đổi chỗ`,i]]:P.includes(t)?[[`Số cạnh`,e.chosen.length],[`Tổng`,e.cost]]:t===`sieve`?[[`Đã loại`,e.excluded.length]]:s.includes(t)?[[`Số đỉnh`,n],[`Số cạnh`,e.edges.length]]:[[`Phần tử`,n]],B.jsx(`div`,{className:`sim-metrics`,children:o.map(([e,t])=>B.jsxs(`span`,{children:[e,` `,B.jsx(`b`,{children:t})]},e))})}function Z({initial:e,active:t,openLab:n,pythonUrl:a}){let[f,y]=C.useState(e),[b,x]=C.useState(!1),[S,w]=C.useState(()=>{var t=e,n=s.includes(t),r=Y(t,E),i=n?7:t===`sieve`?50:r.length;return{values:r,n:i,mode:`random`,edges:n?I(i):[],start:0,end:i-2,target:J(t,r)}}),D=C.useMemo(()=>ee(f,S),[f,S]),O=h(t,D.length-1),{index:k,animate:A,delay:j,setRunning:M,running:N,expanded:P,toggleFull:F,keyboard:L,settings:R,toggleSettings:V,seek:H}=O,U=D[Math.min(k,D.length-1)],W=l(f),[G,X]=d[f];function Z(e){H(0),w(t=>({...t,...e}))}function Q(e){y(e),Z({target:J(e,S.values)})}function $(){M(!1),n({initial:z(f,S,D[0]),title:G})}return B.jsxs(`section`,{className:`simulation `+(P?`theater`:``),"aria-label":`Mô phỏng thuật toán`,hidden:!t,tabIndex:0,onKeyDown:L,children:[B.jsxs(`div`,{className:`sim-main`,children:[B.jsxs(`div`,{className:`sim-head`,children:[B.jsxs(`div`,{className:`sim-algo`,children:[W.length>1?B.jsxs(`label`,{children:[B.jsx(`span`,{children:G}),B.jsx(i,{size:17}),B.jsx(`select`,{"aria-label":`Thuật toán`,value:f,onChange:e=>Q(e.target.value),children:W.map(e=>B.jsxs(`option`,{value:e,children:[d[e][0],` · `,d[e][1]]},e))})]}):B.jsx(`strong`,{children:G}),B.jsx(`small`,{children:X})]}),B.jsx(re,{frame:U,type:f,n:S.n}),B.jsx(`button`,{className:`icon sim-expand`,title:P?`Thu nhỏ`:`Phóng to`,onClick:()=>F(!P),children:P?B.jsx(m,{}):B.jsx(p,{})})]}),B.jsxs(`button`,{className:`sim-compact`,"aria-expanded":R,onClick:()=>{M(!1),V(!R)},children:[B.jsx(o,{size:16}),s.includes(f)?S.n+` đỉnh`:f===`sieve`?`n = `+S.n:S.n+` phần tử`,B.jsx(`span`,{children:T(f)?`Mục tiêu `+S.target:s.includes(f)?`Đồ thị`:f===`sieve`?`Sàng số`:q[S.mode]||`Tự nhập`}),B.jsx(i,{size:15})]}),B.jsx(K,{type:f,frame:U,delay:A?j:0,...S}),B.jsx(_,{player:O,message:U.text}),B.jsxs(`a`,{href:a,className:`sim-code-link`,children:[B.jsx(v,{size:16}),` Xem từng dòng của ví dụ Python`,` `,B.jsx(r,{size:15})]})]}),B.jsxs(`div`,{className:`sim-config `+(R?`visible`:``),children:[B.jsx(te,{type:f,data:S,update:Z,launch:$,pause:()=>M(!1)},f),B.jsx(`button`,{className:`secondary sim-close-settings`,onClick:()=>V(!1),children:`Xong`})]}),c.includes(f)&&!P&&B.jsxs(`div`,{className:`sim-compare-panel`,children:[B.jsxs(`button`,{className:`sim-compare-toggle`,"aria-expanded":b,onClick:()=>x(!b),children:[B.jsx(g,{size:17}),`So sánh 8 thuật toán trên dãy này`,B.jsx(i,{size:16})]}),b&&B.jsx(ne,{values:S.values,selected:f,choose:e=>{Q(e),document.querySelector(`.sim-head`)?.scrollIntoView({block:`start`})}})]}),B.jsxs(`button`,{className:`sim-mobile-lab sim-lab`,onClick:$,children:[B.jsx(u,{}),`Mở trong Python Lab `,B.jsx(r,{size:15})]})]})}export{Z as default};