import React, { useState } from "react";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

import MKBox from "../MKBox";
import MKTypography from "../MKTypography";
import RotatingCard from "../Card/RotatingCard";
import RotatingCardFront from "../Card/RotatingCard/RotatingCardFront";
import RotatingCardBack from "../Card/RotatingCard/RotatingCardBack";
import cardsData from "../../assets/data/cardsData.json";

// ======================================================
// CONFIGURACIÓN DE HORARIOS
// ======================================================

const month = "enero";

const days = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

// Extraemos todos los horarios de las tarjetas
const classes = cardsData.flatMap(({ id, front, back }) =>
  back.schedules.map((slot) => ({
    id,
    ...front,
    ...slot,
  }))
);

// Agrupamos las clases por día y ordenamos por horario
const week = days
  .map((day) => ({
    day,
    slots: classes
      .filter((slot) => slot.day === day)
      .sort((a, b) =>
        a.time.localeCompare(b.time, "es", {
          numeric: true,
        })
      ),
  }))
  .filter(({ slots }) => slots.length);

// Evita problemas con caracteres especiales dentro del SVG
const escapeText = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

// ======================================================
// GENERACIÓN AUTOMÁTICA DE LA GRILLA SVG
// ======================================================

function makePoster() {
  const count = Math.max(1, week.length);
  const width = 1260;
  const col = 1220 / count;

  const rows = Math.max(1, ...week.map(({ slots }) => slots.length));

  const height = 180 + rows * 100;
  const yellow = "#fff422";

  // Generamos las columnas correspondientes a cada día
  const blocks = week
    .map(({ day, slots }, i) => {
      // Generamos las celdas de cada clase
      const cells = slots
        .map(({ title, subtitle, teacher, time }, index) => {
          const group = (subtitle || "").split(" · ")[0];

          const lines = [
            title,
            group,
            teacher && "Profe " + teacher,
            time + " h",
          ].filter(Boolean);

          return `
            <g transform="translate(0 ${62 + index * 100})">

              <rect
                width="${col - 8}"
                height="92"
                fill="white"
              />

              ${lines
                .map((line, n) => {
                  const size = Math.min(15, (col - 20) / (line.length * 0.69));

                  return `
                    <text
                      x="${(col - 8) / 2}"
                      y="${51 + (n - (lines.length - 1) / 2) * 18}"
                      font-size="${size}"
                      font-weight="${
                        n === 0 || (teacher && n === 2) ? 800 : 400
                      }"
                    >
                      ${escapeText(line.toUpperCase())}
                    </text>
                  `;
                })
                .join("")}

            </g>
          `;
        })
        .join("");

      // Encabezado amarillo de cada día
      return `
        <g transform="translate(${24 + i * col} 104)">

          <rect
            width="${col - 8}"
            height="54"
            fill="${yellow}"
          />

          <text
            x="${(col - 8) / 2}"
            y="35"
            font-size="23"
            font-weight="900"
          >
            ${day.slice(0, 3).toUpperCase()}
          </text>

          ${cells}

        </g>
      `;
    })
    .join("");

  // Sello de La Troupe cuando hay espacio disponible
  const stamp =
    week.length && rows - week[week.length - 1].slots.length >= 2
      ? `
        <g
          transform="
            translate(${1240 - col / 2} ${height - 127})
            scale(${Math.min(1, (col - 26) / 208)})
          "
        >

          <circle
            r="102"
            fill="white"
            stroke="#111"
            stroke-width="2"
          />

          <circle
            r="98"
            fill="${yellow}"
            stroke="#111"
            stroke-width="2"
            stroke-dasharray="38 4"
          />

          <g
            font-family="Georgia,serif"
            font-weight="900"
            font-size="37"
          >

            <text y="-12">LA</text>

            <text
              y="27"
              transform="scale(0.89 1)"
            >
              TROUPE
            </text>

            <text
              y="50"
              font-size="10"
              letter-spacing="4"
            >
              MULTIESPACIO
            </text>

          </g>

        </g>
      `
      : "";

  // Construcción de la imagen completa
  const svg = `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="${width}"
      height="${height}"
      viewBox="0 0 ${width} ${height}"
      font-family="Arial,sans-serif"
      fill="#141519"
      text-anchor="middle"
    >

      <defs>
        <radialGradient id="bg" r="72%">
          <stop
            offset="0%"
            stop-color="#656a78"
          />

          <stop
            offset="100%"
            stop-color="#090c13"
          />
        </radialGradient>
      </defs>

      <!-- Fondo degradado -->

      <rect
        width="100%"
        height="100%"
        fill="url(#bg)"
      />

      <!-- Título principal -->

      <text
        x="0"
        y="83"
        transform="translate(24 0) scale(0.68 1)"
        text-anchor="start"
        font-size="86"
        font-weight="900"
        stroke="white"
        stroke-width="3"
        fill="none"
      >
        HORARIOS CLASES
      </text>

      <!-- Mes -->

      <text
        x="1232"
        y="79"
        text-anchor="end"
        font-size="30"
        font-weight="800"
        letter-spacing="5"
        fill="${yellow}"
      >
        ${escapeText(month.toUpperCase())}
      </text>

      <!-- Columnas de horarios -->

      ${blocks}

      <!-- Sello de La Troupe -->

      ${stamp}

    </svg>
  `;

  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// Generamos la grilla a partir del JSON
