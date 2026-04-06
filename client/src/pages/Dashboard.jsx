import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, pendentes: 0, aprovadas: 0, rejeitadas: 0 });
  const [recentInscricoes, setRecentInscricoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Carregar inscrições recentes
      const inscRes = await api.get('/inscricoes', { params: { limit: 5 } });
      setRecentInscricoes(inscRes.data.inscricoes);

      // Carregar stats (apenas admin)
      if (isAdmin) {
        const statsRes = await api.get('/inscricoes/stats');
        setStats(statsRes.data);
      } else {
        // Para usuários normais, calcular stats das próprias inscrições
        const allRes = await api.get('/inscricoes', { params: { limit: 1000 } });
        const all = allRes.data.inscricoes;
        setStats({
          total: all.length,
          pendentes: all.filter(i => i.status === 'pendente').length,
          aprovadas: all.filter(i => i.status === 'aprovada').length,
          rejeitadas: all.filter(i => i.status === 'rejeitada').length
        });
      }
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatCurrency = (value) => {
    if (!value) return 'N/A';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  if (loading) {
    return (
      <Layout title="Dashboard">
        <div className="loader-container">
          <div className="loader"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Dashboard">
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon">📊</div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total de Inscrições</div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-icon">⏳</div>
          <div className="stat-value">{stats.pendentes}</div>
          <div className="stat-label">Pendentes</div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon">✓</div>
          <div className="stat-value">{stats.aprovadas}</div>
          <div className="stat-label">Aprovadas</div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon">✕</div>
          <div className="stat-value">{stats.rejeitadas}</div>
          <div className="stat-label">Rejeitadas</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card mb-xl">
        <div className="card-header">
          <h3 className="card-title">Ações Rápidas</h3>
        </div>
        <div className="flex gap-md" style={{ flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => navigate('/nova-inscricao')}>
            📝 Nova Inscrição
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/minhas-inscricoes')}>
            📋 Ver Inscrições
          </button>
          {isAdmin && (
            <button className="btn btn-accent" onClick={() => navigate('/admin/inscricoes')}>
              ⚙️ Gerenciar
            </button>
          )}
        </div>
      </div>

      {/* Recent Inscriptions */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Inscrições Recentes</h3>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/minhas-inscricoes')}>
            Ver todas →
          </button>
        </div>
        {recentInscricoes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>Nenhuma inscrição encontrada</h3>
            <p>Comece criando uma nova inscrição para o programa social.</p>
            <button className="btn btn-primary" onClick={() => navigate('/nova-inscricao')}>
              Criar Inscrição
            </button>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CPF</th>
                  <th>Cidade</th>
                  <th>Renda</th>
                  <th>Status</th>
                  <th>Data</th>
                </tr>
              </thead>
              <tbody>
                {recentInscricoes.map(insc => (
                  <tr 
                    key={insc.id} 
                    onClick={() => navigate(`/inscricao/${insc.id}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                      {insc.nome_completo}
                    </td>
                    <td>{insc.cpf}</td>
                    <td>{insc.cidade || '—'}</td>
                    <td>{formatCurrency(insc.renda_familiar)}</td>
                    <td>
                      <span className={`badge badge-${insc.status}`}>
                        <span className="badge-dot"></span>
                        {insc.status}
                      </span>
                    </td>
                    <td>{formatDate(insc.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
