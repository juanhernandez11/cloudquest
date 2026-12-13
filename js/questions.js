// CloudQuest — Banco de Preguntas
// 15 preguntas por categoría = 45 en total, organizadas por nivel (1-5)

const QUESTIONS = {
  cloud: [
    // Nivel 1 — Básico
    {
      level: 1,
      text: "¿Cuál es el servicio de almacenamiento de objetos de AWS?",
      options: ["Amazon EBS", "Amazon S3", "Amazon EFS", "Amazon Glacier"],
      correct: 1,
      hint: "Su nombre significa 'Simple Storage Service'.",
      explanation: "Amazon S3 (Simple Storage Service) es el servicio de almacenamiento de objetos de AWS, diseñado para almacenar y recuperar cualquier cantidad de datos."
    },
    {
      level: 1,
      text: "¿Qué significa 'EC2' en AWS?",
      options: ["Elastic Cloud Compute", "Elastic Compute Cloud", "Extended Compute Cloud", "Enterprise Cloud Computing"],
      correct: 1,
      hint: "Las iniciales son E, C, C — las dos últimas son las mismas.",
      explanation: "EC2 significa Elastic Compute Cloud. Proporciona capacidad de cómputo escalable en la nube de AWS."
    },
    {
      level: 1,
      text: "¿Qué servicio de AWS permite ejecutar código sin gestionar servidores?",
      options: ["Amazon EC2", "AWS Elastic Beanstalk", "AWS Lambda", "Amazon ECS"],
      correct: 2,
      hint: "Es el servicio FaaS (Function as a Service) de AWS.",
      explanation: "AWS Lambda es el servicio serverless de AWS. Ejecuta código en respuesta a eventos sin necesidad de provisionar ni administrar servidores."
    },
    {
      level: 2,
      text: "¿Cuál es la base de datos NoSQL totalmente administrada de AWS?",
      options: ["Amazon RDS", "Amazon Aurora", "Amazon DynamoDB", "Amazon Redshift"],
      correct: 2,
      hint: "Su nombre viene de 'Dynamo', el sistema interno de Amazon.",
      explanation: "Amazon DynamoDB es la base de datos NoSQL serverless y totalmente administrada de AWS, con latencia de milisegundos a cualquier escala."
    },
    {
      level: 2,
      text: "¿Qué servicio de AWS se usa para distribuir contenido globalmente con baja latencia?",
      options: ["AWS Direct Connect", "Amazon CloudFront", "Amazon Route 53", "AWS Global Accelerator"],
      correct: 1,
      hint: "Es la CDN (Content Delivery Network) de AWS.",
      explanation: "Amazon CloudFront es la red de entrega de contenido (CDN) de AWS. Distribuye contenido desde más de 400 puntos de presencia globales."
    },
    {
      level: 2,
      text: "¿Qué significa IAM en AWS?",
      options: ["Internet Access Management", "Identity and Access Management", "Internal Application Manager", "Integrated Account Module"],
      correct: 1,
      hint: "Controla quién puede hacer qué en tu cuenta AWS.",
      explanation: "IAM (Identity and Access Management) permite gestionar de forma segura el acceso a los servicios y recursos de AWS."
    },
    {
      level: 3,
      text: "¿Cuál es la diferencia principal entre una instancia EC2 'On-Demand' y una 'Reserved'?",
      options: [
        "On-Demand es más rápida que Reserved",
        "Reserved tiene descuento por compromiso de 1 o 3 años; On-Demand paga por hora sin compromiso",
        "On-Demand sólo está disponible en algunas regiones",
        "Reserved no puede ser interrumpida por AWS"
      ],
      correct: 1,
      hint: "Una implica compromiso de tiempo; la otra es flexible.",
      explanation: "Las instancias Reserved ofrecen descuentos de hasta 75% a cambio de un compromiso de 1 o 3 años. On-Demand no tiene compromiso pero es más cara por hora."
    },
    {
      level: 3,
      text: "¿Qué es una VPC en AWS?",
      options: [
        "Virtual Private Cloud: red virtual aislada en AWS",
        "Virtual Public Connection: conexión pública global",
        "Volume Processing Cluster: clúster de procesamiento",
        "Verified Protocol Channel: canal de comunicación seguro"
      ],
      correct: 0,
      hint: "Es tu red privada virtual dentro de AWS.",
      explanation: "Una VPC (Virtual Private Cloud) es una red virtual dedicada a tu cuenta AWS, aislada lógicamente del resto de la nube."
    },
    {
      level: 3,
      text: "¿Qué servicio de AWS permite orquestar microservicios mediante contenedores sin gestionar servidores?",
      options: ["Amazon EC2", "AWS Fargate", "AWS Batch", "Amazon Lightsail"],
      correct: 1,
      hint: "Es el motor serverless para contenedores de ECS y EKS.",
      explanation: "AWS Fargate es el motor de cómputo serverless para contenedores. No necesitas provisionar ni gestionar servidores; solo defines los recursos y el contenedor."
    },
    {
      level: 4,
      text: "¿Cuál es el límite de tamaño de un objeto individual en Amazon S3?",
      options: ["5 GB", "50 GB", "5 TB", "Sin límite"],
      correct: 2,
      hint: "Es varios terabytes — necesitas multipart upload para archivos grandes.",
      explanation: "El tamaño máximo de un objeto en S3 es 5 TB. Para objetos mayores a 100 MB se recomienda usar el Multipart Upload API."
    },
    {
      level: 4,
      text: "¿Qué es AWS SQS?",
      options: [
        "Un servicio de streaming de video",
        "Un servicio de colas de mensajes totalmente administrado",
        "Un servicio de bases de datos SQL",
        "Un servicio de seguridad de redes"
      ],
      correct: 1,
      hint: "SQS = Simple Queue Service.",
      explanation: "Amazon SQS (Simple Queue Service) es un servicio de colas de mensajes que permite desacoplar y escalar microservicios, sistemas distribuidos y aplicaciones serverless."
    },
    {
      level: 4,
      text: "¿Qué modelo de responsabilidad aplica en AWS?",
      options: [
        "AWS es responsable de todo, el cliente de nada",
        "El cliente es responsable de todo",
        "Responsabilidad compartida: AWS gestiona la infraestructura, el cliente gestiona sus datos y configuraciones",
        "Depende del plan de soporte contratado"
      ],
      correct: 2,
      hint: "Ambas partes tienen responsabilidades específicas.",
      explanation: "El modelo de responsabilidad compartida de AWS: AWS es responsable de la seguridad 'de' la nube (hardware, software, networking), el cliente es responsable de la seguridad 'en' la nube (datos, IAM, configuración)."
    },
    {
      level: 5,
      text: "¿Qué es Amazon Aurora?",
      options: [
        "Una base de datos NoSQL compatible con MongoDB",
        "Una base de datos relacional compatible con MySQL y PostgreSQL, 5x más rápida que MySQL estándar",
        "Un servicio de caché en memoria",
        "Una base de datos para series de tiempo"
      ],
      correct: 1,
      hint: "Es relacional, administrada, y muy rápida.",
      explanation: "Amazon Aurora es una base de datos relacional en la nube de AWS, compatible con MySQL y PostgreSQL. Ofrece el rendimiento de bases de datos comerciales a 1/10 del costo."
    },
    {
      level: 5,
      text: "¿Cuántas Availability Zones mínimas recomienda AWS para aplicaciones de alta disponibilidad?",
      options: ["1", "2", "3", "5"],
      correct: 1,
      hint: "Mínimo para redundancia activo-activo.",
      explanation: "AWS recomienda al menos 2 Availability Zones para alta disponibilidad. Con 2 AZs puedes tener arquitecturas activo-activo o activo-pasivo."
    },
    {
      level: 5,
      text: "¿Qué es AWS CloudFormation?",
      options: [
        "Un servicio de monitoreo de infraestructura",
        "Una herramienta de Infrastructure as Code que usa plantillas para provisionar recursos AWS",
        "Un servicio de configuración de redes",
        "Una plataforma de CI/CD"
      ],
      correct: 1,
      hint: "IaC — defines tu infraestructura en YAML o JSON.",
      explanation: "AWS CloudFormation es el servicio de Infrastructure as Code de AWS. Permite modelar y provisionar recursos AWS usando plantillas en YAML o JSON."
    },
  ],

  code: [
    // Nivel 1
    {
      level: 1,
      text: "¿Cuál es la complejidad temporal de buscar un elemento en un array desordenado?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
      correct: 2,
      hint: "En el peor caso hay que recorrer todo el array.",
      explanation: "Buscar en un array desordenado requiere revisar cada elemento en el peor caso, lo que da O(n) — complejidad lineal."
    },
    {
      level: 1,
      text: "¿Qué es una función pura en programación funcional?",
      options: [
        "Una función que no recibe parámetros",
        "Una función que siempre retorna el mismo resultado para los mismos inputs y no tiene efectos secundarios",
        "Una función que solo usa variables locales",
        "Una función que se ejecuta una sola vez"
      ],
      correct: 1,
      hint: "No modifica estado externo y es determinista.",
      explanation: "Una función pura siempre produce el mismo output dado el mismo input, y no produce efectos secundarios (no modifica variables externas, no hace I/O, etc.)."
    },
    {
      level: 1,
      text: "¿Qué hace el método .map() en JavaScript?",
      options: [
        "Filtra elementos de un array según una condición",
        "Crea un nuevo array con los resultados de aplicar una función a cada elemento",
        "Reduce un array a un solo valor",
        "Busca un elemento en el array"
      ],
      correct: 1,
      hint: "Transforma cada elemento y retorna un nuevo array del mismo tamaño.",
      explanation: ".map() recorre el array, aplica la función callback a cada elemento y retorna un nuevo array con los resultados. No modifica el original."
    },
    {
      level: 2,
      text: "¿Cuál es la diferencia entre REST y GraphQL?",
      options: [
        "REST es más nuevo que GraphQL",
        "GraphQL permite al cliente pedir exactamente los datos que necesita; REST retorna la estructura fija del endpoint",
        "REST solo funciona con JSON; GraphQL solo con XML",
        "GraphQL no soporta autenticación"
      ],
      correct: 1,
      hint: "El cliente tiene más control en uno de los dos.",
      explanation: "Con GraphQL el cliente especifica exactamente qué campos quiere recibir, evitando over-fetching y under-fetching. REST retorna la estructura predefinida del endpoint."
    },
    {
      level: 2,
      text: "¿Qué es el patrón Singleton?",
      options: [
        "Una clase que puede tener muchas instancias",
        "Un patrón que garantiza que una clase tenga solo una instancia y proporciona un punto de acceso global",
        "Un patrón para crear objetos complejos paso a paso",
        "Un patrón que define una familia de algoritmos intercambiables"
      ],
      correct: 1,
      hint: "Solo puede existir una sola instancia de la clase.",
      explanation: "El Singleton garantiza que solo exista una instancia de una clase en toda la aplicación, proporcionando un punto de acceso global. Útil para configuraciones o conexiones a BD."
    },
    {
      level: 2,
      text: "¿Qué es un índice en una base de datos?",
      options: [
        "Una copia de seguridad de los datos",
        "Una estructura de datos que mejora la velocidad de consultas a costa de espacio adicional",
        "Una restricción de integridad referencial",
        "Un procedimiento almacenado"
      ],
      correct: 1,
      hint: "Acelera las búsquedas pero ocupa más espacio en disco.",
      explanation: "Un índice es una estructura de datos (generalmente un B-tree) que acelera las consultas SELECT. La desventaja es que las operaciones INSERT/UPDATE/DELETE se vuelven más lentas."
    },
    {
      level: 3,
      text: "¿Qué es el 'event loop' en Node.js?",
      options: [
        "Un bucle que reinicia el servidor automáticamente",
        "El mecanismo que permite a Node.js realizar operaciones I/O no bloqueantes a pesar de ser single-threaded",
        "Un sistema de manejo de errores global",
        "Un patrón para manejar eventos del DOM"
      ],
      correct: 1,
      hint: "Es lo que hace posible la asincronía en JavaScript.",
      explanation: "El event loop de Node.js permite ejecutar operaciones I/O asíncronas sin bloquear el hilo principal. Las callbacks se encolan y ejecutan cuando el I/O está listo."
    },
    {
      level: 3,
      text: "¿Qué es Docker y para qué sirve?",
      options: [
        "Un lenguaje de programación para sistemas distribuidos",
        "Una plataforma que empaqueta aplicaciones y sus dependencias en contenedores para garantizar consistencia entre entornos",
        "Un sistema operativo basado en Linux",
        "Una herramienta de testing automatizado"
      ],
      correct: 1,
      hint: "Resuelve el problema de 'en mi máquina funciona'.",
      explanation: "Docker empaqueta una aplicación con todo lo que necesita (código, runtime, librerías, configuración) en un contenedor, garantizando que se ejecute igual en cualquier entorno."
    },
    {
      level: 3,
      text: "¿Qué hace el operador spread (...) en JavaScript?",
      options: [
        "Crea una referencia a otro objeto",
        "Expande un iterable (array/objeto) en sus elementos individuales",
        "Genera números aleatorios",
        "Declara una función asíncrona"
      ],
      correct: 1,
      hint: "Sirve para copiar o combinar arrays y objetos.",
      explanation: "El operador spread (...) expande un iterable en sus elementos. Se usa para copiar arrays ([...arr]), combinar objetos ({...obj1, ...obj2}) o pasar argumentos a funciones."
    },
    {
      level: 4,
      text: "¿Cuál es la diferencia entre 'async/await' y las Promesas en JavaScript?",
      options: [
        "async/await es más rápido que las Promesas",
        "async/await es azúcar sintáctica sobre Promesas que permite escribir código asíncrono con apariencia síncrona",
        "Las Promesas son más modernas que async/await",
        "async/await no puede manejar errores"
      ],
      correct: 1,
      hint: "Ambos manejan asincronía; uno es más legible que el otro.",
      explanation: "async/await es syntactic sugar sobre las Promesas. Internamente genera el mismo código con .then()/.catch(), pero resulta más legible y fácil de razonar, especialmente para código secuencial."
    },
    {
      level: 4,
      text: "¿Qué es CORS y por qué ocurre?",
      options: [
        "Un tipo de ataque de SQL injection",
        "Una política del navegador que bloquea peticiones a dominios distintos al origen de la página, como medida de seguridad",
        "Un protocolo de encriptación de datos",
        "Un estándar de autenticación de APIs"
      ],
      correct: 1,
      hint: "El navegador lo aplica por seguridad cuando el frontend y el backend están en dominios diferentes.",
      explanation: "CORS (Cross-Origin Resource Sharing) es una política de seguridad del navegador. Bloquea peticiones HTTP entre orígenes distintos a menos que el servidor incluya los headers CORS adecuados."
    },
    {
      level: 4,
      text: "¿Qué es la inmutabilidad y por qué es importante en programación?",
      options: [
        "La capacidad de un objeto de cambiar de tipo",
        "El concepto de que un valor no puede modificarse después de crearse, lo que evita bugs por mutación de estado compartido",
        "La propiedad de que las funciones no puedan llamarse dos veces",
        "La restricción de usar solo variables globales"
      ],
      correct: 1,
      hint: "Evita problemas de estado compartido y facilita el razonamiento.",
      explanation: "La inmutabilidad significa que una vez creado, un valor no puede cambiarse. Esto evita bugs de estado compartido, facilita el debugging y es fundamental en programación funcional y React."
    },
    {
      level: 5,
      text: "¿Qué es el principio SOLID en programación orientada a objetos?",
      options: [
        "Un framework de testing",
        "Cinco principios de diseño: Single responsibility, Open/closed, Liskov substitution, Interface segregation, Dependency inversion",
        "Un patrón de arquitectura de microservicios",
        "Una metodología de gestión de proyectos"
      ],
      correct: 1,
      hint: "Son 5 principios cuyas iniciales forman la palabra SOLID.",
      explanation: "SOLID: Single Responsibility (una clase = una responsabilidad), Open/Closed (abierto para extensión, cerrado para modificación), Liskov Substitution, Interface Segregation, Dependency Inversion."
    },
    {
      level: 5,
      text: "¿Cuál es la diferencia entre SQL y NoSQL?",
      options: [
        "SQL es más nuevo que NoSQL",
        "SQL usa esquemas relacionales con tablas y relaciones; NoSQL usa modelos flexibles (documentos, clave-valor, grafos) sin esquema fijo",
        "NoSQL no soporta consultas",
        "SQL solo funciona en servidores Windows"
      ],
      correct: 1,
      hint: "Uno tiene esquema fijo con relaciones; el otro es más flexible.",
      explanation: "SQL (relacional): esquema fijo, tablas, JOIN, ACID. NoSQL: esquema flexible, escala horizontalmente, optimizado para tipos específicos de datos. Cada uno tiene casos de uso distintos."
    },
    {
      level: 5,
      text: "¿Qué es un webhook?",
      options: [
        "Un tipo de base de datos en tiempo real",
        "Un mecanismo donde un servidor envía datos a otro servidor automáticamente cuando ocurre un evento, en lugar de hacer polling",
        "Una librería de JavaScript para formularios",
        "Un protocolo de autenticación"
      ],
      correct: 1,
      hint: "Es el patrón opuesto al polling — push en lugar de pull.",
      explanation: "Un webhook es una URL que registras en un servicio para que te notifique automáticamente cuando ocurre un evento. En lugar de preguntar constantemente (polling), el servicio te avisa (push)."
    },
  ],

  ai: [
    // Nivel 1
    {
      level: 1,
      text: "¿Qué significa ML en el contexto de tecnología?",
      options: ["Markup Language", "Machine Learning", "Memory Loading", "Modular Logic"],
      correct: 1,
      hint: "Las máquinas 'aprenden' de los datos.",
      explanation: "Machine Learning (ML) es una rama de la IA donde los sistemas aprenden patrones de datos para hacer predicciones o tomar decisiones sin ser programados explícitamente."
    },
    {
      level: 1,
      text: "¿Cuál es el servicio de AWS para construir y entrenar modelos de ML?",
      options: ["Amazon Rekognition", "Amazon SageMaker", "Amazon Comprehend", "Amazon Textract"],
      correct: 1,
      hint: "Su nombre viene de 'sage' (sabio) + 'maker'.",
      explanation: "Amazon SageMaker es la plataforma de ML de AWS. Permite preparar datos, construir, entrenar, deployar y monitorear modelos de machine learning a escala."
    },
    {
      level: 1,
      text: "¿Qué tipo de aprendizaje usa un modelo cuando se entrena con datos etiquetados?",
      options: ["Aprendizaje no supervisado", "Aprendizaje por refuerzo", "Aprendizaje supervisado", "Aprendizaje semi-supervisado"],
      correct: 2,
      hint: "Los datos tienen la 'respuesta correcta' asociada.",
      explanation: "El aprendizaje supervisado usa datos de entrenamiento etiquetados (con la respuesta esperada). El modelo aprende a mapear inputs a outputs. Ejemplos: clasificación de emails spam, predicción de precios."
    },
    {
      level: 2,
      text: "¿Qué es Amazon Bedrock?",
      options: [
        "Un servicio de bases de datos vectoriales",
        "Un servicio que da acceso a modelos de IA generativa fundacionales de múltiples proveedores a través de una API unificada",
        "Un servicio de análisis de sentimientos",
        "Una plataforma de entrenamiento de modelos propios"
      ],
      correct: 1,
      hint: "Accede a Claude, Llama, Titan y más con una sola API.",
      explanation: "Amazon Bedrock ofrece acceso a modelos fundacionales (FMs) de proveedores como Anthropic (Claude), Meta (Llama), Cohere y Amazon (Titan) mediante una API unificada, sin gestionar infraestructura."
    },
    {
      level: 2,
      text: "¿Qué es una red neuronal?",
      options: [
        "Una red de computadoras conectadas en cadena",
        "Un sistema de capas de nodos computacionales inspirado en el cerebro humano que aprende transformando entradas en salidas",
        "Un algoritmo de búsqueda en grafos",
        "Un protocolo de comunicación de bajo nivel"
      ],
      correct: 1,
      hint: "Se inspira en la estructura del cerebro biológico.",
      explanation: "Una red neuronal artificial consiste en capas de nodos (neuronas artificiales) conectados. Cada nodo aplica una transformación matemática. La red aprende ajustando los pesos de las conexiones."
    },
    {
      level: 2,
      text: "¿Qué hace Amazon Rekognition?",
      options: [
        "Transcribe audio a texto",
        "Analiza imágenes y videos para detectar objetos, personas, texto y más usando IA",
        "Traduce texto entre idiomas",
        "Genera imágenes con IA"
      ],
      correct: 1,
      hint: "Su nombre viene de 'recognition' — reconocimiento.",
      explanation: "Amazon Rekognition es el servicio de visión computacional de AWS. Detecta objetos, escenas, texto, rostros, actividades inapropiadas y más en imágenes y videos."
    },
    {
      level: 3,
      text: "¿Qué es el 'overfitting' en Machine Learning?",
      options: [
        "Cuando el modelo es demasiado simple para los datos",
        "Cuando el modelo aprende los datos de entrenamiento tan bien que pierde la capacidad de generalizar a datos nuevos",
        "Cuando el modelo tarda demasiado en entrenar",
        "Cuando los datos de entrenamiento son insuficientes"
      ],
      correct: 1,
      hint: "El modelo 'memoriza' en lugar de 'aprender'.",
      explanation: "Overfitting ocurre cuando el modelo se ajusta demasiado a los datos de entrenamiento, capturando ruido en lugar de patrones reales. Resulta en alta precisión en entrenamiento pero pobre en datos nuevos."
    },
    {
      level: 3,
      text: "¿Qué es un LLM (Large Language Model)?",
      options: [
        "Un tipo de base de datos para texto",
        "Un modelo de IA entrenado en grandes cantidades de texto que puede generar, resumir y analizar lenguaje natural",
        "Un protocolo de comunicación entre servidores",
        "Un framework de testing para aplicaciones de IA"
      ],
      correct: 1,
      hint: "GPT, Claude y Llama son ejemplos.",
      explanation: "Un LLM es un modelo de deep learning entrenado en enormes corpus de texto. Puede generar texto coherente, responder preguntas, resumir, traducir y realizar muchas tareas de NLP. GPT-4, Claude y Llama son LLMs."
    },
    {
      level: 3,
      text: "¿Qué es Amazon Comprehend?",
      options: [
        "Un servicio para reconocimiento de imágenes",
        "Un servicio de procesamiento de lenguaje natural que extrae insights de texto: sentimientos, entidades, idioma y más",
        "Un servicio de traducción automática",
        "Una plataforma para entrenar modelos de NLP propios"
      ],
      correct: 1,
      hint: "Analiza texto para entender su significado y estructura.",
      explanation: "Amazon Comprehend es el servicio NLP de AWS. Detecta el idioma, analiza sentimientos, extrae entidades (personas, lugares, fechas), frases clave y relaciones en textos."
    },
    {
      level: 4,
      text: "¿Qué es el 'prompt engineering'?",
      options: [
        "Una técnica para comprimir modelos de IA",
        "El diseño y optimización de instrucciones para obtener los mejores resultados de un modelo de lenguaje",
        "Un método para entrenar modelos con menos datos",
        "La ingeniería de hardware para acelerar inferencia de IA"
      ],
      correct: 1,
      hint: "El arte de hablarle bien a un LLM.",
      explanation: "El prompt engineering es la práctica de diseñar las instrucciones (prompts) que se dan a un LLM para guiarlo hacia el output deseado. Incluye técnicas como few-shot prompting, chain-of-thought, y system prompts."
    },
    {
      level: 4,
      text: "¿Qué es RAG (Retrieval-Augmented Generation)?",
      options: [
        "Un tipo de red neuronal recurrente",
        "Una técnica que combina recuperación de información de una base de conocimiento con generación de texto de un LLM para respuestas más precisas",
        "Un método de compresión de modelos",
        "Un protocolo de autenticación para APIs de IA"
      ],
      correct: 1,
      hint: "El LLM 'busca' información relevante antes de responder.",
      explanation: "RAG primero recupera documentos relevantes de una base de conocimiento (con embeddings y búsqueda vectorial), luego los incluye como contexto para que el LLM genere una respuesta informada y precisa."
    },
    {
      level: 4,
      text: "¿Qué son los 'embeddings' en el contexto de IA?",
      options: [
        "Imágenes incrustadas en modelos de IA",
        "Representaciones numéricas vectoriales de texto u otros datos que capturan relaciones semánticas",
        "Parámetros internos de las capas de una red neuronal",
        "El proceso de comprimir un modelo de IA para producción"
      ],
      correct: 1,
      hint: "Convierten palabras en vectores numéricos que capturan el significado.",
      explanation: "Los embeddings son representaciones vectoriales de datos (texto, imágenes, etc.) en un espacio de alta dimensión. Palabras con significados similares tienen vectores cercanos. Son fundamentales para búsqueda semántica y RAG."
    },
    {
      level: 5,
      text: "¿Qué es el 'fine-tuning' de un modelo de IA?",
      options: [
        "Ajustar los hiperparámetros de búsqueda",
        "Continuar el entrenamiento de un modelo pre-entrenado con datos específicos del dominio para especializarlo en una tarea particular",
        "Comprimir un modelo para inferencia más rápida",
        "Evaluar el rendimiento de un modelo en datos de prueba"
      ],
      correct: 1,
      hint: "Tomas un modelo ya entrenado y lo especializas con tus propios datos.",
      explanation: "Fine-tuning adapta un modelo pre-entrenado (como GPT o Claude) a un dominio o tarea específica entrenándolo adicionalmente con un dataset curado. Es más eficiente que entrenar desde cero."
    },
    {
      level: 5,
      text: "¿Qué es Amazon Polly?",
      options: [
        "Un servicio de traducción de texto",
        "Un servicio que convierte texto en voz realista usando deep learning",
        "Un servicio de reconocimiento de voz",
        "Un asistente virtual para AWS"
      ],
      correct: 1,
      hint: "El nombre viene de un pájaro famoso por hablar — el loro.",
      explanation: "Amazon Polly convierte texto en voz realista usando tecnología de deep learning. Soporta múltiples idiomas y voces, e incluye control de pronunciación con SSML."
    },
    {
      level: 5,
      text: "¿Qué diferencia hay entre IA generativa y IA discriminativa?",
      options: [
        "La generativa es más reciente y la discriminativa es obsoleta",
        "La generativa aprende a crear nuevos datos similares al entrenamiento; la discriminativa aprende a clasificar o distinguir entre categorías",
        "La generativa solo funciona con imágenes; la discriminativa con texto",
        "No hay diferencia, son sinónimos"
      ],
      correct: 1,
      hint: "Una crea, la otra clasifica.",
      explanation: "IA discriminativa: aprende la frontera entre clases (clasificadores, detectores). IA generativa: aprende la distribución de los datos para generar nuevas muestras (GPT, DALL-E, Stable Diffusion)."
    },
  ]
};

// Shuffle helper
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Get questions for a category, shuffled within each level group
function getQuestionsForCategory(cat) {
  const qs = QUESTIONS[cat] || [];
  // Separate by level, shuffle within level, then flatten
  const levels = {};
  qs.forEach(q => {
    if (!levels[q.level]) levels[q.level] = [];
    levels[q.level].push(q);
  });
  const result = [];
  [1, 2, 3, 4, 5].forEach(l => {
    if (levels[l]) result.push(...shuffleArray(levels[l]));
  });
  return result;
}
