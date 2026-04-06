const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Inscricao = sequelize.define('Inscricao', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  // Dados Pessoais
  nome_completo: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: { notEmpty: { msg: 'Nome completo é obrigatório' } }
  },
  cpf: {
    type: DataTypes.STRING(14),
    allowNull: false,
    unique: { msg: 'Este CPF já possui uma inscrição' }
  },
  rg: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  data_nascimento: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  genero: {
    type: DataTypes.ENUM('Masculino', 'Feminino', 'Outro'),
    allowNull: false
  },
  estado_civil: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  telefone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  // Endereço
  cep: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  logradouro: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  numero: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  complemento: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  bairro: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  cidade: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  estado: {
    type: DataTypes.STRING(2),
    allowNull: true
  },
  // Dados Socioeconômicos
  renda_familiar: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  membros_familia: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  despesas_mensais: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  escolaridade: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  situacao_emprego: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  moradia_tipo: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  beneficios_recebidos: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  observacoes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // Status
  status: {
    type: DataTypes.ENUM('pendente', 'aprovada', 'rejeitada'),
    defaultValue: 'pendente'
  }
}, {
  tableName: 'inscricoes',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Inscricao;
