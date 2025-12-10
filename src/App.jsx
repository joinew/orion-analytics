import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import koKR from 'antd/locale/ko_KR';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/dashboard/Dashboard';
import ProductionMetrics from './pages/production-metrics/ProductionMetrics';
import ProductPerformance from './pages/product-performance/ProductPerformance';
import DefectAnalysis from './pages/defect-analysis/DefectAnalysis';
import UtilizationAnalysis from './pages/utilization-analysis/UtilizationAnalysis';
import BreakdownAnalysis from './pages/breakdown-analysis/BreakdownAnalysis';
import './App.css';

function App() {
  return (
    <ConfigProvider locale={koKR}>
      <Router>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="production-metrics" element={<ProductionMetrics />} />
            <Route path="product-performance" element={<ProductPerformance />} />
            <Route path="defect-analysis" element={<DefectAnalysis />} />
            <Route path="utilization-analysis" element={<UtilizationAnalysis />} />
            <Route path="breakdown-analysis" element={<BreakdownAnalysis />} />
          </Route>
        </Routes>
      </Router>
    </ConfigProvider>
  );
}

export default App;
