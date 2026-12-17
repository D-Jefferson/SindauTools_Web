import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./home.css";
import "../../assets/global.css";
import FotoBiometria from "../FotoBiometria/fotobiometria";
import Matricula from "../Matricula/matricula";
import Cfcs from "../Cfcs/cfcs";
import Aulao from "../Aulao/aulao";
import {ModalConfiguracoes} from "../../modals/configuracao";
import { useDemo } from "../../context/demo";

const ConsultaCandidato: React.FC = () => {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem("sindautools-theme") || "dark");
  const [pageMode, setPageMode] = useState<"matricula" | "fotobiometria" | "cfcs" | "aulao">("matricula");
  const [sliding, setSliding] = useState<"left" | "right" | null>(null);
  const [modalConfig, setModalConfig] = useState(false);
  const [cpfInput, setCpfInput] = useState("");
  const [resultado, setResultado] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const { isDemo, setIsDemo } = useDemo();

  const [dateFilter, setDateFilter] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("sindautools-theme", theme);
  }, [theme]);

  const changeMode = (newMode: typeof pageMode, direction: "left" | "right") => {
    if (newMode === pageMode) return;
    setSliding(direction);
    setResultado(null);
    setTimeout(() => {
      setPageMode(newMode);
      setSliding(null);
    }, 180);
  };

  const handleBuscar = async () => {
    if (!cpfInput) return;
    setLoading(true);
    setErro(null);
    try {
    } catch (e) {
      setErro("Erro ao buscar matrícula.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="st-page-wrapper">
      {isDemo && (
        <div style={{
          background: "var(--brand-red)",
          color: "white",
          textAlign: "center",
          padding: "0.4rem",
          fontSize: "0.78rem",
          fontWeight: 700,
          letterSpacing: "0.1em"
        }}>
          <i className="fas fa-flask" /> MODO DEMONSTRAÇÃO — Dados Fictícios
          <button
            onClick={() => { setIsDemo(false); navigate("/"); }}
            style={{ marginLeft: "1rem", background: "transparent", border: "1px solid white", color: "white", borderRadius: 4, padding: "0 0.5rem", cursor: "pointer" }}
          >
            Sair
          </button>
        </div>
      )}
      <main className="st-main-content">
        <header className="st-header">
          <div className="st-logo">
            SINDAU<span>TOOLS</span>
          </div>

          <div className="st-mode-switcher">
            <button
              className={`st-mode-btn ${pageMode === "fotobiometria" ? "active" : ""}`}
              onClick={() => changeMode("fotobiometria", "left")}
            >
              <i className="fas fa-camera"></i>
              <span>Foto/Biometria</span>
            </button>
            <button
              className={`st-mode-btn ${pageMode === "matricula" ? "active" : ""}`}
              onClick={() => changeMode("matricula", "right")}
            >
              <i className="fas fa-id-card"></i>
              <span>Matrículas</span>
            </button>
            <button
              className={`st-mode-btn ${pageMode === "cfcs" ? "active" : ""}`}
              onClick={() => changeMode("cfcs", "right")}
            >
              <i className="fas fa-th"></i>
              <span>CFCs</span>
            </button>
            <button
              className={`st-mode-btn st-aulao-tab ${pageMode === "aulao" ? "active" : ""}`}
              onClick={() => changeMode("aulao", "right")}
            >
              <i className="fas fa-video" aria-hidden="true"></i>
              <span>Aulão</span>
            </button>
          </div>

          <div className="st-header-actions">
            <button
              className={`st-theme-toggle ${theme === "dark" ? "is-dark" : "is-light"}`}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              title="Alternar tema"
            >
              <span className="st-theme-toggle__track">
                <span className="st-theme-toggle__thumb">
                  {theme === "dark" ? (
                    <i className="fas fa-moon"></i>
                  ) : (
                    <i className="fas fa-sun"></i>
                  )}
                </span>
                <span className="st-theme-toggle__label-left">
                  <i className="fas fa-sun"></i>
                </span>
                <span className="st-theme-toggle__label-right">
                  <i className="fas fa-moon"></i>
                </span>
              </span>
            </button>
            <div className="st-divider"></div>

            <div className="st-user-profile">
              <div className="st-avatar">S</div>
            </div>
            <button className="st-logout-btn" onClick={() => navigate("/")}>
              <i className="fas fa-sign-out-alt"></i> Sair
            </button>
            <button className="ds-btn-inline" onClick={() => setModalConfig(true)}>
              <i className="fas fa-cog" />
            </button>

            <ModalConfiguracoes aberto={modalConfig} onFechar={() => setModalConfig(false)} />
          </div>
        </header>

        {/* BUSCA */}
        <div
          className={`st-search-wrapper ${resultado ? "is-results-mode" : ""} ${
            sliding === "left"
              ? "page-slide-left"
              : sliding === "right"
              ? "page-slide-right"
              : ""
          }`}
        >
          {pageMode === "matricula" && <Matricula />}

          {pageMode === "fotobiometria" && <FotoBiometria />}

          {pageMode === "cfcs" && <Cfcs />}

          {pageMode === "aulao" && <Aulao />}

        </div>
      </main>
    </div>
  );
};

export default ConsultaCandidato;
