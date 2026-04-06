const sequelize = require('../config/database');
const User = require('./User');
const Inscricao = require('./Inscricao');

// Associações
User.hasMany(Inscricao, { foreignKey: 'user_id', as: 'inscricoes' });
Inscricao.belongsTo(User, { foreignKey: 'user_id', as: 'usuario' });

module.exports = {
  sequelize,
  User,
  Inscricao
};
