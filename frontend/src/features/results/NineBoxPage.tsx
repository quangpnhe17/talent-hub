import WorkspaceQueryError from '@/shared/components/WorkspaceQueryError';
import WorkspaceAvatar from '@/shared/components/WorkspaceAvatar';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { useState } from 'react';
import { Alert, Drawer, List, Skeleton, Space } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '@/shared/api/http';
import type { CycleDto, NineBoxCellDto, NineBoxDto, PagedResult, ProjectDto } from '@/shared/types/api';
import HeadNineBox from './HeadNineBox';
import { formatScore } from '@/shared/utils/format';
import { BOX_LABELS, getResultStatusMeta } from '@/shared/utils/labels';

export default function NineBoxPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [projectId, setProjectId] = useState<string | undefined>();
  const [grade, setGrade] = useState<string | undefined>();
  const [selectedCell, setSelectedCell] = useState<NineBoxCellDto | null>(null);
  const [showInsufficient, setShowInsufficient] = useState(false);

  const filters = new URLSearchParams();
  if (projectId) filters.set('projectId', projectId);
  if (grade) filters.set('grade', grade);
  const loadMatrix = (cycleId: string) => apiRequest<NineBoxDto>(`/cycles/${cycleId}/nine-box?${filters}`);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['nine-box', id, { projectId, grade }],
    queryFn: () => loadMatrix(id!),
    enabled: Boolean(id),
  });

  const { data: projects } = useQuery({
    queryKey: ['projects-filter'],
    queryFn: () => apiRequest<PagedResult<ProjectDto>>('/projects?pageSize=100'),
  });

  const cycles = useQuery({
    queryKey: ['cycles-all-report'],
    queryFn: () => apiRequest<PagedResult<CycleDto>>('/cycles?pageSize=50'),
  });

  const currentCycle = cycles.data?.items.find((cycle) => cycle.id === id);
  const previousCycle = currentCycle && cycles.data?.items
    .filter((cycle) => cycle.observationEnd < currentCycle.observationStart &&
      ['Closed', 'Reviewing', 'Approved', 'Published'].includes(cycle.status))
    .sort((a, b) => b.observationEnd.localeCompare(a.observationEnd))[0];

  const previous = useQuery({
    queryKey: ['nine-box', previousCycle?.id, { projectId, grade }],
    queryFn: () => loadMatrix(previousCycle!.id),
    enabled: Boolean(previousCycle),
  });

  if (isLoading) return <Skeleton active paragraph={{ rows: 10 }} />;
  if (isError || !data) return <WorkspaceQueryError error={error} message="Không thể tải ma trận 9-Box." retry={() => refetch()} />;

  return (
    <div>
      <HeadNineBox
        data={data}
        previous={previous.data}
        comparisonStatus={cycles.isPending || previous.isLoading ? 'Đang tải dữ liệu kỳ trước…' :
          cycles.isError || previous.isError ? 'Không thể tải dữ liệu kỳ trước.' : 'Chưa có kỳ đánh giá trước để so sánh.'}
        cycles={(cycles.data?.items ?? [{ id: data.cycleId, name: data.cycleName }]).map((cycle) => ({ value: cycle.id, label: cycle.name }))}
        projects={(projects?.items ?? []).map((project) => ({ value: project.id, label: `${project.code} — ${project.name}` }))}
        projectId={projectId}
        grade={grade}
        onCycle={(cycleId) => navigate(`/cycles/${cycleId}/nine-box`)}
        onProject={setProjectId}
        onGrade={setGrade}
        onEmployees={setSelectedCell}
        onInsufficient={() => setShowInsufficient(true)}
      />

      <Drawer
        title={selectedCell ? `Ô ${selectedCell.box} — ${BOX_LABELS[selectedCell.box]?.shortName ?? selectedCell.name} (${selectedCell.count} nhân sự)` : ''}
        open={Boolean(selectedCell)}
        onClose={() => setSelectedCell(null)}
        width={480}
      >
        {selectedCell && (
          <>
            <Alert type="info" showIcon message="Gợi ý định hướng phát triển" description={selectedCell.idpSuggestion} style={{ marginBottom: 16 }} />
            <List
              dataSource={selectedCell.employees}
              locale={{ emptyText: 'Không có nhân sự trong nhóm này.' }}
              renderItem={(emp, index) => {
                const st = getResultStatusMeta(emp.status);
                return (
                  <List.Item
                    actions={[<Link key="rev" to={`/results/${emp.resultId}/review`} style={{ color: '#0754f7', fontWeight: 600 }}>Xem chi tiết</Link>]}
                  >
                    <List.Item.Meta
                      avatar={<WorkspaceAvatar className="th-avatar-circle" name={emp.employeeName} tone={index % 5} />}
                      title={`${emp.employeeCode} — ${emp.employeeName} (${emp.employeeGrade})`}
                      description={
                        <Space size={6} wrap>
                          <span className="th-num">Hiệu suất: <strong>{formatScore(emp.finalPerformance)}</strong></span>
                          <span>·</span>
                          <span className="th-num">Tiềm năng: <strong>{formatScore(emp.finalPotential)}</strong></span>
                          <WorkspaceStatusPill tone={mapAntColorToTone(st.color)}>{st.label}</WorkspaceStatusPill>
                        </Space>
                      }
                    />
                  </List.Item>
                );
              }}
            />
          </>
        )}
      </Drawer>

      <Drawer
        title={`Nhân sự chưa đủ dữ liệu đánh giá (${data.insufficientCount})`}
        open={showInsufficient}
        onClose={() => setShowInsufficient(false)}
        width={460}
      >
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message="Nhân sự chưa đạt tối thiểu 70% tỷ lệ đánh giá ở cả 3 nguồn (Quản lý dự án, Trưởng nhóm kỹ thuật, Người hướng dẫn) sẽ chưa được xếp nhóm 9-Box."
        />
        <List
          dataSource={data.insufficientEmployees}
          locale={{ emptyText: 'Không có nhân sự thiếu dữ liệu.' }}
          renderItem={(emp, index) => {
            const st = getResultStatusMeta(emp.status);
            return (
              <List.Item actions={[<Link key="rev" to={`/results/${emp.resultId}/review`} style={{ color: '#0754f7', fontWeight: 600 }}>Xem chi tiết</Link>]}>
                <List.Item.Meta
                  avatar={<WorkspaceAvatar className="th-avatar-circle" name={emp.employeeName} tone={index % 5} />}
                  title={`${emp.employeeCode} — ${emp.employeeName} (${emp.employeeGrade})`}
                  description={<WorkspaceStatusPill tone={mapAntColorToTone(st.color)}>{st.label}</WorkspaceStatusPill>}
                />
              </List.Item>
            );
          }}
        />
      </Drawer>
    </div>
  );
}