const poster = makePoster();

// Texto alternativo para accesibilidad
const summary = week
  .map(
    ({ day, slots }) =>
      day +
      ": " +
      slots
        .map(({ title, subtitle, teacher, time }) =>
          [title, subtitle, teacher, time].filter(Boolean).join(", ")
        )
        .join(". ")
  )
  .join(". ");

// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

function Information() {
  const [open, setOpen] = useState(false);

  return (
    <MKBox
      component="section"
      id="clases"
      sx={{
        py: { xs: 7, md: 10 },
        backgroundColor: "#f5f5f0",
        color: "#10131a",
      }}
    >
      <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3 } }}>
        {/* Título de disciplinas */}

        <MKTypography
          component="p"
          align="center"
          sx={{
            color: "#b89b00",
            fontSize: "0.78rem",
            fontWeight: 800,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            mb: 1,
          }}
        >
          Disciplinas · {month}
        </MKTypography>

        <MKTypography
          component="h2"
          align="center"
          fontWeight="bold"
          sx={{
            color: "#10131a",
            fontSize: {
              xs: "2rem",
              sm: "2.4rem",
              md: "3rem",
            },
            mb: 1.5,
            letterSpacing: "-0.03em",
          }}
        >
          Nuestras{" "}
          <MKBox component="span" sx={{ color: "#d6aa00" }}>
            clases
          </MKBox>
        </MKTypography>

        <MKTypography
          align="center"
          sx={{
            color: "rgba(16,19,26,0.68)",
            maxWidth: "680px",
            mx: "auto",
            fontSize: {
              xs: "1rem",
              md: "1.06rem",
            },
            lineHeight: 1.7,
            mb: { xs: 4, md: 5 },
          }}
        >
          Circo para los más chicos y clases de tela, trapecio, aro y pole aéreo
          para adolescentes y adultos según la disciplina.
        </MKTypography>

        {/* Tarjetas giratorias */}

        <Grid
          container
          spacing={3}
          justifyContent="center"
          alignItems="stretch"
        >
          {cardsData.map((card) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={card.id}>
              <MKBox
                sx={{
                  height: "100%",
                  filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.14))",
                }}
              >
                <RotatingCard flipped={false}>
                  <RotatingCardFront
                    image={card.front.image}
                    icon=""
                    title={card.front.title}
                    description={card.front.subtitle}
                  />

                  <RotatingCardBack
                    image={card.front.image}
                    title={card.back.title}
                    meta={card.back.meta}
                    schedules={card.back.schedules}
                    action={card.back.action}
                  />
                </RotatingCard>
              </MKBox>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* ================================================= */}
      {/* GRILLA SEMANAL DINÁMICA                           */}
      {/* ================================================= */}

      <MKBox component="section" id="horarios" mt={{ xs: 7, md: 9 }}>
        <Container
          maxWidth="xl"
          sx={{
            px: {
              xs: 1.5,
              sm: 2,
              md: 3,
            },
          }}
        >
          <MKTypography
            component="p"
            align="center"
            sx={{
              color: "#b89b00",
              fontSize: "0.78rem",
              fontWeight: 800,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              mb: 1,
            }}
          >
            Grilla semanal
          </MKTypography>

          <MKTypography
            component="h2"
            align="center"
            fontWeight="bold"
            sx={{
              color: "#10131a",
              fontSize: {
                xs: "2rem",
                sm: "2.4rem",
                md: "3rem",
              },
              mb: 1.5,
              letterSpacing: "-0.03em",
            }}
          >
            Horarios de{" "}
            <MKBox component="span" sx={{ color: "#d6aa00" }}>
              {month}
            </MKBox>
          </MKTypography>

          <MKTypography
            align="center"
            sx={{
              color: "rgba(16,19,26,0.65)",
              fontSize: {
                xs: "0.95rem",
                md: "1rem",
              },
              mb: { xs: 3, md: 4 },
            }}
          >
            Tocá la grilla para ampliarla y hacer zoom.
          </MKTypography>

          {/* Contenedor de la grilla */}

          <MKBox
            component="button"
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Ampliar horarios"
            aria-describedby="horarios-texto"
            sx={{
              display: "block",
              width: "100%",
              maxWidth: "1280px",
              mx: "auto",
              p: { xs: 1, md: 1.25 },
              borderRadius: {
                xs: "16px",
                md: "24px",
              },
              backgroundColor: "#10131a",
              boxShadow: "0 22px 55px rgba(16,19,26,0.24)",
              border: "1px solid rgba(16,19,26,0.12)",
              cursor: "zoom-in",
              overflow: "hidden",
            }}
          >
            <MKBox
              component="img"
              src={poster}
              alt="Grilla semanal de clases de La Troupe"
              sx={{
                width: "100%",
                height: "auto",
                display: "block",
                borderRadius: {
                  xs: "12px",
                  md: "18px",
                },
                transition: "transform 0.25s ease, filter 0.25s ease",

                "&:hover": {
                  transform: "scale(1.006)",
                  filter: "brightness(1.03)",
                },
              }}
            />
          </MKBox>

          {/* Información accesible para lectores de pantalla */}

          <span
            id="horarios-texto"
            style={{
              position: "absolute",
              width: 1,
              height: 1,
              overflow: "hidden",
              clipPath: "inset(50%)",
            }}
          >
            {summary}
          </span>
        </Container>
      </MKBox>

      {/* ================================================= */}
      {/* MODAL CON ZOOM                                    */}
      {/* ================================================= */}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullScreen
        aria-label="Horarios ampliados"
        PaperProps={{
          sx: {
            backgroundColor: "rgba(5, 7, 11, 0.96)",
            boxShadow: "none",
            overflow: "hidden",
          },
        }}
      >
        {/* Botón cerrar */}

        <IconButton
          onClick={() => setOpen(false)}
          aria-label="Cerrar horarios"
          sx={{
            position: "fixed",
            right: 16,
            top: 16,
            zIndex: 20,
            backgroundColor: "rgba(255,255,255,0.1)",
            color: "#fff",
            border: "1px solid rgba(255,255,255,0.18)",

            "&:hover": {
              backgroundColor: "#ffef18",
              color: "#05070b",
            },
          }}
        >
          <CloseIcon />
        </IconButton>

        <TransformWrapper
          initialScale={1}
          minScale={0.7}
          maxScale={6}
          centerOnInit
          wheel={{ step: 0.015 }}
          doubleClick={{
            mode: "zoomIn",
            step: 0.5,
          }}
          pinch={{ step: 2 }}
        >
          {({ zoomIn, zoomOut, resetTransform }) => (
            <>
              {/* Controles de zoom */}

              <MKBox
                sx={{
                  position: "fixed",
                  left: "50%",
                  bottom: {
                    xs: 16,
                    sm: 24,
                  },
                  transform: "translateX(-50%)",
                  zIndex: 20,
                  display: "flex",
                  gap: 1,
                  backgroundColor: "rgba(255,255,255,0.1)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255,255,255,0.16)",
                  borderRadius: "999px",
                  padding: "6px",
                }}
              >
                <IconButton
                  onClick={() => zoomOut(0.25)}
                  aria-label="Alejar"
                  sx={{
                    color: "#fff",

                    "&:hover": {
                      backgroundColor: "#ffef18",
                      color: "#05070b",
                    },
                  }}
                >
                  <ZoomOutIcon />
                </IconButton>

                <IconButton
                  onClick={() => resetTransform()}
                  aria-label="Restablecer zoom"
                  sx={{
                    color: "#fff",

                    "&:hover": {
                      backgroundColor: "#ffef18",
                      color: "#05070b",
                    },
                  }}
                >
                  <RestartAltIcon />
                </IconButton>

                <IconButton
                  onClick={() => zoomIn(0.25)}
                  aria-label="Acercar"
                  sx={{
                    color: "#fff",

                    "&:hover": {
                      backgroundColor: "#ffef18",
                      color: "#05070b",
                    },
                  }}
                >
                  <ZoomInIcon />
                </IconButton>
              </MKBox>

              {/* Grilla ampliada */}

              <TransformComponent
                wrapperStyle={{
                  width: "100vw",
                  height: "100vh",
                }}
                contentStyle={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <img
                  src={poster}
                  alt={summary}
                  draggable={false}
                  style={{
                    maxWidth: "96vw",
                    maxHeight: "92vh",
                    width: "auto",
                    height: "auto",
                    display: "block",
                    cursor: "grab",
                    borderRadius: "12px",
                  }}
                />
              </TransformComponent>
            </>
          )}
        </TransformWrapper>
      </Dialog>
    </MKBox>
  );
}

export default Information;
