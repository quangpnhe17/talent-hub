# Tình huống phản biện

Các tình huống bên dưới là fixture để diễn tập. Nếu dữ liệu seed chưa có, chuẩn bị kỳ V2 và nhập fixture trong môi trường thử nghiệm. Mục test ghi suite hoặc method để đối chiếu, và các trường hợp có kiểm thử liên quan vẫn cần so assertion trước khi khẳng định bao phủ chính xác fixture.

## Case 01 · Hai dự án đồng thời · ADVANCED

**Giảng viên hỏi.** Với tình huống hai dự án đồng thời, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** An có A=60%, B=40% trong 100 ngày. Có hai segment, effort 60 và 40.

**Giải thích.** Kiểm tra các mốc bắt đầu/kết thúc và tổng Allocation trên phần giao; các đoạn vai trò hợp lệ là đầu vào sinh segment. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Chi tiết dự án → Phân công. Tạo dữ liệu như trên và kiểm tra timeline hoặc thông báo từ chối.

**Bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · PRJ_ALLOC_01](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L151) dòng 151.

## Case 02 · Ba dự án đồng thời · MUST KNOW

**Giảng viên hỏi.** Với tình huống ba dự án đồng thời, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** A=40%, B=35%, C=25%. Ba segment; tổng effort bằng eligible days nếu hiệu lực cả kỳ.

**Giải thích.** Kiểm tra các mốc bắt đầu/kết thúc và tổng Allocation trên phần giao; các đoạn vai trò hợp lệ là đầu vào sinh segment. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Chi tiết dự án → Phân công. Tạo dữ liệu như trên và kiểm tra timeline hoặc thông báo từ chối.

**Bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · PRJ_ALLOC_01](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L151) dòng 151.

## Case 03 · Ba vai trò ở ba dự án · MUST KNOW

**Giảng viên hỏi.** Với tình huống ba vai trò ở ba dự án, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** A Member 40%, B TL 35%, C PM 25%. A cần PM và TL, B cần PM, C cần Head.

**Giải thích.** Kiểm tra các mốc bắt đầu/kết thúc và tổng Allocation trên phần giao; các đoạn vai trò hợp lệ là đầu vào sinh segment. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Chi tiết dự án → Phân công. Tạo dữ liệu như trên và kiểm tra timeline hoặc thông báo từ chối.

**Bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · PRJ_ALLOC_01](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L151) dòng 151.

## Case 04 · Member nửa kỳ rồi TL · ADVANCED

**Giảng viên hỏi.** Với tình huống member nửa kỳ rồi tl, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Ngày 51 cắt hàng Member, tạo TL. Ngày chuyển thuộc TL; hai segment.

**Giải thích.** Kiểm tra các mốc bắt đầu/kết thúc và tổng Allocation trên phần giao; các đoạn vai trò hợp lệ là đầu vào sinh segment. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Chi tiết dự án → Phân công. Tạo dữ liệu như trên và kiểm tra timeline hoặc thông báo từ chối.

**Bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · PRJ_ALLOC_01](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L151) dòng 151.

## Case 05 · TL lên PM giữa kỳ · MUST KNOW

**Giảng viên hỏi.** Với tình huống tl lên pm giữa kỳ, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** 50 ngày mỗi vai trò. PM chấm thời gian TL, Head chấm thời gian PM.

**Giải thích.** Kiểm tra các mốc bắt đầu/kết thúc và tổng Allocation trên phần giao; các đoạn vai trò hợp lệ là đầu vào sinh segment. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Chi tiết dự án → Phân công. Tạo dữ liệu như trên và kiểm tra timeline hoặc thông báo từ chối.

**Bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · PRJ_ALLOC_01](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L151) dòng 151.

## Case 06 · Member → TL → PM · MUST KNOW

**Giảng viên hỏi.** Với tình huống member → tl → pm, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Ba đoạn 30/30/40 ngày. Dùng nguồn tương ứng cho từng đoạn.

**Giải thích.** Kiểm tra các mốc bắt đầu/kết thúc và tổng Allocation trên phần giao; các đoạn vai trò hợp lệ là đầu vào sinh segment. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Chi tiết dự án → Phân công. Tạo dữ liệu như trên và kiểm tra timeline hoặc thông báo từ chối.

**Bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [API](11_API_REFERENCE.md) · [ScoringCalculatorV2Tests.cs · UT_04_](../../backend/tests/UnitTests/ScoringCalculatorV2Tests.cs#L93) dòng 93.

## Case 07 · PM xuống Member · ADVANCED

**Giảng viên hỏi.** Với tình huống pm xuống member, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Ngày 41 chuyển và có PM mới. Head chấm 40 ngày đầu; PM mới và TL chấm phần sau.

**Giải thích.** Kiểm tra các mốc bắt đầu/kết thúc và tổng Allocation trên phần giao; các đoạn vai trò hợp lệ là đầu vào sinh segment. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Chi tiết dự án → Phân công. Tạo dữ liệu như trên và kiểm tra timeline hoặc thông báo từ chối.

**Bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · PRJ_ALLOC_01](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L151) dòng 151.

## Case 08 · Đổi Allocation · MUST KNOW

**Giảng viên hỏi.** Với tình huống đổi allocation, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** 50 ngày 50% rồi 50 ngày 100%. Expected effort 25+50=75.

**Giải thích.** Kiểm tra các mốc bắt đầu/kết thúc và tổng Allocation trên phần giao; các đoạn vai trò hợp lệ là đầu vào sinh segment. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Chi tiết dự án → Phân công. Tạo dữ liệu như trên và kiểm tra timeline hoặc thông báo từ chối.

**Bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · PRJ_ALLOC_01](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L151) dòng 151.

## Case 09 · Cùng ngày khác Allocation · MUST KNOW

**Giảng viên hỏi.** Với tình huống cùng ngày khác allocation, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Hai dự án trùng 100 ngày, 80% và 20%. Ngày lịch giống nhau nhưng trọng số effort tỷ lệ 4:1.

**Giải thích.** Kiểm tra các mốc bắt đầu/kết thúc và tổng Allocation trên phần giao; các đoạn vai trò hợp lệ là đầu vào sinh segment. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Chi tiết dự án → Phân công. Tạo dữ liệu như trên và kiểm tra timeline hoặc thông báo từ chối.

**Bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · PRJ_ALLOC_01](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L151) dòng 151.

## Case 10 · Vượt tổng phân bổ · ADVANCED

**Giảng viên hỏi.** Với tình huống vượt tổng phân bổ, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** A=70% và B thêm 40% có ngày giao. Từ chối phần giao 110%.

**Giải thích.** Kiểm tra các mốc bắt đầu/kết thúc và tổng Allocation trên phần giao; các đoạn vai trò hợp lệ là đầu vào sinh segment. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Chi tiết dự án → Phân công. Tạo dữ liệu như trên và kiểm tra timeline hoặc thông báo từ chối.

**Bằng chứng.** [ProjectService.cs · EnsureProjectAssignmentInvariantsAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L878) dòng 878 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · PRJ_ALLOC_01](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L151) dòng 151.

## Case 11 · Hai vai trò cùng dự án · MUST KNOW

**Giảng viên hỏi.** Với tình huống hai vai trò cùng dự án, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Đang TL, thêm PM với ngày trùng. Từ chối dù tổng allocation ≤100%.

**Giải thích.** Kiểm tra các mốc bắt đầu/kết thúc và tổng Allocation trên phần giao; các đoạn vai trò hợp lệ là đầu vào sinh segment. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Chi tiết dự án → Phân công. Tạo dữ liệu như trên và kiểm tra timeline hoặc thông báo từ chối.

**Bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · PRJ_ALLOC_01](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L151) dòng 151.

## Case 12 · Nhiều thay đổi cùng ngày · MUST KNOW

**Giảng viên hỏi.** Với tình huống nhiều thay đổi cùng ngày, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** PM cũ và mới chuyển cùng mốc. Batch kiểm tra trạng thái sau cả nhóm thay đổi.

**Giải thích.** Kiểm tra các mốc bắt đầu/kết thúc và tổng Allocation trên phần giao; các đoạn vai trò hợp lệ là đầu vào sinh segment. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Chi tiết dự án → Phân công. Tạo dữ liệu như trên và kiểm tra timeline hoặc thông báo từ chối.

**Bằng chứng.** [ProjectService.cs · BatchTransitionAssignmentsAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L498) dòng 498 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · PRJ_ALLOC_02](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L185) dòng 185.

## Case 13 · Chỉ tham gia vài ngày · ADVANCED

**Giảng viên hỏi.** Với tình huống chỉ tham gia vài ngày, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** 5 ngày 100% trong kỳ 100 ngày. Participation 5%; thiếu dữ liệu V2.

**Giải thích.** Kiểm tra các mốc bắt đầu/kết thúc và tổng Allocation trên phần giao; các đoạn vai trò hợp lệ là đầu vào sinh segment. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Chi tiết dự án → Phân công. Tạo dữ liệu như trên và kiểm tra timeline hoặc thông báo từ chối.

**Bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · PRJ_ALLOC_01](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L151) dòng 151.

## Case 14 · Bench · MUST KNOW

**Giảng viên hỏi.** Với tình huống bench, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Không có phân công. Participation 0; có thể vẫn có Mentor và Self.

**Giải thích.** Kiểm tra các mốc bắt đầu/kết thúc và tổng Allocation trên phần giao; các đoạn vai trò hợp lệ là đầu vào sinh segment. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Chi tiết dự án → Phân công. Tạo dữ liệu như trên và kiểm tra timeline hoặc thông báo từ chối.

**Bằng chứng.** [ProjectService.cs · AddAssignmentAsync](../../backend/src/TalentHub.API/Services/ProjectService.cs#L279) dòng 279 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · PRJ_ALLOC_01](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L151) dòng 151.

## Case 15 · PM kiêm Mentor · MUST KNOW

**Giảng viên hỏi.** Với tình huống pm kiêm mentor, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Cùng ID chấm P và T cho Member. Hai phiếu có nguồn và rubric riêng.

**Giải thích.** Kiểm tra quan hệ theo ngày hiệu lực; nguồn Mentor tính theo ngày quan sát và tách khỏi effort dự án. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Mentoring → Phân công hoặc thay mentor. Tạo dữ liệu như trên và kiểm tra khoảng phân công, rồi Preview để kiểm tra phiếu Mentor.

**Bằng chứng.** [ScoringCalculator.cs · multiSourceEvaluators =](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L416) dòng 416 · [API](11_API_REFERENCE.md) · [ScoringCalculatorV2Tests.cs · UT_07_](../../backend/tests/UnitTests/ScoringCalculatorV2Tests.cs#L184) dòng 184.

## Case 16 · TL kiêm Mentor · ADVANCED

**Giảng viên hỏi.** Với tình huống tl kiêm mentor, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** TL của A cũng là Mentor của B. Quan hệ dự án và mentoring cùng tồn tại.

**Giải thích.** Kiểm tra quan hệ theo ngày hiệu lực; nguồn Mentor tính theo ngày quan sát và tách khỏi effort dự án. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Mentoring → Phân công hoặc thay mentor. Tạo dữ liệu như trên và kiểm tra khoảng phân công, rồi Preview để kiểm tra phiếu Mentor.

**Bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · MEN_01_To_07](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L90) dòng 90.

## Case 17 · Member kiêm Mentor · MUST KNOW

**Giảng viên hỏi.** Với tình huống member kiêm mentor, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Một Member được HRBP gán làm Mentor. Vai trò Mentor suy từ phân công, không từ ProjectRole.

**Giải thích.** Kiểm tra quan hệ theo ngày hiệu lực; nguồn Mentor tính theo ngày quan sát và tách khỏi effort dự án. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Mentoring → Phân công hoặc thay mentor. Tạo dữ liệu như trên và kiểm tra khoảng phân công, rồi Preview để kiểm tra phiếu Mentor.

**Bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · MEN_01_To_07](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L90) dòng 90.

## Case 18 · Mentor là Mentee · MUST KNOW

**Giảng viên hỏi.** Với tình huống mentor là mentee, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** A → B và B → C. Hợp lệ nếu không có đường quay về.

**Giải thích.** Kiểm tra quan hệ theo ngày hiệu lực; nguồn Mentor tính theo ngày quan sát và tách khỏi effort dự án. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Mentoring → Phân công hoặc thay mentor. Tạo dữ liệu như trên và kiểm tra khoảng phân công, rồi Preview để kiểm tra phiếu Mentor.

**Bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · MEN_01_To_07](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L90) dòng 90.

## Case 19 · Một người chấm cả hai trục · ADVANCED

**Giảng viên hỏi.** Với tình huống một người chấm cả hai trục, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** PM=4, Mentor=3 là một người. V2 ghi multi-source nếu cả nguồn có phiếu nộp.

**Giải thích.** Kiểm tra quan hệ theo ngày hiệu lực; nguồn Mentor tính theo ngày quan sát và tách khỏi effort dự án. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Mentoring → Phân công hoặc thay mentor. Tạo dữ liệu như trên và kiểm tra khoảng phân công, rồi Preview để kiểm tra phiếu Mentor.

**Bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · MEN_01_To_07](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L90) dòng 90.

## Case 20 · Đổi Mentor · MUST KNOW

**Giảng viên hỏi.** Với tình huống đổi mentor, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** 40 ngày A, 60 ngày B. Hai phiếu; Potential cân 40/60 theo ngày.

