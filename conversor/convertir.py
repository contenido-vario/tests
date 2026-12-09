import csv
import json
import re
from pathlib import Path

CSV_ENTRADA = Path("PreguntasSQL.csv")
JSON_SALIDA = Path("../app_test/preguntas.json")


def normalizar_texto(texto: str) -> str:
    """Limpia espacios múltiples y pasa a minúsculas para comparar duplicados."""
    return re.sub(r"\s+", " ", (texto or "").strip()).lower()


def convertir_csv_a_json(ruta_csv: Path, ruta_json: Path) -> None:
    preguntas = []
    vistas = set()

    total_filas = 0
    omitidas_invalidas = 0
    omitidas_duplicadas = 0

    with ruta_csv.open(mode="r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)

        for fila in reader:
            total_filas += 1

            tema = (fila.get("Tema") or "").strip()
            pregunta = (fila.get("Escribe la pregunta") or "").strip()
            opcion_a = (fila.get("Texto de la opción A") or "").strip()
            opcion_b = (fila.get("Texto de la opción B") or "").strip()
            opcion_c = (fila.get("Texto de la opción C") or "").strip()
            opcion_d = (fila.get("Texto de la opción D") or "").strip()
            correcta = (fila.get("Opción Correcta") or "").strip().upper()

            # Validar que haya pregunta, las 4 opciones y una respuesta correcta válida
            if not pregunta or not all([opcion_a, opcion_b, opcion_c, opcion_d]) or correcta not in {"A", "B", "C", "D"}:
                omitidas_invalidas += 1
                continue

            # Clave para detectar duplicados (ignora mayúsculas, tildes extra de espacios y tema)
            clave_duplicado = normalizar_texto(pregunta)
            if clave_duplicado in vistas:
                omitidas_duplicadas += 1
                continue

            vistas.add(clave_duplicado)

            preguntas.append({
                "id": len(preguntas) + 1,
                "tema": tema,
                "pregunta": pregunta,
                "opcionA": opcion_a,
                "opcionB": opcion_b,
                "opcionC": opcion_c,
                "opcionD": opcion_d,
                "correcta": correcta,
            })

    ruta_json.parent.mkdir(parents=True, exist_ok=True)
    with ruta_json.open(mode="w", encoding="utf-8") as out:
        json.dump(preguntas, out, ensure_ascii=False, indent=2)

    print("=== Resumen de exportación ===")
    print(f"Filas leídas en CSV:      {total_filas}")
    print(f"Preguntas exportadas:     {len(preguntas)}")
    print(f"Omitidas por duplicadas:  {omitidas_duplicadas}")
    print(f"Omitidas por incompletas: {omitidas_invalidas}")
    print(f"Archivo generado en:      {ruta_json}")


if __name__ == "__main__":
    convertir_csv_a_json(CSV_ENTRADA, JSON_SALIDA)