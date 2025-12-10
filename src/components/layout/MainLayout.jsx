import { Layout, Menu, Dropdown, Avatar } from 'antd';
import { UserOutlined, LogoutOutlined, DashboardOutlined, BarChartOutlined, LineChartOutlined, AlertOutlined, ToolOutlined, FileTextOutlined } from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import './MainLayout.css';

const { Header, Content } = Layout;

const MainLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, loading } = useAuth();

  if (loading) {
    return null;
  }

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: '대시보드'
    },
    {
      key: '/production-metrics',
      icon: <BarChartOutlined />,
      label: '생산지표 분석'
    },
    {
      key: '/product-performance',
      icon: <FileTextOutlined />,
      label: '제품생산 실적'
    },
    {
      key: '/defect-analysis',
      icon: <AlertOutlined />,
      label: '불량내역 분석'
    },
    {
      key: '/utilization-analysis',
      icon: <LineChartOutlined />,
      label: '가동율 분석'
    },
    {
      key: '/breakdown-analysis',
      icon: <ToolOutlined />,
      label: '고장정지 분석'
    }
  ];

  const userMenuItems = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '로그아웃',
      onClick: logout
    }
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        background: '#001529',
        padding: '0 24px',
        position: 'sticky',
        top: 0,
        zIndex: 1000
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flex: 1 }}>
          <div style={{ 
            color: 'white', 
            fontSize: '20px', 
            fontWeight: 'bold',
            whiteSpace: 'nowrap'
          }}>
            OrionMES Analytics
          </div>
          <Menu
            theme="dark"
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
            style={{ 
              flex: 1, 
              minWidth: 0,
              background: 'transparent',
              border: 'none'
            }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <a 
            href="http://localhost:3006" 
            style={{ color: '#fff', textDecoration: 'none', whiteSpace: 'nowrap' }}
          >
            메인 시스템으로 이동
          </a>
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Avatar icon={<UserOutlined />} />
              <span style={{ color: 'white' }}>{user?.name || 'User'}</span>
            </div>
          </Dropdown>
        </div>
      </Header>
      <Layout>
        <Content style={{ padding: '24px', height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
          <div
            style={{
              padding: 24,
              height: '100%',
              background: '#fff',
              borderRadius: '8px',
              overflow: 'auto'
            }}
          >
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
