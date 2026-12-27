(function () {
  const loginPanel = document.getElementById('login-panel');
  const appArea = document.getElementById('app-area');
  const loginForm = document.getElementById('login-form');
  const loginMsg = document.getElementById('login-msg');
  const patientsBody = document.querySelector('#patients-table tbody');
  const patientsMsg = document.getElementById('patients-msg');
  const prontuarioOutput = document.getElementById('prontuario-output');
  const importForm = document.getElementById('import-form');
  const importOutput = document.getElementById('import-output');
  const welcomeTitle = document.getElementById('welcome-title');
  const welcomeSub = document.getElementById('welcome-sub');

  let token = localStorage.getItem('medcare_token');
  let profile = null;
  try {
    profile = JSON.parse(localStorage.getItem('medcare_profile') || 'null');
  } catch (err) {
    profile = null;
  }

  function showError(el, msg) {
    el.textContent = msg;
    el.classList.add('show');
  }

  function clearError(el) {
    el.textContent = '';
    el.classList.remove('show');
  }

  function authHeaders() {
    return { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
  }

  async function login(usuario, senha) {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: usuario, senha: senha })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Falha no login');
    return data;
  }

  async function loadPatients() {
    clearError(patientsMsg);
    const res = await fetch('/api/pacientes', { headers: authHeaders() });
    const data = await res.json();
    if (!res.ok) {
      showError(patientsMsg, data.error || 'Falha ao listar pacientes');
      return;
    }
    patientsBody.innerHTML = '';
    data.forEach(function (p) {
      const tr = document.createElement('tr');
      tr.innerHTML =
        '<td>' + p.id + '</td>' +
        '<td>' + p.nome + '</td>' +
        '<td>' + (p.nascimento || '') + '</td>' +
        '<td>' + (p.medico_responsavel || '') + '</td>';
      tr.addEventListener('click', function () {
        loadProntuario(p.id);
      });
      patientsBody.appendChild(tr);
    });
  }

  async function loadProntuario(id) {
    prontuarioOutput.textContent = 'Carregando...';
    const res = await fetch('/api/prontuario/' + id, { headers: authHeaders() });
    const data = await res.json();
    prontuarioOutput.textContent = JSON.stringify(data, null, 2);
  }

  function enterApp() {
    loginPanel.classList.add('hidden');
    appArea.classList.remove('hidden');
    if (profile) {
      welcomeTitle.textContent = 'Olá, ' + profile.nome;
      welcomeSub.textContent = (profile.cargo || '') + ' · ' + (profile.email || '');
    }
    loadPatients();
  }

  function leaveApp() {
    token = null;
    profile = null;
    localStorage.removeItem('medcare_token');
    localStorage.removeItem('medcare_profile');
    appArea.classList.add('hidden');
    loginPanel.classList.remove('hidden');
    patientsBody.innerHTML = '';
    prontuarioOutput.textContent = 'Nenhum paciente selecionado.';
  }

  loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearError(loginMsg);
    const usuario = document.getElementById('usuario').value;
    const senha = document.getElementById('senha').value;
    try {
      const data = await login(usuario, senha);
      token = data.token;
      profile = { nome: data.nome, cargo: data.cargo, email: data.email };
      localStorage.setItem('medcare_token', token);
      localStorage.setItem('medcare_profile', JSON.stringify(profile));
      enterApp();
    } catch (err) {
      showError(loginMsg, err.message);
    }
  });

  document.getElementById('logout-btn').addEventListener('click', leaveApp);

  importForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearError(importMsg);
    importOutput.textContent = 'Importando...';
    const url = document.getElementById('import-url').value;
    try {
      const res = await fetch('/api/exames/importar', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ url: url })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Falha na importação');
      importOutput.textContent = data.resposta || JSON.stringify(data, null, 2);
    } catch (err) {
      importOutput.textContent = 'Erro: ' + err.message;
    }
  });

  if (token) enterApp();
})();
