import { Skeleton, Tag } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { apiRequest } from '@/shared/api/http';
import type { ResultDetailDto } from '@/shared/types/api';
import { getResultStatusMeta } from '@/shared/utils/labels';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceQueryError from '@/shared/components/WorkspaceQueryError';
import HeadReviewDetail from './HeadReviewDetail';
import './head-cycle-review.css';

export default function ResultReviewPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['result', id],
    queryFn: () => apiRequest<ResultDetailDto>(`/results/${id}`),
    enabled: Boolean(id),
  });

  if (isLoading) return <Skeleton active paragraph={{ rows: 8 }} />;
  if (!data || error) return <WorkspaceQueryError error={error} message="Không thể tải chi tiết kết quả." retry={() => refetch()} />;
  const { result } = data;
  const status = getResultStatusMeta(result.status);
  return <div className="head-review">
    <WorkspacePageHeader
      backTo={`/cycles/${result.cycleId}/results`}
      backLabel="Danh sách tổng hợp"
      breadcrumbs={[
        { label: 'Kỳ đánh giá', to: '/cycles' },
        { label: result.cycleName, to: `/cycles/${result.cycleId}/results` },
        { label: result.employeeName },
      ]}
      title="Chi tiết kết quả đánh giá"
      subtitle={<>{result.cycleName} <Tag color={status.color}>{status.label}</Tag></>}
    />
    <section className="head-review-card head-review-detail th-standalone-review">
      <HeadReviewDetail key={result.id} row={result} fullDetail />
    </section>
  </div>;
}
