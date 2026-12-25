---
title: "Hộp chia thuốc thông minh"
description: "Thiết bị nhắc uống thuốc dùng ESP32: hộp chia thuốc bảy ngày, hẹn giờ theo đồng hồ thời gian thực, nhắc bằng cả đèn và âm thanh."
date: "2026-05-14"
cover: "https://raw.githubusercontent.com/Tedprogrammer/smart_pill_dispenser/da188f07ac50476c572e933633502aa4873d5466/images/lcd_test.jpg"
coverAlt: "Màn hình LCD nối dây trên breadboard"
---

Nhớ uống thuốc nghe có vẻ đơn giản. Nhưng với người lớn tuổi bị sa sút trí tuệ, chỉ cần lỡ một lần nhắc hoặc không nhớ rõ mình đã uống chưa là có thể bỏ liều, hoặc uống trùng một loại thuốc hai lần. Vì vậy tôi làm Smart Pill Dispenser, một thiết bị đặt ngay trước mắt người dùng: chỉ đúng ngăn thuốc của hôm nay, báo khi đến giờ uống và chờ người dùng xác nhận là đã uống.

Dự án gói gọn thiết kế cơ khí, in 3D, điện tử và lập trình nhúng trong một bản mẫu. Toàn bộ file thiết kế, firmware, code kiểm tra linh kiện và mô phỏng Wokwi đều có trên [GitHub của dự án](https://github.com/Tedprogrammer/smart_pill_dispenser).

## Mỗi ngày một ngăn thuốc

Tôi bắt đầu từ thứ người dùng sẽ cầm trên tay: một chiếc hộp tròn chia thành bảy ngăn như những miếng bánh. Mỗi ngày có một ngăn riêng nên cách dùng rất trực quan. Đến giờ uống thuốc, một trong bảy đèn LED sẽ sáng ở đúng ngăn của ngày hôm đó, người dùng không phải đọc menu hay cố nhớ thuốc để ở đâu.

Phần vỏ được dựng trên SolidWorks thành một cụm gồm nhiều chi tiết. Nhờ hình cắt, tôi kiểm tra được hình dạng các ngăn và khoang trống bên dưới, nơi sẽ đặt mạch điện, trước khi đem in. Trên GitHub có sẵn [file SolidWorks gốc và file lắp ráp STEP để mở bằng phần mềm khác](https://github.com/Tedprogrammer/smart_pill_dispenser/tree/da188f07ac50476c572e933633502aa4873d5466/CAD/solidworks).

[![Ảnh render SolidWorks của hộp chia thuốc hình tròn bảy ngăn](https://raw.githubusercontent.com/Tedprogrammer/smart_pill_dispenser/da188f07ac50476c572e933633502aa4873d5466/CAD/renders/assembly_1.png)](https://github.com/Tedprogrammer/smart_pill_dispenser/blob/da188f07ac50476c572e933633502aa4873d5466/CAD/renders/assembly_1.png)

**Ảnh render bản lắp ráp.** Bảy ngăn hình nêm xếp quanh tâm hộp, đủ cho một tuần.

[![Hình cắt cho thấy các ngăn thuốc nằm trên khoang trống của vỏ hộp](https://raw.githubusercontent.com/Tedprogrammer/smart_pill_dispenser/da188f07ac50476c572e933633502aa4873d5466/CAD/renders/section_view.png)](https://github.com/Tedprogrammer/smart_pill_dispenser/blob/da188f07ac50476c572e933633502aa4873d5466/CAD/renders/section_view.png)

**Hình cắt.** Khay thuốc tách riêng khỏi khoang bên dưới, chừa chỗ cho mạch điều khiển, nguồn và dây điện ở bản hoàn chỉnh.

Khi in xong chiếc vỏ đầu tiên, tôi mới thực sự cầm được thiết kế trên tay để đánh giá. Cách chia ngăn theo hình tròn hoạt động đúng như dự tính, nhưng cũng lộ ra những vấn đề chỉ bản mẫu thật mới cho thấy: nhãn có dễ đọc không, lấy thuốc ở từng ngăn có tiện không, và còn đủ chỗ cho mạch điện không.

[![Hộp chia thuốc in 3D đầu tiên, màu tím, mỗi ngăn ghi một thứ trong tuần](https://raw.githubusercontent.com/Tedprogrammer/smart_pill_dispenser/da188f07ac50476c572e933633502aa4873d5466/images/3d_printed_v1.jpg)](https://github.com/Tedprogrammer/smart_pill_dispenser/blob/da188f07ac50476c572e933633502aa4873d5466/images/3d_printed_v1.jpg)

**Bản in đầu tiên.** Mỗi nhãn thứ trong tuần ứng với một trong bảy ngõ ra của firmware.

## Phần mạch nhắc uống thuốc

ESP32 điều khiển toàn bộ bản mẫu. Đồng hồ thời gian thực DS1302 cho biết ngày giờ, màn hình LCD 16x2 (I2C) hiển thị trạng thái, bảy đèn LED chỉ ngăn thuốc cần mở, còn buzzer thụ động phát âm thanh nhắc. Người dùng chỉ cần làm một việc: nhấn nút để xác nhận đã uống thuốc và tắt chuông.

Tôi phân chân cho từng linh kiện trước khi ghép mạch, để LCD, đồng hồ, bảy đèn LED, buzzer và nút nhấn dùng chung ESP32 mà không xung đột. [Bảng phân chân](https://github.com/Tedprogrammer/smart_pill_dispenser/blob/da188f07ac50476c572e933633502aa4873d5466/hardware/pin_mapping.md) được lưu cùng chỗ với firmware để tiện đối chiếu.

[![Sơ đồ nối dây ESP32 với bảy đèn LED, LCD, buzzer, nút nhấn và đồng hồ thời gian thực](https://raw.githubusercontent.com/Tedprogrammer/smart_pill_dispenser/da188f07ac50476c572e933633502aa4873d5466/images/system_wiring_diagram.png)](https://github.com/Tedprogrammer/smart_pill_dispenser/blob/da188f07ac50476c572e933633502aa4873d5466/images/system_wiring_diagram.png)

**Sơ đồ nối dây.** Toàn bộ ngõ vào và ngõ ra quanh ESP32, trước khi lắp vào vỏ hộp.

Thay vì nối hết dây cùng một lúc, tôi cho chạy từng phần: nguồn USB, đèn LED, buzzer, nút nhấn, đồng hồ thời gian thực và cuối cùng là LCD. Mỗi phần có một sketch Arduino nhỏ trong [bộ code kiểm tra linh kiện](https://github.com/Tedprogrammer/smart_pill_dispenser/tree/da188f07ac50476c572e933633502aa4873d5466/firmware/component_tests), nên khi có lỗi thì dễ tìm ra nguyên nhân hơn nhiều so với dò trên cả mạch.

[![Bản mẫu ESP32 trên breadboard với màn hình LCD và một hàng bảy đèn LED](https://raw.githubusercontent.com/Tedprogrammer/smart_pill_dispenser/da188f07ac50476c572e933633502aa4873d5466/images/breadboard_setup.jpg)](https://github.com/Tedprogrammer/smart_pill_dispenser/blob/da188f07ac50476c572e933633502aa4873d5466/images/breadboard_setup.jpg)

**Ghép mạch trên breadboard.** ESP32, màn hình và các đèn báo ngày chạy chung trên bàn trước khi đưa vào vỏ hộp.

[![Màn hình LCD hiện dòng chữ báo hệ thống sẵn sàng, bên cạnh ESP32 trên breadboard](https://raw.githubusercontent.com/Tedprogrammer/smart_pill_dispenser/da188f07ac50476c572e933633502aa4873d5466/images/lcd_test.jpg)](https://github.com/Tedprogrammer/smart_pill_dispenser/blob/da188f07ac50476c572e933633502aa4873d5466/images/lcd_test.jpg)

**Kiểm tra màn hình.** Một sketch riêng để thử giao tiếp I2C và phần hiển thị trạng thái hai dòng.

[![Một đèn LED báo ngày sáng lên khi kiểm tra các ngõ ra của ESP32](https://raw.githubusercontent.com/Tedprogrammer/smart_pill_dispenser/da188f07ac50476c572e933633502aa4873d5466/images/led_test.jpg)](https://github.com/Tedprogrammer/smart_pill_dispenser/blob/da188f07ac50476c572e933633502aa4873d5466/images/led_test.jpg)

**Kiểm tra đèn LED.** Bật thử từng ngõ ra để chắc chắn mỗi đèn khớp đúng với ngày của nó.

## Từ lịch uống thuốc đến lời nhắc

[Firmware chính cho ESP32](https://github.com/Tedprogrammer/smart_pill_dispenser/blob/da188f07ac50476c572e933633502aa4873d5466/firmware/system_code_v1/smart_pill_dispenser.ino) đặt lịch ba liều mỗi ngày: sáng, trưa và tối. Mỗi liều gồm giờ uống, tên và số viên. Chương trình liên tục đọc đồng hồ, so ngày giờ hiện tại với lịch và ghi nhớ liều nào đã được xác nhận.

Đến giờ uống thuốc, thiết bị chạy qua bốn bước:

1. LCD hiện tên liều và số viên thuốc.
2. Đèn LED của ngày hôm đó sáng ngay lập tức.
3. Sau một lúc chỉ nhắc bằng đèn và màn hình, buzzer bắt đầu kêu từng hồi cho đến khi người dùng xác nhận.
4. Khi nhấn nút, đèn và chuông cùng tắt, liều đó được ghi là đã uống trong phiên hiện tại.

Buzzer và màn hình được hẹn giờ bằng `millis()` thay vì dùng các lệnh `delay` dài làm chương trình phải dừng chờ. Nhờ vậy, ESP32 vẫn đọc được nút nhấn và cập nhật màn hình trong lúc chuông đang kêu. Tôi cũng làm một [bản demo rút gọn 20 giây](https://github.com/Tedprogrammer/smart_pill_dispenser/tree/da188f07ac50476c572e933633502aa4873d5466/prototype_demo) để thử trọn quá trình đếm ngược, báo giờ và xác nhận mà không phải chờ đến giờ uống thuốc thật.

## Kết quả

Dự án đã có một bản mẫu chạy được, gồm hộp chia thuốc in 3D, mạch trên breadboard, code kiểm tra từng linh kiện và firmware nhắc uống thuốc đã ghép chung các phần. Đến giờ hẹn, thiết bị chọn đúng ngày, hiện liều thuốc trên LCD, nhắc bằng đèn và âm thanh, rồi ghi nhận khi người dùng nhấn nút.

Bản mẫu cũng cho thấy những việc cần làm tiếp. Hiện tại lịch sử xác nhận chỉ nằm trong RAM, nên cần thêm bộ nhớ lưu trữ để không bị mất khi khởi động lại. Lịch uống thuốc đang được viết cứng trong firmware và cần cho phép người dùng tự chỉnh. Ngoài ra, tôi còn phải đưa mạch điện cùng phần sạc pin dự kiến vào trong vỏ hộp, rồi kiểm tra xem thiết bị hoàn chỉnh có dễ dùng và ổn định không.

Điều giá trị nhất tôi rút ra là một cách làm có thể áp dụng lại cho dự án khác, đi từ nhu cầu của con người đến một thiết bị thật: chia thuốc theo ngày, cho người dùng biết rõ phải làm gì tiếp theo và xác nhận là việc đó đã xong. [Xem toàn bộ code, CAD và tài liệu trên GitHub](https://github.com/Tedprogrammer/smart_pill_dispenser).
