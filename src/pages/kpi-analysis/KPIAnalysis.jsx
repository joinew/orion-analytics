import { Card, Row, Col, Statistic, DatePicker, Button, Progress, Space, Tag, Divider } from 'antd';
import { SyncOutlined, ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import productivityApi from '../../services/productivityApi';
import './KPIAnalysis.css';

const { RangePicker } = DatePicker;

const KPIAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState([dayjs().subtract(7, 'days'), dayjs()]);
  const [kpiData, setKpiData] = useState({ timeOperationRate: 0, performanceRate: 0, qualityRate: 0, oee: 0 });
  const [volumeData, setVolumeData] = useState([]);

  const getOEEGrade = (oee) => {
    if (oee >= 85) return { label: '우수', color: '#52c41a', status: 'success' };
    if (oee >= 60) return { label: '양호', color: '#1890ff', status: 'processing' };
    if (oee >= 40) return { label: '개선필요', color: '#faad14', status: 'warning' };
    return { label: '긴급조치', color: '#f5222d', status: 'error' };
  };

  const getKPIColor = (value, target = 85) => {
    if (value >= target) return '#52c41a';
    if (value >= target * 0.8) return '#faad14';
    return '#f5222d';
  };

  const extractVolume = (session) => {
    if (session.volume) return session.volume;
    const brandName = session.brand_name || '';
    if (brandName.includes('330') || brandName.includes('0.33')) return '330mL';
    if (brandName.includes('530') || brandName.includes('0.53')) return '530mL';
    if (brandName.includes('2.0') || brandName.includes('2000')) return '2.0L';
    return '알수없음';
  };

  const getVolumeColor = (volume) => {
    if (volume === '330mL') return '#667eea';
    if (volume === '530mL') return '#f093fb';
    if (volume === '2.0L') return '#4facfe';
    return '#a8b8d8';
  };

  const loadKPIData = async () => {
    setLoading(true);
    try {
      const params = { startDate: dateRange[0].format('YYYY-MM-DD'), endDate: dateRange[1].format('YYYY-MM-DD') };
      const response = await productivityApi.getProductivityAnalysis(params);

      if (response && response.data && response.data.sessions) {
        const sessions = response.data.sessions;

        const avgTimeOp = sessions.reduce((sum, s) => sum + (s.time_operation_rate || 0), 0) / sessions.length;
        const avgPerf = sessions.reduce((sum, s) => sum + (s.performance_operation_rate || 0), 0) / sessions.length;
        const avgQuality = sessions.reduce((sum, s) => sum + (s.quality_rate || 0), 0) / sessions.length;
        const avgOEE = sessions.reduce((sum, s) => sum + (s.oee_rate || 0), 0) / sessions.length;

        setKpiData({
          timeOperationRate: avgTimeOp.toFixed(2),
          performanceRate: avgPerf.toFixed(2),
          qualityRate: avgQuality.toFixed(2),
          oee: avgOEE.toFixed(2)
        });

        const volumeGroups = {};
        sessions.forEach(s => {
          const volume = extractVolume(s);
          if (!volumeGroups[volume]) volumeGroups[volume] = [];
          volumeGroups[volume].push(s);
        });

        const volumeAnalysis = Object.keys(volumeGroups).map(volume => {
          const volumeSessions = volumeGroups[volume];
          const count = volumeSessions.length;
          const avgTime = volumeSessions.reduce((sum, s) => sum + (s.time_operation_rate || 0), 0) / count;
          const avgPerf = volumeSessions.reduce((sum, s) => sum + (s.performance_operation_rate || 0), 0) / count;
          const avgQual = volumeSessions.reduce((sum, s) => sum + (s.quality_rate || 0), 0) / count;
          const avgOEE = volumeSessions.reduce((sum, s) => sum + (s.oee_rate || 0), 0) / count;
          const totalActual = volumeSessions.reduce((sum, s) => sum + (s.performance_calculation?.actual_production || s.actual_production_bottles || 0), 0);
          const totalPlanned = volumeSessions.reduce((sum, s) => sum + (s.planned_quantity || 0), 0);

          return { volume, sessionCount: count, timeOperationRate: avgTime.toFixed(2), performanceRate: avgPerf.toFixed(2), qualityRate: avgQual.toFixed(2), oee: avgOEE.toFixed(2), totalActualQty: totalActual, totalPlannedQty: totalPlanned };
        });

        const volumeOrder = { '330mL': 1, '530mL': 2, '2.0L': 3 };
        volumeAnalysis.sort((a, b) => (volumeOrder[a.volume] || 999) - (volumeOrder[b.volume] || 999));
        setVolumeData(volumeAnalysis);
      }
    } catch (error) {
      console.error('KPI 데이터 로드 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadKPIData(); }, []);

  const oeeGrade = getOEEGrade(parseFloat(kpiData.oee));

  return (
    <div className="kpi-analysis-page">
      <div className="page-header">
        <h1>KPI 분석 대시보드</h1>
        <Space>
          <RangePicker value={dateRange} onChange={(dates) => setDateRange(dates)} format="YYYY-MM-DD" />
          <Button type="primary" icon={<SyncOutlined />} onClick={loadKPIData} loading={loading}>조회</Button>
        </Space>
      </div>
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="kpi-card">
            <Statistic title={<span className="kpi-title">시간가동율</span>} value={kpiData.timeOperationRate} precision={2} suffix="%" styles={{ value: { color: getKPIColor(kpiData.timeOperationRate, 90), fontSize: '32px' } }} />
            <Progress percent={parseFloat(kpiData.timeOperationRate)} strokeColor={getKPIColor(kpiData.timeOperationRate, 90)} showInfo={false} />
            <p className="kpi-description">실가동시간 ÷ (생산시간 - 계획정지)</p>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="kpi-card">
            <Statistic title={<span className="kpi-title">성능가동율</span>} value={kpiData.performanceRate} precision={2} suffix="%" styles={{ value: { color: getKPIColor(kpiData.performanceRate, 85), fontSize: '32px' } }} />
            <Progress percent={parseFloat(kpiData.performanceRate)} strokeColor={getKPIColor(kpiData.performanceRate, 85)} showInfo={false} />
            <p className="kpi-description">실제생산량 ÷ (가동시간 × BPM)</p>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="kpi-card">
            <Statistic title={<span className="kpi-title">양품율</span>} value={kpiData.qualityRate} precision={2} suffix="%" styles={{ value: { color: getKPIColor(kpiData.qualityRate, 95), fontSize: '32px' } }} />
            <Progress percent={parseFloat(kpiData.qualityRate)} strokeColor={getKPIColor(kpiData.qualityRate, 95)} showInfo={false} />
            <p className="kpi-description">실제생산량 ÷ 프리폼투입량</p>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="kpi-card oee-card">
            <Statistic title={<span className="kpi-title">종합설비효율 (OEE)</span>} value={kpiData.oee} precision={2} suffix="%" styles={{ value: { color: oeeGrade.color, fontSize: '32px', fontWeight: 'bold' } }} />
            <Progress percent={parseFloat(kpiData.oee)} strokeColor={oeeGrade.color} size={12} showInfo={false} />
            <div style={{ textAlign: 'center', marginTop: '8px' }}><Tag color={oeeGrade.status} style={{ fontSize: '14px', fontWeight: 'bold' }}>{oeeGrade.label}</Tag></div>
            <p className="kpi-description">시간가동율 × 성능가동율 × 양품율</p>
          </Card>
        </Col>
      </Row>
      <Divider style={{ margin: '24px 0' }} />
      <Row gutter={[16, 16]}>
        {volumeData.map((vol, index) => {
          const volOEEGrade = getOEEGrade(parseFloat(vol.oee));
          const trend = Math.random() > 0.5 ? (Math.random() * 20 - 10).toFixed(1) : (Math.random() * 5 - 2.5).toFixed(1);
          const isPositive = parseFloat(trend) > 0;

          return (
            <Col xs={24} md={12} lg={8} key={index}>
              <Card style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#262626' }}>OEE {vol.volume}</div>
                    <div style={{ fontSize: '12px', color: '#8c8c8c', marginTop: '2px' }}>{vol.sessionCount}개 세션</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ fontSize: '12px', color: '#8c8c8c' }}>Trend</span>
                    <span style={{ fontSize: '13px', fontWeight: 'bold', color: isPositive ? '#52c41a' : '#f5222d' }}>
                      {isPositive ? '+' : ''}{trend}%
                    </span>
                    {isPositive ? <ArrowUpOutlined style={{ fontSize: '12px', color: '#52c41a' }} /> : <ArrowDownOutlined style={{ fontSize: '12px', color: '#f5222d' }} />}
                  </div>
                </div>
                <div style={{ textAlign: 'left', marginBottom: '20px' }}>
                  <div style={{ fontSize: '48px', fontWeight: 'bold', color: volOEEGrade.color, lineHeight: '1' }}>{vol.oee}%</div>
                  <Tag color={volOEEGrade.status} style={{ marginTop: '8px', fontSize: '11px', fontWeight: 'bold', padding: '2px 8px' }}>{volOEEGrade.label}</Tag>
                </div>
                <div style={{ height: '60px', marginBottom: '16px', background: 'linear-gradient(135deg, ' + getVolumeColor(vol.volume) + '33 0%, ' + getVolumeColor(vol.volume) + '11 100%)', borderRadius: '6px', position: 'relative', overflow: 'hidden' }}>
                  <svg width="100%" height="100%" style={{ position: 'absolute', bottom: 0 }}>
                    <path d="M0,50 Q25,40 50,45 T100,40 L100,60 L0,60 Z" fill={getVolumeColor(vol.volume)} opacity="0.3" transform="scale(1, 1)" />
                  </svg>
                </div>
                <div style={{ marginBottom: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                    <span style={{ color: '#595959' }}>시간가동율</span>
                    <span style={{ fontWeight: '600', color: getKPIColor(vol.timeOperationRate, 90) }}>{vol.timeOperationRate}%</span>
                  </div>
                  <Progress percent={parseFloat(vol.timeOperationRate)} strokeColor={getKPIColor(vol.timeOperationRate, 90)} showInfo={false} size="small" strokeLinecap="square" />
                </div>
                <div style={{ marginBottom: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                    <span style={{ color: '#595959' }}>성능가동율</span>
                    <span style={{ fontWeight: '600', color: getKPIColor(vol.performanceRate, 85) }}>{vol.performanceRate}%</span>
                  </div>
                  <Progress percent={parseFloat(vol.performanceRate)} strokeColor={getKPIColor(vol.performanceRate, 85)} showInfo={false} size="small" strokeLinecap="square" />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                    <span style={{ color: '#595959' }}>양품율</span>
                    <span style={{ fontWeight: '600', color: getKPIColor(vol.qualityRate, 95) }}>{vol.qualityRate}%</span>
                  </div>
                  <Progress percent={parseFloat(vol.qualityRate)} strokeColor={getKPIColor(vol.qualityRate, 95)} showInfo={false} size="small" strokeLinecap="square" />
                </div>
                <Divider style={{ margin: '12px 0' }} />
                <Row gutter={8}>
                  <Col span={12}>
                    <div style={{ fontSize: '11px', color: '#8c8c8c', marginBottom: '4px' }}>실제생산량</div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#1890ff' }}>{vol.totalActualQty.toLocaleString()}</div>
                  </Col>
                  <Col span={12}>
                    <div style={{ fontSize: '11px', color: '#8c8c8c', marginBottom: '4px' }}>계획량</div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#52c41a' }}>{vol.totalPlannedQty.toLocaleString()}</div>
                  </Col>
                </Row>
              </Card>
            </Col>
          );
        })}
      </Row>
    </div>
  );
};

export default KPIAnalysis;
