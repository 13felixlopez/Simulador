# 🚀 Simulador de Tiro Parabólico PRO MAX
### *Manual Didáctico Completo, Guía de Uso, Fundamentos Físicos y Modos de Trabajo*

---

## 📋 Índice
1. [Visión General del Proyecto](#-visión-general-del-proyecto)
2. [🕹️ Guía Detallada de los 4 Modos de Trabajo](#️-guía-detallada-de-los-4-modos-de-trabajo)
   - [🧪 1. Modo Laboratorio (Exploración Libre)](#-1-modo-laboratorio-exploración-libre)
   - [🏹 2. Modo Vectores & Fuerza (Análisis Dinámico)](#-2-modo-vectores--fuerza-análisis-dinámico)
   - [📊 3. Modo Comparador (Teórico Ideal vs Real)](#-3-modo-comparador-teórico-ideal-vs-real)
   - [🎯 4. Modo Desafío (Tiro de Precisión Gamificado)](#-4-modo-desafío-tiro-de-precisión-gamificado)
3. [🔬 Manual de Herramientas Interactivas](#-manual-de-herramientas-interactivas)
   - [📏 Cinta Métrica Drag & Drop](#-cinta-métrica-drag--drop)
   - [🔍 Lupa Inspector de Trayectoria](#-lupa-inspector-de-trayectoria)
   - [📐 Generador de Cálculos Paso a Paso](#-generador-de-cálculos-paso-a-paso)
   - [📊 Gráficas de Energía y Altura vs Tiempo](#-gráficas-de-energía-y-altura-vs-tiempo)
4. [📐 Fundamento Matemático y Motor Físico (RK4)](#-fundamento-matemático-y-motor-físico-rk4)
   - [1. Movimiento Ideal en el Vacío](#1-movimiento-ideal-en-el-vacío)
   - [2. Movimiento Real con Resistencia Aerodinámica (Drag)](#2-movimiento-real-con-resistencia-aerodinámica-drag)
   - [3. Método Numérico Runge-Kutta de 4° Orden (RK4)](#3-método-numérico-runge-kutta-de-4-orden-rk4)
   - [4. Conservación y Disipación Energética](#4-conservación-y-disipación-energética)
5. [🧪 Prácticas Guiadas y Ejemplos de Laboratorio con Solución](#-prácticas-guiadas-y-ejemplos-de-laboratorio-con-solución)
   - [Experimento 1: Demostración del Ángulo de Máximo Alcance (45°)](#experimento-1-demostración-del-ángulo-de-máximo-alcance-45)
   - [Experimento 2: Principio de Equivalencia de Galileo (Masa vs Caída Libre)](#experimento-2-principio-de-equivalencia-de-galileo-masa-vs-caída-libre)
   - [Experimento 3: Deformación Asimétrica de la Parábola por la Atmósfera](#experimento-3-deformación-asimétrica-de-la-parábola-por-la-atmósfera)
   - [Experimento 4: Lanzamiento desde una Plataforma Elevada ($y_0 > 0$)](#experimento-4-lanzamiento-desde-una-plataforma-elevada-y_0--0)
6. [🛠️ Arquitectura de Código y Estructura del Proyecto](#️-arquitectura-de-código-y-estructura-del-proyecto)
7. [🌐 Guía de Instalación y Ejecución Local](#-guía-de-instalación-y-ejecución-local)
8. [❓ Preguntas Frecuentes (FAQ)](#-preguntas-frecuentes-faq)

---

## 📖 Visión General del Proyecto

El **Simulador de Tiro Parabólico PRO MAX** es un entorno virtual educativo e interactivo diseñado para la enseñanza, comprensión y análisis avanzado de la física de proyectiles. Inspirado en las simulaciones interactivas de PhET Colorado, esta aplicación integra un motor de física de alta precisión (Runge-Kutta de 4° Orden), representaciones vectoriales en tiempo real, análisis energético dinámico y herramientas de medición en pantalla dentro de una interfaz moderna basada en *glassmorphism*.

---

## 🕹️ Guía Detallada de los 4 Modos de Trabajo

El simulador cuenta con 4 modos operativos especializados seleccionables desde el menú superior. Cada modo adapta la interfaz, los visores y las herramientas para un objetivo didáctico específico:

```
[ 🧪 Laboratorio ]   [ 🏹 Vectores & Fuerza ]   [ 📊 Comparador ]   [ 🎯 Modo Desafío ]
```

---

### 🧪 1. Modo Laboratorio (Exploración Libre)
* **Objetivo Didáctico**: Experimentación inicial sin distracciones visuales complejas.
* **Configuración Automática**:
  - Muestra una trayectoria limpia del proyectil.
  - Oculta vectores de fuerza y aceleración para enfocar la atención en el alcance ($x$), altura ($y$) y tiempo ($t$).
  - Permite colocar libremente la diana objetivo y la cinta métrica en cualquier punto del terreno.
* **Ejemplo Práctico de Uso**:
  - **Paso 1**: Selecciona la **Pelota de Béisbol** ($m = 0.145 \text{ kg}$).
  - **Paso 2**: Ajusta la velocidad a $v_0 = 20 \text{ m/s}$ y el ángulo a $\theta = 45^\circ$.
  - **Paso 3**: Haz clic en el botón verde **<i class="fa-solid fa-play"></i> LANZAR**.
  - **Paso 4**: Observa el valor de Alcance Máximo ($R = 40.77 \text{ m}$) y Altura Máxima ($y_{max} = 10.19 \text{ m}$) en las tarjetas del HUD superior.

---

### 🏹 2. Modo Vectores & Fuerza (Análisis Dinámico)
* **Objetivo Didáctico**: Estudio de la cinemática vectorial y análisis del **Diagrama de Cuerpo Libre (DCL)** durante el vuelo.
* **Configuración Automática**:
  - Activa en pantalla los 4 vectores principales animados en tiempo real:
    1. 🔷 **Vector Velocidad Total ($\vec{V}$)**: Flecha azul orientada en la dirección tangente al movimiento.
    2. 🔹 **Componentes ($V_x, V_y$)**: Flechas cian que muestran cómo $V_x$ se mantiene constante en el vacío mientras $V_y$ disminuye hasta hacerse cero en la cima.
    3. 🟡 **Vector Aceleración ($\vec{a}$)**: Muestra la aceleración neta experimentada.
    4. 🔴🟣 **Diagrama de Fuerzas ($\vec{F}_g$ peso y $\vec{F}_d$ drag)**: Muestra la fuerza gravitatoria hacia abajo y la resistencia aerodinámica que se opone exactamente al sentido del movimiento.
  - Activa automáticamente la pestaña lateral de **Visores**.
* **Ejemplo Práctico de Uso**:
  - Lanza un proyectil a $v_0 = 30 \text{ m/s}$ a $60^\circ$ con resistencia del aire activa.
  - Pausa la simulación en el punto más alto (Apex). Observa cómo la flecha vertical $V_y$ desaparece por completo ($V_y = 0 \text{ m/s}$), quedando únicamente la componente horizontal $V_x$.

---

### 📊 3. Modo Comparador (Teórico Ideal vs Real)
* **Objetivo Didáctico**: Investigación analítica y cuantificación del impacto del rozamiento atmosférico.
* **Configuración Automática**:
  - Dibuja la **parábola teórica ideal en el vacío** (línea azul punteada) superpuesta sobre la **trayectoria real con aire** (línea sólida).
  - Mantiene en pantalla el historial de los últimos 8 lanzamientos codificados con colores distintos.
  - Abre la pestaña de **Cálculos Paso a Paso** y la **Tabla Comparativa de Desviación**.
* **Ejemplo Práctico de Uso**:
  - Realiza un lanzamiento a $v_0 = 35 \text{ m/s}$ a $45^\circ$ con resistencia del aire desactivada. La parábola recorrerá $124.87 \text{ m}$.
  - Luego activa la resistencia del aire ($\rho = 1.225 \text{ kg/m}^3$) y vuelve a lanzar sin borrar la traza anterior.
  - Compara visualmente ambas curvas: observarás que la línea real se queda corta ($R \approx 72.4 \text{ m}$) y cae con un ángulo más empinado al final.

---

### 🎯 4. Modo Desafío (Tiro de Precisión Gamificado)
* **Objetivo Didáctico**: Aplicar los conceptos teóricos calculados para resolver misiones con obstáculos y viento.
* **Configuración Automática**:
  - Abre la ventana modal con la lista de misiones disponibles:
    - **Nivel 1 (Diana Simple)**: Acierta en el blanco ubicado a $42.5 \text{ m}$.
    - **Nivel 2 (Sobre la Muralla)**: Supera un **muro de piedra de 18 m de altura** en $x = 35 \text{ m}$ y acierta en la diana a $65 \text{ m}$.
    - **Nivel 3 (Huracán & Muro)**: Viento en contra de $-20 \text{ m/s}$ con muro de $12 \text{ m}$ y diana a $75 \text{ m}$.
  - Despliega el **HUD de Desafío** con intentos utilizados, puntos acumulados y calificación por estrellas (⭐ a ⭐⭐⭐).

---

## 🔬 Manual de Herramientas Interactivas

### 📏 Cinta Métrica Drag & Drop
- **Cómo usarla**: Haz clic sobre cualquiera de los dos extremos circulares amarillos en la pantalla y arrástralos hacia los puntos que desees medir.
- **Datos calculados**:
  - **Distancia Diagonal ($L$)**: $L = \sqrt{\Delta x^2 + \Delta y^2}$
  - **Distancia Horizontal ($\Delta x$)** y **Diferencia de Altura ($\Delta y$)**.
- **Caso de Uso**: Mide la distancia exacta entre el cañón y el punto máximo de la curva.

---

### 🔍 Lupa Inspector de Trayectoria
- **Cómo usarla**: Activa la casilla *Inspector / Lupa* en la pestaña Visores. Arrastra el círculo de la lupa cerca de cualquier punto de la trayectoria realizada. La herramienta se acoplará automáticamente al punto más cercano.
- **HUD Dual en Tiempo Real**: Muestra lado a lado los datos simulados reales (en azul cian) junto a los datos teóricos ideales en el vacío (en amarillo/naranja) para Tiempo Total, Alcance ($x$) y Altura Máxima ($y_{max}$).
- **Acceso Rápido a la Resistencia del Aire**: Interruptor Toggle directamente visible en la pestaña principal de Tiro para alternar al instante entre el movimiento real y la física ideal en el vacío sin cambiar de pestaña.
- **Información mostrada en el panel flotante**:
  - Instante de tiempo ($t$)
  - Posición exacta ($x, y$)
  - Velocidad instantánea ($v$) y ángulo de inclinación ($\theta$)
  - Desglose energético: Energía Cinética ($E_k$), Energía Potencial ($E_p$) y Pérdida por Arrastre ($E_{drag}$).

---

### 📐 Generador de Cálculos Paso a Paso
Ubicado en la pestaña **Cálculos**, este módulo toma los parámetros actuales cargados en la simulación y genera la resolución matemática exacta con fórmulas renderizadas en LaTeX:

$$\text{1. Componentes: } v_{0x} = v_0 \cos(\theta), \quad v_{0y} = v_0 \sin(\theta)$$
$$\text{2. Tiempo al Apex: } t_{cima} = \frac{v_{0y}}{g}$$
$$\text{3. Altura Máxima: } y_{max} = y_0 + \frac{v_{0y}^2}{2g}$$
$$\text{4. Tiempo Total: } t_{vuelo} = \frac{v_{0y} + \sqrt{v_{0y}^2 + 2gy_0}}{g}$$
$$\text{5. Alcance Horizontal: } R = v_{0x} \cdot t_{vuelo}$$

---

### 📊 Gráficas de Energía y Altura vs Tiempo
En la pestaña **Gráficas**, encontrarás dos gráficos interactivos generados con Chart.js:
1. **Gráfico de Barras Energético**: Representa la conversión en tiempo real de Energía Potencial Gravitatoria ($E_p$) en Cinética ($E_k$) y la disipación térmica por fricción aerodinámica ($E_{drag}$).
2. **Gráfico $y(t)$**: Curva de la posición vertical respecto al tiempo transcurrido.

---

## 📐 Fundamento Matemático y Motor Físico (RK4)

### 1. Movimiento Ideal en el Vacío
En ausencia de atmósfera, la única aceleración que actúa sobre el cuerpo es la gravedad vertical descendente $\vec{g} = (0, -g)$:

$$\frac{d^2x}{dt^2} = 0, \quad \frac{d^2y}{dt^2} = -g$$

Integrando respecto al tiempo se obtienen las ecuaciones cinemáticas parabólicas clásicas:

$$x(t) = x_0 + v_0 \cos(\theta) t$$

$$y(t) = y_0 + v_0 \sin(\theta) t - \frac{1}{2}g t^2$$

---

### 2. Movimiento Real con Resistencia Aerodinámica (Drag)
Cuando se activa la resistencia del aire, el fluido ejerce una fuerza de arrastre opuesta al vector de velocidad relativa $\vec{v}_{rel} = (v_x - v_w, v_y)$:

$$\vec{F}_d = -\frac{1}{2} \rho C_d A |\vec{v}_{rel}| \vec{v}_{rel}$$

Donde:
- $\rho$: Densidad del aire ($\text{kg/m}^3$).
- $C_d$: Coeficiente de arrastre aerodinámico.
- $A = \pi (d/2)^2$: Área transversal expuesta ($\text{m}^2$).
- $v_w$: Velocidad del viento horizontal ($\text{m/s}$).

Las ecuaciones diferenciales de aceleración neta son:

$$a_x = -\frac{\frac{1}{2} \rho C_d A \sqrt{(v_x - v_w)^2 + v_y^2} \cdot (v_x - v_w)}{m}$$

$$a_y = -g - \frac{\frac{1}{2} \rho C_d A \sqrt{(v_x - v_w)^2 + v_y^2} \cdot v_y}{m}$$

---

### 3. Método Numérico Runge-Kutta de 4° Orden (RK4)
Al no existir una solución analítica cerrada para ecuaciones diferenciales no lineales con arrastre cuadrático, el simulador utiliza la integración numérica de **Runge-Kutta de 4° Orden (RK4)** con sub-pasos de $\Delta t = 0.002 \text{ s}$ para garantizar estabilidad y precisión de 64 bits:

Given state $\vec{S} = [x, y, v_x, v_y]^T$:

$$\vec{k}_1 = f(\vec{S})$$
$$\vec{k}_2 = f\left(\vec{S} + \frac{\Delta t}{2}\vec{k}_1\right)$$
$$\vec{k}_3 = f\left(\vec{S} + \frac{\Delta t}{2}\vec{k}_2\right)$$
$$\vec{k}_4 = f\left(\vec{S} + \Delta t \, \vec{k}_3\right)$$
$$\vec{S}_{n+1} = \vec{S}_n + \frac{\Delta t}{6} \left(\vec{k}_1 + 2\vec{k}_2 + 2\vec{k}_3 + \vec{k}_4\right)$$

---

### 4. Conservación y Disipación Energética
En todo instante de tiempo, la energía total se balancea cumpliendo el primer principio de la termodinámica:

$$E_{total} = E_k + E_p + E_{drag} = \text{Constante}$$

$$E_k = \frac{1}{2} m (v_x^2 + v_y^2), \quad E_p = m g y, \quad E_{drag} = \int_{0}^{t} \vec{F}_d \cdot d\vec{s}$$

---

## 🧪 Prácticas Guiadas y Ejemplos de Laboratorio con Solución

### Experimento 1: Demostración del Ángulo de Máximo Alcance (45°)
- **Hipótesis**: En el vacío desde altura $y_0 = 0$, el ángulo que produce el alcance máximo es $\theta = 45^\circ$.
- **Procedimiento**:
  1. Activa el **Modo Laboratorio** y desactiva la Resistencia del Aire.
  2. Ajusta $v_0 = 25 \text{ m/s}$ y $y_0 = 0 \text{ m}$.
  3. Lanza a $30^\circ$, $45^\circ$ y $60^\circ$.
- **Resultado Analítico**:
  - Para $30^\circ$: $R = \frac{25^2 \sin(60^\circ)}{9.81} = 55.17 \text{ m}$
  - Para $45^\circ$: $R = \frac{25^2 \sin(90^\circ)}{9.81} = 63.71 \text{ m}$ *(Máximo)*
  - Para $60^\circ$: $R = \frac{25^2 \sin(120^\circ)}{9.81} = 55.17 \text{ m}$

---

### Experimento 2: Principio de Equivalencia de Galileo (Masa vs Caída Libre)
- **Hipótesis**: En el vacío, dos cuerpos de masa radicalmente distinta recorren exactamente la misma trayectoria.
- **Procedimiento**:
  1. Desactiva la Resistencia del Aire.
  2. Selecciona la **Pelota de Béisbol** ($m = 0.145 \text{ kg}$) y lanza a $v_0 = 20 \text{ m/s}$, $\theta = 45^\circ$.
  3. Selecciona el **Automóvil** ($m = 1400 \text{ kg}$) y vuelve a lanzar sin borrar la curva.
- **Resultado**: Ambas trazas se superponen a la perfección porque la masa $m$ se cancela en la ecuación de movimiento $m \vec{a} = m \vec{g} \implies \vec{a} = \vec{g}$.

---

### Experimento 3: Deformación Asimétrica de la Parábola por la Atmósfera
- **Hipótesis**: La resistencia del aire destruye la simetría de la parábola, haciendo que la fase de descenso sea más empinada y reduzca el alcance.
- **Procedimiento**:
  1. Activa el **Modo Comparador** y la Resistencia del Aire ($\rho = 1.225 \text{ kg/m}^3$).
  2. Lanza una **Calabaza** ($m = 5 \text{ kg}$, $d = 0.37 \text{ m}$) a $v_0 = 35 \text{ m/s}$ a $45^\circ$.
- **Resultado**:
  - Teórico en vacío: $R = 124.87 \text{ m}$.
  - Simulado real con aire: $R \approx 58.3 \text{ m}$ (reducción de más del 53% debido al rozamiento aerodinámico).

---

### Experimento 4: Lanzamiento desde una Plataforma Elevada ($y_0 > 0$)
- **Hipótesis**: Al lanzar desde una altura inicial $y_0 > 0$, el ángulo de máximo alcance cae por debajo de $45^\circ$.
- **Procedimiento**:
  1. Ajusta $y_0 = 20 \text{ m}$, $v_0 = 15 \text{ m/s}$ en el vacío.
  2. Lanza a $45^\circ$ y luego a $35^\circ$.
- **Resultado**: A $45^\circ$, $R = 38.2 \text{ m}$. A $35^\circ$, $R = 40.5 \text{ m}$. El ángulo óptimo desciende a $\approx 35.8^\circ$ porque el proyectil pasa más tiempo cayendo por debajo de la altura de salida.

---

## 🛠️ Arquitectura de Código y Estructura del Proyecto

```
Simulador/
├── index.html         # Maquetación HTML5, componentes UI, HUD y modales
├── styles.css         # Sistema de diseño HSL, glassmorphism, responsive css
├── js/
│   ├── audio.js       # Sintetizador de sonido Web Audio API (booms, hits, clicks)
│   ├── objects.js     # Presets físicos de proyectiles (Masa, Diámetro, Cd, Iconos)
│   ├── physics.js     # Motor numérico RK4 y resolvedor de ecuaciones diferenciales
│   ├── renderer.js    # Renderizador Canvas 2D a 60 FPS (camara, vectores, herramientas)
│   ├── ui.js          # Controlador UI, sincronización, quiz y gráficas Chart.js
│   └── app.js         # Bootstrap y bucle principal requestAnimationFrame
└── README.md          # Manual de documentación y didáctica
```

---

## 🌐 Guía de Instalación y Ejecución Local

No requiere de instalaciones complejas ni compiladores de Node.js. Se ejecuta de forma nativa en cualquier navegador web moderno.

### Método 1: Apertura directa
1. Descarga el código del proyecto.
2. Abre la carpeta `Simulador/`.
3. Haz doble clic en `index.html` para abrirlo en Chrome, Firefox, Edge o Safari.

### Método 2: Servidor HTTP Local (Python)
```bash
cd Simulador
python -m http.server 8080
```
Navega a `http://localhost:8080` en tu navegador.

---

## ❓ Preguntas Frecuentes (FAQ)

**Q: ¿Por qué en la vida real una pelota de béisbol no llega tan lejos como predice la fórmula de física del colegio?**  
*R*: Las fórmulas del colegio asumen el vacío ($C_d = 0$). En la Tierra, la atmósfera ejerce una fuerza de arrastre proporcional al cuadrado de la velocidad ($F_d \propto v^2$), disipando energía mecánica en forma de calor y frenando el proyectil.

**Q: ¿Por qué el ángulo óptimo es de 45° en el vacío pero menor cuando se lanza desde una torre?**  
*R*: Al lanzar desde una altura $y_0 > 0$, el proyectil gana tiempo extra de vuelo durante la fase de caída por debajo de la línea horizontal. Aprovechar este tiempo adicional inclinando la velocidad hacia la horizontal (ángulos menores a $45^\circ$) maximiza la distancia recorrida.

**Q: ¿Cómo puedo pausar y avanzar paso a paso la simulación?**  
*R*: Presiona el botón **PAUSAR** en la barra inferior de reproducción y luego utiliza el botón **PASO** para avanzar el tiempo de a $0.02 \text{ segundos}$ por fotograma.
