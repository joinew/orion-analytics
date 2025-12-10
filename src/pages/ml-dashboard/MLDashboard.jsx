import { Card, Spin } from 'antd';
import { useState } from 'react';

const MLDashboard = () => {
  const [loading, setLoading] = useState(false);

  return (
    <div>
      <h1>ML 대시보드</h1>
      <p>머신러닝 기반 제품별, 용량별 정지시간 패턴 분석 페이지입니다.</p>
      
      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
        </div>
      ) : (
        <Card style={{ marginTop: '24px' }}>
          <p>ML 대시보드 페이지가 개발 중입니다.</p>
          <p>이 페이지에서는 다음과 같은 기능을 제공할 예정입니다:</p>
          <ul>
            <li>제품별 정지시간 상관관계 분석 (5대 브랜드)</li>
            <li>용량별 주간 추세 분석 (330mL, 530mL, 2.0L)</li>
            <li>제품-정지시간 교차 분석 차트</li>
            <li>ML 기반 이상 패턴 감지 및 인사이트</li>
          </ul>
        </Card>
      )}
    </div>
  );
};

export default MLDashboard;
