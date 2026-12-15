import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useState } from 'react';
import { DatePicker, Form, Input, Modal } from 'antd';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { apiRequest } from '@/shared/api/http';
import type { CycleDto } from '@/shared/types/api';
import { useAuth } from '@/app/AuthContext';
import WorkspaceCycles from './HeadCycles';

export default function CyclesPage() {
  const { message, handleApiFormError } = useWorkspaceFeedback();
  const { user } = useAuth();
  const isHrbp = Boolean(user?.capabilities.isHrbp);
  const qc = useQueryClient();

  const [createOpen, setCreateOpen] = useState(false);
  const [form] = Form.useForm();

  const createMutation = useMutation({
    mutationFn: (vals: {
      name: string;
      obsRange: [dayjs.Dayjs, dayjs.Dayjs];
      subRange: [dayjs.Dayjs, dayjs.Dayjs];
    }) =>
      apiRequest<CycleDto>('/cycles', {
        method: 'POST',
        body: {
          name: vals.name,
          observationStart: vals.obsRange[0].format('YYYY-MM-DD'),
          observationEnd: vals.obsRange[1].format('YYYY-MM-DD'),
          submissionStart: vals.subRange[0].format('YYYY-MM-DD'),
          submissionEnd: vals.subRange[1].format('YYYY-MM-DD'),
        },
      }),
    onSuccess: () => {
      message.success('Tạo kỳ đánh giá nháp thành công.');
      setCreateOpen(false);
      form.resetFields();
      qc.invalidateQueries({ queryKey: ['cycles'] });
      qc.invalidateQueries({ queryKey: ['nav-cycles'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => handleApiFormError(err, form),
  });

  return (
    <div>
      <WorkspaceCycles canCreate={isHrbp} onCreate={() => setCreateOpen(true)} />

      <Modal
        title="Tạo kỳ đánh giá mới"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={createMutation.isPending}
      >
        <Form form={form} layout="vertical" onFinish={(v) => createMutation.mutate(v)}>
          <Form.Item name="name" label="Tên kỳ đánh giá" rules={[{ required: true, message: 'Nhập tên kỳ.' }]}>
            <Input placeholder="VD: Đánh giá Quý 4/2026" />
          </Form.Item>
          <Form.Item
            name="obsRange"
            label="Khoảng thời gian quan sát"
            rules={[{ required: true, message: 'Chọn kỳ quan sát.' }]}
          >
            <DatePicker.RangePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="subRange"
            label="Khoảng thời gian nộp phiếu đánh giá"
            rules={[{ required: true, message: 'Chọn thời gian nộp.' }]}
          >
            <DatePicker.RangePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
