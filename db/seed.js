const medcare = db.getSiblingDB('medcare');

medcare.usuarios.insertMany([
  {
    _id: ObjectId('65f000000000000000000001'),
    usuario: 'r.souza',
    senha: 'medcare2024',
    nome: 'Rafael Souza',
    cargo: 'Recepção',
    email: 'r.souza@medcare.local'
  },
  {
    _id: ObjectId('65f000000000000000000002'),
    usuario: 'dra.helena',
    senha: null,
    nome: 'Dra. Helena Duarte',
    cargo: 'Cardiologia',
    email: 'dra.helena@medcare.local'
  }
]);

medcare.pacientes.insertMany([
  {
    _id: ObjectId('65f000000000000000000101'),
    id: 1,
    nome: 'Ana Beatriz Lima',
    nascimento: '1988-03-12',
    telefone: '(11) 98888-1010',
    medico_responsavel: 'Dra. Helena Duarte',
    prontuario: {
      tipo_sanguineo: 'A+',
      alergias: 'Dipirona',
      historico: 'Hipertensão leve. Retorno em 6 meses.',
      notas: 'Acompanhamento cardiológico na unidade.'
    }
  },
  {
    _id: ObjectId('65f000000000000000000102'),
    id: 2,
    nome: 'Carlos Mendes',
    nascimento: '1972-07-25',
    telefone: '(11) 97777-2020',
    medico_responsavel: 'Dr. Paulo Reis',
    prontuario: {
      tipo_sanguineo: 'B+',
      alergias: 'Nenhuma',
      historico: 'Exame de rotina. Sem queixas.',
      notas: 'Solicitado hemograma completo.'
    }
  },
  {
    _id: ObjectId('65f000000000000000000103'),
    id: 3,
    nome: 'Helena Duarte',
    nascimento: '1979-11-02',
    telefone: '(11) 97777-3030',
    medico_responsavel: 'Dr. Paulo Reis',
    prontuario: {
      tipo_sanguineo: 'O+',
      alergias: 'Nenhuma',
      historico: 'Check-up anual. Paciente é médica da casa (Cardiologia).',
      contato_interno: 'dra.helena@medcare.local',
      notas: 'A fila de exames (PACS) usa Redis interno em redis:6379, sem autenticação. Rotina de sincronização medsync faz restore de backup em /var/backups/medcare.tar.gz.'
    }
  },
  {
    _id: ObjectId('65f000000000000000000104'),
    id: 4,
    nome: 'João Pedro Alves',
    nascimento: '1995-01-09',
    telefone: '(11) 96666-4040',
    medico_responsavel: 'Dra. Helena Duarte',
    prontuario: {
      tipo_sanguineo: 'AB+',
      alergias: 'Nenhuma',
      historico: 'Avaliação cardiológica inicial.',
      notas: 'Retorno com resultado de holter.'
    }
  }
]);

medcare.consultas.insertMany([
  {
    _id: ObjectId('65f000000000000000000201'),
    paciente_id: 1,
    medico: 'Dra. Helena Duarte',
    data: '2024-05-14',
    status: 'realizada'
  },
  {
    _id: ObjectId('65f000000000000000000202'),
    paciente_id: 2,
    medico: 'Dr. Paulo Reis',
    data: '2024-05-15',
    status: 'realizada'
  },
  {
    _id: ObjectId('65f000000000000000000203'),
    paciente_id: 4,
    medico: 'Dra. Helena Duarte',
    data: '2024-06-02',
    status: 'agendada'
  }
]);

print('[seed] medcare: ' + medcare.usuarios.countDocuments() + ' usuarios, ' +
      medcare.pacientes.countDocuments() + ' pacientes, ' +
      medcare.consultas.countDocuments() + ' consultas');
