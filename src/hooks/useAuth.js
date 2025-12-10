import { useEffect, useState } from 'react';

export const useAuth = () => {
  const [user, setUser] = useState({
    id: 1,
    username: 'dev',
    name: '개발자',
    role: 'admin'
  });
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [loading, setLoading] = useState(false);

  // 개발 모드: 인증 체크 비활성화
  useEffect(() => {
    // 실제 인증은 주석 처리
    /*
    const checkAuth = () => {
      const token = localStorage.getItem('authToken');
      const userInfo = localStorage.getItem('currentUser');

      if (!token) {
        const redirectUrl = encodeURIComponent(window.location.href);
        window.location.href = `http://localhost:3006/login.html?redirect=${redirectUrl}`;
        return;
      }

      try {
        const parsedUser = JSON.parse(userInfo);
        setUser(parsedUser);
        setIsAuthenticated(true);
        setLoading(false);
      } catch (error) {
        console.error('Failed to parse user info:', error);
        const redirectUrl = encodeURIComponent(window.location.href);
        window.location.href = `http://localhost:3006/login.html?redirect=${redirectUrl}`;
      }
    };

    checkAuth();
    */
  }, []);

  const logout = () => {
    console.log('로그아웃 (개발 모드에서는 실제 동작 안 함)');
    // localStorage.removeItem('authToken');
    // localStorage.removeItem('currentUser');
    // window.location.href = 'http://localhost:3006/login.html';
  };

  return { user, isAuthenticated, loading, logout };
};

export default useAuth;
