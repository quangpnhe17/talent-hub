import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useState } from 'react';
import { Form, Input, Button, Alert } from 'antd';
import { LockOutlined, MailOutlined } from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/AuthContext';
import { useI18n } from '@/shared/i18n/I18nContext';
import AppLogo from '@/shared/components/AppLogo';
import './login-page.css';

export default function LoginPage() {
  const { message } = useWorkspaceFeedback();
  const { user, login, changePassword } = useAuth();
  const { t, tError } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/';

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loginForm] = Form.useForm();
  const [pwdForm] = Form.useForm();

  const mustChange = Boolean(user?.mustChangePassword);

  const handleLogin = async (values: { email: string; password: string }) => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const loggedIn = await login(values.email, values.password);
      if (!loggedIn.mustChangePassword) {
        navigate(from === '/login' ? '/' : from, { replace: true });
      }
    } catch (err) {
      setErrorMsg(tError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForcedPasswordChange = async (values: { oldPassword: string; newPassword: string }) => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await changePassword(values.oldPassword, values.newPassword);
      message.success(t('AUTH.PASSWORD_CHANGED'));
      navigate('/', { replace: true });
    } catch (err) {
      setErrorMsg(tError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="pc-login">
      <div className="pc-login-shell">
        <section className="pc-login-brand" aria-label="Thương hiệu PeopleCore">
          <AppLogo variant="login" />
        </section>

        <section className="pc-login-card">
          <h1>{mustChange ? 'Đổi mật khẩu' : 'Đăng nhập'}</h1>
          {mustChange && (
            <p className="pc-login-subtitle">Cập nhật mật khẩu mới trước khi tiếp tục sử dụng hệ thống.</p>
          )}

          {errorMsg && (
            <Alert type="error" showIcon message={errorMsg} style={{ marginBottom: 18 }} />
          )}

          {!mustChange ? (
            <Form form={loginForm} layout="vertical" onFinish={handleLogin} requiredMark={false}>
              <Form.Item
                name="email"
                label="Email công việc"
                rules={[
                  { required: true, message: 'Vui lòng nhập email.' },
                  { type: 'email', message: 'Email không đúng định dạng.' },
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder="Nhập email công việc"
                  autoComplete="username"
                />
              </Form.Item>
              <Form.Item
                name="password"
                label="Mật khẩu"
                rules={[{ required: true, message: 'Vui lòng nhập mật khẩu.' }]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Nhập mật khẩu"
                  autoComplete="current-password"
                />
              </Form.Item>
              <Button type="primary" htmlType="submit" block loading={submitting} className="pc-login-submit">
                Đăng nhập
              </Button>
            </Form>
          ) : (
            <Form form={pwdForm} layout="vertical" onFinish={handleForcedPasswordChange} requiredMark={false}>
              <Form.Item
                name="oldPassword"
                label="Mật khẩu tạm thời hiện tại"
                rules={[{ required: true, message: 'Vui lòng nhập mật khẩu hiện tại.' }]}
              >
                <Input.Password prefix={<LockOutlined />} placeholder="Nhập mật khẩu hiện tại" />
              </Form.Item>
              <Form.Item
                name="newPassword"
                label="Mật khẩu mới (tối thiểu 12 ký tự)"
                rules={[
                  { required: true, message: 'Vui lòng nhập mật khẩu mới.' },
                  { min: 12, max: 128, message: 'Mật khẩu phải từ 12 đến 128 ký tự.' },
                ]}
              >
                <Input.Password prefix={<LockOutlined />} placeholder="Nhập mật khẩu mới" />
              </Form.Item>
              <Button type="primary" htmlType="submit" block loading={submitting} className="pc-login-submit">
                Đổi mật khẩu &amp; Tiếp tục
              </Button>
            </Form>
          )}
        </section>
      </div>
    </main>
  );
}
