/**
 * Auto Escola Aquino — frontend interativo
 * Agendamento com validação, localStorage e envio via WhatsApp
 */

(function () {
  "use strict";

  const STORAGE_KEY = "aquino_agendamentos_v1";
  const WHATSAPP_NUMBER = "556530521060";

  const SERVICE_LABELS = {
    "1a-habilitacao": "1ª Habilitação",
    adicao: "Adição de categoria",
    mudanca: "Mudança de categoria",
    renovacao: "Renovação de CNH",
    "aulas-praticas": "Aulas práticas",
    reciclagem: "Reciclagem / Infrações",
    avaliacao: "Avaliação / Orçamento",
    "exame-medico": "Orientação exames (médico/psico)",
    outro: "Outro assunto",
  };

  const UNIT_LABELS = {
    cpa: "CPA II — Cuiabá",
    centro: "Centro — Av. Ten. Cel. Duarte, 87",
    industriario: "Industriário — Cuiabá",
    chapada: "Chapada dos Guimarães",
  };

  const UNIT_MAPS = {
    cpa: {
      embed: "https://www.google.com/maps?q=Auto+Escola+Aquino+CPA+ll+Cuiab%C3%A1&z=15&output=embed",
      link: "https://maps.app.goo.gl/xG3KtM4m1UBtHUeC9",
      title: "Mapa Auto Escola Aquino CPA II",
    },
    centro: {
      embed: "https://www.google.com/maps?q=Av.+Tenente+Coronel+Duarte,+87,+Centro,+Cuiab%C3%A1+-+MT&z=16&output=embed",
      link: "https://www.google.com/maps/search/?api=1&query=Av.+Tenente+Coronel+Duarte,+87,+Centro,+Cuiab%C3%A1+-+MT",
      title: "Mapa Auto Escola Aquino Centro",
    },
    industriario: {
      embed: "https://www.google.com/maps?q=Industri%C3%A1rio,+Cuiab%C3%A1+-+MT&z=14&output=embed",
      link: "https://www.google.com/maps/search/?api=1&query=Industri%C3%A1rio,+Cuiab%C3%A1+-+MT",
      title: "Mapa região Industriário",
    },
    chapada: {
      embed: "https://www.google.com/maps?q=Chapada+dos+Guimar%C3%A3es+-+MT&z=14&output=embed",
      link: "https://www.google.com/maps/search/?api=1&query=Chapada+dos+Guimar%C3%A3es+-+MT",
      title: "Mapa Chapada dos Guimarães",
    },
  };

  // ---------- Utils ----------
  function $(sel, root = document) {
    return root.querySelector(sel);
  }

  function $$(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function onlyDigits(str) {
    return String(str || "").replace(/\D/g, "");
  }

  function formatPhone(value) {
    const d = onlyDigits(value).slice(0, 11);
    if (d.length <= 2) return d.length ? `(${d}` : "";
    if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }

  function formatCPF(value) {
    const d = onlyDigits(value).slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
    if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
  }

  function isValidCPF(cpf) {
    const s = onlyDigits(cpf);
    if (s.length !== 11 || /^(\d)\1+$/.test(s)) return false;
    let sum = 0;
    for (let i = 0; i < 9; i++) sum += Number(s[i]) * (10 - i);
    let rev = (sum * 10) % 11;
    if (rev === 10) rev = 0;
    if (rev !== Number(s[9])) return false;
    sum = 0;
    for (let i = 0; i < 10; i++) sum += Number(s[i]) * (11 - i);
    rev = (sum * 10) % 11;
    if (rev === 10) rev = 0;
    return rev === Number(s[10]);
  }

  function formatDateBR(iso) {
    if (!iso) return "—";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  }

  function loadAppointments() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveAppointments(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function uid() {
    return `aq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  // ---------- Header / nav ----------
  function initHeader() {
    const header = $("#header");
    const menuBtn = $("#menuBtn");
    const nav = $("#nav");

    const onScroll = () => {
      if (!header) return;
      header.classList.toggle("scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (menuBtn && nav) {
      menuBtn.addEventListener("click", () => {
        nav.classList.toggle("open");
      });

      $$("a", nav).forEach((link) => {
        link.addEventListener("click", () => nav.classList.remove("open"));
      });
    }
  }

  // ---------- Units / map ----------
  function initUnits() {
    const list = $("#unitsList");
    const mapFrame = $("#mapFrame");
    const mapDirections = $("#mapDirections");
    const unidadeSelect = $("#unidade");

    if (!list) return;

    $$(".unit-card", list).forEach((btn) => {
      btn.addEventListener("click", () => {
        $$(".unit-card", list).forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        const key = btn.dataset.unit;
        const data = UNIT_MAPS[key];
        if (data && mapFrame) {
          mapFrame.src = data.embed;
          mapFrame.title = data.title;
        }
        if (data && mapDirections) {
          mapDirections.href = data.link;
        }
        if (unidadeSelect && key) {
          unidadeSelect.value = key;
        }
      });
    });
  }

  // ---------- Service deep-links ----------
  function initServiceLinks() {
    $$("[data-service]").forEach((el) => {
      el.addEventListener("click", () => {
        const service = el.getAttribute("data-service");
        const select = $("#servico");
        if (select && service) {
          select.value = service;
        }
      });
    });
  }

  // ---------- Date min = today ----------
  function initDateMin() {
    const dataInput = $("#data");
    if (!dataInput) return;
    const today = new Date();
    const iso = today.toISOString().slice(0, 10);
    dataInput.min = iso;
  }

  // ---------- Masks ----------
  function initMasks() {
    const tel = $("#telefone");
    const cpf = $("#cpf");

    if (tel) {
      tel.addEventListener("input", () => {
        const start = tel.selectionStart;
        const before = tel.value.length;
        tel.value = formatPhone(tel.value);
        const diff = tel.value.length - before;
        if (start != null) tel.setSelectionRange(start + diff, start + diff);
      });
    }

    if (cpf) {
      cpf.addEventListener("input", () => {
        cpf.value = formatCPF(cpf.value);
      });
    }
  }

  // ---------- Appointments UI ----------
  function renderAppointments() {
    const box = $("#appointmentsList");
    if (!box) return;

    const list = loadAppointments().slice().reverse();
    if (!list.length) {
      box.innerHTML = '<p class="muted">Nenhum agendamento ainda neste dispositivo.</p>';
      return;
    }

    box.innerHTML = list
      .slice(0, 8)
      .map((a) => {
        const service = SERVICE_LABELS[a.servico] || a.servico;
        const unit = UNIT_LABELS[a.unidade] || a.unidade;
        return `
          <div class="appointment-item">
            <strong>${escapeHtml(a.nome)}</strong>
            <span>${escapeHtml(service)} · ${escapeHtml(formatDateBR(a.data))} às ${escapeHtml(a.horario)}</span><br />
            <span>${escapeHtml(unit)}</span>
            <div class="status">${escapeHtml(a.status || "Pendente de confirmação")}</div>
          </div>
        `;
      })
      .join("");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---------- Modal ----------
  function openModal(appointment) {
    const modal = $("#successModal");
    const body = $("#modalBody");
    const wa = $("#modalWhatsapp");
    if (!modal) return;

    const service = SERVICE_LABELS[appointment.servico] || appointment.servico;
    const unit = UNIT_LABELS[appointment.unidade] || appointment.unidade;

    if (body) {
      body.innerHTML = `
        <strong>${escapeHtml(appointment.nome)}</strong><br />
        ${escapeHtml(service)}
        ${appointment.categoria ? ` · Cat. ${escapeHtml(appointment.categoria)}` : ""}<br />
        ${escapeHtml(formatDateBR(appointment.data))} às ${escapeHtml(appointment.horario)}<br />
        ${escapeHtml(unit)}
      `;
    }

    if (wa) {
      wa.href = buildWhatsAppUrl(appointment);
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    const modal = $("#successModal");
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  function initModal() {
    $$("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });
  }

  function buildWhatsAppUrl(a) {
    const service = SERVICE_LABELS[a.servico] || a.servico;
    const unit = UNIT_LABELS[a.unidade] || a.unidade;
    const lines = [
      "Olá! Gostaria de confirmar meu agendamento na *Aquino CFC · CPA II*:",
      "",
      `*Nome:* ${a.nome}`,
      `*Telefone:* ${a.telefone}`,
      a.email ? `*E-mail:* ${a.email}` : null,
      a.cpf ? `*CPF:* ${a.cpf}` : null,
      `*Serviço:* ${service}`,
      a.categoria ? `*Categoria:* ${a.categoria}` : null,
      `*Unidade:* ${unit}`,
      `*Data:* ${formatDateBR(a.data)}`,
      `*Horário:* ${a.horario}`,
      `*Preferência de contato:* ${a.preferencia || "whatsapp"}`,
      a.mensagem ? `*Observações:* ${a.mensagem}` : null,
    ].filter(Boolean);

    const text = encodeURIComponent(lines.join("\n"));
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
  }

  // ---------- Form validation & submit ----------
  function setError(el, on) {
    if (!el) return;
    el.classList.toggle("error", !!on);
  }

  function validateForm(form) {
    let ok = true;
    const nome = form.nome;
    const telefone = form.telefone;
    const servico = form.servico;
    const unidade = form.unidade;
    const data = form.data;
    const horario = form.horario;
    const lgpd = form.lgpd;
    const cpf = form.cpf;
    const email = form.email;

    $$(".error", form).forEach((el) => el.classList.remove("error"));

    if (!nome.value.trim() || nome.value.trim().length < 3) {
      setError(nome, true);
      ok = false;
    }

    const phoneDigits = onlyDigits(telefone.value);
    if (phoneDigits.length < 10) {
      setError(telefone, true);
      ok = false;
    }

    if (!servico.value) {
      setError(servico, true);
      ok = false;
    }

    if (!unidade.value) {
      setError(unidade, true);
      ok = false;
    }

    if (!data.value) {
      setError(data, true);
      ok = false;
    } else {
      const chosen = new Date(data.value + "T12:00:00");
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (chosen < today) {
        setError(data, true);
        ok = false;
      }
      // Domingo
      if (chosen.getDay() === 0) {
        setError(data, true);
        ok = false;
        alert("Não atendemos aos domingos. Escolha outro dia.");
      }
    }

    if (!horario.value) {
      setError(horario, true);
      ok = false;
    }

    // Sábado só até 12h
    if (data.value && horario.value) {
      const day = new Date(data.value + "T12:00:00").getDay();
      const hour = Number(horario.value.split(":")[0]);
      if (day === 6 && hour >= 12) {
        setError(horario, true);
        ok = false;
        alert("Aos sábados o atendimento é até 12:00. Escolha outro horário.");
      }
    }

    if (cpf.value.trim() && !isValidCPF(cpf.value)) {
      setError(cpf, true);
      ok = false;
      alert("CPF inválido. Corrija ou deixe em branco.");
    }

    if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      setError(email, true);
      ok = false;
    }

    if (!lgpd.checked) {
      ok = false;
      alert("É necessário concordar com o uso dos dados (LGPD) para continuar.");
    }

    return ok;
  }

  function initForm() {
    const form = $("#bookingForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validateForm(form)) {
        const firstError = form.querySelector(".error");
        if (firstError) firstError.focus();
        return;
      }

      const appointment = {
        id: uid(),
        createdAt: new Date().toISOString(),
        nome: form.nome.value.trim(),
        telefone: form.telefone.value.trim(),
        email: form.email.value.trim(),
        cpf: form.cpf.value.trim(),
        servico: form.servico.value,
        categoria: form.categoria.value,
        unidade: form.unidade.value,
        preferencia: form.preferencia.value,
        data: form.data.value,
        horario: form.horario.value,
        mensagem: form.mensagem.value.trim(),
        status: "Pendente de confirmação",
      };

      const list = loadAppointments();
      list.push(appointment);
      saveAppointments(list);
      renderAppointments();

      form.reset();
      initDateMin();
      openModal(appointment);
    });
  }

  // ---------- Year ----------
  function initYear() {
    const el = $("#year");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  // ---------- Boot ----------
  document.addEventListener("DOMContentLoaded", () => {
    initHeader();
    initUnits();
    initServiceLinks();
    initDateMin();
    initMasks();
    initForm();
    initModal();
    initYear();
    renderAppointments();
  });
})();
