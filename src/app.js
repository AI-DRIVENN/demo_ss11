import http from 'node:http';

// now: hàm trả về thời điểm hiện tại, dạng 'YYYY-MM-DDTHH:MM'
export function createApp({ now }) {
  const bookings = [];
  const isPast = (date, start) => `${date}T${start}` < now();
  const hasConflict = (existing, { room, date, start, end }) =>
    existing.status === 'Đã đặt' &&
    existing.room === room &&
    existing.date === date &&
    start < existing.end &&
    existing.start < end;

  return http.createServer(async (req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(body));
    };

    if (req.method === 'GET' && req.url === '/bookings') {
      return send(200, bookings);
    }

    if (req.method === 'POST' && req.url === '/bookings') {
      let raw = '';
      for await (const chunk of req) raw += chunk;
      const bookingData = JSON.parse(raw);
      const { room, date, start, end } = bookingData;
      if (isPast(date, start)) {
        return send(400, { error: 'Không thể đặt lịch trong quá khứ' });
      }
      if (bookings.some((b) => hasConflict(b, bookingData))) {
        return send(409, { error: 'Phòng đã có lịch trong giờ này' });
      }
      const booking = { id: bookings.length + 1, room, date, start, end, status: 'Đã đặt' };
      bookings.push(booking);
      return send(201, booking);
    }

    const cancel = req.url.match(/^\/bookings\/(\d+)\/cancel$/);
    if (req.method === 'POST' && cancel) {
      const booking = bookings.find((b) => b.id === Number(cancel[1]));
      if (!booking) return send(404, { error: 'Không tìm thấy lịch' });
      booking.status = 'Đã hủy';
      return send(200, booking);
    }

    send(404, { error: 'Không có đường dẫn này' });
  });
}
