const medcare = db.getSiblingDB('medcare');

medcare.usuarios.createIndex({ usuario: 1 }, { unique: true });
medcare.pacientes.createIndex({ id: 1 }, { unique: true });
medcare.consultas.createIndex({ paciente_id: 1 });

print('[schema] indices criados');
