const errorHandler = (err, req, res, next) => {
  console.error('Erro:', err);

  // Erros de validação do Sequelize
  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map(e => e.message);
    return res.status(400).json({ error: 'Erro de validação', details: errors });
  }

  // Erros de constraint única do Sequelize
  if (err.name === 'SequelizeUniqueConstraintError') {
    const errors = err.errors.map(e => e.message);
    return res.status(409).json({ error: 'Dados duplicados', details: errors });
  }

  // Erro do JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Token inválido' });
  }

  // Erro genérico
  res.status(err.status || 500).json({
    error: err.message || 'Erro interno do servidor'
  });
};

module.exports = errorHandler;
