import { Ollama } from "@llamaindex/ollama";
import { Settings } from "llamaindex";
import readline from "readline";

// Configura el modelo Ollama
// Asegúrate de tener el modelo descargado y corriendo en tu máquina
// Baja ollama  de https://ollama.com/ 
// corre el siguiente comando en la terminal: `ollama run gemma3:1b`
const ollamaLLM = new Ollama({
  model: "gemma3:1b", // Cambia el modelo si lo deseas por ejemplo : "mistral:7b", "llama2:7b", etc.
  temperature: 0.75,
});

// Asigna Ollama como LLM y modelo de embeddings
Settings.llm = ollamaLLM;
Settings.embedModel = ollamaLLM;

// MEMORIA DE CONVERSACIÓN (BONUS)
let memoriaConversacion = [];

// Control de flujo de preguntas
let estadoTest = {
  iniciado: false,
  preguntaActual: 0,
  respuestas: [],
  preguntas: [
    "¿Qué actividades o hobbies disfrutas más en tu tiempo libre?",
    "¿Cuáles son tus materias favoritas en el colegio y por qué?",
    "¿Qué habilidades crees que tienes? (por ejemplo: ser creativo, resolver problemas, comunicarte bien, etc.)"
  ]
};

// Función principal del programa
async function main() {

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log("🎓 Simulador Vocacional con IA iniciado.");
  console.log("¡Hola! Soy tu asistente vocacional. Te haré 3 preguntas para conocerte mejor y luego te sugeriré carreras.");
  console.log("Escribí 'empezar' para comenzar el test vocacional o 'salir' para terminar:");

  // Escuchamos cada vez que el usuario escribe algo
  rl.on("line", async (input) => {
    if (input.toLowerCase() === "salir") {
      rl.close(); // Cerramos el programa si escribió "salir"
      return;
    }

    try {
      // Si el usuario escribió "empezar" y no ha iniciado el test
      if (input.toLowerCase() === "empezar" && !estadoTest.iniciado) {
        estadoTest.iniciado = true;
        estadoTest.preguntaActual = 0;
        console.log("\n🎓 Orientador: ¡Perfecto! Comencemos con el test vocacional.");
        console.log(`Pregunta ${estadoTest.preguntaActual + 1} de 3:`);
        console.log(estadoTest.preguntas[estadoTest.preguntaActual]);
        return;
      }

      // Si el test está iniciado y aún hay preguntas por hacer
      if (estadoTest.iniciado && estadoTest.preguntaActual < 3) {
        // Guardamos la respuesta
        estadoTest.respuestas.push(input);
        estadoTest.preguntaActual++;

        // Si aún quedan preguntas
        if (estadoTest.preguntaActual < 3) {
          console.log(`\n🎓 Orientador: ¡Perfecto! Ahora la siguiente pregunta.`);
          console.log(`Pregunta ${estadoTest.preguntaActual + 1} de 3:`);
          console.log(estadoTest.preguntas[estadoTest.preguntaActual]);
          return;
        } else {
          // Ya terminamos las 3 preguntas, ahora generamos sugerencias
          console.log("\n🎓 Orientador: ¡Excelente! Ya tengo toda la información que necesito.");
          console.log("Déjame analizar tus respuestas y sugerirte algunas carreras...\n");

          // Preparamos el prompt para la IA con las respuestas
          const prompt = `Basándote en estas respuestas de un estudiante, sugiere 2-3 carreras específicas y explica brevemente por qué:

Actividades favoritas: ${estadoTest.respuestas[0]}
Materias favoritas: ${estadoTest.respuestas[1]}
Habilidades: ${estadoTest.respuestas[2]}

Sé específico y da razones claras. Usa máximo 100 palabras.`;

          // Enviamos a la IA para generar sugerencias
          const res = await ollamaLLM.chat({
            messages: [
              {
                role: "system",
                content: "Eres un orientador vocacional experto. Analiza las respuestas del estudiante y sugiere carreras específicas con razones claras y concisas."
              },
              {
                role: "user",
                content: prompt
              }
            ],
          });

          const respuesta = res?.message?.content || res?.message || "";
          console.log("🎓 Orientador:", respuesta.trim());
          
          // Reiniciamos el test
          estadoTest.iniciado = false;
          estadoTest.preguntaActual = 0;
          estadoTest.respuestas = [];
          
          console.log("\n¿Te gustaría hacer el test nuevamente? Escribí 'empezar' o 'salir':");
          return;
        }
      }

      // Si no está en el flujo del test, respuesta general
      if (!estadoTest.iniciado) {
        console.log("🎓 Orientador: Para comenzar el test vocacional, escribí 'empezar'. Para salir, escribí 'salir'.");
      }

    } catch (err) {
      // Si hay un error lo mostramos
      console.error("⚠️ Error al llamar al modelo:", err);
    }
  });
}

// Ejecutamos la función principal
main();
