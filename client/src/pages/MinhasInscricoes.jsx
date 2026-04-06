import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import api from '../services/api';

export default function MinhasInscricoes() {
  const [inscricoes, setInscricoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const navigate = useNavigate();

  useEffect(() => {
    loadInscricoes();
  }, [page]);

  const loadInscricoes = async () => {
    setLoading(true);
    try {
      const res = await api.get('/inscricoes', { params: { page, limit: 10 } });
      setInscricoes(res.data.inscricoes);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error('Erro:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const formatCurrency = (value) => {
    if (!value) return 'N/A';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  if (loading) {
    return (
      <Layout title="Minhas Inscrições">
        <div className="loader-container"><div className="loader"></div></div>
      </Layout>
    );
  }

  return (
    <Layout title="Minhas Inscrições">
      <div className="flex-between mb-xl" style={{ flexWrap: 'wrap', gap: 'var(--space-md)' }}>
        <p style={{ color: 'var(--text-secondary)' }}>
          {pagination.total} inscrição(ões) encontrada(s)
        </p>
        <button className="btn btn-primary" onClick={() => navigate('/nova-inscricao')}>
          📝 Nova Inscrição
        </button>
      </div>

      {inscricoes.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>Nenhuma inscrição</h3>
            <p>Você ainda não criou nenhuma inscrição. Clique no botão acima para começar.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Nome Completo</th>
                    <th>CPF</th>
                    <th>Cidade</th>
                    <th>Renda</th>
                    <th>Status</th>
                    <th>Data</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {inscricoes.map(insc => (
                    <tr key={insc.id}>
                      <td>{insc.id}</td>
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
                      <td>
                        <div className="table-actions">
                          <button 
                            className="btn btn-ghost btn-sm"
                            onClick={() => navigate(`/inscricao/${insc.id}`)}
                          >
                            👁️ Ver
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button 
                className="pagination-btn" 
                onClick={() => setPage(p => p - 1)} 
                disabled={page <= 1}
              >
                ←
              </button>
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(p => (
                <button 
                  key={p} 
                  className={`pagination-btn ${p === page ? 'active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button 
                className="pagination-btn" 
                onClick={() => setPage(p => p + 1)} 
                disabled={page >= pagination.totalPages}
              >
                →
              </button>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
