import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useState } from 'react';
import { DatePicker, Form, Input, Modal, Select } from 'antd';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { apiRequest } from '@/shared/api/http';
import type { EmployeeDetailDto, EmployeeDto } from '@/shared/types/api';
import { GRADE_OPTIONS } from '@/shared/utils/labels';
import { useAuth } from '@/app/AuthContext';
import { useI18n } from '@/shared/i18n/I18nContext';
import HeadEmployeeDirectory, { type DirectoryRow } from './HeadEmployeeDirectory';

export default function EmployeesPage() {
  const { message, modal, handleApiFormError } = useWorkspaceFeedback();
  const { user } = useAuth();
  const { t } = useI18n();
  const isSysAdmin = Boolean(user?.capabilities.isSysAdmin);
  const qc = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EmployeeDto | null>(null);
  const [form] = Form.useForm();

  const saveMutation = useMutation({
    mutationFn: async (vals: {
      code: string;
      fullName: string;
      email: string;
      title: string;
      grade: string;
      joinedOn: dayjs.Dayjs;
      skills?: string[];
      languages?: string[];
      otherSkills?: string[];
      certificates?: string[];
    }) => {
      const payload = {
        code: vals.code,
        fullName: vals.fullName,
        email: vals.email,
        title: vals.title,
        grade: vals.grade,
        joinedOn: vals.joinedOn.format('YYYY-MM-DD'),
        skills: vals.skills ?? [],
        languages: vals.languages ?? [],
        otherSkills: vals.otherSkills ?? [],
        certificates: vals.certificates ?? [],
      };
      if (editing) {
        return apiRequest<EmployeeDto>(`/employees/${editing.id}`, {
          method: 'PATCH',
          body: payload,
          ifMatch: editing.rowVersion,
        });
      }
      return apiRequest<EmployeeDto>('/employees', {
        method: 'POST',
        body: payload,
      });
    },
    onSuccess: () => {
      message.success(t(editing ? 'MSG.EMPLOYEE_UPDATED' : 'MSG.EMPLOYEE_CREATED'));
      setModalOpen(false);
      setEditing(null);
      form.resetFields();
      qc.invalidateQueries({ queryKey: ['employees'] });
    },
    onError: (err) => handleApiFormError(err, form),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async ({ emp, action }: { emp: EmployeeDto; action: 'activate' | 'deactivate' }) =>
      apiRequest<EmployeeDto>(`/employees/${emp.id}/${action}`, {
        method: 'POST',
        body: { reason: action === 'deactivate' ? 'Ngừng hoạt động theo quản lý nhân sự' : 'Kích hoạt lại nhân sự' },
        ifMatch: emp.rowVersion,
      }),
    onSuccess: (_, vars) => {
      message.success(t(vars.action === 'deactivate' ? 'MSG.EMPLOYEE_DEACTIVATED' : 'MSG.EMPLOYEE_ACTIVATED'));
      qc.invalidateQueries({ queryKey: ['employees'] });
      qc.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (err) => handleApiFormError(err),
  });

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = async (row: DirectoryRow) => {
    try {
      const detail = await apiRequest<EmployeeDetailDto>(`/employees/${row.id}`);
      const emp = detail.employee;
      setEditing(emp);
      form.setFieldsValue({
        code: emp.code,
        fullName: emp.fullName,
        email: emp.email,
        title: emp.title,
        grade: emp.grade,
        joinedOn: dayjs(emp.joinedOn),
        skills: emp.skills ?? [],
        languages: emp.languages ?? [],
        otherSkills: emp.otherSkills ?? [],
        certificates: emp.certificates ?? [],
      });
      setModalOpen(true);
    } catch (err) {
      handleApiFormError(err);
    }
  };

  const confirmToggleStatus = async (row: DirectoryRow) => {
    try {
      const detail = await apiRequest<EmployeeDetailDto>(`/employees/${row.id}`);
      const emp = detail.employee;
      const isDeactivate = emp.status === 'Active';
      modal.confirm({
        title: isDeactivate ? `Vô hiệu hóa ${emp.fullName}?` : `Kích hoạt lại ${emp.fullName}?`,
        content: isDeactivate
          ? 'Thao tác này sẽ đóng các phân công hiện tại, hủy phân công tương lai và thu hồi phiên đăng nhập.'
          : 'Kích hoạt lại nhân sự sẽ không khôi phục các phân công cũ.',
        okText: isDeactivate ? 'Vô hiệu hóa' : 'Kích hoạt',
        okButtonProps: { danger: isDeactivate },
        cancelText: 'Hủy',
        onOk: () => toggleStatusMutation.mutateAsync({ emp, action: isDeactivate ? 'deactivate' : 'activate' }),
      });
    } catch (err) {
      handleApiFormError(err);
    }
  };

  return (
    <>
      <HeadEmployeeDirectory
        canManage={isSysAdmin}
        onCreate={openCreate}
        onEdit={openEdit}
        onToggleStatus={confirmToggleStatus}
      />

      <Modal
        title={editing ? `Cập nhật hồ sơ — ${editing.code}` : 'Thêm nhân sự mới'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saveMutation.isPending}
        okText={editing ? 'Lưu thay đổi' : 'Tạo nhân sự'}
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={(vals) => saveMutation.mutate(vals)}>
          <Form.Item
            name="code"
            label="Mã nhân viên"
            rules={[{ required: true, message: 'Vui lòng nhập mã nhân viên.' }]}
          >
            <Input disabled={Boolean(editing)} placeholder="VD: EMP045" />
          </Form.Item>
          <Form.Item
            name="fullName"
            label="Họ và tên"
            rules={[{ required: true, message: 'Vui lòng nhập họ tên.' }]}
          >
            <Input placeholder="Nguyễn Văn An" />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Vui lòng nhập email.' },
              { type: 'email', message: 'Email không hợp lệ.' },
            ]}
          >
            <Input placeholder="an@talenthub.test" />
          </Form.Item>
          <Form.Item
            name="title"
            label="Chức danh"
            rules={[{ required: true, message: 'Vui lòng nhập chức danh.' }]}
          >
            <Input placeholder="Software Engineer" />
          </Form.Item>
          <Form.Item
            name="grade"
            label="Cấp bậc"
            rules={[{ required: true, message: 'Vui lòng chọn cấp bậc.' }]}
          >
            <Select options={GRADE_OPTIONS} />
          </Form.Item>
          <Form.Item
            name="joinedOn"
            label="Ngày vào làm"
            rules={[{ required: true, message: 'Vui lòng chọn ngày vào làm.' }]}
          >
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="skills" label="Kỹ năng kỹ thuật (Technical)">
            <Select mode="tags" tokenSeparators={[',']} placeholder="Nhập và bấm Enter (VD: Java, Docker, AWS, Playwright...)" />
          </Form.Item>
          <Form.Item name="languages" label="Ngoại ngữ">
            <Select mode="tags" tokenSeparators={[',']} placeholder="VD: Tiếng Anh B2, Tiếng Nhật N3..." />
          </Form.Item>
          <Form.Item name="otherSkills" label="Kỹ năng khác (Other)">
            <Select mode="tags" tokenSeparators={[',']} placeholder="VD: Agile/Scrum, Quản trị rủi ro, Giao tiếp khách hàng..." />
          </Form.Item>
          <Form.Item name="certificates" label="Chứng chỉ (Certificate)">
            <Select mode="tags" tokenSeparators={[',']} placeholder="VD: AWS SAA, ISTQB Foundation, PSM I..." />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
