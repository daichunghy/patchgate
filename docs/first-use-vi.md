# PatchGate: thực hành kiểm tra PR dành cho cộng đồng mã nguồn mở Việt Nam

PatchGate giúp người duy trì repository biết một pull request đã cung cấp đủ
bằng chứng để bắt đầu review hay chưa. Công cụ không xác định code do AI hay
con người viết, không chứng nhận code đúng và không quyết định merge thay bạn.

Tài liệu này dành cho maintainer dự án nhỏ, sinh viên làm đồ án nhóm và
contributor muốn chuẩn bị PR có thể review được. Bài tập sử dụng fixture
tổng hợp, không cần tài khoản AI, API key hay dữ liệu repository riêng tư.

## 1. Chạy thử cục bộ trước

Cần Git, Node.js 20 trở lên và npm. Chỉ chạy lệnh cài đặt từ bản mã nguồn
đã kiểm tra và trong môi trường phát triển không chứa thông tin bí mật.
Cài dependency lần đầu cần kết nối registry; phần đánh giá fixture sau đó
không gọi GitHub API.

```bash
git clone https://github.com/daichunghy/patchgate.git
cd patchgate
npm ci
npm run build
npm run case-lab
```

Case Lab chạy các tình huống kiểm thử của dự án. Nếu bước cài đặt, kiểm tra
bảo mật hoặc test thất bại, ghi lại lỗi và dừng; không tắt audit để chạy tiếp.
Bản hiện tại là pre-release; xem [trạng thái phát hành](../README.md#current-status)
và [hướng dẫn rollback](releases/beta-release-and-rollback.md) trước khi cài
Action. Bản sửa dependency và độ ổn định Check Run vẫn đang được kiểm chứng;
chưa khuyến nghị dùng bản beta để chặn merge.

## 2. Đọc một kết quả thực tế từ fixture

```bash
node dist/src/cli.js evaluate --event fixtures/pr-ready.json
```

Kết quả mong đợi của fixture này là JSON có `final.status: ready_for_review`
và mã thoát 0. Để lưu và giải thích receipt:

```bash
node dist/src/cli.js evaluate --event fixtures/pr-ready.json --report patchgate-receipt.json
node dist/src/cli.js explain patchgate-receipt.json
```

File receipt được tạo trong thư mục hiện tại. Xem JSON trước khi chia sẻ;
không commit receipt từ repository thực nếu có thông tin nội bộ.

## 3. Bài tập: PR sửa lỗi thanh toán trong một dự án Việt Nam

Giả sử nhóm duy trì thư viện đối soát chuyển khoản. Một contributor sửa cách
xử lý mã giao dịch và muốn mở PR. Các tình huống dưới đây minh họa cùng
loại quyết định mà maintainer phải đưa ra. Chúng không phải bằng chứng
PatchGate đã triển khai cho thư viện thanh toán thực tế.

| Tình huống | Fixture trong manifest | Kết quả mong đợi | Hành động của contributor |
| --- | --- | --- | --- |
| Đủ issue, bằng chứng CI và chính sách | `valid-ready` | `ready_for_review` | Mời maintainer review; chưa tự merge |
| Thiếu issue bắt buộc | `complete-zero-linked-issues` | `blocked` | Liên kết issue hợp lệ theo chính sách |
| Có check xanh nhưng dữ liệu check chưa đầy đủ | `incomplete-checks-with-success` | `evidence_missing` | Xác minh nguồn và commit của CI |
| Một người duyệt hai lần, trong khi cần hai người | `same-actor-duplicate-approval` | `human_review_required` | Chờ người có thẩm quyền khác |
| Digest chính sách không khớp | `policy-object-digest-mismatch` | `policy_ambiguous` | Kiểm tra lại chính sách từ nhánh đích |

Chạy lại `npm run case-lab` và đối chiếu [manifest](../fixtures/manifest.json)
với [hướng dẫn Case Lab](case-lab.md). Các JSON mô tả tình huống trong
`fixtures/evaluator/` không phải input trực tiếp của lệnh `evaluate`.

## 4. Kiểm tra một repository của nhóm mà không thay đổi nhánh

Từ checkout PatchGate đã build, chạy:

```bash
node dist/src/cli.js preflight --repo /path/to/your-repo --base main --json
```

Thay đường dẫn và tên nhánh cho phù hợp. Preflight đọc Git object từ nhánh
được chọn, không checkout code contributor và không bật required check.
Nếu không có `patchgate.yml` hoặc `.github/patchgate.yml`, hãy báo cho
maintainer; nội dung README, CONTRIBUTING hay AGENTS chỉ là gợi ý khám phá,
không tự động trở thành quy tắc chặn merge.

Có thể tạo policy nháp trong thư mục thử nghiệm riêng:

```bash
node dist/src/cli.js init --path /tmp/patchgate-vi-policy
node dist/src/cli.js validate --policy /tmp/patchgate-vi-policy
```

Lệnh init từ chối ghi đè file có sẵn. Đừng sao chép policy nháp sang dự án
thực hoặc bật enforcement nếu chưa review.

## 5. Nếu muốn thử trên GitHub

Chỉ sau khi maintainer đồng ý và các lỗi bảo mật/độ ổn định liên quan đã
được đánh giá, tham khảo [Action usage](github-action-usage.md) và
[quy trình shadow](pilots/g4-shadow-installation-runbook.md).
Dùng SHA cố định được công bố, giữ `fail-on: never`, không đặt PatchGate
thành required check, không checkout hoặc chạy code PR trong
`pull_request_target`. CI chạy code contributor phải tách sang workflow
`pull_request` không có quyền ghi hay secret.

`GITHUB_TOKEN` mặc định không có quyền Administration. Nếu không đọc đủ
branch protection hoặc Rulesets, `GITHUB_PROVENANCE_AMBIGUOUS` và
`evidence_missing` là kết quả đúng; không phải tín hiệu sẵn sàng merge.
Không gửi token, dữ liệu nội bộ hay mở rộng quyền chỉ để nhận check xanh.
Một workflow xanh cũng không chứng minh receipt đầy đủ hay code an toàn.

## 6. Đóng góp một tình huống có ích

Nếu bạn gặp lỗi CI hoặc governance trong dự án Việt Nam, hãy mô tả tình
huống nhỏ có thể tái hiện bằng dữ liệu tổng hợp: yêu cầu của maintainer,
input tối thiểu, kết quả mong đợi, kết quả thực tế và ranh giới an toàn.
Đọc [CONTRIBUTING](../.github/CONTRIBUTING.md) và
[hướng dẫn thêm fixture](case-lab.md#add-a-scenario) trước khi mở PR.

Để gửi phản hồi về bài tập, dùng
[biểu mẫu first-use](https://github.com/daichunghy/patchgate/issues/new?template=first-use.yml).
Ghi phiên bản hoặc SHA, thời gian tới kết quả đầu tiên, bước khó hiểu nhất
và việc kết quả có giúp review hay không. Không cần star, fork hoặc mở PR
chỉ để chứng minh đã đọc tài liệu.

Một lần chạy fixture là bài tập kiểm chứng, không phải adoption. Chỉ tính
pilot độc lập khi maintainer repository đó đồng ý và kết quả thực tế có
thể xác minh.
