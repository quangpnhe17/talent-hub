-- Dedicated Resolve Allocation Conflicts test dataset for PeopleCoreConflictTest
DECLARE @now datetime2 = SYSUTCDATETIME();
DECLARE @hrbpEmpId uniqueidentifier = '10000000-0000-0000-0000-000000000001';
DECLARE @targetEmpId uniqueidentifier = '10000000-0000-0000-0000-000000000002';
DECLARE @proj1Id uniqueidentifier = '20000000-0000-0000-0000-000000000001';
DECLARE @proj2Id uniqueidentifier = '20000000-0000-0000-0000-000000000002';
DECLARE @hash nvarchar(max) = N'AQAAAAIAAYagAAAAEA864a64hkeaKvJMj6Qar/ysQuErRqUhXY/VnodL42L/hYnMCYQZxJp9qxMjims3NA==';

INSERT INTO Employees (Id, Code, NormalizedCode, FullName, Email, NormalizedEmail, Title, Grade, JoinedOn, Status, CreatedAt, UpdatedAt)
VALUES
(@hrbpEmpId, 'CONF-HR', 'CONF-HR', N'HRBP Conflict Tester', 'hrbp@conflict.test', 'HRBP@CONFLICT.TEST', N'HR Business Partner', 'Senior', '2024-01-01', 'Active', @now, @now),
(@targetEmpId, 'CONF-01', 'CONF-01', N'Nguyễn Văn Xung Đột', 'emp@conflict.test', 'EMP@CONFLICT.TEST', N'Kỹ sư Backend', 'Middle', '2024-01-01', 'Active', @now, @now);

INSERT INTO Users (Id, EmployeeId, PasswordHash, RolesMask, Active, TokenVersion, MustChangePassword, CreatedAt, UpdatedAt)
VALUES
(NEWID(), @hrbpEmpId, @hash, 3, 1, 1, 0, @now, @now),
(NEWID(), @targetEmpId, @hash, 1, 1, 1, 0, @now, @now);

INSERT INTO Projects (Id, Code, NormalizedCode, Name, StartOn, Status, Type, CreatedAt, UpdatedAt)
VALUES
(@proj1Id, 'PRJ-C1', 'PRJ-C1', N'Conflict Alpha', '2026-01-01', 'Active', 'Client', @now, @now),
(@proj2Id, 'PRJ-C2', 'PRJ-C2', N'Conflict Beta', '2026-01-01', 'Active', 'Internal', @now, @now);

INSERT INTO ProjectAssignments (Id, ProjectId, EmployeeId, Role, AllocationPercent, NeedsAllocationReview, StartOn, EndExclusive, CreatedAt, UpdatedAt)
VALUES
(NEWID(), @proj1Id, @targetEmpId, 'Member', NULL, 1, '2026-07-01', '2026-10-01', @now, @now),
(NEWID(), @proj2Id, @targetEmpId, 'TL', NULL, 1, '2026-07-01', '2026-10-01', @now, @now);
