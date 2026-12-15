import { AutoComplete, Col, Form, Row, Select } from 'antd';
import type { NamePath } from 'antd/es/form/interface';
import type { CompetencyType } from '@/shared/types/api';
import {
  COMPETENCY_SUGGESTIONS,
  COMPETENCY_TYPE_META,
  COMPETENCY_TYPE_OPTIONS,
  PROFICIENCY_META,
  PROFICIENCY_OPTIONS,
} from '@/shared/utils/competency';

/**
 * Các trường năng lực cho mục tiêu / hạng mục IDP.
 * `prefix` dùng cho Form.List (VD: [name] → [name, 'competency']).
 */
export default function CompetencyFields({ prefix = [] }: { prefix?: (string | number)[] }) {
  const p = (field: string): NamePath => [...prefix, field];
  const form = Form.useFormInstance();
  const type = (Form.useWatch(p('competencyType'), form) as CompetencyType | undefined) ?? 'Technology';

  return (
    <>
      <Row gutter={12}>
        <Col span={10}>
          <Form.Item
            name={p('competencyType')}
            label="Loại năng lực"
            extra={COMPETENCY_TYPE_META[type]?.hint}
            rules={[{ required: true, message: 'Chọn loại năng lực.' }]}
          >
            <Select options={COMPETENCY_TYPE_OPTIONS} />
          </Form.Item>
        </Col>
        <Col span={14}>
          <Form.Item
            name={p('competency')}
            label="Năng lực cần phát triển"
            rules={[
              { required: true, whitespace: true, message: 'Nêu năng lực: nghiệp vụ, framework/công cụ hoặc mảng quản lý.' },
              { max: 150 },
            ]}
          >
            <AutoComplete
              options={(COMPETENCY_SUGGESTIONS[type] ?? []).map((v) => ({ value: v }))}
              filterOption={(input, option) => (option?.value ?? '').toLowerCase().includes(input.toLowerCase())}
              placeholder="Chọn gợi ý hoặc tự nhập"
            />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={12}>
        <Col span={12}>
          <Form.Item name={p('currentLevel')} label="Mức hiện tại" rules={[{ required: true }]}>
            <Select options={PROFICIENCY_OPTIONS} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name={p('targetLevel')}
            label="Mức mục tiêu"
            dependencies={[p('currentLevel')]}
            rules={[
              { required: true },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const cur = getFieldValue(p('currentLevel'));
                  if (!value || !cur) return Promise.resolve();
                  return PROFICIENCY_META[value as keyof typeof PROFICIENCY_META].rank >
                    PROFICIENCY_META[cur as keyof typeof PROFICIENCY_META].rank
                    ? Promise.resolve()
                    : Promise.reject(new Error('Mức mục tiêu phải cao hơn mức hiện tại.'));
                },
              }),
            ]}
          >
            <Select options={PROFICIENCY_OPTIONS} />
          </Form.Item>
        </Col>
      </Row>
    </>
  );
}

export const COMPETENCY_FIELD_DEFAULTS = {
  competencyType: 'Technology' as CompetencyType,
  currentLevel: 'Developing',
  targetLevel: 'Proficient',
};
