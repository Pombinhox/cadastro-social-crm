import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const INITIAL_DATA = {
  nome_completo: '', cpf: '', rg: '', data_nascimento: '',
  genero: '', estado_civil: '', telefone: '',
  cep: '', logradouro: '', numero: '', complemento: '',
  bairro: '', cidade: '', estado: '',
  renda_familiar: '', membros_familia: '', despesas_mensais: '',
  escolaridade: '', situacao_emprego: '', moradia_tipo: '',
  beneficios_recebidos: '', observacoes: ''
};

const STEPS = ['Dados Pessoais', 'Endereço', 'Socioeconômico', 'Revisão'];

export default function NovaInscricao() {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState(INITIAL_DATA);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const toast = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const formatCPF = (value) => {
    const nums = value.replace(/\D/g, '').slice(0, 11);
    return nums.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  const formatPhone = (value) => {
    const nums = value.replace(/\D/g, '').slice(0, 11);
    if (nums.length <= 10) return nums.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    return nums.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  };

  const formatCEP = (value) => {
    const nums = value.replace(/\D/g, '').slice(0, 8);
    return nums.replace(/(\d{5})(\d{3})/, '$1-$2');
  };

  const handleCPFChange = (e) => {
    setFormData(prev => ({ ...prev, cpf: formatCPF(e.target.value) }));
  };

  const handlePhoneChange = (e) => {
    setFormData(prev => ({ ...prev, telefone: formatPhone(e.target.value) }));
  };

  const handleCEPChange = async (e) => {
    const cep = formatCEP(e.target.value);
    setFormData(prev => ({ ...prev, cep }));

    const cleanCEP = cep.replace(/\D/g, '');
    if (cleanCEP.length === 8) {
      try {
        const res = await fetch(`https://viacep.com.br/ws/${cleanCEP}/json/`);
        const data = await res.json();
        if (!data.erro) {
          setFormData(prev => ({
            ...prev,
            logradouro: data.logradouro || '',
            bairro: data.bairro || '',
            cidade: data.localidade || '',
            estado: data.uf || ''
          }));
        }
      } catch { /* ignore */ }
    }
  };

  const validateStep = () => {
    const newErrors = {};
    if (step === 0) {
      if (!formData.nome_completo.trim()) newErrors.nome_completo = 'Nome é obrigatório';
      if (!formData.cpf || formData.cpf.replace(/\D/g, '').length !== 11) newErrors.cpf = 'CPF inválido';
      if (!formData.data_nascimento) newErrors.data_nascimento = 'Data de nascimento é obrigatória';
      if (!formData.genero) newErrors.genero = 'Selecione o gênero';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep()) setStep(s => Math.min(s + 1, STEPS.length - 1));
  };

  const prevStep = () => setStep(s => Math.max(s - 1, 0));

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await api.post('/inscricoes', formData);
      toast.success('Inscrição criada com sucesso!');
      navigate('/minhas-inscricoes');
    } catch (err) {
      const msg = err.response?.data?.error || 'Erro ao criar inscrição.';
      toast.error(msg);
      if (err.response?.data?.details) {
        toast.error(err.response.data.details.join(', '));
      }
    } finally {
      setLoading(false);
    }
  };

  // Save draft to localStorage
  const saveDraft = () => {
    localStorage.setItem('inscricao_draft', JSON.stringify(formData));
    toast.info('Rascunho salvo localmente.');
  };

  const loadDraft = () => {
    const draft = localStorage.getItem('inscricao_draft');
    if (draft) {
      setFormData(JSON.parse(draft));
      toast.success('Rascunho carregado.');
    }
  };

  const formatCurrency = (value) => {
    if (!value) return 'N/A';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <Layout title="Nova Inscrição">
      <div className="card">
        {/* Stepper */}
        <div className="stepper">
          {STEPS.map((label, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
              <div className={`stepper-step ${i === step ? 'active' : ''} ${i < step ? 'completed' : ''}`}>
                <div className="stepper-circle">
                  {i < step ? '✓' : i + 1}
                </div>
                <span className="stepper-label">{label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`stepper-line ${i < step ? 'completed' : ''}`}></div>
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Dados Pessoais */}
        {step === 0 && (
          <div className="form-step">
            <h3 style={{ marginBottom: 'var(--space-xl)' }}>👤 Dados Pessoais</h3>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Nome Completo *</label>
                <input className={`form-input ${errors.nome_completo ? 'error' : ''}`} name="nome_completo" value={formData.nome_completo} onChange={handleChange} placeholder="Nome completo do inscrito" />
                {errors.nome_completo && <div className="form-error">{errors.nome_completo}</div>}
              </div>
              <div className="form-group">
                <label className="form-label">CPF *</label>
                <input className={`form-input ${errors.cpf ? 'error' : ''}`} name="cpf" value={formData.cpf} onChange={handleCPFChange} placeholder="000.000.000-00" />
                {errors.cpf && <div className="form-error">{errors.cpf}</div>}
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">RG</label>
                <input className="form-input" name="rg" value={formData.rg} onChange={handleChange} placeholder="Número do RG" />
              </div>
              <div className="form-group">
                <label className="form-label">Data de Nascimento *</label>
                <input className={`form-input ${errors.data_nascimento ? 'error' : ''}`} type="date" name="data_nascimento" value={formData.data_nascimento} onChange={handleChange} />
                {errors.data_nascimento && <div className="form-error">{errors.data_nascimento}</div>}
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Gênero *</label>
                <select className={`form-select ${errors.genero ? 'error' : ''}`} name="genero" value={formData.genero} onChange={handleChange}>
                  <option value="">Selecione...</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Feminino">Feminino</option>
                  <option value="Outro">Outro</option>
                </select>
                {errors.genero && <div className="form-error">{errors.genero}</div>}
              </div>
              <div className="form-group">
                <label className="form-label">Estado Civil</label>
                <select className="form-select" name="estado_civil" value={formData.estado_civil} onChange={handleChange}>
                  <option value="">Selecione...</option>
                  <option value="Solteiro(a)">Solteiro(a)</option>
                  <option value="Casado(a)">Casado(a)</option>
                  <option value="Divorciado(a)">Divorciado(a)</option>
                  <option value="Viúvo(a)">Viúvo(a)</option>
                  <option value="União Estável">União Estável</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Telefone</label>
              <input className="form-input" name="telefone" value={formData.telefone} onChange={handlePhoneChange} placeholder="(00) 00000-0000" />
            </div>
          </div>
        )}

        {/* Step 2: Endereço */}
        {step === 1 && (
          <div className="form-step">
            <h3 style={{ marginBottom: 'var(--space-xl)' }}>📍 Endereço</h3>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">CEP</label>
                <input className="form-input" name="cep" value={formData.cep} onChange={handleCEPChange} placeholder="00000-000" />
                <small style={{ color: 'var(--text-tertiary)', fontSize: '0.75rem' }}>Digite o CEP para auto-preencher</small>
              </div>
              <div className="form-group">
                <label className="form-label">Estado</label>
                <select className="form-select" name="estado" value={formData.estado} onChange={handleChange}>
                  <option value="">UF</option>
                  {['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'].map(uf => (
                    <option key={uf} value={uf}>{uf}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Logradouro</label>
              <input className="form-input" name="logradouro" value={formData.logradouro} onChange={handleChange} placeholder="Rua, Avenida, etc." />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Número</label>
                <input className="form-input" name="numero" value={formData.numero} onChange={handleChange} placeholder="Nº" />
              </div>
              <div className="form-group">
                <label className="form-label">Complemento</label>
                <input className="form-input" name="complemento" value={formData.complemento} onChange={handleChange} placeholder="Apto, Bloco, etc." />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Bairro</label>
                <input className="form-input" name="bairro" value={formData.bairro} onChange={handleChange} placeholder="Bairro" />
              </div>
              <div className="form-group">
                <label className="form-label">Cidade</label>
                <input className="form-input" name="cidade" value={formData.cidade} onChange={handleChange} placeholder="Cidade" />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Socioeconômico */}
        {step === 2 && (
          <div className="form-step">
            <h3 style={{ marginBottom: 'var(--space-xl)' }}>💰 Dados Socioeconômicos</h3>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Renda Familiar (R$)</label>
                <input className="form-input" type="number" step="0.01" name="renda_familiar" value={formData.renda_familiar} onChange={handleChange} placeholder="0,00" />
              </div>
              <div className="form-group">
                <label className="form-label">Despesas Mensais (R$)</label>
                <input className="form-input" type="number" step="0.01" name="despesas_mensais" value={formData.despesas_mensais} onChange={handleChange} placeholder="0,00" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Membros da Família</label>
                <input className="form-input" type="number" name="membros_familia" value={formData.membros_familia} onChange={handleChange} placeholder="Quantidade" />
              </div>
              <div className="form-group">
                <label className="form-label">Escolaridade</label>
                <select className="form-select" name="escolaridade" value={formData.escolaridade} onChange={handleChange}>
                  <option value="">Selecione...</option>
                  <option value="Sem escolaridade">Sem escolaridade</option>
                  <option value="Ensino Fundamental Incompleto">Ensino Fundamental Incompleto</option>
                  <option value="Ensino Fundamental Completo">Ensino Fundamental Completo</option>
                  <option value="Ensino Médio Incompleto">Ensino Médio Incompleto</option>
                  <option value="Ensino Médio Completo">Ensino Médio Completo</option>
                  <option value="Ensino Superior Incompleto">Ensino Superior Incompleto</option>
                  <option value="Ensino Superior Completo">Ensino Superior Completo</option>
                  <option value="Pós-graduação">Pós-graduação</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Situação de Emprego</label>
                <select className="form-select" name="situacao_emprego" value={formData.situacao_emprego} onChange={handleChange}>
                  <option value="">Selecione...</option>
                  <option value="Empregado(a)">Empregado(a)</option>
                  <option value="Desempregado(a)">Desempregado(a)</option>
                  <option value="Autônomo(a)">Autônomo(a)</option>
                  <option value="Aposentado(a)">Aposentado(a)</option>
                  <option value="Estudante">Estudante</option>
                  <option value="Informal">Informal</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tipo de Moradia</label>
                <select className="form-select" name="moradia_tipo" value={formData.moradia_tipo} onChange={handleChange}>
                  <option value="">Selecione...</option>
                  <option value="Própria">Própria</option>
                  <option value="Alugada">Alugada</option>
                  <option value="Cedida">Cedida</option>
                  <option value="Financiada">Financiada</option>
                  <option value="Área de risco">Área de risco</option>
                  <option value="Situação de rua">Situação de rua</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Benefícios Recebidos</label>
              <textarea className="form-textarea" name="beneficios_recebidos" value={formData.beneficios_recebidos} onChange={handleChange} placeholder="Liste outros benefícios que já recebe (Bolsa Família, BPC, etc.)" rows={3} />
            </div>
            <div className="form-group">
              <label className="form-label">Observações</label>
              <textarea className="form-textarea" name="observacoes" value={formData.observacoes} onChange={handleChange} placeholder="Informações adicionais relevantes" rows={3} />
            </div>
          </div>
        )}

        {/* Step 4: Revisão */}
        {step === 3 && (
          <div className="form-step">
            <h3 style={{ marginBottom: 'var(--space-xl)' }}>📋 Revisão dos Dados</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-xl)' }}>
              Verifique todos os dados antes de enviar a inscrição.
            </p>

            <div className="review-section">
              <h4>👤 Dados Pessoais</h4>
              <div className="review-grid">
                <div className="review-item"><div className="review-label">Nome</div><div className="review-value">{formData.nome_completo || '—'}</div></div>
                <div className="review-item"><div className="review-label">CPF</div><div className="review-value">{formData.cpf || '—'}</div></div>
                <div className="review-item"><div className="review-label">RG</div><div className="review-value">{formData.rg || '—'}</div></div>
                <div className="review-item"><div className="review-label">Nascimento</div><div className="review-value">{formData.data_nascimento ? new Date(formData.data_nascimento + 'T12:00:00').toLocaleDateString('pt-BR') : '—'}</div></div>
                <div className="review-item"><div className="review-label">Gênero</div><div className="review-value">{formData.genero || '—'}</div></div>
                <div className="review-item"><div className="review-label">Estado Civil</div><div className="review-value">{formData.estado_civil || '—'}</div></div>
                <div className="review-item"><div className="review-label">Telefone</div><div className="review-value">{formData.telefone || '—'}</div></div>
              </div>
            </div>

            <div className="review-section">
              <h4>📍 Endereço</h4>
              <div className="review-grid">
                <div className="review-item"><div className="review-label">CEP</div><div className="review-value">{formData.cep || '—'}</div></div>
                <div className="review-item"><div className="review-label">Logradouro</div><div className="review-value">{formData.logradouro ? `${formData.logradouro}, ${formData.numero}` : '—'}</div></div>
                <div className="review-item"><div className="review-label">Complemento</div><div className="review-value">{formData.complemento || '—'}</div></div>
                <div className="review-item"><div className="review-label">Bairro</div><div className="review-value">{formData.bairro || '—'}</div></div>
                <div className="review-item"><div className="review-label">Cidade</div><div className="review-value">{formData.cidade ? `${formData.cidade} - ${formData.estado}` : '—'}</div></div>
              </div>
            </div>

            <div className="review-section">
              <h4>💰 Dados Socioeconômicos</h4>
              <div className="review-grid">
                <div className="review-item"><div className="review-label">Renda Familiar</div><div className="review-value">{formatCurrency(formData.renda_familiar)}</div></div>
                <div className="review-item"><div className="review-label">Despesas Mensais</div><div className="review-value">{formatCurrency(formData.despesas_mensais)}</div></div>
                <div className="review-item"><div className="review-label">Membros da Família</div><div className="review-value">{formData.membros_familia || '—'}</div></div>
                <div className="review-item"><div className="review-label">Escolaridade</div><div className="review-value">{formData.escolaridade || '—'}</div></div>
                <div className="review-item"><div className="review-label">Emprego</div><div className="review-value">{formData.situacao_emprego || '—'}</div></div>
                <div className="review-item"><div className="review-label">Moradia</div><div className="review-value">{formData.moradia_tipo || '—'}</div></div>
              </div>
            </div>

            {formData.beneficios_recebidos && (
              <div className="review-section">
                <h4>📄 Benefícios Recebidos</h4>
                <p style={{ color: 'var(--text-secondary)' }}>{formData.beneficios_recebidos}</p>
              </div>
            )}

            {formData.observacoes && (
              <div className="review-section">
                <h4>📝 Observações</h4>
                <p style={{ color: 'var(--text-secondary)' }}>{formData.observacoes}</p>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="form-actions">
          <div className="flex gap-sm">
            {step > 0 && (
              <button className="btn btn-secondary" onClick={prevStep}>
                ← Voltar
              </button>
            )}
            <button className="btn btn-ghost btn-sm" onClick={saveDraft} type="button">
              💾 Salvar Rascunho
            </button>
            {localStorage.getItem('inscricao_draft') && step === 0 && (
              <button className="btn btn-ghost btn-sm" onClick={loadDraft} type="button">
                📂 Carregar Rascunho
              </button>
            )}
          </div>
          <div>
            {step < STEPS.length - 1 ? (
              <button className="btn btn-primary" onClick={nextStep}>
                Próximo →
              </button>
            ) : (
              <button className="btn btn-accent btn-lg" onClick={handleSubmit} disabled={loading}>
                {loading ? 'Enviando...' : '✓ Enviar Inscrição'}
              </button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
