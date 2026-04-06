const { Inscricao, User } = require('../models');
const { Op } = require('sequelize');

// POST /api/inscricoes
exports.criar = async (req, res, next) => {
  try {
    const inscricaoData = {
      ...req.body,
      user_id: req.user.id,
      status: 'pendente'
    };

    const inscricao = await Inscricao.create(inscricaoData);

    res.status(201).json({
      message: 'Inscrição criada com sucesso!',
      inscricao
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/inscricoes
exports.listar = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, cidade, busca, renda_min, renda_max, data_inicio, data_fim } = req.query;
    const offset = (page - 1) * limit;

    const where = {};

    // Se não for admin, mostra apenas as inscrições do usuário
    if (req.user.role !== 'admin') {
      where.user_id = req.user.id;
    }

    // Filtros
    if (status) {
      where.status = status;
    }
    if (cidade) {
      where.cidade = { [Op.like]: `%${cidade}%` };
    }
    if (busca) {
      where[Op.or] = [
        { nome_completo: { [Op.like]: `%${busca}%` } },
        { cpf: { [Op.like]: `%${busca}%` } }
      ];
    }
    if (renda_min) {
      where.renda_familiar = { ...where.renda_familiar, [Op.gte]: parseFloat(renda_min) };
    }
    if (renda_max) {
      where.renda_familiar = { ...where.renda_familiar, [Op.lte]: parseFloat(renda_max) };
    }
    if (data_inicio && data_fim) {
      where.created_at = { [Op.between]: [data_inicio, data_fim] };
    }

    const { rows: inscricoes, count: total } = await Inscricao.findAndCountAll({
      where,
      include: [{ model: User, as: 'usuario', attributes: ['id', 'nome_completo', 'email'] }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      inscricoes,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/inscricoes/stats
exports.stats = async (req, res, next) => {
  try {
    const total = await Inscricao.count();
    const pendentes = await Inscricao.count({ where: { status: 'pendente' } });
    const aprovadas = await Inscricao.count({ where: { status: 'aprovada' } });
    const rejeitadas = await Inscricao.count({ where: { status: 'rejeitada' } });

    res.json({
      total,
      pendentes,
      aprovadas,
      rejeitadas
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/inscricoes/:id
exports.buscarPorId = async (req, res, next) => {
  try {
    const inscricao = await Inscricao.findByPk(req.params.id, {
      include: [{ model: User, as: 'usuario', attributes: ['id', 'nome_completo', 'email'] }]
    });

    if (!inscricao) {
      return res.status(404).json({ error: 'Inscrição não encontrada.' });
    }

    // Se não for admin, só pode ver suas próprias inscrições
    if (req.user.role !== 'admin' && inscricao.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado.' });
    }

    res.json({ inscricao });
  } catch (error) {
    next(error);
  }
};

// PUT /api/inscricoes/:id
exports.atualizar = async (req, res, next) => {
  try {
    const inscricao = await Inscricao.findByPk(req.params.id);

    if (!inscricao) {
      return res.status(404).json({ error: 'Inscrição não encontrada.' });
    }

    if (req.user.role !== 'admin' && inscricao.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado.' });
    }

    // Não permite editar se já foi aprovada/rejeitada (exceto admin)
    if (req.user.role !== 'admin' && inscricao.status !== 'pendente') {
      return res.status(400).json({ error: 'Não é possível editar uma inscrição que já foi processada.' });
    }

    await inscricao.update(req.body);

    res.json({
      message: 'Inscrição atualizada com sucesso!',
      inscricao
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/inscricoes/:id/status
exports.atualizarStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['aprovada', 'rejeitada', 'pendente'].includes(status)) {
      return res.status(400).json({ error: 'Status inválido. Use: aprovada, rejeitada ou pendente.' });
    }

    const inscricao = await Inscricao.findByPk(req.params.id);

    if (!inscricao) {
      return res.status(404).json({ error: 'Inscrição não encontrada.' });
    }

    await inscricao.update({ status });

    res.json({
      message: `Inscrição ${status} com sucesso!`,
      inscricao
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/inscricoes/:id
exports.deletar = async (req, res, next) => {
  try {
    const inscricao = await Inscricao.findByPk(req.params.id);

    if (!inscricao) {
      return res.status(404).json({ error: 'Inscrição não encontrada.' });
    }

    if (req.user.role !== 'admin' && inscricao.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Acesso negado.' });
    }

    await inscricao.destroy();

    res.json({ message: 'Inscrição excluída com sucesso!' });
  } catch (error) {
    next(error);
  }
};