**Giải thích.** Kiểm tra quan hệ theo ngày hiệu lực; nguồn Mentor tính theo ngày quan sát và tách khỏi effort dự án. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Mentoring → Phân công hoặc thay mentor. Tạo dữ liệu như trên và kiểm tra khoảng phân công, rồi Preview để kiểm tra phiếu Mentor.

**Bằng chứng.** [MentoringService.cs · ReplaceAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L166) dòng 166 · [API](11_API_REFERENCE.md) · [ScoringCalculatorV2Tests.cs · UT_06_](../../backend/tests/UnitTests/ScoringCalculatorV2Tests.cs#L149) dòng 149.

## Case 21 · Không có Mentor · MUST KNOW

**Giảng viên hỏi.** Với tình huống không có mentor, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Member có P đủ nhưng 0 ngày Mentor. Mentor coverage 0; Raw null.

**Giải thích.** Kiểm tra quan hệ theo ngày hiệu lực; nguồn Mentor tính theo ngày quan sát và tách khỏi effort dự án. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Mentoring → Phân công hoặc thay mentor. Tạo dữ liệu như trên và kiểm tra khoảng phân công, rồi Preview để kiểm tra phiếu Mentor.

**Bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · MEN_01_To_07](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L90) dòng 90.

## Case 22 · PM cấp cao thiếu Mentor · ADVANCED

**Giảng viên hỏi.** Với tình huống pm cấp cao thiếu mentor, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Head chấm đủ 100%, mentor trống. Đủ P vẫn thiếu Potential.

**Giải thích.** Kiểm tra quan hệ theo ngày hiệu lực; nguồn Mentor tính theo ngày quan sát và tách khỏi effort dự án. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Mentoring → Phân công hoặc thay mentor. Tạo dữ liệu như trên và kiểm tra khoảng phân công, rồi Preview để kiểm tra phiếu Mentor.

**Bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · MEN_01_To_07](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L90) dòng 90.

## Case 23 · Tự mentoring · MUST KNOW

**Giảng viên hỏi.** Với tình huống tự mentoring, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** A → A. Bị service và check constraint chặn.

**Giải thích.** Kiểm tra quan hệ theo ngày hiệu lực; nguồn Mentor tính theo ngày quan sát và tách khỏi effort dự án. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Mentoring → Phân công hoặc thay mentor. Tạo dữ liệu như trên và kiểm tra khoảng phân công, rồi Preview để kiểm tra phiếu Mentor.

**Bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · MEN_01_To_07](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L90) dòng 90.

## Case 24 · Chu trình đồng thời · MUST KNOW

**Giảng viên hỏi.** Với tình huống chu trình đồng thời, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** A → B → C → A có cùng ngày. Từ chối do có phần giao trên đường đi.

**Giải thích.** Kiểm tra quan hệ theo ngày hiệu lực; nguồn Mentor tính theo ngày quan sát và tách khỏi effort dự án. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Mentoring → Phân công hoặc thay mentor. Tạo dữ liệu như trên và kiểm tra khoảng phân công, rồi Preview để kiểm tra phiếu Mentor.

**Bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · MEN_01_To_07](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L90) dòng 90.

## Case 25 · Chu trình lịch sử · ADVANCED

**Giảng viên hỏi.** Với tình huống chu trình lịch sử, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** A → B và B → C tháng 1, C → A tháng 2. Không có giao thời gian trên đường đi; không bị chặn vì chu trình.

**Giải thích.** Kiểm tra quan hệ theo ngày hiệu lực; nguồn Mentor tính theo ngày quan sát và tách khỏi effort dự án. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Mentoring → Phân công hoặc thay mentor. Tạo dữ liệu như trên và kiểm tra khoảng phân công, rồi Preview để kiểm tra phiếu Mentor.

