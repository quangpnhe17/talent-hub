import HrbpResults from './HrbpResults';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import WorkspaceQueryError from '@/shared/components/WorkspaceQueryError';
import { Button, Modal, Skeleton, Space } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, useSearchParams } from 'react-router-dom';
import { apiRequest } from '@/shared/api/http';
import type { CycleDetailDto, ResultSummaryDto } from '@/shared/types/api';
import { useAuth } from '@/app/AuthContext';
import HrbpCycleHeader from '../cycles/HrbpCycleHeader';
import HeadCycleReview from './HeadCycleReview';

export default function CycleResultsPage() {
  const { message, handleApiFormError } = useWorkspaceFeedback();
  const { id } = useParams<{ id: string }>();
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const isHead = Boolean(user?.capabilities.isHead);
  const isHrbp = Boolean(user?.capabilities.isHrbp);
  const qc = useQueryClient();
  const [modal, modalContext] = Modal.useModal();

  const {
    data: cycleDetail,
    isLoading: loadingCycle,
    isError: cycleFailed,
    error: cycleError,
    refetch: refetchCycle,
  } = useQuery({
    queryKey: ['cycle', id],
    queryFn: () => apiRequest<CycleDetailDto>(`/cycles/${id}`),
    enabled: Boolean(id),
  });

  const {
    data: results,
    isLoading: loadingResults,
    isError: resultsFailed,
    refetch: reloadResults,
  } = useQuery({
    queryKey: ['cycle-results', id],
    queryFn: () => apiRequest<ResultSummaryDto[]>(`/cycles/${id}/results`),
    enabled: Boolean(id),
  });

  const cycleActionMutation = useMutation({
    mutationFn: (action: 'approve' | 'publish' | 'close') =>
      apiRequest(`/cycles/${id}/${action}`, {
        method: 'POST',
        ifMatch: cycleDetail?.cycle.rowVersion,
      }),
    onSuccess: (_, action) => {
      const msg =
        action === 'approve'
          ? 'Đã phê duyệt toàn kỳ đánh giá.'
          : action === 'publish'
            ? 'Đã công bố kết quả cho toàn BU.'
            : 'Đã đóng kỳ đánh giá.';
      message.success(msg);
      qc.invalidateQueries({ queryKey: ['cycle', id] });
      qc.invalidateQueries({ queryKey: ['cycle-results', id] });
      qc.invalidateQueries({ queryKey: ['cycles'] });
      qc.invalidateQueries({ queryKey: ['cycle-progress', id] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => handleApiFormError(err),
  });

  if (loadingCycle) return <Skeleton active paragraph={{ rows: 8 }} />;
  if (cycleFailed || !cycleDetail) {
    return (
      <WorkspaceQueryError
        error={cycleError}
        message="Không thể tải thông tin kỳ đánh giá."
        retry={() => refetchCycle()}
      />
    );
  }

  const cycle = cycleDetail.cycle;
  const allApproved = (results ?? []).length > 0 && (results ?? []).every((r) => r.status === 'Approved');

  const cycleActions = (
    <Space wrap>
      {isHead && cycle.status === 'Reviewing' && (
        <Button
          type="primary"
          disabled={!allApproved}
          loading={cycleActionMutation.isPending}
          onClick={() =>
            modal.confirm({
              title: 'Phê duyệt toàn kỳ đánh giá?',
              content: 'Sau khi phê duyệt, toàn bộ kết quả sẽ khóa và sẵn sàng để HRBP công bố.',
              onOk: () => cycleActionMutation.mutateAsync('approve'),
            })
          }
        >
          Phê duyệt toàn kỳ
        </Button>
      )}
      {isHrbp && cycle.status === 'Approved' && (
        <Button
          type="primary"
          loading={cycleActionMutation.isPending}
          onClick={() =>
            modal.confirm({
              title: 'Công bố kết quả kỳ đánh giá?',
              content: 'Nhân sự sẽ có thể xem kết quả chính thức, phân loại 9-Box và nhận xét tổng hợp của mình.',
              onOk: () => cycleActionMutation.mutateAsync('publish'),
            })
          }
        >
          Công bố kết quả
        </Button>
      )}
      {isHrbp && cycle.status === 'Published' && (
        <Button
          loading={cycleActionMutation.isPending}
          onClick={() =>
            modal.confirm({
              title: 'Đóng kỳ đánh giá?',
              content: 'Kỳ sẽ chuyển sang Đã kết thúc. Các kế hoạch phát triển vẫn tiếp tục hoạt động độc lập.',
              onOk: () => cycleActionMutation.mutateAsync('close'),
            })
          }
        >
          Đóng kỳ đánh giá
        </Button>
      )}
    </Space>
  );

  const reviewing = isHead && cycle.status === 'Reviewing';
  if (!reviewing || params.get('view') !== 'review') {
    if (loadingResults) return <Skeleton active />;
    if (resultsFailed)
      return <WorkspaceQueryError message="Không thể tải kết quả." retry={() => reloadResults()} />;
    return (
      <>
        {modalContext}
        <HrbpResults
          key={cycle.id}
          detail={cycleDetail}
          results={results ?? []}
          actions={
            <>
              {reviewing && <Button onClick={() => setParams({ view: 'review' })}>Rà soát từng kết quả</Button>}
              {cycleActions}
            </>
          }
        />
      </>
    );
  }
  return (
    <>
      {modalContext}
      <div className="hr-cycle">
        <HrbpCycleHeader cycle={cycle} tab="results" />
      </div>
      <Space style={{ marginBottom: 16 }}>
        <Button onClick={() => setParams({})}>Tổng hợp kết quả</Button>
        {cycleActions}
      </Space>
      <HeadCycleReview
        embedded
        key={cycle.id}
        cycle={cycle}
        results={results ?? []}
        loading={loadingResults}
        failed={resultsFailed}
        onRetry={() => reloadResults()}
        cycleActions={cycleActions}
        employeeId={user?.employeeId}
        canReview={isHead}
      />
    </>
  );
}
