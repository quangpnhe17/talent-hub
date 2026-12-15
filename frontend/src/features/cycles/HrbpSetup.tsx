import type { ReactNode } from 'react';
import {
  ArrowRightOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  FlagOutlined,
  TeamOutlined,
  CopyOutlined,
  InfoCircleOutlined,
  ProfileOutlined,
} from '@ant-design/icons';
import { Button, DatePicker, Form, Input } from 'antd';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import dayjs, { type Dayjs } from 'dayjs';
import { apiRequest } from '@/shared/api/http';
import type { CycleDetailDto, CycleDto } from '@/shared/types/api';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import HrbpCycleHeader from './HrbpCycleHeader';
import './hrbp-setup.css';

const labels = [
  'Thông tin chung',
  'Phạm vi đánh giá',
  'Tiêu chí & thang điểm',
  'Kiểm tra phân công đánh giá',
  'Xác nhận & kích hoạt',
];
type Values = { name: string; observation: [Dayjs, Dayjs]; submissionStart: Dayjs; submissionEnd: Dayjs };
const required = [{ required: true, message: 'Vui lòng nhập thông tin.' }];
const display = 'DD/MM/YYYY';

export default function HrbpSetup({
  canEdit,
  data,
  step,
  setStep,
  add,
  activate,
  summary,
  children,
}: {
  canEdit: boolean;
  data: CycleDetailDto;
  step: number;
  setStep: (value: number) => void;
  add: ReactNode;
  activate: ReactNode;
  summary: ReactNode;
  children: ReactNode;
}) {
  const { cycle, templates } = data;
  const draft = canEdit;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { message, handleApiFormError } = useWorkspaceFeedback();
  const [form] = Form.useForm<Values>();
  const initial: Values = {
    name: cycle.name,
    observation: [dayjs(cycle.observationStart), dayjs(cycle.observationEnd)],
    submissionStart: dayjs(cycle.submissionStart),
    submissionEnd: dayjs(cycle.submissionEnd),
  };
  const name = Form.useWatch('name', form) ?? cycle.name;
  const observation = Form.useWatch('observation', form) ?? initial.observation;
  const deadline = Form.useWatch('submissionEnd', form) ?? initial.submissionEnd;
  const versions = [...new Set(templates.map((t) => 'v' + t.version))].join(', ') || 'Chưa có mẫu';
  const changed = () => {
    const fields = form.getFieldsValue();
    return (
      fields.name !== cycle.name ||
      fields.observation.some((d, i) => !d.isSame(initial.observation[i], 'day')) ||
      !fields.submissionStart.isSame(initial.submissionStart, 'day') ||
      !fields.submissionEnd.isSame(initial.submissionEnd, 'day')
    );
  };
  const save = useMutation({
    mutationFn: (values: Values) =>
      apiRequest<CycleDto>('/cycles/' + cycle.id, {
        method: 'PATCH',
        ifMatch: cycle.rowVersion,
        body: {
          name: values.name.trim(),
          observationStart: values.observation[0].format('YYYY-MM-DD'),
          observationEnd: values.observation[1].format('YYYY-MM-DD'),
          submissionStart: values.submissionStart.format('YYYY-MM-DD'),
          submissionEnd: values.submissionEnd.format('YYYY-MM-DD'),
        },
      }),
    onSuccess: async (updated) => {
      qc.setQueryData(['cycle', cycle.id], { ...data, cycle: updated });
      await Promise.all(
        ['cycle-preview', 'cycle-progress', 'cycles', 'dashboard', 'nav-cycles'].map((key) =>
          qc.invalidateQueries({ queryKey: [key] }),
        ),
      );
      message.success('Đã lưu thông tin kỳ đánh giá.');
      setStep(1);
    },
    onError: (err) => handleApiFormError(err, form),
  });
  const rows = [
    [<CalendarOutlined />, 'Kỳ đánh giá', name],
    [<ClockCircleOutlined />, 'Thời gian', observation.map((d) => d.format(display)).join(' – ')],
    [<FlagOutlined />, 'Hạn hoàn thành', deadline.format(display)],
    [<TeamOutlined />, 'Phạm vi', cycle.eligibleCount + ' nhân sự'],
    [<CopyOutlined />, 'Mẫu đánh giá', versions],
  ] as const;
  return (
    <div className="hr-cycle">
      <HrbpCycleHeader
        cycle={cycle}
        tab="setup"
        onEdit={
          canEdit
            ? () => {
                setStep(0);
                form.scrollToField('name', { focus: true });
              }
            : undefined
        }
      />
      <div className={'hs-layout ' + (step ? 'hs-wide' : '')}>
        <div className="hs-card">
          <nav aria-label="Các bước thiết lập">
            {labels.map((label, i) => (
              <button
                key={label}
                disabled={save.isPending}
                aria-current={i === step ? 'step' : undefined}
                onClick={() => {
                  if (draft && step === 0 && i !== 0 && changed()) {
                    message.info('Vui lòng lưu thay đổi bằng nút Lưu và tiếp tục.');
                    return;
                  }
                  setStep(i);
                }}
              >
                <span>{i + 1}</span>
                {label}
              </button>
            ))}
          </nav>
          <main>
            <div hidden={step !== 0}>
              <h2>Thiết lập thông tin chung</h2>
              <p>Cấu hình các thông tin cơ bản cho kỳ đánh giá.</p>
              <Form
                form={form}
                initialValues={initial}
                layout="vertical"
                size="large"
                disabled={!draft || save.isPending}
                onFinish={(v) => save.mutate(v)}
              >
                <Form.Item
                  name="name"
                  label="Tên kỳ đánh giá"
                  rules={[{ required: true, whitespace: true, message: 'Nhập tên kỳ đánh giá.' }]}
                >
                  <Input maxLength={150} />
                </Form.Item>
                <Form.Item name="observation" label="Thời gian đánh giá" rules={required}>
                  <DatePicker.RangePicker format={display} allowClear={false} />
                </Form.Item>
                <div className="hs-dates">
                  <Form.Item
                    name="submissionStart"
                    label="Bắt đầu nộp phiếu"
                    dependencies={['observation']}
                    rules={[
                      ...required,
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          return value?.isAfter(getFieldValue('observation')[1], 'day')
                            ? Promise.resolve()
                            : Promise.reject(new Error('Chọn ngày sau thời gian đánh giá.'));
                        },
                      }),
                    ]}
                  >
                    <DatePicker format={display} allowClear={false} />
                  </Form.Item>
                  <Form.Item
                    name="submissionEnd"
                    label="Hạn hoàn thành phiếu"
                    dependencies={['submissionStart']}
                    rules={[
                      ...required,
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          return value?.isBefore(getFieldValue('submissionStart'), 'day')
                            ? Promise.reject(new Error('Hạn nộp phải từ ngày bắt đầu nộp phiếu.'))
                            : Promise.resolve();
                        },
                      }),
                    ]}
                  >
                    <DatePicker format={display} allowClear={false} />
                  </Form.Item>
                </div>
                <Form.Item label="Mẫu đánh giá">
                  <Input readOnly value={versions} prefix={<CopyOutlined />} />
                </Form.Item>
              </Form>
              <footer>
                <Button size="large" onClick={() => navigate('/cycles')}>
                  Hủy
                </Button>
                <Button
                  size="large"
                  type="primary"
                  loading={save.isPending}
                  onClick={() => (draft ? form.submit() : setStep(1))}
                >
                  {draft ? 'Lưu và tiếp tục' : 'Tiếp tục'} <ArrowRightOutlined />
                </Button>
              </footer>
            </div>
            {step > 0 && (
              <>
                <div className="hs-title">
                  <h2>{labels[step]}</h2>
                  {step === 1 && add}
                </div>
                {step === 4 ? summary : children}
                <footer>
                  <Button onClick={() => setStep(step - 1)}>Quay lại</Button>
                  {step === 4 ? (
                    activate
                  ) : (
                    <Button type="primary" onClick={() => setStep(step + 1)}>
                      Tiếp tục <ArrowRightOutlined />
                    </Button>
                  )}
                </footer>
              </>
            )}
          </main>
        </div>
        {!step && (
          <aside>
            <h2>
              <ProfileOutlined /> Thông tin thiết lập
            </h2>
            {rows.map(([icon, label, value]) => (
              <div className="hs-row" key={label}>
                {icon}
                {label}
                <strong>{value}</strong>
              </div>
            ))}
            <div className="hs-tip">
              <h3>
                <InfoCircleOutlined /> Lưu ý
              </h3>
              <ul>
                <li>Sau khi hoàn tất thiết lập, bạn có thể sinh phiếu đánh giá và mở kỳ thu thập.</li>
                <li>
                  Chỉ những kỳ ở trạng thái <mark>Nháp</mark> mới có thể chỉnh sửa thông tin.
                </li>
              </ul>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
