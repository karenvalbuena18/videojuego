window.Tejedora = window.Tejedora || {};

/**
 * Sistema estructurado de diálogos coherentes por tema.
 * Cada nodo responde estrictamente a la pregunta seleccionada, respetando:
 * - Relaciones familiares consistentes (Elena <-> Mateo, Ernesto <-> Julián, Aurelio <-> Beatriz)
 * - Ocupación, gustos e historia de cada personaje
 * - Memoria de temas ya conversados (memoryFlag) y nivel de afinidad / etapa romántica
 */
Tejedora.DIALOGUES = {
  mateo: {
    greetings: {
      morning: '¡Buenos días, Lina! Qué buen olor a madera fresca hay hoy en el taller.',
      afternoon: '¡Hola, Lina! Aprovecho la luz de la tarde para revisar las cercas y encargos.',
      evening: 'Buenas tardes-noches, Lina. Ya voy guardando el cepillo de carpintero por hoy.',
      spouse: '¡Hola, amor! Ver cómo marcha tu telar me alegra toda la jornada.'
    },
    topics: [
      {
        id: 'mateo_trabajo',
        topic: 'trabajo',
        question: '¿Cómo va tu trabajo en la carpintería?',
        minAffinity: 0,
        response: (ctx) =>
          ctx.state.memory.includes('mateo_telar_tip')
            ? 'Sigo cepillando tablones de roble para el granero del valle. Por cierto, si alguna vez amplías tu granero o mejoras tu telar, avísame; ¡me encanta trabajar madera noble!'
            : 'Bastante bien. Estoy reparando vigas y portones del pueblo. Si en tu granja llegas a necesitar un telar más robusto o ampliar el granero, cuenta con mis manos.',
        affinityGain: 3,
        memoryFlag: 'mateo_telar_tip',
        followUps: [
          {
            id: 'mateo_trabajo_madera',
            question: '¿Qué madera prefieres trabajar para los telares?',
            response: 'El nogal y el roble curado. No se astillan con el roce del hilo y con los años agarran un brillo precioso, como el telar antiguo de Don Aurelio.',
            affinityGain: 3,
            memoryFlag: 'mateo_madera_fav'
          }
        ]
      },
      {
        id: 'mateo_familia',
        topic: 'familia',
        question: '¿Cómo está tu madre, Doña Elena?',
        minAffinity: 0,
        response: (ctx) =>
          ctx.state.memory.includes('mateo_familia_1')
            ? 'Mi madre sigue tan activa como siempre en "La Espiga Dorada". Intento ayudarla cargando los sacos de harina y heno para que no se esfuerce de más.'
            : 'Mi madre, Doña Elena, está muy bien, gracias por preguntar. Desde que falleció mi padre hace unos años, ella levantó la tienda con muchísimo orgullo. Me paso cada tarde a cenar con ella.',
        affinityGain: 4,
        memoryFlag: 'mateo_familia_1',
        followUps: [
          {
            id: 'mateo_familia_padre',
            question: '¿Tu padre también trabajaba en el pueblo?',
            response: 'Sí, él fue quien me enseñó a medir a ojo y respetar cada viga. Aunque lo extrañamos, mamá y yo mantenemos viva su mesa de trabajo.',
            affinityGain: 4,
            memoryFlag: 'mateo_padre_historia'
          }
        ]
      },
      {
        id: 'mateo_gustos',
        topic: 'gustos',
        question: '¿Qué te gusta hacer cuando terminas de trabajar?',
        minAffinity: 0,
        response: 'Me gusta tallar pequeñas figuras de madera junto al río y comer una buena manzana roja fresca. También agradezco mucho una bufanda cálida cuando refresca el valle.',
        affinityGain: 3,
        memoryFlag: 'mateo_gustos_1'
      },
      {
        id: 'mateo_villa',
        topic: 'villa',
        question: '¿Qué opinas de Villa Brisaverde y tu trabajo aquí?',
        minAffinity: 0,
        response: 'Es un lugar tranquilo donde todos se conocen. Que tú hayas puesto en marcha el telar de la granja le ha devuelto mucha vida al mercado local.',
        affinityGain: 2,
        memoryFlag: 'mateo_villa_1'
      },
      {
        id: 'mateo_romance_charla',
        topic: 'romance',
        question: '¿Te gustaría dar un paseo tranquilo después del taller?',
        minAffinity: 30,
        requiresRomanceUnlock: true,
        response: (ctx) =>
          ctx.rel.stage === 'matrimonio'
            ? '¡Por supuesto! Aunque vivamos bajo el mismo techo, nunca me canso de caminar contigo por el puente.'
            : '¿Conmigo? Eh... sí, me encantaría mucho, Lina. Siempre encuentro paz cuando conversamos sin prisas.',
        affinityGain: 5,
        memoryFlag: 'mateo_paseo'
      }
    ]
  },

  julian: {
    greetings: {
      morning: 'Buenos días, Lina. El rocío de la mañana conserva mejor las hojas aromáticas.',
      afternoon: 'Hola, Lina. Estaba anotando las propiedades de unas flores silvestres del río.',
      evening: 'Buenas noches, Lina. El aire fresco trae aromas muy limpios al jardín.',
      spouse: 'Qué alegría verte en casa, Lina. Preparé infusión tibia por si vuelves cansada.'
    },
    topics: [
      {
        id: 'julian_trabajo',
        topic: 'trabajo',
        question: '¿Cómo va tu trabajo de herbolario?',
        minAffinity: 0,
        response: (ctx) =>
          ctx.state.memory.includes('julian_botanica_1')
            ? 'Estoy clasificando extractos de ciruela silvestre y flores del valle. Si algún día necesitas pigmentos suaves para teñir tu lana, podemos colaborar.'
            : 'Muy entretenido. Recojo hierbas junto al río, preparo infusiones calmantes y anoto fórmulas en mi cuaderno botánico.',
        affinityGain: 3,
        memoryFlag: 'julian_botanica_1',
        followUps: [
          {
            id: 'julian_trabajo_tintes',
            question: '¿Has probado hacer tintes naturales con frutos?',
            response: '¡Sí! La ciruela silvestre produce un tono malva profundo, y las flores del valle dan un dorado suave. Sofía suele pedirme frascos para sus telas y cuadros.',
            affinityGain: 3,
            memoryFlag: 'julian_tintes'
          }
        ]
      },
      {
        id: 'julian_familia',
        topic: 'familia',
        question: '¿Cómo está tu familia? ¿Han sabido algo de tu madre?',
        minAffinity: 0,
        response: (ctx) =>
          ctx.state.memory.includes('julian_familia_1')
            ? 'Papá y yo nos turnamos para cuidar la casa. Ayer me contó que recibió otra carta de mamá Lucía desde los valles del norte; está catalogando helechos de montaña.'
            : 'Mi padre, Don Ernesto, está lleno de energía como siempre. Mi madre, Lucía, está de viaje en una expedición botánica al norte; la extrañamos, pero sus cartas nos mantienen muy unidos.',
        affinityGain: 4,
        memoryFlag: 'julian_familia_1',
        followUps: [
          {
            id: 'julian_familia_madre',
            question: '¿De ella heredaste el gusto por las plantas?',
            response: 'Totalmente. De pequeño me llevaba a dibujar hojas en su libreta mientras papá observaba las constelaciones. Cuando regrese de su viaje, le encantará conocerte.',
            affinityGain: 4,
            memoryFlag: 'julian_madre_recuerdo'
          }
        ]
      },
      {
        id: 'julian_gustos',
        topic: 'gustos',
        question: '¿Qué disfrutas hacer en tu tiempo libre?',
        minAffinity: 0,
        response: 'Leer libros de botánica junto al puente, beber té con ciruelas silvestres y escuchar el sonido del río. Un buen chal con tinte floral siempre llama mi atención.',
        affinityGain: 3,
        memoryFlag: 'julian_gustos_1'
      },
      {
        id: 'julian_villa',
        topic: 'villa',
        question: '¿Qué lugar de la villa te inspira más?',
        minAffinity: 0,
        response: 'El puente sobre el río al caer la tarde y el jardín frente a casa. Es fascinante cómo la granja y la villa conviven en tanta armonía.',
        affinityGain: 2,
        memoryFlag: 'julian_villa_1'
      },
      {
        id: 'julian_romance_charla',
        topic: 'romance',
        question: '¿Notas lo tranquila que se siente la tarde cuando estamos juntos?',
        minAffinity: 30,
        requiresRomanceUnlock: true,
        response: 'Sí... contigo el tiempo pasa a otro ritmo, Lina. Me descubro esperando verte pasar por la plaza cada día.',
        affinityGain: 5,
        memoryFlag: 'julian_sentimientos'
      }
    ]
  },

  clara: {
    greetings: {
      morning: '¡Buenos días, Lina! Acabo de sacar hogazas calientes del horno, ¿hueles eso?',
      afternoon: '¡Hola, amiga! Qué gusto verte dando una vuelta por la plaza.',
      evening: 'Buenas noches, Lina. Al fin apagué el horno y toca descansar los pies.',
      spouse: '¡Bienvenida a casa, cariño! Guardé una rebanada tibia de pan para ti.'
    },
    topics: [
      {
        id: 'clara_trabajo',
        topic: 'trabajo',
        question: '¿Cómo va la panadería hoy?',
        minAffinity: 0,
        response: (ctx) =>
          ctx.state.memory.includes('clara_horno_1')
            ? '¡A todo vapor! Hoy probé una tarta con peras doradas. Si alguna vez tienes manzanas o peras de sobra en tus árboles, siempre son bienvenidas.'
            : '¡Muy bien! Amasar al alba cansa un poco, pero ver a los vecinos pasar por pan de masa madre lo compensa todo.',
        affinityGain: 3,
        memoryFlag: 'clara_horno_1',
        followUps: [
          {
            id: 'clara_receta_fruta',
            question: '¿Qué fruta te funciona mejor para hornear?',
            response: 'Las manzanas rojas caramelizan de maravilla y las peras doradas dejan la masa súper jugosa. ¡Tus árboles frutales son un tesoro!',
            affinityGain: 3,
            memoryFlag: 'clara_fruta_tip'
          }
        ]
      },
      {
        id: 'clara_gustos',
        topic: 'gustos',
        question: '¿Qué te gusta hacer fuera de la cocina?',
        minAffinity: 0,
        response: 'Me encanta acurrucarme con una manta pequeña tejida a mano, probar frutas frescas y charlar en la plaza con Doña Beatriz sobre recetas antiguas.',
        affinityGain: 3,
        memoryFlag: 'clara_gustos_1'
      },
      {
        id: 'clara_villa',
        topic: 'villa',
        question: '¿Cómo sientes el ambiente de Villa Brisaverde?',
        minAffinity: 0,
        response: '¡Acogedor como un horno recién encendido! Don Ernesto siempre me trae noticias, y Doña Elena recomienda mi pan a quienes visitan su tienda.',
        affinityGain: 2,
        memoryFlag: 'clara_villa_1'
      },
      {
        id: 'clara_tejidos',
        topic: 'trabajo',
        question: '¿Qué opinas de mis tejidos en el telar?',
        minAffinity: 10,
        response: '¡Son preciosos! Se nota el cariño en cada punto. Cuando tenga frío en las mañanas de invierno frente al horno, una bufanda tuya sería un sueño.',
        affinityGain: 3,
        memoryFlag: 'clara_tejidos_1'
      },
      {
        id: 'clara_romance_charla',
        topic: 'romance',
        question: '¿Sabes que tu sonrisa alegra toda la plaza?',
        minAffinity: 30,
        requiresRomanceUnlock: true,
        response: '¡Ay, Lina! Me haces sonrojar más que el calor del horno. Con nadie me río y me siento tan a gusto como contigo.',
        affinityGain: 5,
        memoryFlag: 'clara_romance_1'
      }
    ]
  },

  sofia: {
    greetings: {
      morning: '¡Hola, Lina! La luz de la mañana sobre el río tiene un azul imposible de copiar.',
      afternoon: 'Buenas tardes, Lina. Estoy mezclando pigmentos y observando las sombras de los árboles.',
      evening: 'Qué bonito atardecer dorado tenemos hoy, ¿verdad, Lina?',
      spouse: '¡Hola, mi musa tejedora! Estaba dibujando un boceto de nuestra casita.'
    },
    topics: [
      {
        id: 'sofia_trabajo',
        topic: 'trabajo',
        question: '¿En qué pintura o tinte estás trabajando ahora?',
        minAffinity: 0,
        response: (ctx) =>
          ctx.state.memory.includes('sofia_arte_1')
            ? 'Sigo estudiando los reflejos del puente y probando tintes con flores silvestres. ¡Tus tapices artesanales y chales florales me inspiran muchísimo!'
            : 'Estoy pintando la orilla del río y anotando fórmulas para tintes textiles naturales. Arte y tejido son casi hermanos.',
        affinityGain: 3,
        memoryFlag: 'sofia_arte_1',
        followUps: [
          {
            id: 'sofia_tintes_secret',
            question: '¿Qué colores se logran con plantas del valle?',
            response: 'Con flores silvestres obtienes amarillos luminosos, y con ciruelas silvestres logras violetas profundos. Perfectos para un chal o un tapiz en tu telar.',
            affinityGain: 3,
            memoryFlag: 'sofia_tintes_2'
          }
        ]
      },
      {
        id: 'sofia_gustos',
        topic: 'gustos',
        question: '¿Qué cosas te inspiran o te gustan más?',
        minAffinity: 0,
        response: 'Adoro las flores del valle, los tapices artesanales llenos de textura y sentarme en la banca de la plaza viendo pasar a los vecinos.',
        affinityGain: 3,
        memoryFlag: 'sofia_gustos_1'
      },
      {
        id: 'sofia_villa',
        topic: 'villa',
        question: '¿Qué te parece vivir en Villa Brisaverde?',
        minAffinity: 0,
        response: 'Aquí cada casa tiene un color de techo distinto y un jardín vivo. Es el sueño de cualquier pintora.',
        affinityGain: 2,
        memoryFlag: 'sofia_villa_1'
      },
      {
        id: 'sofia_romance_charla',
        topic: 'romance',
        question: '¿Puedo posar o acompañarte mientras pintas junto al río?',
        minAffinity: 30,
        requiresRomanceUnlock: true,
        response: 'Me encantaría, Lina. De hecho, hace días que mis bocetos terminan teniendo algo de ti en el paisaje.',
        affinityGain: 5,
        memoryFlag: 'sofia_romance_1'
      }
    ]
  },

  aurelio: {
    greetings: {
      morning: 'Buenos días, joven tejedora. Madrugar hace que el telar cante mejor.',
      afternoon: 'Buenas tardes, Lina. Me gusta ver la plaza animada desde esta banca.',
      evening: 'Buenas noches, Lina. Ya regresamos Beatriz y yo a descansar bajo techo.'
    },
    topics: [
      {
        id: 'aurelio_historia',
        topic: 'historia',
        question: '¿Cómo era Villa Brisaverde hace años?',
        minAffinity: 0,
        response: (ctx) =>
          ctx.state.memory.includes('aurelio_hist_1')
            ? 'Hace cuarenta años celebrábamos ferias textiles en la plaza central. Ver funcionar de nuevo tu granja me devuelve esa misma alegría.'
            : 'Este pueblo creció alrededor del puente y de pequeños talleres de lana. Tu propia granja perteneció a una familia de excelentes artesanos.',
        affinityGain: 3,
        memoryFlag: 'aurelio_hist_1'
      },
      {
        id: 'aurelio_familia',
        topic: 'familia',
        question: '¿Cómo están tú y Doña Beatriz?',
        minAffinity: 0,
        response: 'Cuarenta y cinco años casados y todavía discutimos con cariño sobre si lleva más sal la sopa o más brillo la lana. Ella es mi mayor tesoro.',
        affinityGain: 4,
        memoryFlag: 'aurelio_beatriz'
      },
      {
        id: 'aurelio_trabajo',
        topic: 'trabajo',
        question: '¿Tienes algún consejo de maestro tejedor para mi telar?',
        minAffinity: 0,
        response: 'Cuida siempre primero el bienestar de tus ovejas: oveja bien alimentada y con agua limpia da lana pareja. Y nunca tengas prisa al pasar la lanzadera.',
        affinityGain: 3,
        memoryFlag: 'aurelio_consejo'
      }
    ]
  },

  beatriz: {
    greetings: {
      morning: '¡Hola, preciosa! Qué buen día hace para airear la casa y cuidar el jardín.',
      afternoon: 'Buenas tardes, Lina. ¿Ya comiste y bebiste suficiente agua hoy?',
      evening: 'Buenas noches, hija. No te acuestes demasiado tarde, ¿eh?'
    },
    topics: [
      {
        id: 'beatriz_trabajo',
        topic: 'trabajo',
        question: '¿Cómo marcha tu huerta y tu cocina?',
        minAffinity: 0,
        response: 'Mis flores están preciosas esta semana, y tengo una olla de sopa campesina a fuego lento. ¡En el campo hay que alimentarse bien para rendir!',
        affinityGain: 3,
        memoryFlag: 'beatriz_huerta'
      },
      {
        id: 'beatriz_familia',
        topic: 'familia',
        question: '¿Cómo sigue Don Aurelio contigo?',
        minAffinity: 0,
        response: 'Tan terco y tan dulce como el primer día. Me regala flores cuando cree que no lo veo, y yo le tejo calcetines gruesos para las noches frescas.',
        affinityGain: 4,
        memoryFlag: 'beatriz_aurelio'
      },
      {
        id: 'beatriz_consejo',
        topic: 'consejo',
        question: '¿Tienes algún consejo para cuidar mi granja?',
        minAffinity: 0,
        response: 'Sacude tus árboles frutales con calma: las manzanas y peras te sacan de apuros si tienes hambre, y si el agua del pozo es gratis, ¡úsalas sin miedo para ti y tus ovejas!',
        affinityGain: 3,
        memoryFlag: 'beatriz_consejo'
      }
    ]
  },

  elena: {
    greetings: {
      morning: '¡Buenos días, Lina! "La Espiga Dorada" ya tiene todo surtido.',
      afternoon: '¡Hola, Lina! Si necesitas forraje o pan para el camino, aquí tienes tu tienda.',
      evening: 'Buenas tardes, Lina. Ya cerrando cuentas y preparando la cena para Mateo.'
    },
    topics: [
      {
        id: 'elena_trabajo',
        topic: 'trabajo',
        question: '¿Cómo va la tienda "La Espiga Dorada"?',
        minAffinity: 0,
        response: 'Muy bien, gracias. Procuro tener siempre heno para los animales, pan de Clara, quesos locales y hasta alianzas de plata por si surge el amor en el valle.',
        affinityGain: 3,
        memoryFlag: 'elena_tienda'
      },
      {
        id: 'elena_familia',
        topic: 'familia',
        question: '¿Cómo está tu hijo Mateo?',
        minAffinity: 0,
        response: (ctx) =>
          ctx.state.memory.includes('elena_mateo_1')
            ? 'Mateo sigue concentrado en su carpintería. Me tranquiliza verlo tan trabajador, aunque a veces desearía que saliera a pasear un poco más.'
            : 'Mi Mateo es un muchacho de oro. Desde que enviudé ha sido mi gran apoyo, siempre pendiente de que no falte leña ni arreglos en casa. Aunque también tiene derecho a hacer su vida.',
        affinityGain: 4,
        memoryFlag: 'elena_mateo_1',
        followUps: [
          {
            id: 'elena_familia_recuerdo',
            question: 'Se nota que tienes una relación muy unida con él.',
            response: 'Sí. Su padre nos dejó muchas enseñanzas, y hoy la tienda y la carpintería nos dan propósito cada mañana. Además, me encanta coser en mis ratos libres.',
            affinityGain: 3,
            memoryFlag: 'elena_vida'
          }
        ]
      },
      {
        id: 'elena_villa',
        topic: 'villa',
        question: '¿Qué opinas del progreso de mi negocio de tejidos?',
        minAffinity: 0,
        response: '¡Es maravilloso! Los vecinos ya comentan lo suaves que quedan tus bufandas y gorros. Si te animas a atender pedidos, ganarás reputación rapidísimo.',
        affinityGain: 3,
        memoryFlag: 'elena_apoyo'
      }
    ]
  },

  ernesto: {
    greetings: {
      morning: '¡Muy buenos días, Lina! Repartiendo cartas y saludando al sol.',
      afternoon: '¡Hola, vecina! Qué tarde más despejada para mirar el horizonte.',
      evening: 'Buenas noches, Lina. ¡Esta noche se verán clarísimas las estrellas!'
    },
    topics: [
      {
        id: 'ernesto_trabajo',
        topic: 'trabajo',
        question: '¿Cómo va el reparto de correo y la astronomía?',
        minAffinity: 0,
        response: 'Las cartas del valle siempre llegan a tiempo. Y por las noches saco mi catalejo al patio para dibujar constelaciones en mi libreta.',
        affinityGain: 3,
        memoryFlag: 'ernesto_trabajo_1'
      },
      {
        id: 'ernesto_familia',
        topic: 'familia',
        question: '¿Cómo está Julián y qué noticias hay de tu esposa Lucía?',
        minAffinity: 0,
        response: (ctx) =>
          ctx.state.memory.includes('ernesto_lucia_1')
            ? 'Julián y yo cenamos juntos casi todas las noches. Lucía nos escribió ayer contando que pronto terminará su mapa botánico del norte; ¡ojalá pueda volver la próxima temporada!'
            : 'Julián está muy volcado en su herbolario, ¡qué orgullo de hijo! Mi esposa Lucía está de viaje en una expedición botánica al norte; aunque la echamos de menos, sé cuánto ama su trabajo y nos escribimos cada semana.',
        affinityGain: 4,
        memoryFlag: 'ernesto_lucia_1',
        followUps: [
          {
            id: 'ernesto_lucia_carta',
            question: '¿Qué cuenta Lucía en sus cartas?',
            response: 'Manda dibujos de flores alpinas y pregunta siempre por cómo va el pueblo. Le contaré en mi próxima respuesta que una joven tejedora ha revitalizado la granja del oeste.',
            affinityGain: 4,
            memoryFlag: 'ernesto_lucia_carta'
          }
        ]
      },
      {
        id: 'ernesto_villa',
        topic: 'villa',
        question: '¿Hay novedades en el tablón de pedidos de la plaza?',
        minAffinity: 0,
        response: 'Siempre paso por el tablón al mediodía. Los vecinos suelen encargar bufandas, gorros y mantas; ¡échale un vistazo cuando tengas tiempo!',
        affinityGain: 2,
        memoryFlag: 'ernesto_pedidos'
      }
    ]
  }
};
