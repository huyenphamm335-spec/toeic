// Từ vựng có sẵn. Định dạng mỗi dòng: từ|loại từ|nghĩa1/nghĩa2
// Dòng "#" chia danh sách 1 và danh sách 2.
const RAW = `compile|v|biên soạn/biên tập/tổng hợp/soạn thảo
fundraiser|n|sự kiện gây quỹ/buổi gây quỹ/gây quỹ
distribute|v|phân phát/phân phối/phát
correct|v|sửa lỗi/sửa/chỉnh sửa
novel|n|tiểu thuyết
author|n|tác giả
nominate|v|đề cử
switch off|phr.v|tắt
device|n|thiết bị
investor|n|nhà đầu tư
lane|n|làn đường/làn
reliance|n|sự phụ thuộc/phụ thuộc/sự dựa vào
substantial|adj|đáng kể
bonus|n|tiền thưởng/thưởng
exhibit|v, n|trưng bày/triển lãm/vật trưng bày
state|v, n|tuyên bố/nêu rõ/phát biểu/trạng thái/bang
hand out|phr.v|phân phát/phát
depart|v|khởi hành/rời đi/xuất phát
conclude|v|kết luận/kết thúc
unusual|adj|bất thường/khác thường
distinguish|v|phân biệt
expenditure|n|chi tiêu/chi phí/khoản chi
frequent|adj, v|thường xuyên/hay xảy ra
basement|n|tầng hầm/hầm
complex|adj, n|khu phức hợp/phức tạp/tổ hợp
dispose|v|vứt bỏ/xử lý/loại bỏ/thải bỏ
authority|n|chính quyền/nhà chức trách/quyền lực/cơ quan có thẩm quyền
warn|v|cảnh báo
issue|v|phát hành/ban hành/cấp
representative|n|đại diện/người đại diện
headquarters|n|trụ sở chính/trụ sở
#
dive|v, n|lặn/lao xuống
dive off|phr.v|nhảy xuống từ/lao xuống từ/nhảy khỏi
nightstand|n|tủ đầu giường
passenger|n|hành khách
pole|n|cột/cái cột/gậy
dairy|n, adj|sản phẩm từ sữa/sản phẩm làm từ sữa/sữa
sales figures|n phr|số liệu kinh doanh/số liệu bán hàng/doanh số
land|v|hạ cánh/đáp xuống/đất
catering service|n phr|dịch vụ cung cấp đồ ăn/dịch vụ ăn uống/dịch vụ tiệc
fabric|n|vải
case|n|trường hợp/vụ/ca
legal|adj|hợp pháp/pháp lý
shortly|adv|sớm/chẳng bao lâu nữa/sắp
recipe|n|công thức nấu ăn/công thức
mark|v|đánh dấu/dấu
subscription|n|sự đăng ký/đăng ký/thuê bao/đặt mua dài hạn
specialist|n|chuyên gia
transit|n, v|vận chuyển/quá cảnh
compensate|v|bồi thường/đền bù
consultant|n|nhà tư vấn/chuyên gia tư vấn/tư vấn viên
loyalty program|n phr|chương trình khách hàng thân thiết/khách hàng thân thiết
reward|n, v|giải thưởng/phần thưởng/thưởng
air conditioning|n|điều hòa không khí/điều hòa/máy lạnh
assign|v|phân công/giao
monitor|v|giám sát/theo dõi
prototype|n|nguyên mẫu/bản mẫu/mẫu thử
circulate|v|lưu hành/lưu thông/chuyền tay
city official|n phr|quan chức thành phố/viên chức thành phố/cán bộ thành phố/chính quyền thành phố
result in|phr.v|dẫn đến/gây ra
confusion|n|sự nhầm lẫn/nhầm lẫn/sự bối rối
resident|n|cư dân/người dân
implement|v|triển khai/thực hiện/thi hành
analyst|n|nhà phân tích/chuyên viên phân tích/phân tích viên
surpass|v|vượt qua/vượt trội
assure|v|đảm bảo/cam đoan
venue|n|địa điểm
formal|adj|trang trọng/chính thức
duty|n|nhiệm vụ/trách nhiệm
issue|n|ấn phẩm/số báo/số phát hành/vấn đề
accessory|n|phụ kiện
functionality|n|tính năng/chức năng
durable|adj|bền/bền bỉ/lâu bền
breakdown|n|hỏng hóc/sự cố/hỏng
discard|v|vứt/vứt bỏ/loại bỏ
a variety of|phr|đa dạng/nhiều loại/nhiều
an amount of|phr|một lượng/lượng
thanks to|prep phr|nhờ vào/nhờ có/nhờ
based on|prep phr|dựa trên/dựa vào
retain|v|duy trì/giữ lại/giữ chân
warranty|n|bảo hành/sự bảo hành
patron|n|khách hàng/khách quen/người bảo trợ/khách
withdraw|v|rút/rút tiền/rút lui
initiative|n|sáng kiến
recognize|v|nhận ra/công nhận/nhận diện`;

const DEFAULT_WORDS = (() => {
  let list = 1, n = 0;
  const out = [];
  RAW.split("\n").forEach(line => {
    if (line === "#") { list = 2; return; }
    const [en, pos, vi] = line.split("|");
    out.push({ id: "d" + (++n), en, pos, vi: vi.split("/"), list });
  });
  return out;
})();
