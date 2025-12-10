import { Card, Row, Col, DatePicker, Button, Space, Spin } from 'antd';
import { SyncOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import {
  ComposedChart,
  LineChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import productivityApi from '../../services/productivityApi';
import downtimeApi from '../../services/downtimeApi';
import './Dashboard.css';

const { RangePicker } = DatePicker;

// Custom tooltip component
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        backgroundColor: 'white',
        padding: '12px',
        border: '1px solid #e8e8e8',
        borderRadius: '4px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
      }}>
        <p style={{ margin: '0 0 8px 0', fontWeight: 'bold' }}>{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ margin: '4px 0', color: entry.color }}>
            {entry.name}: {entry.value !== null ? `${entry.value.toFixed(2)}%` : 'N/A'}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  // 이번 달 1일 ~ 말일 계산
  const getThisMonthRange = () => {
    const today = dayjs();
    const startOfMonth = today.startOf('month'); // 이번 달 1일
    const endOfMonth = today.endOf('month'); // 이번 달 말일

    return [startOfMonth, endOfMonth];
  };

  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState(getThisMonthRange());
  const [oeeData, setOeeData] = useState([]);
  const [downtimeData, setDowntimeData] = useState([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const startDate = dateRange[0].format('YYYY-MM-DD');
      const endDate = dateRange[1].format('YYYY-MM-DD');

      console.log('🔍 조회 요청:', { startDate, endDate });

      const response = await productivityApi.getProductivityAnalysis({
        start_date: startDate,
        end_date: endDate
      });

      console.log('📦 API 응답:', response);

      // Group sessions by date and calculate daily averages
      const dailyData = {};

      const sessions = response?.data?.sessions || response?.sessions || [];

      if (!sessions || sessions.length === 0) {
        console.log('세션 데이터 없음');
        setOeeData([]);
        setLoading(false);
        return;
      }

      console.log('sessions 데이터:', sessions);

      sessions.forEach(session => {
        const date = dayjs(session.actual_start_time || session.production_date).format('MM/DD');

        if (!dailyData[date]) {
          dailyData[date] = {
            date,
            timeOperationRates: [],
            performanceOperationRates: [],
            qualityRates: [],
            oeeValues: []
          };
        }

        if (session.time_operation_rate !== null) {
          dailyData[date].timeOperationRates.push(parseFloat(session.time_operation_rate));
        }
        if (session.performance_operation_rate !== null) {
          dailyData[date].performanceOperationRates.push(parseFloat(session.performance_operation_rate));
        }
        if (session.quality_rate !== null) {
          dailyData[date].qualityRates.push(parseFloat(session.quality_rate));
        }
        if (session.oee_rate !== null || session.oee !== null) {
          dailyData[date].oeeValues.push(parseFloat(session.oee_rate || session.oee));
        }
      });

      // Calculate averages for each day
      const chartData = Object.values(dailyData).map(day => ({
        date: day.date,
        시간가동율: day.timeOperationRates.length > 0
          ? parseFloat((day.timeOperationRates.reduce((a, b) => a + b, 0) / day.timeOperationRates.length).toFixed(2))
          : null,
        성능가동율: day.performanceOperationRates.length > 0
          ? parseFloat((day.performanceOperationRates.reduce((a, b) => a + b, 0) / day.performanceOperationRates.length).toFixed(2))
          : null,
        양품율: day.qualityRates.length > 0
          ? parseFloat((day.qualityRates.reduce((a, b) => a + b, 0) / day.qualityRates.length).toFixed(2))
          : null,
        OEE: day.oeeValues.length > 0
          ? parseFloat((day.oeeValues.reduce((a, b) => a + b, 0) / day.oeeValues.length).toFixed(2))
          : null
      }));

      // Sort by date
      chartData.sort((a, b) => {
        const [monthA, dayA] = a.date.split('/').map(Number);
        const [monthB, dayB] = b.date.split('/').map(Number);
        if (monthA !== monthB) return monthA - monthB;
        return dayA - dayB;
      });

      console.log('차트 데이터:', chartData);
      setOeeData(chartData);

      // 정지시간 로스 분석 데이터 로드
      const downtimeResponse = await downtimeApi.getDowntimeLossAnalysis({
        start_date: startDate,
        end_date: endDate
      });

      console.log('📦 정지시간 API 응답:', downtimeResponse);

      const downtimeChartData = (downtimeResponse?.data?.dailyDowntime || []).map(item => ({
        date: dayjs(item.date).format('MM/DD'),
        가동시간: parseFloat(item.actual_operation_hours) || 0,
        계획정지: parseFloat(item.planned_downtime_hours) || 0,
        비계획정지: parseFloat(item.unplanned_downtime_hours) || 0,
        생산시간: parseFloat(item.total_production_hours) || 0
      }));

      console.log('정지시간 차트 데이터:', downtimeChartData);
      setDowntimeData(downtimeChartData);

    } catch (error) {
      console.error('데이터 로드 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1>생산 현황 대시보드</h1>
        <Space>
          <RangePicker
            value={dateRange}
            onChange={(dates) => setDateRange(dates)}
            format="YYYY-MM-DD"
          />
          <Button type="primary" icon={<SyncOutlined />} onClick={loadData} loading={loading}>
            조회
          </Button>
        </Space>
      </div>

      {/* 2x2 그리드 레이아웃 */}
      <Row gutter={[16, 16]} style={{ height: 'calc(100% - 60px)' }}>
        {/* 왼쪽 위: 설비종합효율 분석 */}
        <Col xs={24} lg={12} style={{ height: '50%' }}>
          <Card
            title="설비종합효율 분석 (OEE)"
            className="dashboard-section-card"
            styles={{ body: { height: 'calc(100% - 57px)', overflow: 'hidden', padding: '8px' } }}
          >
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <Spin size="large" />
              </div>
            ) : oeeData.length > 0 ? (
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={oeeData} margin={{ top: 5, right: 15, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} height={30} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} label={{ value: '(%)', position: 'insideLeft', offset: 10, fontSize: 11 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      verticalAlign="top"
                      height={28}
                      wrapperStyle={{ fontSize: '11px', paddingBottom: '5px' }}
                      iconSize={10}
                    />
                    <Bar dataKey="시간가동율" fill="#52c41a" name="시간가동율" barSize={8} />
                    <Bar dataKey="성능가동율" fill="#faad14" name="성능가동율" barSize={8} />
                    <Bar dataKey="양품율" fill="#1890ff" name="양품율" barSize={8} />
                    <Line
                      type="monotone"
                      dataKey="OEE"
                      stroke="#ff4d4f"
                      strokeWidth={3}
                      dot={{ r: 3, fill: '#ff4d4f' }}
                      name="OEE"
                      label={{
                        position: 'top',
                        offset: 8,
                        fontSize: 11,
                        fill: '#262626',
                        fontWeight: 'bold',
                        formatter: (value) => value ? `${value}%` : ''
                      }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <p>데이터가 없습니다. 날짜 범위를 선택하고 조회 버튼을 클릭하세요.</p>
              </div>
            )}
          </Card>
        </Col>

        {/* 오른쪽 위: 불량분석 */}
        <Col xs={24} lg={12} style={{ height: '50%' }}>
          <Card
            title="불량분석"
            className="dashboard-section-card"
            styles={{ body: { height: 'calc(100% - 57px)', overflow: 'auto' } }}
          >
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <p>불량분석 내용이 표시됩니다</p>
            </div>
          </Card>
        </Col>

        {/* 왼쪽 아래: 생산시간 로스분석 */}
        <Col xs={24} lg={12} style={{ height: '50%' }}>
          <Card
            title="생산시간 로스분석"
            className="dashboard-section-card"
            styles={{ body: { height: 'calc(100% - 57px)', overflow: 'hidden', padding: '8px' } }}
          >
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <Spin size="large" />
              </div>
            ) : downtimeData.length > 0 ? (
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={downtimeData} margin={{ top: 5, right: 15, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} height={30} />
                    <YAxis tick={{ fontSize: 11 }} label={{ value: '(시간)', position: 'insideLeft', offset: 10, fontSize: 11 }} />
                    <Tooltip />
                    <Legend
                      verticalAlign="top"
                      height={28}
                      wrapperStyle={{ fontSize: '11px', paddingBottom: '5px' }}
                      iconSize={10}
                    />
                    <Bar dataKey="가동시간" stackId="생산시간" fill="#52c41a" name="가동시간" barSize={10} />
                    <Bar dataKey="계획정지" stackId="생산시간" fill="#faad14" name="계획정지" barSize={10} />
                    <Bar dataKey="비계획정지" stackId="생산시간" fill="#ff4d4f" name="비계획정지" barSize={10} />
                    <Line
                      type="monotone"
                      dataKey="비계획정지"
                      stroke="#ff4d4f"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#ff4d4f' }}
                      name="비계획정지(추이)"
                      label={{
                        position: 'top',
                        offset: 8,
                        fontSize: 11,
                        fill: '#262626',
                        fontWeight: 'bold',
                        formatter: (value) => value ? `${value}h` : ''
                      }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <p>데이터가 없습니다. 날짜 범위를 선택하고 조회 버튼을 클릭하세요.</p>
              </div>
            )}
          </Card>
        </Col>

        {/* 오른쪽 아래: 정지시간/불량 원인파악 */}
        <Col xs={24} lg={12} style={{ height: '50%' }}>
          <Card
            title="정지시간/불량 원인파악"
            className="dashboard-section-card"
            styles={{ body: { height: 'calc(100% - 57px)', overflow: 'auto' } }}
          >
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <p>정지시간/불량 원인파악 내용이 표시됩니다</p>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
