import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

export default function AdminInscricoes() {
  const [inscricoes, setInscricoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [filters, setFilters] = useState({ busca: '', status: '', cidade: '' });
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadInscricoes();
  }, [page]);

  const loadInscricoes = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (filters.busca) params.busca = filters.busca;
      if (filters.status) params.status = filters.status;
      if (filters.cidade) params.cidade = filters.cidade;
      
      const res = await api.get('/inscricoes', { params });
      setInscricoes(res.data.inscricoes);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error('Erro:', err);
      toast.error('Erro ao carregar inscrições.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    loadInscricoes();
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.patch(`/inscricoes/${id}/status`, { status: newStatus });
      toast.success(`Inscrição ${newStatus} com sucesso!`);
      loadInscricoes();
    } catch (err) {
      toast.error('Erro ao atualizar status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir esta inscrição?')) return;
    try {
      await api.delete(`/inscricoes/${id}`);
      toast.success('Inscrição excluída.');
      loadInscricoes();
    } catch (err) {
      toast.error('Erro ao excluir inscrição.');
    }
  };

  const formatDate = (date) => new Date(date).toLocaleDateString('pt-BR');
  const formatCurrency = (value) => {
    if (!value) return 'N/A';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <Layout title="Gerenciar Inscrições">
      {/* Filters */}
      <form onSubmit={handleSearch}>
        <div className="filters-bar">
          <div className="form-group" style={{ flex: 2 }}>
            <label className="form-label">Buscar</label>
            <div className="search-input-wrapper">
              <span className="search-icon">🔍</span>
              <input 
                className="form-input" 
                placeholder="Buscar por nome ou CPF..." 
                value={filters.busca} 
                onChange={(e) => setFilters(f => ({ ...f, busca: e.target.value }))}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select 
              className="form-select" 
              value={filters.status} 
              onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))}
            >
              <option value="">Todos</option>
              <option value="pendente">Pendente</option>
              <option value="aprovada">Aprovada</option>
              <option value="rejeitada">Rejeitada</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Cidade</label>
            <input 
              className="form-input" 
              placeholder="Filtrar cidade..." 
              value={filters.cidade} 
              onChange={(e) => setFilters(f => ({ ...f, cidade: e.target.value }))}
            />
          </div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" style={{ height: '46px' }}>
              Filtrar
            </button>
          </div>
        </div>
      </form>

      <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
        {pagination.total} inscrição(ões) encontrada(s)
      </p>

      {loading ? (
        <div className="loader-container"><div className="loader"></div></div>
      ) : inscricoes.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>Nenhuma inscrição encontrada</h3>
            <p>Ajuste os filtros para encontrar inscrições.</p>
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
                    <th>Nome</th>
                    <th>CPF</th>
                    <th>Cidade</th>
                    <th>Renda</th>
                    <th>Família</th>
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
                      <td>{insc.membros_familia || '—'}</td>
                      <td>
                        <span className={`badge badge-${insc.status}`}>
                          <span className="badge-dot"></span>
                          {insc.status}
                        </span>
                      </td>
                      <td>{formatDate(insc.created_at)}</td>
                      <td>
                        <div className="table-actions">
                          <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/inscricao/${insc.id}`)}>
                            👁️
                          </button>
                          {insc.status === 'pendente' && (
                            <>
                              <button className="btn btn-accent btn-sm" onClick={() => handleStatusChange(insc.id, 'aprovada')}>
                                ✓
                              </button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleStatusChange(insc.id, 'rejeitada')}>
                                ✕
                              </button>
                            </>
                          )}
                          <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(insc.id)} style={{ color: 'var(--danger-400)' }}>
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button className="pagination-btn" onClick={() => setPage(p => p - 1)} disabled={page <= 1}>←</button>
              {Array.from({ length: Math.min(pagination.totalPages, 7) }, (_, i) => i + 1).map(p => (
                <button key={p} className={`pagination-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
              ))}
              <button className="pagination-btn" onClick={() => setPage(p => p + 1)} disabled={page >= pagination.totalPages}>→</button>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
