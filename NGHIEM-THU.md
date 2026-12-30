# Bản Nghiệm Thu — `demo-dat-phong`


## 1. Bảng tiêu chí nghiệm thu (Acceptance Criteria)

### 1.1. Đã có kiểm thử tự động

| Mã AC | Tiêu chí nghiệm thu | Đầu vào mẫu | Kết quả mong đợi | Bằng chứng kiểm thử | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **AC-01** | Đặt chồng giờ cùng phòng bị từ chối, lịch cũ còn nguyên | `now = 2030-01-15T10:00`<br>1) `A`, `2030-01-16`, `09:00–10:00`<br>2) `A`, `2030-01-16`, `09:30–10:30` | Lần 1: `201`<br>Lần 2: `409` (`Phòng đã có lịch trong giờ này`)<br>`GET /bookings` còn `1` lịch | `tests/booking.test.js`: *đặt chồng giờ cùng phòng bị từ chối, lịch cũ còn nguyên* | Đạt |
| **AC-02** | Hai lịch liền kề cùng phòng được chấp nhận | `now = 2030-01-15T10:00`<br>1) `A`, `2030-01-16`, `09:00–10:00`<br>2) `A`, `2030-01-16`, `10:00–11:00` | Cả 2 lần đều trả về `201` | `tests/booking.test.js`: *hai lịch liền kề được nhận* | Đạt |
| **AC-03** | Đặt lịch trong quá khứ bị từ chối, không lưu vào danh sách | `now = 2030-01-15T10:00`<br>`A`, `2030-01-15`, `09:00–10:00` | Trả về `400` (`Không thể đặt lịch trong quá khứ`)<br>`GET /bookings` có `0` lịch | `tests/booking.test.js`: *đặt lịch trong quá khứ bị từ chối, không lưu vào danh sách* | Đạt |
| **AC-04** | Đặt lịch bắt đầu đúng thời điểm hiện tại vẫn được chấp nhận | `now = 2030-01-15T10:00`<br>`A`, `2030-01-15`, `10:00–11:00` | Trả về `201` | `tests/booking.test.js`: *đặt lịch bắt đầu đúng thời điểm hiện tại vẫn được nhận* | Đạt |

### 1.2. Đã cài đặt trong code, chưa có test tự động

| Mã AC | Hành vi hiện có trong `src/app.js` | Kết quả mong đợi | Trạng thái kiểm thử |
| :--- | :--- | :--- | :---: |
| **AC-05** | `GET /bookings` | Trả về `200` và mảng danh sách lịch | Chưa có test tự động |
| **AC-06** | `POST /bookings/:id/cancel` với `id` tồn tại | Trả về `200`, `status` chuyển thành `Đã hủy` | Chưa có test tự động |
| **AC-07** | `POST /bookings/:id/cancel` với `id` không tồn tại | Trả về `404` (`Không tìm thấy lịch`) | Chưa có test tự động |
| **AC-08** | Đặt lại khung giờ đã hủy (lọc `status === 'Đã đặt'` trong `hasConflict`) | Trả về `201` | Chưa có test tự động |
| **AC-09** | Đặt cùng khung giờ nhưng khác phòng | Trả về `201` | Chưa có test tự động |
| **AC-10** | Gọi đường dẫn không tồn tại | Trả về `404` (`Không có đường dẫn này`) | Chưa có test tự động |

---

## 2. Kết quả chạy kiểm thử tự động

Kết quả lần chạy `node --test` gần nhất:

```text
✔ đặt chồng giờ cùng phòng bị từ chối, lịch cũ còn nguyên (52.8759ms)
✔ hai lịch liền kề được nhận (13.8349ms)
✔ đặt lịch trong quá khứ bị từ chối, không lưu vào danh sách (8.9581ms)
✔ đặt lịch bắt đầu đúng thời điểm hiện tại vẫn được nhận (6.6942ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 226.5985
```

