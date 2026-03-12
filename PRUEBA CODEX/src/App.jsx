import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";
import { cargarDatosApp, guardarDatosApp } from "./storage";

const meses = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const diasSemana = ["Lun", "Mar", "Mie", "Jue", "Vie", "Sab", "Dom"];

function obtenerClaveDia(fechaIso) {
  const fecha = new Date(fechaIso);
  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, "0");
  const day = String(fecha.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatearFecha(fechaIso) {
  return new Date(fechaIso).toLocaleString("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatearFechaInput(fecha) {
  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, "0");
  const day = String(fecha.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function capitalizar(texto) {
  const limpio = texto.trim();
  if (!limpio) return "";
  return limpio.charAt(0).toUpperCase() + limpio.slice(1);
}

function descargarArchivo(nombre, contenido, tipo) {
  const blob = new Blob([contenido], { type: tipo });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}

function crearRegistroDesdeDatos(data) {
  const fechaIso = data.fechaIso || new Date().toISOString();
  return {
    id: data.id || crypto.randomUUID(),
    image: data.image || "",
    descripcion: data.descripcion || "",
    tematica: data.tematica || "Sin tematica",
    coste: data.coste || "",
    fechaIso,
    fecha: data.fecha || formatearFecha(fechaIso),
    diaClave: data.diaClave || obtenerClaveDia(fechaIso),
  };
}

function IconLabel({ children }) {
  return <span className="icon-label">{children}</span>;
}

export default function App() {
  const hoy = new Date();
  const [items, setItems] = useState([]);
  const [descripcion, setDescripcion] = useState("");
  const [preview, setPreview] = useState("");
  const [query, setQuery] = useState("");
  const [tematica, setTematica] = useState("");
  const [nuevaTematica, setNuevaTematica] = useState("");
  const [coste, setCoste] = useState("");
  const [tematicasPersonalizadas, setTematicasPersonalizadas] = useState([]);
  const [filtroTematica, setFiltroTematica] = useState("Todas");
  const [mesActual, setMesActual] = useState(hoy.getMonth());
  const [anoActual, setAnoActual] = useState(hoy.getFullYear());
  const [diaSeleccionado, setDiaSeleccionado] = useState(obtenerClaveDia(hoy.toISOString()));
  const [fechaInicioExport, setFechaInicioExport] = useState(formatearFechaInput(hoy));
  const [fechaFinExport, setFechaFinExport] = useState(formatearFechaInput(hoy));
  const [editandoId, setEditandoId] = useState(null);
  const [editDescripcion, setEditDescripcion] = useState("");
  const [editTematica, setEditTematica] = useState("");
  const [editNuevaTematica, setEditNuevaTematica] = useState("");
  const [editCoste, setEditCoste] = useState("");
  const [editImage, setEditImage] = useState("");
  const [almacenamientoListo, setAlmacenamientoListo] = useState(false);
  const fileRef = useRef(null);
  const editFileRef = useRef(null);

  useEffect(() => {
    let activo = true;

    const cargar = async () => {
      try {
        const data = await cargarDatosApp();
        if (!activo) return;

        if (Array.isArray(data.items)) {
          setItems(data.items.map(crearRegistroDesdeDatos));
        }
        if (Array.isArray(data.tematicasPersonalizadas)) {
          setTematicasPersonalizadas(data.tematicasPersonalizadas);
        }
      } catch {
        // Ignore invalid saved data and start fresh.
      } finally {
        if (activo) {
          setAlmacenamientoListo(true);
        }
      }
    };

    cargar();

    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    if (!almacenamientoListo) return;

    guardarDatosApp({ items, tematicasPersonalizadas }).catch(() => {
      // Ignore save errors to avoid blocking the UI.
    });
  }, [items, tematicasPersonalizadas, almacenamientoListo]);

  const onPickImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setPreview(String(reader.result || ""));
    };
    reader.readAsDataURL(file);
  };

  const onPickEditImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setEditImage(String(reader.result || ""));
    };
    reader.readAsDataURL(file);
  };

  const anadirTematica = () => {
    const limpia = capitalizar(nuevaTematica);
    if (!limpia) return;

    setTematicasPersonalizadas((prev) => {
      if (prev.includes(limpia)) return prev;
      return [...prev, limpia].sort((a, b) => a.localeCompare(b, "es"));
    });
    setTematica(limpia);
    setNuevaTematica("");
  };

  const anadirTematicaEdicion = () => {
    const limpia = capitalizar(editNuevaTematica);
    if (!limpia) return;

    setTematicasPersonalizadas((prev) => {
      if (prev.includes(limpia)) return prev;
      return [...prev, limpia].sort((a, b) => a.localeCompare(b, "es"));
    });
    setEditTematica(limpia);
    setEditNuevaTematica("");
  };

  const guardar = () => {
    if (!preview) return;

    const ahora = new Date();
    const fechaIso = ahora.toISOString();
    const tematicaFinal = capitalizar(nuevaTematica) || capitalizar(tematica) || "Sin tematica";
    const costeLimpio = coste.trim();

    const nuevo = {
      id: crypto.randomUUID(),
      image: preview,
      descripcion: descripcion.trim(),
      tematica: tematicaFinal,
      coste: costeLimpio,
      fechaIso,
      fecha: formatearFecha(fechaIso),
      diaClave: obtenerClaveDia(fechaIso),
    };

    if (tematicaFinal !== "Sin tematica") {
      setTematicasPersonalizadas((prev) => {
        if (prev.includes(tematicaFinal)) return prev;
        return [...prev, tematicaFinal].sort((a, b) => a.localeCompare(b, "es"));
      });
    }

    setItems((prev) => [nuevo, ...prev]);
    setDiaSeleccionado(nuevo.diaClave);
    setMesActual(ahora.getMonth());
    setAnoActual(ahora.getFullYear());
    setPreview("");
    setDescripcion("");
    setTematica("");
    setNuevaTematica("");
    setCoste("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const eliminar = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (editandoId === id) {
      cancelarEdicion();
    }
  };

  const iniciarEdicion = (item) => {
    setEditandoId(item.id);
    setEditDescripcion(item.descripcion || "");
    setEditTematica(item.tematica || "");
    setEditNuevaTematica("");
    setEditCoste(item.coste || "");
    setEditImage(item.image || "");
    if (editFileRef.current) editFileRef.current.value = "";
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setEditDescripcion("");
    setEditTematica("");
    setEditNuevaTematica("");
    setEditCoste("");
    setEditImage("");
    if (editFileRef.current) editFileRef.current.value = "";
  };

  const guardarEdicion = (id) => {
    const tematicaFinal = capitalizar(editNuevaTematica) || capitalizar(editTematica) || "Sin tematica";

    if (tematicaFinal !== "Sin tematica") {
      setTematicasPersonalizadas((prev) => {
        if (prev.includes(tematicaFinal)) return prev;
        return [...prev, tematicaFinal].sort((a, b) => a.localeCompare(b, "es"));
      });
    }

    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              image: editImage || item.image,
              descripcion: editDescripcion.trim(),
              tematica: tematicaFinal,
              coste: editCoste.trim(),
            }
          : item,
      ),
    );

    cancelarEdicion();
  };

  const tematicasDisponibles = useMemo(() => {
    const unicas = Array.from(
      new Set([...tematicasPersonalizadas, ...items.map((item) => item.tematica)].filter(Boolean)),
    ).sort((a, b) => a.localeCompare(b, "es"));
    return ["Todas", ...unicas];
  }, [items, tematicasPersonalizadas]);

  const itemsPorDia = useMemo(() => {
    return items.reduce((acc, item) => {
      if (!acc[item.diaClave]) acc[item.diaClave] = [];
      acc[item.diaClave].push(item);
      return acc;
    }, {});
  }, [items]);

  const filtrados = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const coincideTexto = !q || item.descripcion.toLowerCase().includes(q);
      const coincideTematica = filtroTematica === "Todas" || item.tematica === filtroTematica;
      return coincideTexto && coincideTematica;
    });
  }, [items, query, filtroTematica]);

  const registrosDiaSeleccionado = useMemo(() => {
    const base = diaSeleccionado ? itemsPorDia[diaSeleccionado] || [] : items;
    const q = query.trim().toLowerCase();

    const resultado = base.filter((item) => {
      const coincideTexto = !q || item.descripcion.toLowerCase().includes(q);
      const coincideTematica = filtroTematica === "Todas" || item.tematica === filtroTematica;
      return coincideTexto && coincideTematica;
    });

    return [...resultado].sort(
      (a, b) => new Date(b.fechaIso).getTime() - new Date(a.fechaIso).getTime(),
    );
  }, [diaSeleccionado, itemsPorDia, items, query, filtroTematica]);

  const calendario = useMemo(() => {
    const primerDiaMes = new Date(anoActual, mesActual, 1);
    const ultimoDiaMes = new Date(anoActual, mesActual + 1, 0);
    const diasEnMes = ultimoDiaMes.getDate();
    const primerIndice = (primerDiaMes.getDay() + 6) % 7;
    const celdas = [];

    for (let i = 0; i < primerIndice; i += 1) {
      celdas.push(null);
    }

    for (let dia = 1; dia <= diasEnMes; dia += 1) {
      const fecha = new Date(anoActual, mesActual, dia);
      const diaClave = obtenerClaveDia(fecha.toISOString());
      const fotosDia = itemsPorDia[diaClave] || [];
      const fotosFiltradas =
        filtroTematica === "Todas"
          ? fotosDia
          : fotosDia.filter((item) => item.tematica === filtroTematica);

      celdas.push({
        numero: dia,
        diaClave,
        fotos: fotosFiltradas.slice(0, 4),
        total: fotosFiltradas.length,
      });
    }

    return celdas;
  }, [anoActual, mesActual, itemsPorDia, filtroTematica]);

  const cambiarMes = (direccion) => {
    if (direccion === -1) {
      if (mesActual === 0) {
        setMesActual(11);
        setAnoActual((prev) => prev - 1);
      } else {
        setMesActual((prev) => prev - 1);
      }
      return;
    }

    if (mesActual === 11) {
      setMesActual(0);
      setAnoActual((prev) => prev + 1);
    } else {
      setMesActual((prev) => prev + 1);
    }
  };

  const exportables = useMemo(() => {
    const inicio = fechaInicioExport ? new Date(`${fechaInicioExport}T00:00:00`) : null;
    const fin = fechaFinExport ? new Date(`${fechaFinExport}T23:59:59`) : null;

    return items.filter((item) => {
      const fechaItem = new Date(item.fechaIso);
      const coincideInicio = !inicio || fechaItem >= inicio;
      const coincideFin = !fin || fechaItem <= fin;
      const coincideTematica = filtroTematica === "Todas" || item.tematica === filtroTematica;
      return coincideInicio && coincideFin && coincideTematica;
    });
  }, [items, fechaInicioExport, fechaFinExport, filtroTematica]);

  const estadisticas = useMemo(() => {
    const porTematica = filtrados.reduce((acc, item) => {
      acc[item.tematica] = (acc[item.tematica] || 0) + 1;
      return acc;
    }, {});

    const rankingTematicas = Object.entries(porTematica)
      .sort((a, b) => b[1] - a[1])
      .map(([nombre, total]) => ({ nombre, total }));

    const totalCoste = filtrados.reduce((acc, item) => acc + Number(item.coste || 0), 0);
    const diasConFotos = new Set(filtrados.map((item) => item.diaClave)).size;
    const totalFotos = filtrados.length;
    const temaPrincipal = rankingTematicas[0] || null;

    return {
      totalFotos,
      diasConFotos,
      totalTematicas: rankingTematicas.length,
      temaPrincipal,
      rankingTematicas,
      totalCoste,
    };
  }, [filtrados]);

  const exportarJSON = () => {
    const datos = exportables.map((item) => ({
      id: item.id,
      descripcion: item.descripcion,
      tematica: item.tematica,
      coste: item.coste,
      fecha: item.fecha,
      fechaIso: item.fechaIso,
      diaClave: item.diaClave,
      image: item.image,
    }));

    descargarArchivo(
      `exportacion-fotos-${fechaInicioExport || "inicio"}-${fechaFinExport || "fin"}.json`,
      JSON.stringify(datos, null, 2),
      "application/json",
    );
  };

  const exportarCSV = () => {
    const cabecera = ["id", "fecha", "fechaIso", "dia", "tematica", "coste", "descripcion"];
    const filas = exportables.map((item) => [
      item.id,
      item.fecha,
      item.fechaIso,
      item.diaClave,
      item.tematica,
      item.coste,
      item.descripcion.replaceAll('"', '""'),
    ]);

    const csv = [cabecera, ...filas]
      .map((fila) => fila.map((valor) => `"${String(valor ?? "")}"`).join(","))
      .join("\n");

    descargarArchivo(
      `exportacion-fotos-${fechaInicioExport || "inicio"}-${fechaFinExport || "fin"}.csv`,
      csv,
      "text/csv;charset=utf-8;",
    );
  };

  const tituloDiaSeleccionado = diaSeleccionado
    ? new Date(`${diaSeleccionado}T12:00:00`).toLocaleDateString("es-ES", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Todas las fotos";

  return (
    <div className="app-shell">
      <header className="app-hero">
        <div className="hero-copy">
          <span className="eyebrow">Registro visual inteligente</span>
          <h1>Gestiona tus imagenes con una vista clara en movil y ordenador.</h1>
          <p>
            Organiza fotos, costes y tematicas desde una interfaz pensada para verse bien
            en cualquier pantalla.
          </p>
        </div>
        <div className="hero-summary">
          <div className="hero-stat">
            <span>Registros</span>
            <strong>{estadisticas.totalFotos}</strong>
          </div>
          <div className="hero-stat">
            <span>Tematicas</span>
            <strong>{estadisticas.totalTematicas}</strong>
          </div>
          <div className="hero-stat hero-stat-wide">
            <span>Coste total</span>
            <strong>
              {estadisticas.totalCoste.toLocaleString("es-ES", {
                style: "currency",
                currency: "EUR",
              })}
            </strong>
          </div>
        </div>
      </header>

      <div className="page-grid">
        <div className="column stack primary-column">
          <Card>
            <CardHeader>
              <CardTitle>
                <IconLabel>Cam</IconLabel>
                Registro de imagenes
              </CardTitle>
              <p className="muted-text">
                Guarda una foto, anade una descripcion, una tematica y un coste opcional.
              </p>
            </CardHeader>
            <CardContent>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={onPickImage}
                className="hidden"
                id="image-input"
              />

              <Button className="full-width" onClick={() => document.getElementById("image-input")?.click()}>
                Subir imagen
              </Button>

              {preview ? (
                <div className="preview-box">
                  <img src={preview} alt="Vista previa" className="preview-image" />
                </div>
              ) : (
                <div className="placeholder-box">La imagen seleccionada aparecera aqui</div>
              )}

              <div className="field-group">
                <label>Elegir tematica existente</label>
                <select value={tematica} onChange={(e) => setTematica(e.target.value)} className="select">
                  <option value="">Selecciona una tematica</option>
                  {tematicasDisponibles
                    .filter((opcion) => opcion !== "Todas")
                    .map((opcion) => (
                      <option key={opcion} value={opcion}>
                        {opcion}
                      </option>
                    ))}
                </select>
              </div>

              <div className="field-group">
                <label>O crear nueva tematica</label>
                <div className="inline-row">
                  <Input
                    value={nuevaTematica}
                    onChange={(e) => setNuevaTematica(e.target.value)}
                    placeholder="Ejemplo: Revisiones, obras, recetas"
                  />
                  <Button variant="outline" onClick={anadirTematica} className="fit-button">
                    Anadir
                  </Button>
                </div>
              </div>

              <div className="field-group">
                <label>Coste asociado</label>
                <Input value={coste} onChange={(e) => setCoste(e.target.value)} placeholder="Ejemplo: 24.99" />
              </div>

              <div className="field-group">
                <label>Descripcion</label>
                <Textarea
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Ejemplo: Foto de una factura, una planta del jardin o un producto"
                />
              </div>

              <Button onClick={guardar} disabled={!preview} className="full-width">
                Guardar registro
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                <IconLabel>Est</IconLabel>
                Panel de estadisticas
              </CardTitle>
              <p className="muted-text">Resumen automatico segun las fotos y filtros activos.</p>
            </CardHeader>
            <CardContent>
              <div className="stats-grid">
                <div className="stat-box">
                  <span>Total de fotos</span>
                  <strong>{estadisticas.totalFotos}</strong>
                </div>
                <div className="stat-box">
                  <span>Dias con registros</span>
                  <strong>{estadisticas.diasConFotos}</strong>
                </div>
                <div className="stat-box">
                  <span>Tematicas activas</span>
                  <strong>{estadisticas.totalTematicas}</strong>
                </div>
                <div className="stat-box">
                  <span>Tematica principal</span>
                  <strong>{estadisticas.temaPrincipal ? estadisticas.temaPrincipal.nombre : "Sin datos"}</strong>
                </div>
                <div className="stat-box stat-box-wide">
                  <span>Coste total registrado</span>
                  <strong>
                    {estadisticas.totalCoste.toLocaleString("es-ES", {
                      style: "currency",
                      currency: "EUR",
                    })}
                  </strong>
                </div>
              </div>

              <div className="ranking-list">
                {estadisticas.rankingTematicas.length ? (
                  estadisticas.rankingTematicas.map((tema) => {
                    const porcentaje = estadisticas.totalFotos
                      ? Math.round((tema.total / estadisticas.totalFotos) * 100)
                      : 0;

                    return (
                      <div key={tema.nombre} className="ranking-item">
                        <div className="ranking-head">
                          <span>{tema.nombre}</span>
                          <span>{tema.total} fotos</span>
                        </div>
                        <div className="bar-track">
                          <div className="bar-fill" style={{ width: `${porcentaje}%` }} />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="empty-note">Aun no hay datos suficientes para mostrar estadisticas.</div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                <IconLabel>Exp</IconLabel>
                Exportar datos
              </CardTitle>
              <p className="muted-text">Elige el periodo y descarga los registros filtrados.</p>
            </CardHeader>
            <CardContent>
              <div className="two-col-grid">
                <div className="field-group compact">
                  <label>Desde</label>
                  <Input type="date" value={fechaInicioExport} onChange={(e) => setFechaInicioExport(e.target.value)} />
                </div>
                <div className="field-group compact">
                  <label>Hasta</label>
                  <Input type="date" value={fechaFinExport} onChange={(e) => setFechaFinExport(e.target.value)} />
                </div>
              </div>

              <div className="export-note">Registros preparados para exportar: {exportables.length}</div>

              <div className="two-col-grid">
                <Button onClick={exportarJSON} disabled={!exportables.length}>Exportar JSON</Button>
                <Button onClick={exportarCSV} disabled={!exportables.length} variant="outline">Exportar CSV</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="calendar-panel">
          <CardHeader>
            <CardTitle>
              <IconLabel>Cal</IconLabel>
              Calendario de fotos
            </CardTitle>
            <div className="calendar-nav">
              <Button variant="outline" onClick={() => cambiarMes(-1)}>Anterior</Button>
              <p className="month-title">{meses[mesActual]} {anoActual}</p>
              <Button variant="outline" onClick={() => cambiarMes(1)}>Siguiente</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="calendar-weekdays">
              {diasSemana.map((dia) => (
                <div key={dia}>{dia}</div>
              ))}
            </div>

            <div className="calendar-grid">
              {calendario.map((celda, index) => {
                if (!celda) {
                  return <div key={`vacio-${index}`} className="calendar-empty-cell" />;
                }

                const seleccionada = diaSeleccionado === celda.diaClave;
                const tieneFotos = celda.total > 0;

                return (
                  <button
                    key={celda.diaClave}
                    type="button"
                    onClick={() => setDiaSeleccionado(celda.diaClave)}
                    className={`calendar-cell ${seleccionada ? "selected" : ""}`.trim()}
                  >
                    <div className="calendar-cell-head">
                      <span>{celda.numero}</span>
                      {tieneFotos ? <span className="count-badge">{celda.total}</span> : null}
                    </div>
                    {tieneFotos ? (
                      <div className="thumb-grid">
                        {celda.fotos.map((foto) => (
                          <img key={foto.id} src={foto.image} alt={foto.descripcion || "Miniatura"} className="thumb" />
                        ))}
                      </div>
                    ) : (
                      <div className="calendar-dash">Sin fotos</div>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="column stack secondary-column">
          <Card>
            <CardContent>
              <div className="field-group compact">
                <label>Buscar por descripcion</label>
                <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar en el dia seleccionado" />
              </div>
              <div className="field-group compact">
                <label>Filtrar por tematica</label>
                <select value={filtroTematica} onChange={(e) => setFiltroTematica(e.target.value)} className="select">
                  {tematicasDisponibles.map((opcion) => (
                    <option key={opcion} value={opcion}>{opcion}</option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                <IconLabel>His</IconLabel>
                Historial del {tituloDiaSeleccionado}
              </CardTitle>
              <p className="muted-text">Al tocar un dia del calendario, aqui aparecen sus fotos.</p>
            </CardHeader>
          </Card>

          <div className="history-grid">
            {registrosDiaSeleccionado.map((item) => {
              const enEdicion = editandoId === item.id;

              return (
                <Card key={item.id} className="history-card">
                  {enEdicion ? (
                    <div className="edit-panel">
                      <input
                        ref={editFileRef}
                        type="file"
                        accept="image/*"
                        onChange={onPickEditImage}
                        className="hidden"
                        id={`edit-image-${item.id}`}
                      />

                      <div className="preview-box small-preview">
                        <img src={editImage || item.image} alt="Imagen en edicion" className="preview-image" />
                      </div>

                      <Button variant="outline" className="full-width" onClick={() => document.getElementById(`edit-image-${item.id}`)?.click()}>
                        Cambiar foto
                      </Button>

                      <div className="field-group compact">
                        <label>Tematica</label>
                        <select value={editTematica} onChange={(e) => setEditTematica(e.target.value)} className="select">
                          <option value="">Selecciona una tematica</option>
                          {tematicasDisponibles
                            .filter((opcion) => opcion !== "Todas")
                            .map((opcion) => (
                              <option key={opcion} value={opcion}>{opcion}</option>
                            ))}
                        </select>
                      </div>

                      <div className="field-group compact">
                        <label>Nueva tematica</label>
                        <div className="inline-row">
                          <Input value={editNuevaTematica} onChange={(e) => setEditNuevaTematica(e.target.value)} placeholder="Crear nueva tematica" />
                          <Button variant="outline" onClick={anadirTematicaEdicion} className="fit-button">Anadir</Button>
                        </div>
                      </div>

                      <div className="field-group compact">
                        <label>Coste</label>
                        <Input value={editCoste} onChange={(e) => setEditCoste(e.target.value)} placeholder="Ejemplo: 24.99" />
                      </div>

                      <div className="field-group compact">
                        <label>Descripcion</label>
                        <Textarea value={editDescripcion} onChange={(e) => setEditDescripcion(e.target.value)} />
                      </div>

                      <div className="two-col-grid">
                        <Button onClick={() => guardarEdicion(item.id)}>Guardar</Button>
                        <Button variant="outline" onClick={cancelarEdicion}>Cancelar</Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <img src={item.image} alt={item.descripcion || "Imagen guardada"} className="history-image" />
                      <CardContent>
                        <div className="tag-row">
                          <span className="tag dark">{item.tematica}</span>
                          {item.coste ? (
                            <span className="tag light">
                              {Number(item.coste).toLocaleString("es-ES", {
                                style: "currency",
                                currency: "EUR",
                              })}
                            </span>
                          ) : null}
                        </div>
                        <div className="description-block">
                          <p>{item.descripcion || "Sin descripcion"}</p>
                          <small>{item.fecha}</small>
                        </div>
                        <div className="two-col-grid">
                          <Button variant="outline" onClick={() => iniciarEdicion(item)}>Editar</Button>
                          <Button variant="outline" onClick={() => eliminar(item.id)}>Eliminar</Button>
                        </div>
                      </CardContent>
                    </>
                  )}
                </Card>
              );
            })}
          </div>

          {!registrosDiaSeleccionado.length && (
            <Card>
              <CardContent>
                <div className="empty-note centered">No hay fotos registradas para este dia con los filtros seleccionados.</div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
