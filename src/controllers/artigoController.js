const Artigo = require('../models/Artigo');

// LISTAR
exports.listar = async (req, res, next) => {
  try {
    const { categoria, page = 1, limit = 10 } = req.query;

    const filtro = { publicado: true };

    if (categoria) filtro.categoria = categoria;

    const total = await Artigo.countDocuments(filtro);

    const artigos = await Artigo.find(filtro)
      .populate('autor', 'nome email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      total,
      page: Number(page),
      totalPaginas: Math.ceil(total / limit),
      artigos
    });

  } catch (err) {
    next(err);
  }
};

// OBTER
exports.obter = async (req, res, next) => {
  try {
    const artigo = await Artigo.findById(req.params.id)
      .populate('autor', 'nome email');

    if (!artigo) {
      return res.status(404).json({ erro: 'Artigo não encontrado' });
    }

    res.json({ artigo });

  } catch (err) {
    next(err);
  }
};

// CRIAR
exports.criar = async (req, res, next) => {
  try {
    const artigo = await Artigo.create({
      ...req.body,
      autor: req.utilizador._id
    });

    res.status(201).json({ artigo });

  } catch (err) {
    next(err);
  }
};

// ATUALIZAR
exports.atualizar = async (req, res, next) => {
  try {
    const artigo = await Artigo.findById(req.params.id);

    if (!artigo) {
      return res.status(404).json({ erro: 'Artigo não encontrado' });
    }

    if (
      artigo.autor.toString() !== req.utilizador._id.toString() &&
      req.utilizador.role !== 'admin'
    ) {
      return res.status(403).json({ erro: 'Sem permissão' });
    }

    const atualizado = await Artigo.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({ artigo: atualizado });

  } catch (err) {
    next(err);
  }
};

// APAGAR
exports.apagar = async (req, res, next) => {
  try {
    const artigo = await Artigo.findById(req.params.id);

    if (!artigo) {
      return res.status(404).json({ erro: 'Artigo não encontrado' });
    }

    if (
      artigo.autor.toString() !== req.utilizador._id.toString() &&
      req.utilizador.role !== 'admin'
    ) {
      return res.status(403).json({ erro: 'Sem permissão' });
    }

    await artigo.deleteOne();

    res.status(204).send();

  } catch (err) {
    next(err);
  }
};