import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { pdf } from '@react-pdf/renderer';
import Layout from '../components/layout/Layout';
import InscricaoPDF from '../pdf/InscricaoPDF';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

export default function InscricaoDetalhe() {
  const { id } = useParams();
  const [inscricao, setInscricao] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(false);
  const { isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadInscricao();
  }, [id]);

  const loadInscricao = async () => {
    try {
      const res = await api.get(`/inscricoes/${id}`);
      setInscricao(res.data.inscricao);
    } catch (err) {
      toast.error('Inscrição não encontrada.');
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await api.patch(`/inscricoes/${id}/status`, { status: newStatus });
      toast.success(`Inscrição ${newStatus} com sucesso!`);
      loadInscricao();
    } catch (err) {
      toast.error('Erro ao atualizar status.');
    }
  };

  const handleGeneratePDF = async () => {
    setPdfLoading(true);
    try {
      const blob = await pdf(<InscricaoPDF inscricao={inscricao} />).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `inscricao_${inscricao.id}_${inscricao.cpf?.replace(/\D/g, '')}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('PDF gerado com sucesso!');
    } catch (err) {
      console.error('Erro ao gerar PDF:', err);
      toast.error('Erro ao gerar PDF.');
    } finally {
      setPdfLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const formatCurrency = (value) => {
    if (!value) return 'N/A';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  if (loading) {
    return (
      <Layout title="Detalhes da Inscrição">
        <div className="loader-container"><div className="loader"></div></div>
      </Layout>
    );
  }

  if (!inscricao) return null;

  return (
    <Layout title="Detalhes da Inscrição">
      {/* Header */}
      <div className="detail-header">
        <div className="detail-header-left">
          <button className="btn btn-ghost" onClick={() => navigate(-1)}>
            ← Voltar
          </button>
          <div>
            <h2 style={{ fontSize: 'var(--font-size-2xl)' }}>{inscricao.nome_completo}</h2>
            <div className="flex gap-md" style={{ marginTop: 'var(--space-sm)' }}>
              <span className={`badge badge-${inscricao.status}`}>
                <span className="badge-dot"></span>
                {inscricao.status}
              </span>
              <span style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)' }}>
                Inscrição #{inscricao.id} • {formatDate(inscricao.created_at)}
              </span>
            </div>
          </div>
        </div>
        <div className="detail-actions">
          <button 
            className="btn btn-primary" 
            onClick={handleGeneratePDF}
            disabled={pdfLoading}
          >
            {pdfLoading ? '⏳ Gerando...' : '📄 Gerar PDF'}
          </button>
          {isAdmin && inscricao.status === 'pendente' && (
            <>
              <button className="btn btn-accent" onClick={() => handleStatusChange('aprovada')}>
                ✓ Aprovar
              </button>
              <button className="btn btn-danger" onClick={() => handleStatusChange('rejeitada')}>
                ✕ Rejeitar
              </button>
            </>
          )}
        </div>
      </div>

      {/* Dados Pessoais */}
      <div className="card mb-xl">
        <div className="detail-section">
          <div className="detail-section-title">👤 Dados Pessoais</div>
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">Nome Completo</div>
              <div className="detail-value">{inscricao.nome_completo}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">CPF</div>
              <div className="detail-value">{inscricao.cpf}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">RG</div>
              <div className="detail-value">{inscricao.rg || '—'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Data de Nascimento</div>
              <div className="detail-value">{formatDate(inscricao.data_nascimento)}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Gênero</div>
              <div className="detail-value">{inscricao.genero}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Estado Civil</div>
              <div className="detail-value">{inscricao.estado_civil || '—'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Telefone</div>
              <div className="detail-value">{inscricao.telefone || '—'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Endereço */}
      <div className="card mb-xl">
        <div className="detail-section">
          <div className="detail-section-title">📍 Endereço</div>
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">CEP</div>
              <div className="detail-value">{inscricao.cep || '—'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Logradouro</div>
              <div className="detail-value">
                {inscricao.logradouro ? `${inscricao.logradouro}, ${inscricao.numero || 'S/N'}` : '—'}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Complemento</div>
              <div className="detail-value">{inscricao.complemento || '—'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Bairro</div>
              <div className="detail-value">{inscricao.bairro || '—'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Cidade</div>
              <div className="detail-value">
                {inscricao.cidade ? `${inscricao.cidade} - ${inscricao.estado}` : '—'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dados Socioeconômicos */}
      <div className="card mb-xl">
        <div className="detail-section">
          <div className="detail-section-title">💰 Dados Socioeconômicos</div>
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">Renda Familiar</div>
              <div className="detail-value">{formatCurrency(inscricao.renda_familiar)}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Despesas Mensais</div>
              <div className="detail-value">{formatCurrency(inscricao.despesas_mensais)}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Membros da Família</div>
              <div className="detail-value">{inscricao.membros_familia || '—'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Escolaridade</div>
              <div className="detail-value">{inscricao.escolaridade || '—'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Situação de Emprego</div>
              <div className="detail-value">{inscricao.situacao_emprego || '—'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Tipo de Moradia</div>
              <div className="detail-value">{inscricao.moradia_tipo || '—'}</div>
            </div>
          </div>
        </div>

        {inscricao.beneficios_recebidos && (
          <div className="detail-section">
            <div className="detail-section-title">📄 Benefícios Recebidos</div>
            <p style={{ color: 'var(--text-secondary)', padding: 'var(--space-md)', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)' }}>
              {inscricao.beneficios_recebidos}
            </p>
          </div>
        )}

        {inscricao.observacoes && (
          <div className="detail-section">
            <div className="detail-section-title">📝 Observações</div>
            <p style={{ color: 'var(--text-secondary)', padding: 'var(--space-md)', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)' }}>
              {inscricao.observacoes}
            </p>
          </div>
        )}
      </div>

      {/* Criado por */}
      {inscricao.usuario && (
        <div className="card">
          <div className="detail-section" style={{ marginBottom: 0 }}>
            <div className="detail-section-title">👤 Registrado por</div>
            <div className="flex gap-md" style={{ alignItems: 'center' }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary-600), var(--accent-500))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: 'var(--font-size-sm)'
              }}>
                {inscricao.usuario.nome_completo?.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>{inscricao.usuario.nome_completo}</div>
                <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-tertiary)' }}>
                  {inscricao.usuario.email}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
