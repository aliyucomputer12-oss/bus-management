/*
  scripts.js - Complete prototype (Phases 1-10)
  All data stored in localStorage.
  Mobile-first UI with FAB and bottom navigation.
*/

(function () {
  /* ---------- Elements ---------- */
  const authEl = document.getElementById('auth');
  const loginView = document.getElementById('loginView');
  const signupView = document.getElementById('signupView');
  const appEl = document.getElementById('app');
  const main = document.getElementById('main');
  const fab = document.getElementById('fab');
  const themeToggle = document.getElementById('themeToggle');
  const navItems = Array.from(document.querySelectorAll('.nav-item'));

  /* ---------- Helpers ---------- */
  function uid() { return Date.now() + Math.floor(Math.random()*999); }
  function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }
  function load(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } }
  function money(n){ return '₦' + Number(n||0).toLocaleString(); }

  /* ---------- Initialize Storage ---------- */
  function initStorage(){
    if(!localStorage.getItem('user')) localStorage.setItem('user', JSON.stringify({}));
    if(!localStorage.getItem('loggedIn')) localStorage.setItem('loggedIn', 'false');
    if(!localStorage.getItem('buses')) save('buses', []);
    if(!localStorage.getItem('drivers')) save('drivers', []);
    if(!localStorage.getItem('revenue')) save('revenue', []);
    if(!localStorage.getItem('expenses')) save('expenses', []);
    if(!localStorage.getItem('maintenance')) save('maintenance', []);
    if(!localStorage.getItem('trips')) save('trips', []);
    if(!localStorage.getItem('profile')) save('profile', {});
    if(!localStorage.getItem('theme')) save('theme', 'light');
  }

  initStorage();

  /* ---------- Simple state accessors ---------- */
  function buses(){ return load('buses', []); }
  function drivers(){ return load('drivers', []); }
  function revenue(){ return load('revenue', []); }
  function expenses(){ return load('expenses', []); }
  function maint(){ return load('maintenance', []); }
  function trips(){ return load('trips', []); }
  function profile(){ return load('profile', {}); }

  /* ---------- THEME ---------- */
  (function applyTheme(){
    if(load('theme','light') === 'dark') document.documentElement.classList.add('dark');
  })();

  themeToggle.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    save('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  });

  /* ---------- AUTH ---------- */
  // show signup/login
  document.getElementById('showSignup').addEventListener('click', ()=>{ loginView.classList.add('hidden'); signupView.classList.remove('hidden'); });
  document.getElementById('showLogin').addEventListener('click', ()=>{ signupView.classList.add('hidden'); loginView.classList.remove('hidden'); });

  // signup
  document.getElementById('btnSignup').addEventListener('click', () => {
    const email = document.getElementById('signupEmail').value?.trim();
    const pass = document.getElementById('signupPassword').value;
    if(!email || !pass) return alert('Fill both fields');
    save('user', { email, pass });
    alert('Account created — please login');
    signupView.classList.add('hidden'); loginView.classList.remove('hidden');
  });

  // login
  document.getElementById('btnLogin').addEventListener('click', () => {
    const email = document.getElementById('loginEmail').value?.trim();
    const pass = document.getElementById('loginPassword').value;
    const user = load('user', {});
    if(!user.email || user.email !== email || user.pass !== pass) return alert('Invalid credentials');
    localStorage.setItem('loggedIn','true');
    showApp();
    loadScreen('dashboard');
  });

  // if already logged in show app
  if(localStorage.getItem('loggedIn') === 'true') {
    showApp();
  } else {
    authEl.classList.remove('hidden');
  }

  function showApp(){
    authEl.classList.add('hidden');
    appEl.classList.remove('hidden');
    authEl.classList.add('hidden');
  }

  /* ---------- NAVIGATION ---------- */
  navItems.forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelector('.nav-item.active')?.classList.remove('active');
      btn.classList.add('active');
      const screen = btn.dataset.screen;
      loadScreen(screen);
    });
  });

  // show/hide FAB helper
  function showFAB(show=true, label='+', cb=null){
    if(show){
      fab.classList.remove('hidden'); fab.textContent = label;
      fab.onclick = cb;
    } else {
      fab.classList.add('hidden'); fab.onclick = null;
    }
  }

  /* ---------- SCREENS ROUTER ---------- */
  function loadScreen(name){
    // clear main
    main.innerHTML = '';
    showFAB(false);

    switch(name){
      case 'dashboard': renderDashboard(); break;
      case 'buses': renderBuses(); break;
      case 'drivers': renderDrivers(); break;
      case 'finance': renderFinance(); break;
      case 'maintenance': renderMaintenance(); break;
      case 'trips': renderTrips(); break;
      case 'settings': renderSettings(); break;
      default: renderDashboard();
    }
  }

  /* ================= PHASE 10: ANALYTICS DASHBOARD ================= */
  function renderDashboard(){
    const t = trips();
    const b = buses();
    const d = drivers();

    // analytics
    const totalTrips = t.length;
    const jos = t.filter(x=>x.route === 'Jos → Bukuru').length;
    const bukuru = t.filter(x=>x.route === 'Bukuru → Jos').length;

    const busCounts = {}; t.forEach(tr => busCounts[tr.busId] = (busCounts[tr.busId]||0)+1);
    const topBusId = Object.entries(busCounts).sort((a,b)=>b[1]-a[1])[0]?.[0] || null;
    const topBusLabel = topBusId ? (b.find(x=>String(x.id) === String(topBusId))?.plate || topBusId) : '—';

    const driverCounts = {}; t.forEach(tr => driverCounts[tr.driver] = (driverCounts[tr.driver]||0)+1);
    const topDriver = Object.entries(driverCounts).sort((a,b)=>b[1]-a[1])[0]?.[0] || '—';

    main.innerHTML = `
      <div class="section-title"><h2>Analytics</h2><div class="kv small">Prototype (Local)</div></div>

      <div class="stats-grid">
        <div class="stats-card"><div class="small">Total Trips</div><div style="font-size:20px;font-weight:700;margin-top:6px">${totalTrips}</div></div>
        <div class="stats-card"><div class="small">Jos → Bukuru</div><div style="font-size:20px;font-weight:700;margin-top:6px">${jos}</div></div>
        <div class="stats-card"><div class="small">Bukuru → Jos</div><div style="font-size:20px;font-weight:700;margin-top:6px">${bukuru}</div></div>
        <div class="stats-card"><div class="small">Top Bus</div><div style="font-size:16px;font-weight:700;margin-top:6px">${topBusLabel}</div></div>
        <div class="stats-card"><div class="small">Top Driver</div><div style="font-size:16px;font-weight:700;margin-top:6px">${topDriver}</div></div>
      </div>

      <h3 style="margin-top:8px">Trips per hour</h3>
      <div id="hourChart" class="bar-chart"></div>
    `;

    renderTripsPerHourChart();
  }

  function renderTripsPerHourChart(){
    const container = document.getElementById('hourChart');
    const t = trips();
    const counts = new Array(24).fill(0);
    t.forEach(tr=>{
      try {
        const h = new Date(tr.departure).getHours();
        counts[h] = (counts[h]||0)+1;
      } catch {}
    });
    const max = Math.max(...counts,1);
    container.innerHTML = '';
    counts.forEach((c,i)=>{
      const row = document.createElement('div'); row.className='bar-row';
      const label = document.createElement('div'); label.className='bar-label'; label.textContent = i + ':00';
      const bar = document.createElement('div'); bar.className='bar-fill'; bar.style.width = (c/max*100) + '%';
      row.appendChild(label); row.appendChild(bar); container.appendChild(row);
    });
  }

  /* ================= PHASE 4: BUS MANAGEMENT ================= */
  function renderBuses(){
    const b = buses();
    main.innerHTML = `
      <div class="section-title"><h2>Buses</h2><div class="kv small">${b.length} buses</div></div>

      <div class="card">
        <div class="form-row"><input id="busPlate" class="input" placeholder="Plate (e.g. JOS-123)" /></div>
        <div class="form-row">
          <select id="busAssignDriver" class="select"><option value="">Assign driver (optional)</option></select>
        </div>
        <div class="form-row">
          <select id="busStatusSelect" class="select"><option value="on-road">On Road</option><option value="off-road">Off Road</option></select>
          <button id="btnAddBus" class="btn primary">Add Bus</button>
        </div>
      </div>

      <div id="busList" class="list"></div>
    `;

    populateDriverAssign('busAssignDriver');
    document.getElementById('btnAddBus').addEventListener('click', () => {
      const plate = document.getElementById('busPlate').value.trim();
      const driverId = document.getElementById('busAssignDriver').value || null;
      const status = document.getElementById('busStatusSelect').value;
      if(!plate) return alert('Please enter plate number');
      const newBus = { id: uid(), plate, driverId, status };
      const data = buses(); data.push(newBus); save('buses', data);
      document.getElementById('busPlate').value = '';
      renderBuses(); // refresh
    });

    renderBusList();
    showFAB(true,'＋', ()=>{ document.getElementById('busPlate').focus(); });
  }

  function populateDriverAssign(selectId){
    const sel = document.getElementById(selectId);
    if(!sel) return;
    sel.innerHTML = '<option value="">Assign driver (optional)</option>';
    drivers().forEach(d => {
      const opt = document.createElement('option'); opt.value = d.id; opt.textContent = d.name; sel.appendChild(opt);
    });
  }

  function renderBusList(){
    const listEl = document.getElementById('busList');
    const b = buses();
    listEl.innerHTML = '';
    if(b.length === 0){ listEl.innerHTML = '<div class="card small">No buses yet</div>'; return; }
    b.forEach(bus => {
      const item = document.createElement('div'); item.className='item';
      const driverName = drivers().find(d=>String(d.id) === String(bus.driverId))?.name || '—';
      item.innerHTML = `<div><div style="font-weight:700">${bus.plate}</div><div class="small">Driver: ${driverName} • Status: ${bus.status}</div></div>
        <div style="display:flex;gap:8px">
          <button class="btn" onclick="toggleBusStatus('${bus.id}')">↻</button>
          <button class="btn" style="background:${'var(--danger)'};color:#fff" onclick="removeBus('${bus.id}')">✕</button>
        </div>`;
      listEl.appendChild(item);
    });
  }

  window.toggleBusStatus = function(id){
    const arr = buses();
    const bus = arr.find(x=>String(x.id)===String(id));
    if(!bus) return;
    bus.status = bus.status === 'on-road' ? 'off-road' : 'on-road';
    save('buses', arr); renderBusList();
  };

  window.removeBus = function(id){
    if(!confirm('Delete this bus?')) return;
    let arr = buses(); arr = arr.filter(x=>String(x.id)!==String(id)); save('buses', arr); renderBuses();
  };

  /* ================= PHASE 5: DRIVER MANAGEMENT ================= */
  function renderDrivers(){
    const d = drivers();
    main.innerHTML = `
      <div class="section-title"><h2>Drivers</h2><div class="kv small">${d.length} drivers</div></div>

      <div class="card">
        <div class="form-row">
          <input id="driverName" class="input" placeholder="Full name" />
        </div>
        <div class="form-row">
          <input id="driverPhone" class="input" placeholder="Phone number" />
          <input id="driverLicense" class="input" placeholder="License no." />
        </div>
        <div class="form-row">
          <button id="btnAddDriver" class="btn primary">Add Driver</button>
        </div>
      </div>

      <div id="driverList" class="list"></div>
    `;
    document.getElementById('btnAddDriver').addEventListener('click', ()=>{
      const name = document.getElementById('driverName').value.trim();
      const phone = document.getElementById('driverPhone').value.trim();
      const license = document.getElementById('driverLicense').value.trim();
      if(!name || !phone || !license) return alert('Fill all fields');
      const arr = drivers(); arr.push({ id: uid(), name, phone, license, assignedBus: null }); save('drivers', arr);
      document.getElementById('driverName').value = ''; document.getElementById('driverPhone').value=''; document.getElementById('driverLicense').value='';
      renderDrivers();
    });
    renderDriverList();
    showFAB(true,'＋', ()=>{ document.getElementById('driverName').focus(); });
  }

  function renderDriverList(){
    const listEl = document.getElementById('driverList');
    const d = drivers();
    listEl.innerHTML = '';
    if(d.length===0){ listEl.innerHTML = '<div class="card small">No drivers yet</div>'; return; }
    d.forEach(driver=>{
      const item = document.createElement('div'); item.className='item';
      const assigned = driver.assignedBus ? (buses().find(b=>String(b.id)===String(driver.assignedBus))?.plate || '—') : 'None';
      item.innerHTML = `<div><div style="font-weight:700">${driver.name}</div><div class="small">${driver.phone} • License: ${driver.license}</div><div class="small">Assigned: ${assigned}</div></div>
        <div style="display:flex;flex-direction:column;gap:6px">
          <button class="btn" onclick="promptAssign('${driver.id}')">Assign</button>
          <button class="btn" style="background:var(--danger);color:#fff" onclick="deleteDriver('${driver.id}')">Delete</button>
        </div>`;
      listEl.appendChild(item);
    });
  }

  window.promptAssign = function(driverId){
    const busPlate = prompt('Enter plate or ID of bus to assign (exact plate or ID). Leave empty to unassign:');
    const arr = drivers();
    const dr = arr.find(x=>String(x.id)===String(driverId));
    if(!dr) return;
    if(!busPlate){ dr.assignedBus = null; save('drivers', arr); renderDriverList(); return; }
    // find bus by plate or id
    const bus = buses().find(b=>String(b.plate)===String(busPlate) || String(b.id)===String(busPlate));
    if(!bus) return alert('Bus not found (use plate or id)');
    dr.assignedBus = bus.id; save('drivers', arr); renderDriverList();
  };

  window.deleteDriver = function(id){
    if(!confirm('Delete driver?')) return;
    let arr = drivers(); arr = arr.filter(x=>String(x.id)!==String(id)); save('drivers', arr); renderDrivers();
  };

  /* ================= PHASE 6: FINANCE ================= */
  function renderFinance(){
    main.innerHTML = `
      <div class="section-title"><h2>Finance</h2><div class="kv small">Revenue & Expenses</div></div>

      <div class="card">
        <div class="small">Add Revenue</div>
        <div class="form-row"><input id="revAmount" class="input" type="number" placeholder="Amount" /><input id="revDesc" class="input" placeholder="Description" /></div>
        <div class="form-row"><button id="btnAddRev" class="btn primary">Add Revenue</button></div>
      </div>

      <div class="card">
        <div class="small">Add Expense</div>
        <div class="form-row"><input id="expAmount" class="input" type="number" placeholder="Amount" /><input id="expDesc" class="input" placeholder="Description" /></div>
        <div class="form-row"><button id="btnAddExp" class="btn primary">Add Expense</button></div>
      </div>

      <div class="card">
        <div class="small">Summary</div>
        <div id="financeSummary" style="margin-top:8px"></div>
      </div>
    `;
    document.getElementById('btnAddRev').addEventListener('click', ()=> {
      const am = Number(document.getElementById('revAmount').value); const d = document.getElementById('revDesc').value.trim();
      if(!am || !d) return alert('Fill fields');
      const arr = revenue(); arr.push({ id: uid(), amount: am, desc: d, date: new Date().toISOString() }); save('revenue', arr); renderFinance();
    });
    document.getElementById('btnAddExp').addEventListener('click', ()=> {
      const am = Number(document.getElementById('expAmount').value); const d = document.getElementById('expDesc').value.trim();
      if(!am || !d) return alert('Fill fields');
      const arr = expenses(); arr.push({ id: uid(), amount: am, desc: d, date: new Date().toISOString() }); save('expenses', arr); renderFinance();
    });
    renderFinanceSummary();
  }

  function renderFinanceSummary(){
    const rev = revenue(); const exp = expenses();
    const totalRev = rev.reduce((s,x)=>s+(x.amount||0),0); const totalExp = exp.reduce((s,x)=>s+(x.amount||0),0);
    const balance = totalRev - totalExp;
    document.getElementById('financeSummary').innerHTML = `<div class="small">Total Revenue: ${money(totalRev)}</div><div class="small">Total Expenses: ${money(totalExp)}</div><div style="margin-top:8px;font-weight:700">Balance: ${money(balance)}</div>`;
  }

  /* ================= PHASE 7: MAINTENANCE ================= */
  function renderMaintenance(){
    main.innerHTML = `
      <div class="section-title"><h2>Repairs</h2><div class="kv small">Track off-road & repairs</div></div>

      <div class="card">
        <div class="form-row"><select id="maintBusSelect" class="select"></select></div>
        <div class="form-row"><input id="maintStart" class="input" type="date" /><input id="maintEnd" class="input" type="date" /></div>
        <div class="form-row"><input id="maintDesc" class="input" placeholder="Description" /></div>
        <div class="form-row"><button id="btnAddMaint" class="btn primary">Add Maintenance</button></div>
      </div>

      <div id="maintList" class="list"></div>
    `;
    populateMaintBusSelect();
    document.getElementById('btnAddMaint').addEventListener('click', ()=>{
      const busId = document.getElementById('maintBusSelect').value;
      const start = document.getElementById('maintStart').value;
      const end = document.getElementById('maintEnd').value;
      const desc = document.getElementById('maintDesc').value.trim();
      if(!busId || !start || !end || !desc) return alert('Fill all fields');
      const arr = maint(); arr.push({ id: uid(), busId, start, end, desc, status: 'off-road' }); save('maintenance', arr);
      // mark bus off-road
      const busArr = buses(); const bus = busArr.find(x=>String(x.id)===String(busId)); if(bus) { bus.status = 'off-road'; save('buses', busArr); }
      renderMaintenance();
    });
    renderMaintList();
  }

  function populateMaintBusSelect(){
    const sel = document.getElementById('maintBusSelect'); sel.innerHTML = '';
    buses().forEach(b => { const opt = document.createElement('option'); opt.value = b.id; opt.textContent = b.plate; sel.appendChild(opt); });
  }

  function renderMaintList(){
    const listEl = document.getElementById('maintList'); const arr = maint(); listEl.innerHTML = '';
    if(arr.length===0){ listEl.innerHTML = '<div class="card small">No maintenance records</div>'; return; }
    arr.forEach(r=>{
      const bus = buses().find(b=>String(b.id)===String(r.busId));
      const item = document.createElement('div'); item.className='item';
      item.innerHTML = `<div><div style="font-weight:700">${bus?bus.plate:'—'}</div><div class="small">${r.desc} • ${r.start} → ${r.end}</div></div><div><button class="btn" onclick="completeMaintenance('${r.id}')">Complete</button> <button class="btn" style="background:var(--danger);color:#fff" onclick="removeMaintenance('${r.id}')">Delete</button></div>`;
      listEl.appendChild(item);
    });
  }

  window.completeMaintenance = function(id){
    if(!confirm('Mark maintenance as complete?')) return;
    let arr = maint(); const rec = arr.find(x=>String(x.id)===String(id)); if(!rec) return;
    // set bus status to on-road
    const busArr = buses(); const bus = busArr.find(x=>String(x.id)===String(rec.busId)); if(bus) { bus.status='on-road'; save('buses', busArr); }
    // remove record
    arr = arr.filter(x=>String(x.id)!==String(id)); save('maintenance', arr); renderMaintenance();
  };

  window.removeMaintenance = function(id){
    if(!confirm('Delete maintenance record?')) return;
    let arr = maint(); arr = arr.filter(x=>String(x.id)!==String(id)); save('maintenance', arr); renderMaintenance();
  };

  /* ================= PHASE 9: TRIP MANAGEMENT ================= */
  function renderTrips(){
    main.innerHTML = `
      <div class="section-title"><h2>Trips</h2><div class="kv small">Create and view trips</div></div>

      <div class="card">
        <div class="form-row"><select id="tripBusSelect" class="select"></select><select id="tripDriverSelect" class="select"></select></div>
        <div class="form-row"><select id="tripRoute" class="select"><option>Jos → Bukuru</option><option>Bukuru → Jos</option></select></div>
        <div class="form-row"><input id="tripDeparture" class="input" type="datetime-local"/><input id="tripArrival" class="input" type="datetime-local"/></div>
        <div class="form-row"><button id="btnAddTrip" class="btn primary">Save Trip</button></div>
      </div>

      <div id="tripList" class="list"></div>
    `;
    populateTripDropdowns();
    document.getElementById('btnAddTrip').addEventListener('click', () => {
      const busId = document.getElementById('tripBusSelect').value;
      const driverId = document.getElementById('tripDriverSelect').value;
      const route = document.getElementById('tripRoute').value;
      const departure = document.getElementById('tripDeparture').value;
      const arrival = document.getElementById('tripArrival').value;
      if(!busId || !driverId || !departure || !arrival) return alert('Fill all fields');
      const dr = drivers().find(x=>String(x.id)===String(driverId));
      const newTrip = { id: uid(), busId, driver: dr?dr.name:driverId, route, departure, arrival };
      const arr = trips(); arr.push(newTrip); save('trips', arr);
      renderTrips(); // refresh
    });
    renderTripList();
    showFAB(true,'＋', ()=>{ document.getElementById('tripDeparture').focus(); });
  }

  function populateTripDropdowns(){
    const busSel = document.getElementById('tripBusSelect'); const drvSel = document.getElementById('tripDriverSelect');
    busSel.innerHTML=''; drvSel.innerHTML='';
    buses().forEach(b=>{ const o=document.createElement('option'); o.value=b.id; o.textContent=b.plate; busSel.appendChild(o); });
    drivers().forEach(d=>{ const o=document.createElement('option'); o.value=d.id; o.textContent=d.name; drvSel.appendChild(o); });
  }

  function renderTripList(){
    const list = document.getElementById('tripList'); const arr = trips(); list.innerHTML='';
    if(arr.length===0){ list.innerHTML='<div class="card small">No trips recorded</div>'; return; }
    arr.forEach(t=>{
      const bus = buses().find(b=>String(b.id)===String(t.busId));
      const item = document.createElement('div'); item.className='item';
      item.innerHTML = `<div><div style="font-weight:700">${bus?bus.plate:'—'}</div><div class="small">${t.route} • ${t.driver}</div><div class="small">${new Date(t.departure).toLocaleString()} → ${new Date(t.arrival).toLocaleString()}</div></div>
        <div><button class="btn" style="background:var(--danger);color:#fff" onclick="deleteTrip('${t.id}')">Delete</button></div>`;
      list.appendChild(item);
    });
  }

  window.deleteTrip = function(id){
    if(!confirm('Delete trip?')) return;
    let arr = trips(); arr = arr.filter(x=>String(x.id)!==String(id)); save('trips', arr); renderTrips();
  };

  /* ================= PHASE 11: SETTINGS & PROFILE (part of earlier phases) ================= */
  function renderSettings(){
    const p = profile();
    main.innerHTML = `
      <div class="section-title"><h2>Settings</h2><div class="kv small">Profile & backup</div></div>

      <div class="card">
        <div class="form-row"><input id="profileName" class="input" placeholder="Your name" value="${p.name||''}" /></div>
        <div class="form-row"><input id="profileEmail" class="input" placeholder="Email" value="${p.email||''}" /></div>
        <div class="form-row"><select id="profileTheme" class="select"><option value="light">Light</option><option value="dark">Dark</option></select></div>
        <div class="form-row"><button id="btnSaveProfile" class="btn primary">Save Profile</button></div>
      </div>

      <div class="card">
        <div class="small">Data Backup</div>
        <div style="display:flex;gap:8px;margin-top:8px">
          <button id="btnExport" class="btn">Export JSON</button>
          <label class="btn" style="display:inline-block;cursor:pointer"><input id="importFile" type="file" accept="application/json" style="display:none" />Import JSON</label>
        </div>
        <div style="margin-top:8px" class="small">Warning: Import will replace local data.</div>
      </div>

      <div style="margin-top:12px"><button id="btnLogout" class="btn" style="background:var(--danger);color:#fff">Logout</button></div>
    `;
    document.getElementById('profileTheme').value = load('theme','light');
    document.getElementById('btnSaveProfile').addEventListener('click', ()=>{
      const name = document.getElementById('profileName').value.trim();
      const email = document.getElementById('profileEmail').value.trim();
      const theme = document.getElementById('profileTheme').value;
      save('profile', { name, email, theme }); save('theme', theme); if(theme==='dark') document.documentElement.classList.add('dark'); else document.documentElement.classList.remove('dark');
      alert('Profile saved');
    });

    document.getElementById('btnExport').addEventListener('click', ()=>{
      const payload = {
        buses: buses(), drivers: drivers(), revenue: revenue(), expenses: expenses(), maintenance: maint(), trips: trips(), profile: profile()
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {type:'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'bus-manager-backup.json'; a.click(); URL.revokeObjectURL(url);
    });

    document.getElementById('importFile').addEventListener('change', (e)=>{
      const f = e.target.files[0]; if(!f) return;
      const reader = new FileReader(); reader.onload = (ev)=>{
        try {
          const data = JSON.parse(ev.target.result);
          if(confirm('Importing will overwrite current data. Continue?')){
            if(data.buses) save('buses', data.buses);
            if(data.drivers) save('drivers', data.drivers);
            if(data.revenue) save('revenue', data.revenue);
            if(data.expenses) save('expenses', data.expenses);
            if(data.maintenance) save('maintenance', data.maintenance);
            if(data.trips) save('trips', data.trips);
            if(data.profile) save('profile', data.profile);
            alert('Import completed. Reloading...');
            location.reload();
          }
        } catch(err){ alert('Invalid file'); }
      }; reader.readAsText(f);
    });

    document.getElementById('btnLogout').addEventListener('click', ()=>{ localStorage.setItem('loggedIn','false'); location.reload(); });
  }

  /* ---------- default screen ---------- */
  // If logged in show dashboard on start, else show auth (handled earlier)
  if(localStorage.getItem('loggedIn') === 'true') loadScreen('dashboard');

  // expose loadScreen for direct usage
  window.loadScreen = loadScreen;

})();
