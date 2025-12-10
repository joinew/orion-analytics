import { Card, Spin } from 'antd';
import { useState } from 'react';

const DowntimeAnalysis = () => {
  const [loading, setLoading] = useState(false);

  return (
    <div>
      <h1>정지시간 분석</h1>
      <p>장비별, 시간대별 다운타임 분석 페이지입니다.</p>
      
      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
        </div>
      ) : (
        <Card style={{ marginTop: '24px' }}>
          <p>정지시간 분석 페이지가 개발 중입니다.</p>
          <p>이 페이지에서는 다음과 같은 기능을 제공할 예정입니다:</p>
          <ul>
            <li>날짜별, 장비별 정지시간 현황</li>
            <li>정지 카테고리별 (고장/계획/품질/기타) 통계</li>
            <li>정지시간 추세 분석 차트</li>
            <li>주요 정지 사유 Top 10</li>
          </ul>
        </Card>
      )}
    </div>
  );
};

export default DowntimeAnalysis;
