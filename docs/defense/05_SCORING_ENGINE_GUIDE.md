# Scoring Engine và bài tập

1. `TaskScore = round4(Σ điểm tiêu chí × Weight)`. Đây là trọng số **trong phiếu**.
2. `EffectiveEffortDays = round4(ObservedDays × AllocationPercent / 100)`. Số ngày là ngày lịch trong khoảng nửa mở.
3. `ExpectedEffortDays` dùng thời lượng toàn segment phân công. Submitted effort của một nguồn cộng effort từ phiếu đã nộp; hai mẫu số có ý nghĩa khác nhau.
4. V2 với Member lấy **giao ngày thực tế** của các phiếu PM/TL Submitted trong segment, trung bình hai điểm từng đoạn giao rồi cân theo effort của đoạn giao. Với TL dùng PM, với PM dùng Head.
5. Segment đạt nếu valid effort / expected effort ≥ 0.70 và có điểm. V2 so tỷ số trước làm tròn với ngưỡng.
6. Performance Coverage = tổng valid effort của **segment đạt** / tổng expected effort. Performance = trung bình điểm segment đạt, trọng số valid effort. Một đoạn rớt giữ expected effort trong mẫu số.
7. Participation = tổng project expected effort / EligibleDays, cần ≥ 0.30. Mentor coverage = tổng ngày Mentor nộp / EligibleDays, cần ≥ 0.70. Potential cân theo ngày Mentor đã nộp.
8. Thiếu một trong các gate toàn kỳ khiến Raw Performance, Potential và Box cùng null. Waived, Expired và Superseded không tạo điểm, Self không tham gia hai trục.
9. V1 yêu cầu PM, TL và Mentor lần lượt qua coverage 70% theo ngày quan sát. Performance trung bình điểm PM/TL, Potential điểm Mentor.
10. `Box = Level(Potential) × 3 + Level(Performance) + 1`. Level 0 dưới 2.5, Level 1 từ 2.5 đến dưới 3.75, Level 2 từ 3.75. Final có thể khác Raw sau calibration.

[ScoringCalculator.cs · public static ParticipantScoreCalculationV2](../../backend/src/TalentHub.API/Services/ScoringCalculator.cs#L240) dòng 240 · [CycleService.cs · private static List<SubmittedTaskV2Input>](../../backend/src/TalentHub.API/Services/CycleService.cs#L1168) dòng 1168 · [ScoringCalculatorV2Tests.cs](../../backend/tests/UnitTests/ScoringCalculatorV2Tests.cs)

## Bài tính tay

### Chấm một phiếu theo rubric mặc định

V2 có sáu loại mẫu theo cặp nguồn và vai trò đích. PM chấm Member, TL chấm Member, PM chấm TL, Head chấm PM, Mentor và Self. Các mẫu Performance mặc định dùng bốn trọng số 35%, 25%, 20%, 20%. Mẫu Mentor dùng năm trọng số 30%, 20%, 20%, 15%, 15%. Self dùng phản hồi định tính.

Ví dụ Head chấm PM có điểm `4, 3, 5, 4` lần lượt ở bàn giao, rủi ro và khách hàng, nguồn lực, giá trị và trách nhiệm. TaskScore = 4×0.35 + 3×0.25 + 5×0.20 + 4×0.20 = **3.95**. Nếu phiếu phủ 35 ngày ở Allocation 80% thì phiếu đóng góp 28 effort-days. Trọng số 0.35 chỉ có tác dụng trong phiếu. Số 28 mới là trọng số khi gộp đoạn. [DefaultTemplates.cs](../../backend/src/TalentHub.API/Services/DefaultTemplates.cs#L135)

Trong bài có điểm đoạn cho sẵn, coi phiếu và nguồn cần thiết đã nộp đủ đoạn trừ các ngoại lệ nêu riêng. Mentor ở bài có điểm cho sẵn phủ đủ EligibleDays trừ khi nêu khoảng ngày. Quy đổi effort theo Allocation trước, rồi kiểm tra ngưỡng, cuối cùng phân Box.

| Bài | Dữ liệu | Lời giải |
| --- | --- | --- |
| 1. Member đủ nguồn | 100 ngày; PM=4 TL=3 Mentor=4, đủ 100 | PM∩TL=100; P=(4+3)/2=3.5; T=4; Box 8 |
| 2. TL | 100 ngày; PM=4; Mentor=3 | P=4; T=3; Box 6 |
| 3. PM | 100 ngày; Head=5; Mentor=4 | P=5; T=4; Box 9 |
| 4. Hai dự án 80/20 | 100 ngày; điểm đoạn A=4 B=2; mentor=4 | E=80+20; P=(80×4+20×2)/100=3.6; T=4; Box 8 |
| 5. Ba dự án 40/35/25 | 100 ngày; điểm A=5 B=4 C=2; mentor=4 | P=(40×5+35×4+25×2)/100=3.9; Box 9 |
| 6. Đổi Allocation | 50 ngày 50% điểm 3; 50 ngày 100% điểm 4; Mentor=3 | E=25+50=75; P=(25×3+50×4)/75=3.6667; Box 5 |
| 7. Đổi vai trò | 50 ngày Member PM=3 TL=4; 50 ngày TL PM=4; Allocation 100%; Mentor=4 | P=(50×3.5+50×4)/100=3.75; Box 9 |
| 8. Đổi Mentor | 40 ngày điểm 5, 60 ngày điểm 3; P=4 | T=(40×5+60×3)/100=3.8; Box 9 |
| 9. Thiếu nguồn | Member 100 ngày; PM đủ; TL nộp 69 ngày; Mentor đủ | Coverage đoạn=69%; đoạn rớt, Performance Coverage=0; Raw null |
| 10. Giao đoạn 60% | Member 100 ngày; PM [0,80), TL [20,100) | Giao [20,80)=60; cả hai coverage riêng 80%; đoạn rớt |
| 11. Giao đoạn đúng 70% | Member 100 ngày; PM [0,85) điểm 5 và TL [15,100) điểm 3; Mentor=4 | Giao [15,85)=70; P=4; Coverage=70%; Box 9 |
| 12. Waive | Hai đoạn TL, E=80 và 20; phiếu đoạn 20 Waived; PM đoạn 80 điểm 4; Mentor=3 | E vẫn 100; Coverage=80%; P=4; Box 6 |
| 13. Thay evaluator | PM gốc đoạn TL 100 ngày Superseded; phiếu kế nhiệm Submitted điểm 3; Mentor=3 | Mẫu số 100; chỉ tính phiếu mới; P=3; Box 5 |
| 14. Bench | 100 ngày Eligible; 29 ngày dự án 100%; tất cả nguồn đủ trên phần dự án | Participation=29%; Raw null dù Performance Coverage=100% |
| 15. Đúng ngưỡng tham gia | 30 ngày dự án 100%, Eligible=100; PM chấm TL=3; Mentor đủ điểm 3 | Participation=30%; Coverage=100%; Box 5 |
| 16. Ranh giới | P=2.5; T=3.75 | Mức P=1, T=2; Box=2×3+1+1=8 |
| 17. Calibration | P=3.5 T=4; Head chỉnh P=4, giữ T=4 | Raw Box 8; Final Box 9; log ghi trước/sau |
| 18. Tiêu chí | Điểm 5,3,4 với trọng số 0.2,0.3,0.5 | TaskScore=1+0.9+2=3.9 trước tổng hợp |
