const { User } = require('./models');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function seed() {
  try {
    const { sequelize } = require('./models');
    await sequelize.sync({ force: false });

    // Criar admin padrão
    const adminExists = await User.findOne({ where: { email: 'admin@governo.com' } });
    if (!adminExists) {
      await User.create({
        nome_completo: 'Administrador do Sistema',
        email: 'admin@governo.com',
        senha: 'admin123',
        role: 'admin'
      });
      console.log('✅ Admin padrão criado: admin@governo.com / admin123');
    } else {
      console.log('ℹ️  Admin já existe.');
    }

    // Criar usuário de teste
    const userExists = await User.findOne({ where: { email: 'usuario@teste.com' } });
    if (!userExists) {
      await User.create({
        nome_completo: 'Usuário de Teste',
        email: 'usuario@teste.com',
        senha: 'teste123',
        role: 'usuario'
      });
      console.log('✅ Usuário de teste criado: usuario@teste.com / teste123');
    } else {
      console.log('ℹ️  Usuário de teste já existe.');
    }

    console.log('\n🎉 Seed concluído com sucesso!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro no seed:', error);
    process.exit(1);
  }
}

seed();
