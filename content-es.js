window.RAT_CONTENT = window.RAT_CONTENT || {};
window.RAT_CONTENT.es = {
  about: {
    intro: "Rat d'Or es tu libro de cuentas personal. Nació de una idea sencilla: seguir tu dinero de un vistazo, sin publicidad, sin vender tus datos y sin depender de un banco. Tú controlas todo.",
    why: [
      ["Sencillo", "Cuentas, operaciones, presupuestos, recurrentes: lo esencial, presentado con claridad, pensado para teléfono y tableta."],
      ["Privado", "Tus cifras te pertenecen. Sin publicidad, sin herramientas de rastreo, sin reventa."],
      ["En todas partes", "La misma cuenta en iPhone, iPad y tableta Android. La app también funciona sin conexión a internet."]
    ],
    secTitle: "Seguridad de nivel bancario",
    sec: [
      ["🔐 Cifrado de extremo a extremo", "Antes de salir de tu dispositivo, cada dato se cifra (AES-256, el estándar que usan los bancos). La clave de cifrado se crea en tu dispositivo. El servidor solo recibe datos ilegibles: ni nosotros ni el alojamiento podemos leer tus cuentas."],
      ["🔑 Una clave que solo tú tienes", "La clave está protegida por tu contraseña (reforzada con 250.000 cálculos, que hacen extremadamente lentos los ataques por ensayo) y por un código de recuperación personal, mostrado una sola vez al crear la cuenta."],
      ["👤 Un espacio por persona", "Cada usuario tiene su propio espacio, cerrado por reglas del servidor: nadie puede abrir el espacio de otro. Tu correo electrónico se verifica al crear la cuenta."],
      ["🔒 Bloqueo de la app", "Face ID, código del iPhone o código propio de la app: se pide al abrir la app (si estaba cerrada); al volver desde otra app no hace falta nada."],
      ["📵 Sin rastreo", "Sin publicidad, sin estadísticas de uso, sin reventa. Tus datos se quedan primero en tu dispositivo y funcionan sin conexión."],
      ["💾 Tus copias, tus reglas", "Puedes exportar tus datos en cualquier momento y cifrar esas exportaciones con una contraseña."]
    ],
    secNote: "Importante: como nadie más que tú puede leer tus datos, nadie puede recuperarlos por ti. Guarda tu código de recuperación en un lugar seguro: sin él y sin tu contraseña, los datos en línea se pierden.",
    host: "Alojamiento: Google Firebase (Europa). Cifrado: Web Crypto (AES-GCM, PBKDF2).",
    ver: "Versión"
  },
  tuto: [
    { i: "🚀", t: "Primeros pasos", p: [
      "<b>1.</b> Crea tu cuenta: toca «Crear una cuenta», introduce tu correo y tu contraseña (dos veces) y verifica tu dirección tocando el enlace que recibirás por correo.",
      "<b>2.</b> Anota el <b>código de recuperación</b> que se muestra a continuación: te salvará si olvidas tu contraseña.",
      "<b>3.</b> En la pantalla de inicio, toca «+ Añadir una cuenta» para crear tu primera cuenta (corriente, ahorro…): ponle un nombre e indica su <b>saldo actual</b> como saldo inicial.",
      "<b>4.</b> ¡Eso es todo para empezar! Añade después tus operaciones sobre la marcha con el botón redondo <b>+</b>: <b>no hace falta volver a introducir los meses pasados</b>, basta el saldo inicial.",
      "<b>Consejo:</b> instala la app en la pantalla de inicio (ver «Instalar la app» más abajo) y ábrela siempre desde su icono."] },
    { i: "🏦", t: "Las cuentas", p: [
      "Toca <b>«+ Añadir una cuenta»</b>: ponle un nombre, elige el tipo (cuenta corriente, ahorro, tarjeta, efectivo, inversión) y el saldo inicial.",
      "Para una cuenta de <b>ahorro</b> puedes fijar un <b>objetivo al 31/12</b>: la app calcula la cuota mensual a apartar.",
      "<b>Tocar la ficha de una cuenta</b> la abre: su detalle, previsiones de fin de período, operaciones y gráficos. Vuelve a tocar para regresar a la vista global.",
      "El <b>saldo total</b> (arriba a la derecha) suma las cuentas que elijas: tócalo para marcar las que se incluyen.",
      "Para <b>editar o eliminar</b> una cuenta, haz una <b>pulsación larga</b> en su ficha."] },
    { i: "💶", t: "Las operaciones", p: [
      "El botón <b>+</b> añade un gasto o un ingreso: importe, concepto, fecha, cuenta y categoría.",
      "En la pestaña <b>Operaciones</b>: busca por palabra, filtra por cuenta, categoría o período.",
      "<b>Deslizar a la derecha</b> = conciliar la operación (marcarla como vista en tu extracto bancario). El «saldo conciliado» se compara con tu banco.",
      "<b>Deslizar a la izquierda</b> = eliminar. <b>Pulsación larga</b> = ocultar o volver a mostrar (el botón «Ocultas» las recupera).",
      "El filtro <b>«Sin conciliar»</b> muestra solo lo que queda por comprobar.",
      "Toca una operación para editarla."] },
    { i: "⇄", t: "Transferencias entre cuentas", p: [
      "Desde la pantalla de inicio, <b>«⇄ Transferencia entre cuentas»</b> mueve dinero de una cuenta a otra: una sola entrada crea las dos operaciones, vinculadas entre sí.",
      "Una transferencia no cuenta ni como gasto ni como ingreso en tus estadísticas, salvo que la asocies a una categoría de presupuesto: su salida cuenta entonces como gasto de esa categoría.",
      "Para una transferencia que se repite (ahorro mensual…), usa <b>«⇄ Transferencia recurrente»</b> en la pestaña Recurrentes."] },
    { i: "🔁", t: "Operaciones recurrentes", p: [
      "Nómina, alquiler, suscripciones: introdúcelos una vez en la pestaña <b>Recurrentes</b> (cada mes, semana o año).",
      "Los vencimientos pasados se <b>crean automáticamente</b> al abrir la app. Los próximos alimentan el «por gastar» y el «saldo previsto a fin de período».",
      "Puedes editar o eliminar una recurrente en cualquier momento sin tocar lo que ya se ha creado."] },
    { i: "🎯", t: "Presupuestos y categorías", p: [
      "Pestaña <b>Presupuestos</b>: fija un importe previsto por categoría y por cuenta. Se renueva cada período; el «real» se calcula solo.",
      "Una alerta te avisa cuando un presupuesto se acerca a su límite o lo supera.",
      "<b>Deslizar una fila a la izquierda</b> elimina un presupuesto.",
      "El menú <b>Categorías</b> (al final de la pestaña) permite añadir o quitar categorías."] },
    { i: "📊", t: "Resumen y gráficos", p: [
      "La pantalla de inicio resume el período: ingresos, gastos, saldo, gastos por categoría y evolución (por año o por mes).",
      "Cambia de período con las flechas de la barra de período (tira de la pestaña superior para mostrarla); toca el nombre del mes para elegir mes y año. Para un período libre (p. ej. del 5 de enero al 20 de febrero), ve a Ajustes › Preferencias.",
      "El <b>día de inicio del período</b> se ajusta en Ajustes › Preferencias: pon el día de tu nómina para que tus períodos encajen con tu presupuesto."] },
    { i: "📥", t: "Importar, exportar y copias", p: [
      "<b>Importar un CSV bancario</b> (Ajustes › Almacenamiento y copias): elige el archivo de tu banco, la app reconoce las columnas fecha, concepto e importe. Puedes <b>deshacer la última importación</b>.",
      "<b>Exportar a CSV</b> para trabajar en una hoja de cálculo, o <b>guardar una copia</b> en Archivos para tenerla a salvo.",
      "La app también conserva <b>una copia automática al día durante 7 días</b> en el dispositivo, restaurable con un toque.",
      "Puedes <b>cifrar tus exportaciones</b> con una contraseña (Ajustes › Seguridad)."] },
    { i: "☁️", t: "Cuenta y sincronización", p: [
      "Inicia sesión con el mismo correo y la misma contraseña en cada dispositivo: encontrarás en todas partes las mismas cuentas, actualizadas automáticamente.",
      "<b>Mantener la sesión</b> evita volver a escribir la contraseña en cada apertura; desmárcalo para máxima discreción.",
      "«Sincronizar ahora» fuerza una actualización; «Cerrar sesión» elimina los datos del dispositivo (siguen en tu cuenta).",
      "La app sigue siendo utilizable sin conexión: todo se sincroniza al volver la red."] },
    { i: "🔒", t: "Seguridad", p: [
      "<b>Bloqueo de la app</b>: Ajustes › Seguridad › Bloqueo de la app. Elige Face ID / código del iPhone, o un código propio de la app de 4 a 8 cifras.",
      "<b>Cifrado de extremo a extremo</b>: tus datos se cifran antes de enviarse. Solo tu contraseña (o tu código de recuperación) los abre.",
      "<b>¿Olvidaste tu contraseña?</b> Toca «¿Olvidaste tu contraseña?», elige una nueva contraseña mediante el correo recibido, vuelve a iniciar sesión e introduce tu <b>código de recuperación</b>: se recupera todo.",
      "Puedes cambiar tu contraseña o generar un nuevo código de recuperación en Ajustes › Seguridad › Mi cuenta."] },
    { i: "👥", t: "Compartir una cuenta", p: [
      "Una cuenta común (con tu pareja, por ejemplo) se comparte desde <b>Ajustes › Privacidad y compartir</b>. Tus otras cuentas siguen siendo privadas.",
      "<b>1.</b> Toca «Compartir una cuenta», elige la cuenta e introduce el <b>correo electrónico</b> de la persona: debe tener su propia cuenta de Rat d'Or.",
      "<b>2.</b> Se muestra un <b>código de invitación</b>. Dáselo por un medio distinto del correo (SMS, en persona): es lo que permite descifrar la cuenta.",
      "<b>3.</b> La persona toca «Unirse a un recurso compartido», introduce el código y la cuenta aparece en su dispositivo.",
      "Ambos podéis añadir, editar y eliminar operaciones: los cambios se sincronizan entre vosotros. Lo compartido sigue cifrado de extremo a extremo. Una operación añadida por la otra persona lleva la insignia 👥 (solo las creadas desde esta versión).",
      "Para dejar de compartir, toca «Dejar de compartir» (o «Salir de lo compartido» en el lado del invitado): la cuenta se queda contigo, la otra persona pierde el acceso y conserva una copia congelada. Una cuenta compartida no se puede eliminar mientras esté compartida."] },
    { i: "⚙️", t: "Preferencias y pantalla", p: [
      "<b>Inicio del período</b>: el día del mes en que empieza tu período.",
      "<b>Moneda</b>: € / $ / £ (cambia el símbolo, no convierte los importes).",
      "<b>Idioma</b>: francés, inglés, alemán, italiano o español.",
      "<b>Pantalla</b>: elige iPhone, iPad, teléfono o tableta Android (horizontal) para un diseño adaptado a tu pantalla.",
      "Para abrir los Ajustes en cualquier momento, <b>toca la rata</b> en la parte superior de la pantalla."] },
    { i: "📲", t: "Instalar la app", p: [
      "<b>iPhone / iPad:</b> abre el sitio en Safari, toca Compartir y luego «Añadir a pantalla de inicio».",
      "<b>Android:</b> abre el sitio en Chrome, menú ⋮ y luego «Instalar aplicación» o «Añadir a la pantalla de inicio».",
      "Después abre siempre la app desde su icono. Borrar el icono o vaciar los datos del navegador borra los datos del dispositivo: siguen, no obstante, en tu cuenta."] },
    { i: "❓", t: "Preguntas frecuentes", p: [
      "<b>La app no muestra la última versión.</b> Espera uno o dos minutos, ciérrala por completo y ábrela dos veces.",
      "<b>Mis datos han desaparecido del dispositivo.</b> Vuelve a iniciar sesión: regresan desde tu cuenta.",
      "<b>He perdido mi código de recuperación.</b> Si sigues conectado o conoces tu contraseña: Ajustes › Seguridad › Nuevo código de recuperación.",
      "<b>Un importe tiene un formato incorrecto.</b> Usa el punto o la coma como separador decimal."] }
  ]
};
