import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Layout({ children, title }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const closeSidebar = () => setSidebarOpen(false);

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  };

  return (
    <div className="app-layout">
      {/* Sidebar Overlay (mobile) */}
      <div 
        className={`sidebar-overlay ${sidebarOpen ? 'show' : ''}`} 
        onClick={closeSidebar}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">🏛️</div>
          <span className="sidebar-brand">CadSocial</span>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section">
            <div className="sidebar-section-title">Menu</div>
            <NavLink 
              to="/dashboard" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <span className="link-icon">📊</span>
              Dashboard
            </NavLink>
            <NavLink 
              to="/nova-inscricao" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <span className="link-icon">📝</span>
              Nova Inscrição
            </NavLink>
            <NavLink 
              to="/minhas-inscricoes" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <span className="link-icon">📋</span>
              Minhas Inscrições
            </NavLink>
          </div>

          {isAdmin && (
            <div className="sidebar-section">
              <div className="sidebar-section-title">Administração</div>
              <NavLink 
                to="/admin/inscricoes" 
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={closeSidebar}
              >
                <span className="link-icon">⚙️</span>
                Gerenciar Inscrições
              </NavLink>
            </div>
          )}
        </nav>

        <div className="sidebar-user">
          <div className="sidebar-user-avatar">
            {getInitials(user?.nome_completo)}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.nome_completo}</div>
            <div className="sidebar-user-role">
              {user?.role === 'admin' ? 'Administrador' : 'Usuário'}
            </div>
          </div>
          <button 
            className="btn btn-icon btn-ghost" 
            onClick={handleLogout} 
            title="Sair"
            style={{ flexShrink: 0 }}
          >
            🚪
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="main-header">
          <div className="main-header-left">
            <button 
              className="menu-toggle" 
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              ☰
            </button>
            <h1 className="page-title">{title}</h1>
          </div>
        </header>
        <div className="main-body">
          {children}
        </div>
      </main>
    </div>
  );
}
