const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

// Conectar ao MongoDB
mongoose.connect('mongodb://localhost:27017/barbearia-saas');

// Importar models
const User = require('../lib/db/models/User').default;
const Barber = require('../lib/db/models/Barber').default;
const Service = require('../lib/db/models/Service').default;

async function seed() {
  try {
    console.log('Iniciando seed...');

    // Limpar dados existentes
    await User.deleteMany({});
    await Barber.deleteMany({});
    await Service.deleteMany({});

    // Criar admin
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await User.create({
      name: 'Administrador',
      email: 'admin@barbearia.com',
      password: adminPassword,
      role: 'admin',
      phone: '11999999999'
    });
    console.log('Admin criado:', admin.email);

    // Criar barbeiro
    const barbeiroPassword = await bcrypt.hash('barbeiro123', 10);
    const barbeiro = await User.create({
      name: 'João Silva',
      email: 'joao@barbearia.com',
      password: barbeiroPassword,
      role: 'barbeiro',
      phone: '11988888888'
    });
    console.log('Barbeiro criado:', barbeiro.email);

    // Criar perfil do barbeiro
    const barberProfile = await Barber.create({
      userId: barbeiro._id,
      bio: 'Barbeiro profissional com 10 anos de experiência',
      specialties: ['Corte masculino', 'Barba', 'Degradê'],
      workingHours: [
        { dayOfWeek: 1, startTime: '09:00', endTime: '18:00', isActive: true },
        { dayOfWeek: 2, startTime: '09:00', endTime: '18:00', isActive: true },
        { dayOfWeek: 3, startTime: '09:00', endTime: '18:00', isActive: true },
        { dayOfWeek: 4, startTime: '09:00', endTime: '18:00', isActive: true },
        { dayOfWeek: 5, startTime: '09:00', endTime: '18:00', isActive: true },
        { dayOfWeek: 6, startTime: '09:00', endTime: '14:00', isActive: true }
      ],
      rating: 4.8,
      totalReviews: 150
    });
    console.log('Perfil do barbeiro criado');

    // Criar cliente
    const clientePassword = await bcrypt.hash('cliente123', 10);
    const cliente = await User.create({
      name: 'Carlos Santos',
      email: 'carlos@email.com',
      password: clientePassword,
      role: 'cliente',
      phone: '11977777777'
    });
    console.log('Cliente criado:', cliente.email);

    // Criar serviços
    const services = await Service.insertMany([
      {
        name: 'Corte Masculino',
        description: 'Corte de cabelo masculino tradicional',
        duration: 30,
        price: 40.00,
        isActive: true
      },
      {
        name: 'Barba',
        description: 'Aparar e modelar barba',
        duration: 20,
        price: 25.00,
        isActive: true
      },
      {
        name: 'Corte + Barba',
        description: 'Combo completo de corte e barba',
        duration: 45,
        price: 60.00,
        isActive: true
      },
      {
        name: 'Degradê',
        description: 'Corte degradê profissional',
        duration: 40,
        price: 50.00,
        isActive: true
      },
      {
        name: 'Sobrancelha',
        description: 'Design de sobrancelha',
        duration: 15,
        price: 15.00,
        isActive: true
      }
    ]);
    console.log(`${services.length} serviços criados`);

    console.log('\n=== Seed concluído com sucesso! ===\n');
    console.log('Credenciais de acesso:');
    console.log('\nAdmin:');
    console.log('  Email: admin@barbearia.com');
    console.log('  Senha: admin123');
    console.log('\nBarbeiro:');
    console.log('  Email: joao@barbearia.com');
    console.log('  Senha: barbeiro123');
    console.log('\nCliente:');
    console.log('  Email: carlos@email.com');
    console.log('  Senha: cliente123\n');

    process.exit(0);
  } catch (error) {
    console.error('Erro no seed:', error);
    process.exit(1);
  }
}

seed();