**Bằng chứng.** [MentoringService.cs · EnsureNoMenteeOverlapAndNoCycleAsync](../../backend/src/TalentHub.API/Services/MentoringService.cs#L273) dòng 273 · [API](11_API_REFERENCE.md) · [ProjectAndMentoringTests.cs · MEN_01_To_07](../../backend/tests/IntegrationTests/ProjectAndMentoringTests.cs#L90) dòng 90.

## Case 26 · Nhiều phiếu một người · MUST KNOW

**Giảng viên hỏi.** Với tình huống nhiều phiếu một người, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Một Member đủ PM, TL, Mentor và Self. Một participant, ít nhất bốn phiếu trong ví dụ.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [API](11_API_REFERENCE.md) · [CycleAndTaskTests.cs · CYCLE_01_To_10](../../backend/tests/IntegrationTests/CycleAndTaskTests.cs#L24) dòng 24.

## Case 27 · Một evaluator nhiều phiếu · MUST KNOW

**Giảng viên hỏi.** Với tình huống một evaluator nhiều phiếu, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Cùng PM quan sát An tại A và B. Phiếu tách theo dự án và đoạn.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [API](11_API_REFERENCE.md) · [CycleAndTaskTests.cs · CYCLE_01_To_10](../../backend/tests/IntegrationTests/CycleAndTaskTests.cs#L24) dòng 24.

## Case 28 · PM hoặc TL đổi · ADVANCED

**Giảng viên hỏi.** Với tình huống pm hoặc tl đổi, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Mỗi evaluator 50 ngày. Hai phiếu của nguồn đó theo ngày thực tế.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [API](11_API_REFERENCE.md) · [CycleAndTaskTests.cs · CYCLE_01_To_10](../../backend/tests/IntegrationTests/CycleAndTaskTests.cs#L24) dòng 24.

## Case 29 · Head đổi giữa kỳ · MUST KNOW

**Giảng viên hỏi.** Với tình huống head đổi giữa kỳ, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Hai Head nối tiếp nhau khi chấm PM. Hai phiếu Head; mỗi phiếu chỉ quan sát phần giao.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [API](11_API_REFERENCE.md) · [CycleAndTaskTests.cs · CYCLE_01_To_10](../../backend/tests/IntegrationTests/CycleAndTaskTests.cs#L24) dòng 24.

## Case 30 · Dự án thiếu PM hoặc TL · MUST KNOW

**Giảng viên hỏi.** Với tình huống dự án thiếu pm hoặc tl, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Chỉ có PM với Member. Có phiếu nguồn hiện diện; thiếu giao nên đoạn rớt.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [API](11_API_REFERENCE.md) · [CycleAndTaskTests.cs · CYCLE_01_To_10](../../backend/tests/IntegrationTests/CycleAndTaskTests.cs#L24) dòng 24.

## Case 31 · Thiếu Head · ADVANCED

**Giảng viên hỏi.** Với tình huống thiếu head, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** PM không có Head phụ trách. Không có Head task cho phần trống; ảnh hưởng coverage.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [API](11_API_REFERENCE.md) · [CycleAndTaskTests.cs · CYCLE_01_To_10](../../backend/tests/IntegrationTests/CycleAndTaskTests.cs#L24) dòng 24.

## Case 32 · Thiếu phiếu bắt buộc · MUST KNOW

**Giảng viên hỏi.** Với tình huống thiếu phiếu bắt buộc, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Còn Pending trước deadline. Không chuyển Reviewing nếu phiếu bắt buộc chưa xử lý.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [API](11_API_REFERENCE.md) · [CycleAndTaskTests.cs · CYCLE_01_To_10](../../backend/tests/IntegrationTests/CycleAndTaskTests.cs#L24) dòng 24.

## Case 33 · Evaluator bị khóa · MUST KNOW

**Giảng viên hỏi.** Với tình huống evaluator bị khóa, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Evaluator có phiếu bắt buộc Pending trong kỳ Open. Deactivate nhân viên trả 409 UNRESOLVED_ASSESSMENT_TASKS; HRBP thay evaluator hoặc miễn phiếu trước khi thực hiện lại.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [EmployeeService.DeactivateAsync](../../backend/src/TalentHub.API/Services/EmployeeService.cs#L470) · [API](11_API_REFERENCE.md) · [AuthAndEmployeeTests.cs](../../backend/tests/IntegrationTests/AuthAndEmployeeTests.cs).

## Case 34 · Waived · ADVANCED

**Giảng viên hỏi.** Với tình huống waived, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** HRBP miễn phiếu PM chưa nộp kèm lý do. Không tính điểm phiếu; expected effort giữ nguyên.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [CycleService.cs · WaiveTaskAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L1158) dòng 1158 · [API](11_API_REFERENCE.md) · [CycleAndTaskTests.cs · CYCLE_01_To_10](../../backend/tests/IntegrationTests/CycleAndTaskTests.cs#L24) dòng 24.

## Case 35 · Replaced · MUST KNOW

**Giảng viên hỏi.** Với tình huống replaced, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** HRBP thay PM, phiếu gốc Pending. Gốc Superseded, phiếu mới giữ segment effort.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [CycleService.cs · ReplaceTaskEvaluatorAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L1070) dòng 1070 · [API](11_API_REFERENCE.md) · [CycleAndTaskTests.cs · CYCLE_01_To_10](../../backend/tests/IntegrationTests/CycleAndTaskTests.cs#L24) dòng 24.

## Case 36 · Expired · MUST KNOW

**Giảng viên hỏi.** Với tình huống expired, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Còn Draft lúc hết hạn và bắt đầu review. Draft đổi Expired; không có điểm tổng hợp.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [CycleService.cs · StartReviewAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L1193) dòng 1193 · [API](11_API_REFERENCE.md) · [CycleAndTaskTests.cs · CYCLE_01_To_10](../../backend/tests/IntegrationTests/CycleAndTaskTests.cs#L24) dòng 24.

## Case 37 · Self · ADVANCED

**Giảng viên hỏi.** Với tình huống self, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Nhân viên tự ghi nhận xét. Chỉ góp phản tư, không tính hai trục.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [API](11_API_REFERENCE.md) · [CycleAndTaskTests.cs · CYCLE_01_To_10](../../backend/tests/IntegrationTests/CycleAndTaskTests.cs#L24) dòng 24.

## Case 38 · Tự chấm ngoài Self · MUST KNOW

**Giảng viên hỏi.** Với tình huống tự chấm ngoài self, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** EvaluatorId trùng EmployeeId. Bỏ evaluator tự chấm khi sinh phiếu; khi thay thì từ chối.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [CycleService.cs · ComputeParticipantPlanV2](../../backend/src/TalentHub.API/Services/CycleService.cs#L1388) dòng 1388 · [API](11_API_REFERENCE.md) · [CycleAndTaskTests.cs · CYCLE_01_To_10](../../backend/tests/IntegrationTests/CycleAndTaskTests.cs#L24) dòng 24.

## Case 39 · 80% + 80% chỉ giao 60% · MUST KNOW

**Giảng viên hỏi.** Với tình huống 80% + 80% chỉ giao 60%, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** [0,80) và [20,100). Coverage hợp lệ 60%, segment Member rớt.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [ScoringCalculator.cs · ComputeParticipantV2](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L240) dòng 240 · [API](11_API_REFERENCE.md) · [ScoringCalculatorV2Tests.cs · UT_11_](../../backend/tests/UnitTests/ScoringCalculatorV2Tests.cs#L293) dòng 293.

## Case 40 · Đúng 70% · ADVANCED

**Giảng viên hỏi.** Với tình huống đúng 70%, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** [0,85) và [15,100). Giao đúng 70 ngày; đoạn đạt.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [ScoringCalculator.cs · ComputeParticipantV2](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L240) dòng 240 · [API](11_API_REFERENCE.md) · [ScoringCalculatorV2Tests.cs · UT_12_](../../backend/tests/UnitTests/ScoringCalculatorV2Tests.cs#L326) dòng 326.

## Case 41 · Đúng 30% · MUST KNOW

**Giảng viên hỏi.** Với tình huống đúng 30%, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Expected effort 30, eligible 100. Participation đạt, vẫn xét hai coverage.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [ScoringCalculator.cs · MinProjectParticipationThreshold](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L152) dòng 152 · [API](11_API_REFERENCE.md) · [ScoringCalculatorV2Tests.cs · UT_09_](../../backend/tests/UnitTests/ScoringCalculatorV2Tests.cs#L260) dòng 260.

## Case 42 · Ngưỡng 9-Box · MUST KNOW

**Giảng viên hỏi.** Với tình huống ngưỡng 9-box, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** P=2.5, T=3.75. P Medium, T High, Box 8.

**Giải thích.** Đối chiếu phiếu thuộc participant, trạng thái Submitted, nguồn và segment. Expected effort và valid effort có vai trò khác nhau. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Kỳ → Preview / Tiến độ / Phiếu của tôi. Tạo dữ liệu như trên và kiểm tra số phiếu, coverage hoặc kết quả sau review.

**Bằng chứng.** [ScoringCalculator.cs · ComputeLevel](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L467) dòng 467 · [API](11_API_REFERENCE.md) · [ScoringCalculatorTests.cs · SCORE_10_11_](../../backend/tests/UnitTests/ScoringCalculatorTests.cs#L91) dòng 91.

## Case 43 · Head vừa chấm vừa duyệt · ADVANCED

**Giảng viên hỏi.** Với tình huống head vừa chấm vừa duyệt, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Head chấm PM khác rồi rà soát. Guard chống tự duyệt theo người được đánh giá; quy trình không buộc đổi Head vì đã chấm.

**Giải thích.** Kiểm tra actor, trạng thái kỳ và dữ liệu đã chốt trước khi ghi. Kết quả công bố giữ các giá trị được lưu ở kỳ. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Head → Kỳ → Kết quả. Tạo dữ liệu như trên và kiểm tra trạng thái kỳ, log hoặc kết quả theo tài khoản.

**Bằng chứng.** [ResultService.cs · ApproveResultAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L360) dòng 360 · [API](11_API_REFERENCE.md) · [ReviewAndPublishTests.cs · REVIEW_01_To_09](../../backend/tests/IntegrationTests/ReviewAndPublishTests.cs#L22) dòng 22.

## Case 44 · Head tự duyệt · MUST KNOW

**Giảng viên hỏi.** Với tình huống head tự duyệt, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Result thuộc chính Head. 403; cần Head khác xử lý, hoặc loại trừ ở Draft trong trường hợp Head duy nhất.

**Giải thích.** Kiểm tra actor, trạng thái kỳ và dữ liệu đã chốt trước khi ghi. Kết quả công bố giữ các giá trị được lưu ở kỳ. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Head → Kỳ → Kết quả. Tạo dữ liệu như trên và kiểm tra trạng thái kỳ, log hoặc kết quả theo tài khoản.

**Bằng chứng.** [ResultService.cs · ApproveResultAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L360) dòng 360 · [API](11_API_REFERENCE.md) · [ReviewAndPublishTests.cs · REVIEW_01_To_09](../../backend/tests/IntegrationTests/ReviewAndPublishTests.cs#L22) dòng 22.

## Case 45 · Head không đồng ý điểm · MUST KNOW

**Giảng viên hỏi.** Với tình huống head không đồng ý điểm, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Kết quả đủ dữ liệu đang Reviewing. Calibration ghi điểm Final và lý do, giữ Raw.

**Giải thích.** Kiểm tra actor, trạng thái kỳ và dữ liệu đã chốt trước khi ghi. Kết quả công bố giữ các giá trị được lưu ở kỳ. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Head → Kỳ → Kết quả. Tạo dữ liệu như trên và kiểm tra trạng thái kỳ, log hoặc kết quả theo tài khoản.

**Bằng chứng.** [ResultService.cs · CalibrateAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L271) dòng 271 · [API](11_API_REFERENCE.md) · [ReviewAndPublishTests.cs · REVIEW_01_To_09](../../backend/tests/IntegrationTests/ReviewAndPublishTests.cs#L22) dòng 22.

## Case 46 · Đổi ô do calibration · ADVANCED

**Giảng viên hỏi.** Với tình huống đổi ô do calibration, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** P=3.5 → 4, T=4. Box 8 → 9.

**Giải thích.** Kiểm tra actor, trạng thái kỳ và dữ liệu đã chốt trước khi ghi. Kết quả công bố giữ các giá trị được lưu ở kỳ. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Head → Kỳ → Kết quả. Tạo dữ liệu như trên và kiểm tra trạng thái kỳ, log hoặc kết quả theo tài khoản.

**Bằng chứng.** [ResultService.cs · CalibrateAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L271) dòng 271 · [API](11_API_REFERENCE.md) · [ReviewAndPublishTests.cs · REVIEW_01_To_09](../../backend/tests/IntegrationTests/ReviewAndPublishTests.cs#L22) dòng 22.

## Case 47 · Sửa phân công sau Open · MUST KNOW

**Giảng viên hỏi.** Với tình huống sửa phân công sau open, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** HRBP đổi Allocation trong thời gian nộp. Phiếu và segment đã chốt cho kỳ không sinh lại.

**Giải thích.** Kiểm tra actor, trạng thái kỳ và dữ liệu đã chốt trước khi ghi. Kết quả công bố giữ các giá trị được lưu ở kỳ. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Head → Kỳ → Kết quả. Tạo dữ liệu như trên và kiểm tra trạng thái kỳ, log hoặc kết quả theo tài khoản.

**Bằng chứng.** [ResultService.cs · ApproveResultAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L360) dòng 360 · [API](11_API_REFERENCE.md) · [ReviewAndPublishTests.cs · REVIEW_01_To_09](../../backend/tests/IntegrationTests/ReviewAndPublishTests.cs#L22) dòng 22.

## Case 48 · Sửa template sau Open · MUST KNOW

**Giảng viên hỏi.** Với tình huống sửa template sau open, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** PUT template trên kỳ Open. 409 CYCLE_NOT_DRAFT.

**Giải thích.** Kiểm tra actor, trạng thái kỳ và dữ liệu đã chốt trước khi ghi. Kết quả công bố giữ các giá trị được lưu ở kỳ. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Head → Kỳ → Kết quả. Tạo dữ liệu như trên và kiểm tra trạng thái kỳ, log hoặc kết quả theo tài khoản.

**Bằng chứng.** [CycleService.cs · UpdateTemplateAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L147) dòng 147 · [API](11_API_REFERENCE.md) · [MultiRoleAssessmentTests.cs · V2_TEMPLATE_RETROACTIVE](../../backend/tests/IntegrationTests/MultiRoleAssessmentTests.cs#L225) dòng 225.

## Case 49 · Mở kỳ đồng thời · ADVANCED

**Giảng viên hỏi.** Với tình huống mở kỳ đồng thời, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Hai yêu cầu trên cùng bản Draft. Serializable, kiểm tra trạng thái và RowVersion; retry cùng key khi Open trả trạng thái hiện tại.

**Giải thích.** Kiểm tra actor, trạng thái kỳ và dữ liệu đã chốt trước khi ghi. Kết quả công bố giữ các giá trị được lưu ở kỳ. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Head → Kỳ → Kết quả. Tạo dữ liệu như trên và kiểm tra trạng thái kỳ, log hoặc kết quả theo tài khoản.

**Bằng chứng.** [CycleService.cs · OpenCycleAsync](../../backend/src/TalentHub.API/Services/CycleService.cs#L466) dòng 466 · [API](11_API_REFERENCE.md) · [CycleAndTaskTests.cs · CYCLE_01_To_10](../../backend/tests/IntegrationTests/CycleAndTaskTests.cs#L24) dòng 24.

## Case 50 · Xem trước công bố · MUST KNOW

**Giảng viên hỏi.** Với tình huống xem trước công bố, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Nhân viên mở mục kết quả cá nhân lúc Approved. Kết quả kỳ chưa Published/Closed không xuất hiện.

**Giải thích.** Kiểm tra actor, trạng thái kỳ và dữ liệu đã chốt trước khi ghi. Kết quả công bố giữ các giá trị được lưu ở kỳ. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Head → Kỳ → Kết quả. Tạo dữ liệu như trên và kiểm tra trạng thái kỳ, log hoặc kết quả theo tài khoản.

**Bằng chứng.** [ResultService.cs · PublishCycleAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L448) dòng 448 · [API](11_API_REFERENCE.md) · [ReviewAndPublishTests.cs · REVIEW_01_To_09](../../backend/tests/IntegrationTests/ReviewAndPublishTests.cs#L22) dòng 22.

## Case 51 · Giữ lịch sử sau đổi dữ liệu · MUST KNOW

**Giảng viên hỏi.** Với tình huống giữ lịch sử sau đổi dữ liệu, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Đổi vai trò hiện tại sau kỳ Q3. Xem kết quả đã lưu; hồ sơ hiện tại vẫn có thể phản ánh thay đổi mới.

**Giải thích.** Kiểm tra actor, trạng thái kỳ và dữ liệu đã chốt trước khi ghi. Kết quả công bố giữ các giá trị được lưu ở kỳ. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Head → Kỳ → Kết quả. Tạo dữ liệu như trên và kiểm tra trạng thái kỳ, log hoặc kết quả theo tài khoản.

**Bằng chứng.** [ResultService.cs · ApproveResultAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L360) dòng 360 · [API](11_API_REFERENCE.md) · [ReviewAndPublishTests.cs · REVIEW_01_To_09](../../backend/tests/IntegrationTests/ReviewAndPublishTests.cs#L22) dòng 22.

## Case 52 · V1 và V2 cùng tồn tại · ADVANCED

**Giảng viên hỏi.** Với tình huống v1 và v2 cùng tồn tại, vì sao hệ thống cho kết quả như vậy?

**Dữ liệu và lời đáp.** Q3 seed V1, kỳ tạo mới V2. StartReview chọn thuật toán theo ScoringVersion.

**Giải thích.** Kiểm tra actor, trạng thái kỳ và dữ liệu đã chốt trước khi ghi. Kết quả công bố giữ các giá trị được lưu ở kỳ. [Công thức và bài tính](05_SCORING_ENGINE_GUIDE.md).

**Demo.** Head → Kỳ → Kết quả. Tạo dữ liệu như trên và kiểm tra trạng thái kỳ, log hoặc kết quả theo tài khoản.

**Bằng chứng.** [ResultService.cs · ApproveResultAsync](../../backend/src/TalentHub.API/Services/ResultService.cs#L360) dòng 360 · [API](11_API_REFERENCE.md) · [ReviewAndPublishTests.cs · REVIEW_01_To_09](../../backend/tests/IntegrationTests/ReviewAndPublishTests.cs#L22) dòng 22.