> Ghi chú môi trường: Trên máy này, `npm test` bị chặn bởi PowerShell execution policy (`npm.ps1`), do đó nghiệm thu chạy bằng `node --test` (hoặc `npm.cmd test`).

---

## 3. Tóm tắt quy trình TDD đã thực hiện (AC-03, AC-04)

1. **Red:** Thêm 2 test cho quy tắc không đặt lịch trong quá khứ và biên đúng thời điểm hiện tại vào `tests/booking.test.js` → chạy `node --test`: **3 pass, 1 fail** (`201 !== 400`).
2. **Green:** Thêm kiểm tra `${date}T${start} < now()` trong `POST /bookings` tại `src/app.js`, trả về `400` → chạy `node --test`: **4/4 pass**.
3. **Refactor:** Tách 2 hàm hỗ trợ `isPast(date, start)` và `hasConflict(existing, bookingData)` trong `createApp` để code rõ ràng hơn → chạy `node --test`: **4/4 pass**.

---

## 4. Hướng dẫn kiểm tra thủ công (nếu cần)

### Bước 1: Khởi chạy server với đồng hồ cố định để kiểm tra biên

```powershell
node --input-type=module -e "import { createApp } from './src/app.js'; createApp({ now: () => '2030-01-15T10:00' }).listen(3000, () => console.log('Server chạy tại http://localhost:3000'));"
```

### Bước 2: Gọi thử các kịch bản trong cửa sổ PowerShell khác

```powershell
# AC-03: Đặt trong quá khứ -> mong đợi HTTP 400
try { Invoke-RestMethod -Method Post -Uri http://localhost:3000/bookings -ContentType 'application/json' -Body '{"room":"A","date":"2030-01-15","start":"09:00","end":"10:00"}' } catch { $_.Exception.Response.StatusCode.value__ }

# AC-04: Đặt đúng thời điểm hiện tại -> mong đợi HTTP 201
Invoke-RestMethod -Method Post -Uri http://localhost:3000/bookings -ContentType 'application/json' -Body '{"room":"A","date":"2030-01-15","start":"10:00","end":"11:00"}'

# AC-01: Đặt chồng giờ -> mong đợi HTTP 409
try { Invoke-RestMethod -Method Post -Uri http://localhost:3000/bookings -ContentType 'application/json' -Body '{"room":"A","date":"2030-01-15","start":"10:30","end":"11:30"}' } catch { $_.Exception.Response.StatusCode.value__ }

# AC-02: Đặt liền kề -> mong đợi HTTP 201
Invoke-RestMethod -Method Post -Uri http://localhost:3000/bookings -ContentType 'application/json' -Body '{"room":"A","date":"2030-01-15","start":"11:00","end":"12:00"}'

# AC-05: Xem danh sách -> mong đợi 2 lịch
Invoke-RestMethod http://localhost:3000/bookings

# AC-06: Hủy lịch id = 1 -> mong đợi status: 'Đã hủy'
Invoke-RestMethod -Method Post -Uri http://localhost:3000/bookings/1/cancel

# AC-07: Hủy lịch không tồn tại -> mong đợi HTTP 404
try { Invoke-RestMethod -Method Post -Uri http://localhost:3000/bookings/999/cancel } catch { $_.Exception.Response.StatusCode.value__ }
```

---

## 5. Hạng mục ngoài phạm vi / tồn đọng đề xuất làm tiếp

- [ ] Chưa kiểm tra `start >= end` khi đặt lịch.
- [ ] Chưa chặn hủy lịch đã bắt đầu hoặc đã qua giờ.
- [ ] Chưa xử lý lỗi JSON không hợp lệ / thiếu trường `room`, `date`, `start`, `end`.
- [ ] Chưa bổ sung test tự động cho các mục **AC-05** đến **AC-10**.
- [ ] Chưa có file khởi chạy riêng (`src/server.js`) và script `start` trong `package.json`.
- [ ] Dữ liệu hiện chỉ lưu trong bộ nhớ (`const bookings = []`), mất khi tắt server.
