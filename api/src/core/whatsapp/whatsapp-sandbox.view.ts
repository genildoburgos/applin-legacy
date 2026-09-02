export const WHATSAPP_SANDBOX_HTML = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>WhatsApp Lab · Applin</title>
  <style>
    :root { color-scheme: dark; --bg:#08111f; --panel:#101d2e; --panel-2:#15263a; --line:#263950; --text:#eff6ff; --muted:#91a4bb; --green:#42d392; --blue:#75a8ff; --danger:#ff8a8a; }
    * { box-sizing:border-box; }
    body { margin:0; min-height:100vh; background:radial-gradient(circle at 10% 0%,#18375a 0,transparent 38%),var(--bg); color:var(--text); font:15px/1.5 Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
    .shell { width:min(1160px,calc(100% - 32px)); margin:0 auto; padding:30px 0 42px; }
    header { display:flex; align-items:flex-start; justify-content:space-between; gap:24px; margin-bottom:24px; }
    .eyebrow { color:var(--green); font-size:12px; font-weight:800; letter-spacing:.14em; text-transform:uppercase; }
    h1 { margin:5px 0 7px; font-size:clamp(27px,4vw,40px); letter-spacing:-.04em; }
    .intro { margin:0; max-width:680px; color:var(--muted); }
    .badge { display:inline-flex; align-items:center; gap:8px; padding:8px 11px; border:1px solid #2f5c55; border-radius:999px; color:#b4f6d7; background:#11332e; white-space:nowrap; font-size:12px; font-weight:700; }
    .dot { width:7px; height:7px; border-radius:50%; background:var(--green); box-shadow:0 0 0 4px #235548; }
    .layout { display:grid; grid-template-columns:300px minmax(0,1fr); gap:18px; }
    .card { border:1px solid var(--line); border-radius:18px; background:rgba(16,29,46,.88); box-shadow:0 22px 70px rgba(0,0,0,.18); }
    .settings { padding:20px; height:max-content; }
    .settings h2 { margin:0 0 16px; font-size:15px; }
    label { display:block; margin:14px 0 6px; color:var(--muted); font-size:12px; font-weight:700; }
    input { width:100%; border:1px solid var(--line); border-radius:10px; padding:11px 12px; outline:0; background:#0b1727; color:var(--text); font:inherit; }
    input:focus { border-color:var(--blue); box-shadow:0 0 0 3px rgba(117,168,255,.13); }
    button { border:0; border-radius:10px; padding:11px 13px; cursor:pointer; color:#07131e; background:var(--green); font:700 13px inherit; }
    button.secondary { color:var(--text); background:#20334a; }
    button.danger { color:#ffd4d4; background:#472b39; }
    button:disabled { cursor:wait; opacity:.55; }
    .actions { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:18px; }
    .hint { margin:18px 0 0; padding-top:16px; border-top:1px solid var(--line); color:var(--muted); font-size:12px; }
    .hint code { color:#c8dcfa; }
    .chat { min-width:0; display:flex; min-height:620px; flex-direction:column; overflow:hidden; }
    .chat-top { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:17px 20px; border-bottom:1px solid var(--line); }
    .chat-title { font-weight:800; }
    .session { color:var(--muted); font-size:11px; font-family:ui-monospace,SFMono-Regular,monospace; }
    .messages { display:flex; flex:1; min-height:410px; flex-direction:column; gap:10px; padding:20px; overflow:auto; background:linear-gradient(180deg,rgba(11,23,39,.35),rgba(8,17,31,.1)); }
    .empty { margin:auto; max-width:340px; text-align:center; color:var(--muted); }
    .empty strong { display:block; margin-bottom:6px; color:var(--text); }
    .bubble-wrap { display:flex; flex-direction:column; max-width:min(78%,620px); }
    .bubble-wrap.inbound { align-self:flex-end; align-items:flex-end; }
    .bubble-wrap.outbound { align-self:flex-start; align-items:flex-start; }
    .bubble { padding:10px 13px; border-radius:14px; white-space:pre-wrap; overflow-wrap:anywhere; }
    .inbound .bubble { border-bottom-right-radius:4px; background:#195c50; }
    .outbound .bubble { border-bottom-left-radius:4px; background:var(--panel-2); }
    .meta { margin-top:3px; color:var(--muted); font-size:10px; }
    .composer { display:flex; gap:9px; padding:14px; border-top:1px solid var(--line); background:#0d1929; }
    .composer input { flex:1; }
    .error { min-height:20px; padding:0 20px 10px; color:var(--danger); font-size:12px; }
    @media (max-width:760px) { .shell { width:min(100% - 20px,600px); padding-top:20px; } header { flex-direction:column; gap:12px; } .layout { grid-template-columns:1fr; } .chat { min-height:540px; } .messages { min-height:330px; } }
  </style>
</head>
<body>
  <main class="shell">
    <header>
      <div><div class="eyebrow">Homologação · WhatsApp</div><h1>WhatsApp Lab</h1><p class="intro">Teste o fluxo como se fosse uma conversa real. Cada mensagem entra pelo webhook normalizado da API e as respostas do provider aparecem aqui.</p></div>
      <div class="badge"><span class="dot"></span> sandbox ativo</div>
    </header>
    <section class="layout">
      <aside class="card settings">
        <h2>Identidade do contato</h2>
        <label for="instance">Instância Evolution</label>
        <input id="instance" value="applin-homolog" autocomplete="off" />
        <label for="number">Número de teste</label>
        <input id="number" value="5587999999999" inputmode="numeric" autocomplete="off" />
        <label for="name">Nome exibido</label>
        <input id="name" value="Contato de teste" autocomplete="off" />
        <div class="actions"><button class="secondary" id="clear">Limpar conversa</button><button class="danger" id="new">Nova sessão</button></div>
        <p class="hint">Modo atual: <code id="mode">carregando…</code><br />A nova sessão remove também o marcador de primeiro contato do funil.</p>
      </aside>
      <section class="card chat">
        <div class="chat-top"><div class="chat-title">Conversa simulada</div><div class="session" id="session">—</div></div>
        <div class="messages" id="messages"><div class="empty"><strong>Nenhuma mensagem ainda</strong>Envie um “Olá” para disparar o início de contato.</div></div>
        <div class="error" id="error"></div>
        <form class="composer" id="form"><input id="text" placeholder="Digite a mensagem recebida pelo WhatsApp…" maxlength="2000" autocomplete="off" /><button id="send">Enviar</button></form>
      </section>
    </section>
  </main>
  <script>
    const $ = (id) => document.getElementById(id);
    let lastSignature = '';
    const query = () => new URLSearchParams({ instance: $('instance').value.trim(), number: $('number').value.trim() });
    const showError = (message) => { $('error').textContent = message || ''; };
    const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[char]));
    const render = (state) => {
      const signature = state.sessionId + ':' + state.messages.map((message) => message.id).join(',');
      $('session').textContent = 'sessão ' + state.sessionId.slice(0, 8);
      $('mode').textContent = state.mode;
      if (signature === lastSignature) return;
      lastSignature = signature;
      $('messages').innerHTML = state.messages.length ? state.messages.map((message) => '<div class="bubble-wrap ' + message.direction + '"><div class="bubble">' + escapeHtml(message.text) + '</div><div class="meta">' + (message.direction === 'inbound' ? 'você' : 'agente') + ' · ' + new Date(message.createdAt).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}) + '</div></div>').join('') : '<div class="empty"><strong>Nenhuma mensagem ainda</strong>Envie um “Olá” para disparar o início de contato.</div>';
      $('messages').scrollTop = $('messages').scrollHeight;
    };
    const load = async () => { try { const response = await fetch('/whatsapp/sandbox/api/session?' + query()); if (!response.ok) throw new Error('Não foi possível carregar a sessão.'); render(await response.json()); } catch (error) { showError(error.message); } };
    const mutate = async (path) => { try { showError(''); const response = await fetch('/whatsapp/sandbox/api/session/' + path, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({instance:$('instance').value.trim(),number:$('number').value.trim()}) }); if (!response.ok) throw new Error((await response.json()).message || 'Não foi possível atualizar a sessão.'); lastSignature = ''; render(await response.json()); } catch (error) { showError(error.message); } };
    $('form').addEventListener('submit', async (event) => { event.preventDefault(); const text = $('text').value.trim(); if (!text) return; $('send').disabled = true; showError(''); try { const response = await fetch('/whatsapp/sandbox/api/message', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({instance:$('instance').value.trim(),number:$('number').value.trim(),text, pushName:$('name').value.trim()}) }); if (!response.ok) throw new Error((await response.json()).message || 'Não foi possível enviar a mensagem.'); $('text').value = ''; lastSignature = ''; render(await response.json()); } catch (error) { showError(error.message); } finally { $('send').disabled = false; $('text').focus(); } });
    $('clear').addEventListener('click', () => mutate('clear'));
    $('new').addEventListener('click', () => mutate('new'));
    $('instance').addEventListener('change', () => { lastSignature = ''; load(); });
    $('number').addEventListener('change', () => { lastSignature = ''; load(); });
    load();
    window.setInterval(load, 1200);
  </script>
</body>
</html>`;
