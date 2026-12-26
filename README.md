# Sistema Multiagente: Tactical UAV Rescue

Simulador de rescate con drones. Una flota se reparte las víctimas de una zona
de desastre, las alcanza esquivando obstáculos y vuelve a la base.

![Captura de una misión en curso](docs/captura.png)

## Puesta en marcha

Requiere Node.js 22.12 o superior.

```bash
npm install
npm run dev       # servidor de desarrollo
npm test          # tests
npm run build     # versión estática en dist/
```

## Cómo se coordinan los drones

La misión avanza por ticks. En cada uno ocurren tres cosas:

1. **Subasta.** Cada dron libre puja por las víctimas sin asignar, y su puja es
   la distancia real que tendría que volar. Gana la más baja, y se repite hasta
   que no quedan drones libres o víctimas. Nunca van dos a por la misma.
2. **Movimiento.** Todos avanzan una celda por su ruta más corta. En una celda
   solo cabe un dron, salvo en la base. Si dos se encuentran de frente,
   intercambian objetivos: cada uno ya está en el camino del otro, así que
   entre los dos vuelan menos y nadie se bloquea, ni en un pasillo estrecho.
3. **Rescate.** Un dron rescata a la víctima de su celda, aunque sea de paso. Si
   era el objetivo de otro, ese otro queda libre para la siguiente subasta.

Frente a la alternativa sin coordinación (cada dron va a la víctima más
cercana), en 250 mapas con la configuración por defecto la subasta adelanta el
último rescate de 40 a 31 ticks de media y reduce la distancia volada un 26 %.

Las rutas usan un BFS desde cada víctima en lugar de A*: una sola búsqueda da la
distancia de todos los drones a la vez, que es justo lo que necesita la subasta.

Los mapas salen de una semilla, visible en el panel, y solo se colocan
obstáculos que no aíslen ninguna zona: todas las víctimas son alcanzables.

## Controles

| Control | Efecto |
| --- | --- |
| Pause / Resume, Step | Detiene la misión o la avanza tick a tick |
| Restart | Repite el mismo mapa desde el principio |
| New map | Genera un mapa con otra semilla |
| Night vision | Cambia el mapa a visión nocturna |
| Speed | Velocidad de la simulación |
| Drones, Victims, Obstacles | Reinicia la misión con los nuevos valores |

## Estructura

```
src/
├── logic/
│   ├── simulation.js    motor: generación, subasta, movimiento y rescate
│   ├── pathfinding.js   distancias y rutas en el grid
│   └── rng.js           números aleatorios con semilla
├── components/          mapa, radar, estado, registro y controles
├── pages/Home.jsx       conecta el motor con la interfaz
└── styles/
```

El motor no depende de React: `createMission(semilla, config)` crea el estado y
`stepMission(estado)` devuelve el siguiente sin modificar el anterior.
