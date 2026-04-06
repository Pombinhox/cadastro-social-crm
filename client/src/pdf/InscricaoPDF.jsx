import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: 'Helvetica',
    color: '#1a1a2e',
  },
  header: {
    marginBottom: 20,
    borderBottom: '2px solid #2563eb',
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#2563eb',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 10,
    color: '#666',
  },
  headerMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    fontSize: 9,
    color: '#888',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: 'Helvetica-Bold',
    color: '#2563eb',
    marginBottom: 8,
    paddingBottom: 4,
    borderBottom: '1px solid #e0e6ed',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  fieldGroup: {
    flex: 1,
    marginBottom: 6,
  },
  label: {
    fontSize: 8,
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  value: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#1a1a2e',
  },
  statusBadge: {
    padding: '4px 12px',
    borderRadius: 12,
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    alignSelf: 'flex-start',
  },
  statusPendente: {
    backgroundColor: '#fef3c7',
    color: '#b45309',
  },
  statusAprovada: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
  },
  statusRejeitada: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
  },
  textBlock: {
    fontSize: 10,
    color: '#333',
    lineHeight: 1.5,
    padding: 8,
    backgroundColor: '#f8fafc',
    borderRadius: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    borderTop: '1px solid #e0e6ed',
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 8,
    color: '#aaa',
  },
  divider: {
    borderBottom: '1px solid #e8ecf1',
    marginVertical: 6,
  },
});

const formatDate = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('pt-BR');
};

const formatCurrency = (value) => {
  if (!value) return 'N/A';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

const Field = ({ label, value }) => (
  <View style={styles.fieldGroup}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value || '—'}</Text>
  </View>
);

export default function InscricaoPDF({ inscricao }) {
  const statusStyle = {
    pendente: styles.statusPendente,
    aprovada: styles.statusAprovada,
    rejeitada: styles.statusRejeitada,
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>CadSocial — Programa Social</Text>
          <Text style={styles.headerSubtitle}>Ficha de Inscrição do Programa de Assistência Social</Text>
          <View style={styles.headerMeta}>
            <Text>Inscrição #{inscricao.id}</Text>
            <Text>Data: {formatDate(inscricao.created_at)}</Text>
          </View>
        </View>

        {/* Status */}
        <View style={{ marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 10, color: '#666' }}>Status: </Text>
          <Text style={[styles.statusBadge, statusStyle[inscricao.status] || {}]}>
            {inscricao.status}
          </Text>
        </View>

        {/* Section: Dados Pessoais */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dados Pessoais</Text>
          <View style={styles.row}>
            <Field label="Nome Completo" value={inscricao.nome_completo} />
          </View>
          <View style={styles.row}>
            <Field label="CPF" value={inscricao.cpf} />
            <Field label="RG" value={inscricao.rg} />
          </View>
          <View style={styles.row}>
            <Field label="Data de Nascimento" value={formatDate(inscricao.data_nascimento)} />
            <Field label="Gênero" value={inscricao.genero} />
          </View>
          <View style={styles.row}>
            <Field label="Estado Civil" value={inscricao.estado_civil} />
            <Field label="Telefone" value={inscricao.telefone} />
          </View>
        </View>

        {/* Section: Endereço */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Endereço</Text>
          <View style={styles.row}>
            <Field label="CEP" value={inscricao.cep} />
            <Field label="Estado" value={inscricao.estado} />
          </View>
          <View style={styles.row}>
            <Field label="Logradouro" value={inscricao.logradouro ? `${inscricao.logradouro}, ${inscricao.numero || 'S/N'}` : null} />
          </View>
          <View style={styles.row}>
            <Field label="Complemento" value={inscricao.complemento} />
            <Field label="Bairro" value={inscricao.bairro} />
          </View>
          <View style={styles.row}>
            <Field label="Cidade" value={inscricao.cidade} />
          </View>
        </View>

        {/* Section: Socioeconômico */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dados Socioeconômicos</Text>
          <View style={styles.row}>
            <Field label="Renda Familiar" value={formatCurrency(inscricao.renda_familiar)} />
            <Field label="Despesas Mensais" value={formatCurrency(inscricao.despesas_mensais)} />
          </View>
          <View style={styles.row}>
            <Field label="Membros da Família" value={inscricao.membros_familia?.toString()} />
            <Field label="Escolaridade" value={inscricao.escolaridade} />
          </View>
          <View style={styles.row}>
            <Field label="Situação de Emprego" value={inscricao.situacao_emprego} />
            <Field label="Tipo de Moradia" value={inscricao.moradia_tipo} />
          </View>
        </View>

        {/* Benefícios */}
        {inscricao.beneficios_recebidos && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Benefícios Recebidos</Text>
            <Text style={styles.textBlock}>{inscricao.beneficios_recebidos}</Text>
          </View>
        )}

        {/* Observações */}
        {inscricao.observacoes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Observações</Text>
            <Text style={styles.textBlock}>{inscricao.observacoes}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text>CadSocial — Sistema de Cadastro de Programa Social</Text>
          <Text>Documento gerado em {new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR')}</Text>
        </View>
      </Page>
    </Document>
  );
}
