# Entregable Java - StreamFlix

Proyecto académico de recomendación de películas con Java 17 y un portal web
interactivo.

## Ejecutar el portal

Desde la raíz del proyecto:

```powershell
python -m http.server 4173
```

Abrir:

```text
http://127.0.0.1:4173/portal/index.html
```

## Compilar y ejecutar Java

```powershell
$archivos = Get-ChildItem -Recurse -Filter *.java -Path src |
    ForEach-Object FullName
javac -encoding UTF-8 -d out $archivos
java -cp out streamflix.Fase6Main
```

## Contenido

- `src/streamflix`: implementación Java.
- `portal`: demostración web interactiva.
- `output/fase1`: datos sintéticos exportados.
- `output/fase4`: árbol de decisión textual.
- `output/fase6`: tabla real de validación y ablación.
- `output/fase7`: diagramas Mermaid.
- `INFORME_STREAMFLIX.md`: informe académico.
