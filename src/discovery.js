const routes='tools birth-weather moon-phase birthday-twins birthday-compatibility birthstone our-sky age-in-seconds birthday-countdown birthday-card couple-snowflakes family-snowflakes on-this-day'.split(' ');
const months=Array.from({length:12},(_,i)=>`birthstone-${String(i+1).padStart(2,'0')}`);
const christmasSlug='christmas-clue-card';
const christmas={
  pt:[
    'Presente de Natal de última hora: um cartão com três pistas',
    'Para o amigo secreto, escreva duas pistas sobre o dia em que a pessoa nasceu e uma que só vocês entendem. Dá para jogar por mensagem ou na ceia.',
    'Que dia da semana era?',
    'Consulte a data de nascimento completa. Escreva só o dia da semana no cartão e guarde a data para você.',
    'Como estava a Lua?',
    'Use a mesma data. A fase é uma estimativa para 12h UTC. Se aparecer “Lua cheia”, desenhe um círculo iluminado em vez de escrever a resposta.',
    'Qual detalhe entrega a pessoa?',
    'Pense em algo que ela faz por você. Troque “é uma pessoa generosa” por “sempre deixa a última fatia de pudim pra mim”.',
    'Um exemplo para 21 de janeiro de 2000',
    'Nasceu numa sexta-feira. A Lua parecia um prato redondo. E sempre deixa a última fatia de pudim pra mim. Quem é meu amigo secreto?',
    'Leia uma pista por vez e espere um palpite antes da próxima. No verso, escreva o nome e um agradecimento: “Neste Natal, a última fatia é tua.”',
    'Se não souber o ano, use duas lembranças no lugar do dia e da Lua. Se souber a cidade e a data, escolha a cidade na lista da ferramenta de clima. Experimente trocar a pista da Lua por uma charada com a temperatura máxima estimada.',
    'O cartão pode ser feito à mão. Para acompanhar a revelação, veja a prévia grátis do floco de nascimento. O arquivo digital para impressão é vendido à parte, sem moldura.',
    'Fontes e limites', 'ciclo lunar', 'estimativas históricas do tempo'
  ],
  en:[
    'Last-minute Christmas gift: a three-clue Secret Santa card',
    'Write two clues about the day your Secret Santa recipient was born and one that only the two of you will get. Play by text or around the dinner table.',
    'What day of the week was it?',
    'Look up their full birth date. Put only the weekday on the card and keep the date to yourself.',
    'What did the Moon look like?',
    'Use the same date. The phase is an estimate for noon UTC. If you get a full moon, draw a bright circle instead of writing the answer.',
    'What gives them away?',
    'Think of a small kindness. Replace “generous” with “always saves me the last slice of pie.”',
    'An example for January 21, 2000',
    'Born on a Friday. The Moon looked like a round dinner plate. Always saves me the last slice of pie. Who did I draw for Secret Santa?',
    'Read one clue at a time and wait for a guess before moving on. Write their name on the back with a thank-you: “This Christmas, the last slice is yours.”',
    'Unsure of the year? Swap the weekday and Moon for two shared memories. If you know the city and date, pick the city from the weather tool’s list. Try replacing the Moon clue with a riddle about the estimated high temperature.',
    'You can write the card by hand. For the reveal, preview their birth snowflake for free. The printable digital file is sold separately. No frame is included.',
    'Sources and limitations', 'lunar cycle', 'historical weather estimates'
  ],
  es:[
    'Regalo de Navidad de última hora: una tarjeta con tres pistas',
    'Para el amigo invisible, escribe dos pistas sobre el día en que nació esa persona y una que solo ustedes dos entiendan. Pueden jugar por mensaje o durante la cena.',
    '¿Qué día de la semana era?',
    'Consulta la fecha de nacimiento completa. Escribe solo el día de la semana en la tarjeta y guarda la fecha para ti.',
    '¿Qué aspecto tenía la Luna?',
    'Usa la misma fecha. La fase es una estimación para las 12 UTC. Si sale luna llena, dibuja un círculo iluminado en vez de escribir la respuesta.',
    '¿Qué detalle delata a esa persona?',
    'Piensa en un gesto de cariño. Cambia “es muy generosa” por “siempre me guarda el último trozo de tarta”.',
    'Ejemplo para el 21 de enero de 2000',
    'Nació un viernes. La Luna parecía un plato redondo. Siempre me guarda el último trozo de tarta. ¿A quién me toca regalarle algo esta Navidad?',
    'Lee las pistas de una en una y deja tiempo para adivinar. Al dorso, escribe su nombre y una frase de agradecimiento: “Esta Navidad, el último trozo es para ti”.',
    'Si no sabes el año, sustituye el día y la Luna por dos recuerdos compartidos. Si sabes la ciudad y la fecha, selecciona la ciudad en la lista de la herramienta del tiempo. Puedes cambiar la pista lunar por un acertijo sobre la temperatura máxima estimada.',
    'Puedes escribir la tarjeta a mano. Para revelar el nombre, prueba gratis la vista previa del copo de nacimiento. El archivo digital para imprimir se vende por separado, sin marco.',
    'Fuentes y límites', 'ciclo lunar', 'estimaciones meteorológicas históricas'
  ],
  fr:[
    'Cadeau de Noël de dernière minute : une carte à trois indices',
    'Pour votre échange de cadeaux, écrivez deux indices sur le jour de naissance de la personne tirée au sort et un troisième qui vous rappelle un souvenir commun. Jouez par message ou à table.',
    'Quel jour de la semaine était-ce ?',
    'Cherchez le jour à partir de la date de naissance complète. Sur la carte, indiquez uniquement le jour de la semaine.',
    'À quoi ressemblait la Lune ?',
    'Utilisez la même date. La phase est estimée à midi UTC. Si vous obtenez une pleine lune, dessinez un disque lumineux au lieu de donner la réponse.',
    'Quel détail trahit son identité ?',
    'Pensez à une petite attention. Au lieu de parler de générosité, écrivez « me garde toujours la dernière part de tarte ».',
    'Exemple pour le 21 janvier 2000',
    'Cette personne est née un vendredi. La Lune était ronde comme une assiette. Elle me garde toujours la dernière part de tarte. À qui est destiné mon cadeau ?',
    'Lisez un indice à la fois et attendez une proposition avant de poursuivre. Au dos, inscrivez son prénom et un mot de remerciement : « À Noël, la dernière part est pour toi. »',
    'Si vous ignorez l’année, remplacez le jour et la Lune par deux souvenirs communs. Si vous connaissez la ville et la date, sélectionnez la ville dans la liste de l’outil météo. Essayez de remplacer la Lune par une devinette sur la température maximale estimée.',
    'Vous pouvez écrire la carte à la main. Pour dévoiler le prénom, créez un aperçu gratuit du flocon de naissance. Le fichier numérique à imprimer est vendu séparément, sans cadre.',
    'Sources et limites', 'cycle lunaire', 'estimations météo historiques'
  ],
  de:[
    'Weihnachtsgeschenk in letzter Minute: eine Wichtelkarte mit drei Hinweisen',
    'Verrate zwei Details über den Tag, an dem dein Wichtelkind geboren wurde. Der dritte Hinweis ist eine gemeinsame Erinnerung. Das Ratespiel funktioniert am Esstisch oder per Nachricht.',
    'Welcher Wochentag war es?',
    'Gib das vollständige Geburtsdatum ein. Schreib nur den Wochentag auf die Karte und behalte das Datum für dich.',
    'Wie sah der Mond aus?',
    'Verwende dasselbe Datum. Die Mondphase wird für 12 Uhr UTC geschätzt. Bei Vollmond kannst du statt der Antwort einen hellen Kreis zeichnen.',
    'Welche Kleinigkeit verrät die Person?',
    'Denk an eine nette Geste. Statt „ist großzügig“ schreibst du „hebt mir immer das letzte Stück Kuchen auf“.',
    'Beispiel für den 21. Januar 2000',
    'An einem Freitag geboren. Der Mond war rund wie ein Teller. Diese Person hebt mir immer das letzte Stück Kuchen auf. Wen habe ich beim Wichteln gezogen?',
    'Lies die Hinweise einzeln vor und lass die anderen nach jedem Hinweis raten. Auf die Rückseite kommen der Name und ein Dankeschön: „Dieses Weihnachten gehört das letzte Stück dir.“',
    'Du kennst das Jahr nicht? Ersetze Wochentag und Mond durch zwei gemeinsame Erinnerungen. Kennst du Ort und Datum, wähle den Ort in der Liste des Wetterrechners aus. Statt der Mondphase kannst du die geschätzte Höchsttemperatur erraten lassen.',
    'Du kannst die Karte von Hand schreiben. Zeig zur Auflösung die kostenlose Vorschau der Schneeflocke zum Geburtstag. Die digitale Druckdatei ist separat erhältlich, ohne Rahmen.',
    'Quellen und Grenzen', 'Mondzyklus', 'historische Wetterschätzungen'
  ],
  it:[
    'Regalo di Natale all’ultimo minuto: un biglietto con tre indizi',
    'Per il Babbo Natale segreto, scrivi due indizi sul giorno di nascita della persona che hai estratto e uno che capite solo voi due. Si gioca per messaggio o a tavola.',
    'Che giorno della settimana era?',
    'Inserisci la data di nascita completa. Sul biglietto scrivi solo il giorno della settimana e tieni la data per te.',
    'Che aspetto aveva la Luna?',
    'Usa la stessa data. La fase è una stima per le 12 UTC. Se esce la luna piena, disegna un cerchio luminoso invece di scrivere la risposta.',
    'Quale dettaglio svela la persona?',
    'Pensa a un gesto gentile. Al posto di “è una persona generosa” scrivi “mi lascia sempre l’ultima fetta di torta”.',
    'Un esempio per il 21 gennaio 2000',
    'Questa persona è nata di venerdì. La Luna era rotonda come un piatto. Mi lascia sempre l’ultima fetta di torta. Per chi è il mio regalo?',
    'Leggi un indizio alla volta e aspetta una risposta prima di continuare. Sul retro scrivi il nome e un ringraziamento: “Questo Natale l’ultima fetta è tua”.',
    'Se non conosci l’anno, sostituisci il giorno e la Luna con due ricordi condivisi. Se conosci la città e la data, seleziona la città dall’elenco dello strumento meteo. Al posto della Luna puoi far indovinare la temperatura massima stimata.',
    'Puoi scrivere il biglietto a mano. Per svelare il nome, mostra l’anteprima gratuita del fiocco di nascita. Il file digitale da stampare si acquista a parte, senza cornice.',
    'Fonti e limiti', 'ciclo lunare', 'stime meteo storiche'
  ]
};

function clueCard(lang,href,preview,link,weatherLabel) {
  const [title,desc,day,dayText,moon,moonText,memory,memoryText,example,card,play,swap,file,sources,lunar,weather]=christmas[lang];
  return {title,desc,link,body:`
  <section class="first">
    <h1>${title}</h1><p class="sub">${desc}</p>
    <ol class="steps">
      <li><h3><a href="${href('birth-weekday')}">${day}</a></h3><p>${dayText}</p></li>
      <li><h3><a href="${href('moon-phase')}">${moon}</a></h3><p>${moonText}</p></li>
      <li><h3>${memory}</h3><p>${memoryText}</p></li>
    </ol>
    <h2 class="second">${example}</h2>
    <div class="prose">
      <blockquote style="margin:1.25em 0;padding:1.2em;border:1px solid var(--line);border-radius:14px;background:var(--panel);font:1.25em/1.45 Georgia,serif;color:var(--ink)">${card}</blockquote>
      <p>${play}</p>
      <p>${swap} <a href="${href('birth-weather')}">${weatherLabel}</a></p>
      <p>${file}</p>
      <p class="center"><a class="btn cta" href="${href('create')}">${preview}</a></p>
      <p class="note center">${sources} · <a href="https://science.nasa.gov/moon/daily-moon-guide/">NASA (${lunar})</a> · <a href="https://open-meteo.com/en/docs/historical-weather-api">Open-Meteo (${weather})</a></p>
    </div>
  </section>`};
}

const januarySlug='january-birthday-gift';
const january={
  pt:[
    'Presente de aniversário em janeiro com dois envelopes',
    'Se o aniversário cai perto da virada, use o primeiro envelope para reservar uma manhã a dois. Guarde o segundo para o café de aniversário.',
    'Marque a manhã',
    'Confira quando chega o próximo aniversário. No primeiro envelope, escreva “Abrir na virada”. Dentro, deixe só o horário e o pedido de reservar a manhã. Combine antes se a pessoa trabalha nesse dia.',
    'Faça as duas metades se encontrarem',
    'A granada, pedra de janeiro, pode ser vermelha ou até verde. Recorte um coração de papel na cor preferida da pessoa, rasgue ao meio e cole uma metade em cada envelope, junto à borda. Alinhados, eles formam um coração inteiro.',
    'Escreva o convite',
    'Use a data de nascimento no cartão e uma frase curta, como “Hoje o café é por minha conta”. Salve a imagem e coloque a impressão no segundo envelope. No verso, escreva uma lembrança que só vocês dois entendem.',
    'Exemplo para quarta-feira, 6 de janeiro de 2027',
    'Na virada', 'Guarda a manhã do dia 6 pra mim? Às nove eu passo aí.',
    'No aniversário', 'Lembra da padaria onde perdemos o ônibus por causa de um pão de queijo? Hoje vamos voltar lá. Dessa vez, sem hora pra sair. Feliz aniversário!',
    'E se for dia 1º? Entregue o primeiro envelope na noite de 31 de dezembro e deixe o segundo encostado na xícara preferida da pessoa ao acordar. À distância, mande as duas mensagens em horários diferentes.',
    'Para acompanhar o convite, experimente a prévia gratuita de um floco criado com a data e a cidade de nascimento. A arte final é um arquivo digital. Impressão e moldura ficam por sua conta.',
    'Cores da granada','Calendário de janeiro'
  ],
  en:[
    'A two-envelope gift for a January birthday',
    'When a birthday falls close to New Year’s Day, use the first envelope to save a morning together. Keep the second for a birthday breakfast.',
    'Save the morning',
    'Check when the next birthday falls. Write “Open on New Year’s Eve” on the first envelope. Inside, give just a time and ask them to keep the morning free. Check first if they work that day.',
    'Match the two halves',
    'Garnet, the January birthstone, can be red or even green. Cut a paper heart in their favorite shade, tear it in two and glue one half along the edge of each envelope. Slide the envelopes together to complete the heart.',
    'Write the invitation',
    'Enter their birth date on the card and add a short line like “Breakfast is on me”. Save the image and slip a print into the second envelope. On the back, write down a memory only the two of you share.',
    'An example for Wednesday, January 6, 2027',
    'New Year’s Eve', 'Can I borrow the morning of the 6th? I’ll pick you up at nine.',
    'Birthday', 'Remember the bakery where we missed the bus for one more cinnamon roll? We’re going back today. This time we can stay as long as we like. Happy birthday!',
    'Born on January 1? Give them the first envelope on December 31 in the evening and prop the second against their favorite mug before they wake up. If you’re apart, send the two notes at different times.',
    'For a keepsake to go with the invitation, preview a snowflake based on their birth date and city for free. The finished artwork is a digital file. Printing and framing are up to you.',
    'Garnet colors','January calendar'
  ],
  es:[
    'Un regalo de cumpleaños en enero con dos sobres',
    'Si el cumpleaños cae cerca de Año Nuevo, usa el primer sobre para reservar una mañana juntos. Guarda el segundo para el desayuno de cumpleaños.',
    'Reserva la mañana',
    'Comprueba cuándo será el próximo cumpleaños. Escribe «Abrir en Nochevieja» en el primer sobre. Dentro, indica solo la hora y pide que deje la mañana libre. Averigua antes si trabaja ese día.',
    'Une las dos mitades',
    'El granate, la piedra de enero, puede ser rojo o incluso verde. Recorta un corazón de papel de su color favorito, pártelo en dos y pega una mitad en el borde de cada sobre. Al juntarlos se verá el corazón entero.',
    'Escribe la invitación',
    'Introduce su fecha de nacimiento en la tarjeta y añade una frase breve como «Hoy te invito a desayunar». Guarda la imagen, imprímela y métela en el segundo sobre. Al dorso, anota un recuerdo que solo ustedes dos compartan.',
    'Ejemplo para el miércoles 6 de enero de 2027',
    'En Nochevieja', '¿Me reservas la mañana del día 6? Paso a buscarte a las nueve.',
    'En el cumpleaños', '¿Te acuerdas de la cafetería donde perdimos el autobús por pedir otro chocolate con churros? Hoy volvemos. Esta vez sin prisas. ¡Feliz cumpleaños!',
    '¿Cumple años el 1 de enero? Entrega el primer sobre la noche del 31 de diciembre y deja el segundo junto a su taza favorita antes de que se despierte. Si están lejos, envía los mensajes a distintas horas.',
    'Para acompañar la invitación, prueba gratis la vista previa de un copo creado con su fecha y ciudad de nacimiento. La obra final es un archivo digital. La impresión y el marco corren por tu cuenta.',
    'Colores del granate','Calendario de enero'
  ],
  fr:[
    'Un cadeau en deux enveloppes pour un anniversaire en janvier',
    'Pour un anniversaire tout près du Nouvel An, réservez une matinée à deux avec la première enveloppe. Gardez la seconde pour le petit déjeuner d’anniversaire.',
    'Réserver la matinée',
    'Vérifiez la date du prochain anniversaire. Écrivez « À ouvrir le soir du 31 décembre » sur la première enveloppe. Glissez-y un mot qui donne juste l’heure et demande de garder la matinée libre. Vérifiez d’abord si la personne travaille ce jour-là.',
    'Réunir les deux moitiés',
    'Le grenat, pierre de janvier, peut être rouge ou même vert. Découpez un cœur en papier dans sa couleur préférée, déchirez-le en deux et collez une moitié au bord de chaque enveloppe. Rapprochez les enveloppes pour reformer le cœur.',
    'Rédiger l’invitation',
    'Saisissez sa date de naissance sur la carte et ajoutez quelques mots, par exemple « Ce matin, je t’invite ». Enregistrez l’image, imprimez-la et glissez-la dans la seconde enveloppe. Au dos, racontez un souvenir que vous êtes seuls à partager.',
    'Un exemple pour le mercredi 6 janvier 2027',
    'Le soir du 31', 'Tu me gardes la matinée du 6 ? Je passe te prendre à neuf heures.',
    'Le jour de l’anniversaire', 'Tu te souviens de la boulangerie où on a raté le bus pour un deuxième croissant ? On y retourne ce matin. Cette fois, on a tout notre temps. Joyeux anniversaire !',
    'Son anniversaire tombe le 1er janvier ? Offrez la première enveloppe le soir du 31 décembre et posez la seconde contre sa tasse préférée avant son réveil. À distance, envoyez les deux messages à des heures différentes.',
    'Pour accompagner l’invitation, découvrez gratuitement un aperçu du flocon créé à partir de sa date et de sa ville de naissance. L’œuvre finale est un fichier numérique. L’impression et le cadre sont à votre charge.',
    'Couleurs du grenat','Calendrier de janvier'
  ],
  de:[
    'Geburtstag im Januar feiern mit einem Geschenk in zwei Umschlägen',
    'Liegt der Geburtstag kurz nach Silvester? Mit dem ersten Umschlag reservierst du einen Vormittag zu zweit. Den zweiten hebst du für das Geburtstagsfrühstück auf.',
    'Den Vormittag reservieren',
    'Schau nach, wann der nächste Geburtstag ist. Auf den ersten Umschlag schreibst du „An Silvester öffnen“. Verrate darin nur die Uhrzeit und bitte darum, den Vormittag freizuhalten. Kläre vorher, ob die Person an dem Tag arbeiten muss.',
    'Zwei Hälften zusammenfügen',
    'Granat ist der Geburtsstein für Januar. Es gibt ihn in Rot und sogar in Grün. Schneide ein Papierherz in der Lieblingsfarbe des Geburtstagskinds aus. Reiße es in zwei Hälften und klebe je eine an den Rand eines Umschlags. Nebeneinander ergeben sie wieder ein Herz.',
    'Die Einladung schreiben',
    'Gib das Geburtsdatum für die Karte ein und ergänze einen kurzen Satz wie „Heute lade ich dich zum Frühstück ein“. Speichere das Bild, drucke es aus und lege es in den zweiten Umschlag. Schreib auf die Rückseite eine Erinnerung, die nur ihr beide teilt.',
    'Ein Beispiel für Mittwoch, den 6. Januar 2027',
    'An Silvester', 'Hältst du dir den Vormittag am 6. für mich frei? Ich hole dich um neun ab.',
    'Am Geburtstag', 'Weißt du noch, wie wir wegen einer zweiten Zimtschnecke den Bus verpasst haben? Heute gehen wir wieder in die kleine Bäckerei. Diesmal haben wir alle Zeit der Welt. Alles Gute zum Geburtstag!',
    'Geburtstag am 1. Januar? Überreiche den ersten Umschlag am Silvesterabend und stell den zweiten vor dem Aufwachen an die Lieblingstasse. Wenn ihr weit auseinander wohnt, verschicke die Nachrichten zu verschiedenen Zeiten.',
    'Als Erinnerung kannst du eine Schneeflocke aus Geburtsdatum und Geburtsort gestalten. Die Vorschau ist kostenlos. Das fertige Bild erhältst du als digitale Datei. Um Druck und Rahmen kümmerst du dich selbst.',
    'Farben des Granats','Januarkalender'
  ],
  it:[
    'Un regalo in due buste per chi compie gli anni a gennaio',
    'Se il compleanno cade vicino a Capodanno, usa la prima busta per riservare una mattina da trascorrere insieme. Tieni la seconda per la colazione di compleanno.',
    'Blocca la mattina',
    'Controlla quando cade il prossimo compleanno. Scrivi «Da aprire la sera del 31 dicembre» sulla prima busta. Nel biglietto indica solo l’ora e chiedi di tenere libera la mattina. Verifica prima se quel giorno la persona lavora.',
    'Unisci le due metà',
    'Il granato, la pietra di gennaio, può essere rosso o persino verde. Ritaglia un cuore di carta nel suo colore preferito, strappalo a metà e incolla una parte sul bordo di ogni busta. Affianca le buste per ricomporre il cuore.',
    'Scrivi l’invito',
    'Inserisci la sua data di nascita nel biglietto e aggiungi una frase breve come «Oggi la colazione la offro io». Salva l’immagine, stampala e infilala nella seconda busta. Sul retro scrivi un ricordo che condividete solo voi due.',
    'Un esempio per mercoledì 6 gennaio 2027',
    'La sera del 31', 'Mi tieni libera la mattina del 6? Passo a prenderti alle nove.',
    'Il giorno del compleanno', 'Ti ricordi quel bar dove abbiamo perso l’autobus per ordinare un altro cornetto? Oggi ci torniamo. Stavolta possiamo restare quanto vogliamo. Buon compleanno!',
    'Compie gli anni il primo gennaio? Consegna la prima busta la sera del 31 dicembre e appoggia la seconda alla sua tazza preferita prima che si svegli. Se siete lontani, invia i messaggi in due momenti diversi.',
    'Per accompagnare l’invito, prova l’anteprima gratuita del fiocco creato con la data e la città di nascita. L’opera finale è un file digitale. Stampa e cornice sono a tuo carico.',
    'Colori del granato','Calendario di gennaio'
  ]
};

function januaryGift(lang,href,preview,link,labels){
  const [title,desc,when,plan,color,craft,write,card,example,eve,note,birthday,invite,first,file,gem,calendar]=january[lang];
  const steps=[
    [when,plan,'birthday-countdown',labels[8]],
    [color,craft,'birthstone-01',labels[5]],
    [write,card,'birthday-card',labels[9]]
  ];
  return {title,desc,link,body:`
  <section class="first">
    <h1>${title}</h1><p class="sub">${desc}</p>
    <ol class="steps">${steps.map(([heading,text,route,label])=>`
      <li><h3>${heading}</h3><p>${text}</p><p><a href="${href(route)}">${label}</a></p></li>`).join('')}
    </ol>
    <h2 class="second">${example}</h2>
    <div class="prose">
      ${[[eve,note],[birthday,invite]].map(([label,message])=>`
      <h3>${label}</h3>
      <blockquote style="margin:1em 0;padding:1em;border-inline-start:3px solid #cb647d;background:var(--panel);font:1.2em/1.5 Georgia,serif;color:var(--ink)">${message}</blockquote>`).join('')}
      <p>${first}</p>
      <p>${file}</p>
      <p class="center"><a class="btn cta" href="${href('create')}?occasion=birthday">${preview}</a></p>
      <p class="note center"><a href="https://www.gia.edu/birthstones/january-birthstones">GIA · ${gem}</a> · <a href="https://www.timeanddate.com/calendar/monthly.html?country=33&amp;month=1&amp;year=2027">timeanddate · ${calendar}</a></p>
    </div>
  </section>`};
}

const pages=routes.concat(months,'gift-ideas',christmasSlug,januarySlug);
const dict=[
 [
  "Free birthday tools",
  "Ferramentas grátis de aniversário",
  "Herramientas de cumpleaños gratis",
  "Outils d’anniversaire gratuits",
  "Kostenlose Geburtstagsrechner",
  "Strumenti gratuiti per il compleanno"
 ],
 [
  "What was the weather when I was born?",
  "Como estava o tempo quando eu nasci?",
  "¿Qué tiempo hacía cuando nací?",
  "Quel temps faisait-il à ma naissance ?",
  "Wie war das Wetter bei meiner Geburt?",
  "Che tempo faceva quando sono nato?"
 ],
 [
  "Moon phase on my birthday",
  "Fase da Lua no dia em que nasci",
  "Fase lunar el día que nací",
  "Phase de la Lune à ma naissance",
  "Mondphase an meinem Geburtstag",
  "Fase lunare alla nascita"
 ],
 [
  "How many people were born on my birthday?",
  "Quantas pessoas nasceram no mesmo dia que eu?",
  "¿Cuántas personas nacieron el mismo día que yo?",
  "Combien de personnes sont nées le même jour que moi ?",
  "Wie viele Menschen wurden am selben Tag geboren wie ich?",
  "Quante persone sono nate il mio stesso giorno?"
 ],
 [
  "Birthday compatibility for two",
  "Compatibilidade entre aniversários",
  "Compatibilidad de cumpleaños",
  "Compatibilité des anniversaires",
  "Geburtstage vergleichen",
  "Compatibilità tra compleanni"
 ],
 [
  "What is my birthstone?",
  "Qual é a minha pedra de nascimento?",
  "¿Cuál es mi piedra de nacimiento?",
  "Quelle est ma pierre de naissance ?",
  "Was ist mein Geburtsstein?",
  "Qual è la mia pietra di nascita?"
 ],
 [
  "The sky on the day we met",
  "O céu no dia em que nos conhecemos",
  "El cielo del día que nos conocimos",
  "Le ciel de notre rencontre",
  "Der Himmel an unserem ersten Tag",
  "Il cielo del nostro primo incontro"
 ],
 [
  "My age in seconds",
  "Minha idade em segundos",
  "Mi edad en segundos",
  "Mon âge en secondes",
  "Mein Alter in Sekunden",
  "La mia età in secondi"
 ],
 [
  "Countdown to my birthday",
  "Contagem regressiva para meu aniversário",
  "Cuenta atrás para mi cumpleaños",
  "Compte à rebours avant mon anniversaire",
  "Countdown zum Geburtstag",
  "Conto alla rovescia per il compleanno"
 ],
 [
  "Make a birthday card",
  "Criar cartão de aniversário",
  "Crear tarjeta de cumpleaños",
  "Créer une carte d’anniversaire",
  "Geburtstagskarte gestalten",
  "Crea un biglietto di compleanno"
 ],
 [
  "Snowflakes for couples",
  "Flocos de neve para casais",
  "Copos de nieve para parejas",
  "Flocons de neige en duo",
  "Schneeflocken für Paare",
  "Fiocchi di neve per coppie"
 ],
 [
  "Family snowflakes",
  "Flocos de neve da família",
  "Copos de nieve de la familia",
  "Flocons de neige en famille",
  "Schneeflocken für die Familie",
  "Fiocchi di neve della famiglia"
 ],
 [
  "What happened on my birthday?",
  "O que aconteceu no dia do meu aniversário?",
  "¿Qué pasó el día de mi cumpleaños?",
  "Que s’est-il passé le jour de mon anniversaire ?",
  "Was geschah an meinem Geburtstag?",
  "Cos’è successo il giorno del mio compleanno?"
 ],
 [
  "Day",
  "Dia",
  "Día",
  "Jour",
  "Tag",
  "Giorno"
 ],
 [
  "Show result",
  "Ver resultado",
  "Ver resultado",
  "Voir le résultat",
  "Ergebnis anzeigen",
  "Mostra risultato"
 ],
 [
  "Share this tool",
  "Compartilhar ferramenta",
  "Compartir herramienta",
  "Partager cet outil",
  "Rechner teilen",
  "Condividi strumento"
 ],
 [
  "Save image",
  "Salvar imagem",
  "Guardar imagen",
  "Enregistrer l’image",
  "Bild speichern",
  "Salva immagine"
 ],
 [
  "Link copied",
  "Link copiado",
  "Enlace copiado",
  "Lien copié",
  "Link kopiert",
  "Link copiato"
 ],
 [
  "Happy birthday!",
  "Feliz aniversário!",
  "¡Feliz cumpleaños!",
  "Joyeux anniversaire !",
  "Alles Gute zum Geburtstag!",
  "Buon compleanno!"
 ],
 [
  "Message",
  "Mensagem",
  "Mensaje",
  "Message",
  "Nachricht",
  "Messaggio"
 ],
 [
  "New Moon;Waxing crescent;First quarter;Waxing gibbous;Full Moon;Waning gibbous;Last quarter;Waning crescent",
  "Lua nova;Crescente;Quarto crescente;Gibosa crescente;Lua cheia;Gibosa minguante;Quarto minguante;Minguante",
  "Luna nueva;Creciente;Cuarto creciente;Gibosa creciente;Luna llena;Gibosa menguante;Cuarto menguante;Menguante",
  "Nouvelle lune;Premier croissant;Premier quartier;Gibbeuse croissante;Pleine lune;Gibbeuse décroissante;Dernier quartier;Dernier croissant",
  "Neumond;Zunehmende Sichel;Erstes Viertel;Zunehmender Mond;Vollmond;Abnehmender Mond;Letztes Viertel;Abnehmende Sichel",
  "Luna nuova;Crescente;Primo quarto;Gibbosa crescente;Luna piena;Gibbosa calante;Ultimo quarto;Calante"
 ],
 [
  "Garnet;Amethyst;Aquamarine;Diamond;Emerald;Pearl;Ruby;Peridot;Sapphire;Opal;Topaz;Turquoise",
  "Granada;Ametista;Água-marinha;Diamante;Esmeralda;Pérola;Rubi;Peridoto;Safira;Opala;Topázio;Turquesa",
  "Granate;Amatista;Aguamarina;Diamante;Esmeralda;Perla;Rubí;Peridoto;Zafiro;Ópalo;Topacio;Turquesa",
  "Grenat;Améthyste;Aigue-marine;Diamant;Émeraude;Perle;Rubis;Péridot;Saphir;Opale;Topaze;Turquoise",
  "Granat;Amethyst;Aquamarin;Diamant;Smaragd;Perle;Rubin;Peridot;Saphir;Opal;Topas;Türkis",
  "Granato;Ametista;Acquamarina;Diamante;Smeraldo;Perla;Rubino;Peridoto;Zaffiro;Opale;Topazio;Turchese"
 ],
 [
  "Days apart",
  "Dias de diferença",
  "Días de diferencia",
  "Jours d’écart",
  "Tage Abstand",
  "Giorni di differenza"
 ],
 [
  "Estimated at noon UTC using the mean lunar cycle. Actual phases can differ.",
  "Estimativa para 12h UTC pelo ciclo lunar médio. A fase real pode variar.",
  "Estimación a las 12 UTC según el ciclo medio. La fase real puede variar.",
  "Estimation à midi UTC selon le cycle moyen. La phase réelle peut varier.",
  "Schätzung um 12 Uhr UTC nach dem mittleren Mondzyklus. Abweichungen sind möglich.",
  "Stima alle 12 UTC basata sul ciclo medio. La fase reale può variare."
 ],
 [
  "Hourly temperature range and humidity at local noon. Select a city. Records from 1940 up to eight days ago.",
  "Faixa de temperaturas horárias e umidade ao meio-dia local. Selecione uma cidade. Dados de 1940 até oito dias atrás.",
  "Temperaturas horarias y humedad al mediodía local. Elige una ciudad. Desde 1940 hasta hace ocho días.",
  "Plage de températures horaires et humidité à midi. Choisissez une ville. De 1940 à il y a huit jours.",
  "Temperaturspanne und Luftfeuchte mittags. Stadt auswählen. Ab 1940 bis vor acht Tagen.",
  "Intervallo delle temperature orarie e umidità a mezzogiorno. Scegli una città. Dal 1940 fino a otto giorni fa."
 ],
 [
  "World estimate from annual population and crude birth rate divided by days in the year. Not a daily count.",
  "Estimativa mundial com população e taxa bruta de natalidade anuais divididas pelos dias do ano. Não é uma contagem diária.",
  "Estimación mundial con población y natalidad anual dividida entre los días del año.",
  "Estimation mondiale à partir de la population et du taux de natalité annuels, répartie sur les jours de l’année.",
  "Weltschätzung aus Bevölkerung und Geburtenrate, verteilt auf die Tage des Jahres.",
  "Stima mondiale da popolazione e natalità annue ripartita sui giorni dell’anno."
 ],
 [
  "Compare two lunar phases for fun. The percentage measures phase similarity only.",
  "Compare duas fases lunares por diversão. A porcentagem mede apenas a semelhança das fases.",
  "Compara dos fases lunares por diversión. El porcentaje solo mide su similitud.",
  "Comparez deux phases lunaires pour le plaisir. Le pourcentage mesure leur ressemblance.",
  "Vergleiche zwei Mondphasen zum Spaß. Die Prozentzahl zeigt nur ihre Ähnlichkeit.",
  "Confronta due fasi lunari per gioco. La percentuale misura solo la somiglianza."
 ],
 [
  "One traditional gem for each month. Choose a date to see its color.",
  "Uma pedra tradicional por mês. Escolha a data para ver a cor.",
  "Una piedra tradicional por mes. Elige una fecha para ver su color.",
  "Une pierre traditionnelle par mois. Choisissez une date pour voir sa couleur.",
  "Ein traditioneller Stein pro Monat. Wähle ein Datum für die Farbe.",
  "Una gemma tradizionale per mese. Scegli una data per il colore."
 ],
 [
  "Local time on this device. Midnight if unknown.",
  "Horário local deste aparelho. Meia-noite se desconhecido.",
  "Hora local del dispositivo. Medianoche si se desconoce.",
  "Heure locale de cet appareil. Minuit par défaut.",
  "Ortszeit dieses Geräts. Standard ist Mitternacht.",
  "Ora locale del dispositivo. Mezzanotte se sconosciuta."
 ],
 [
  "Create a free vertical illustration from dates. Only your message appears on the image. The weather certificate is separate.",
  "Crie uma ilustração vertical grátis com as datas. Só sua mensagem aparece na imagem. O certificado meteorológico é vendido separadamente.",
  "Ilustración vertical gratis según las fechas. Solo aparece tu mensaje. Certificado meteorológico aparte.",
  "Illustration verticale gratuite selon les dates. Seul votre message apparaît. Certificat météo à part.",
  "Kostenloses Hochformat mit Datumsmustern. Nur deine Nachricht erscheint. Wetterzertifikat separat.",
  "Illustrazione verticale gratuita dalle date. Appare solo il messaggio. Certificato meteo separato."
 ],
 [
  "Explore events on this day across years. Only the month and day go to Wikipedia.",
  "Explore acontecimentos nesta data em vários anos. Só o mês e o dia vão à Wikipédia.",
  "Explora eventos de esta fecha en varios años. Solo se envían mes y día a Wikipedia.",
  "Événements de ce jour au fil des années. Seuls le mois et le jour vont à Wikipédia.",
  "Ereignisse an diesem Tag. Nur Monat und Tag gehen an Wikipedia.",
  "Eventi di questo giorno negli anni. Solo mese e giorno vanno a Wikipedia."
 ],
 [
  "No data for this date. Try another.",
  "Sem dados para esta data. Tente outra.",
  "Sin datos para esta fecha. Prueba otra.",
  "Pas de données pour cette date. Essayez une autre date.",
  "Keine Daten für dieses Datum. Wähle ein anderes.",
  "Dati non disponibili. Prova un’altra data."
 ],
 [
  "Choose a date to see the next birthday and a live countdown. February 29 uses the next leap day.",
  "Veja o próximo aniversário e a contagem ao vivo. Para 29 de fevereiro, usamos o próximo ano bissexto.",
  "Cuenta atrás en vivo. Para el 29 de febrero usamos el próximo día bisiesto.",
  "Compte à rebours en direct. Pour le 29 février, on attend le prochain jour bissextile.",
  "Live-Countdown. Für den 29. Februar zählt der nächste Schalttag.",
  "Conto alla rovescia. Per il 29 febbraio vale il prossimo giorno bisestile."
 ],
 [
  "City",
  "Cidade",
  "Ciudad",
  "Ville",
  "Stadt",
  "Città"
 ],
 [
  "Compare",
  "Comparar",
  "Comparar",
  "Comparer",
  "Vergleichen",
  "Confronta"
 ],
 [
  "Share image",
  "Compartilhar imagem",
  "Compartir imagen",
  "Partager l’image",
  "Bild teilen",
  "Condividi immagine"
 ]
];
function build(lang,name,href,preview,price,t){
const l=dict.map(row=>row[['en','pt','es','fr','de','it'].indexOf(lang)]);
const month=months.indexOf(name),i=month>=0?5:routes.indexOf(name);
const stone=l[21].split(';'),mn=m=>new Intl.DateTimeFormat(lang,{month:'long',timeZone:'UTC'}).format(Date.UTC(2000,m,1));
const title=month<0?l[i]:`${mn(month)} · ${stone[month]} | ${l[5]}`;
const info=[null,24,23,25,26,27,24,28,32,29,29,29,30];
const desc=month>=0?title+' · '+l[2]+' · '+l[23]:i?l[info[i]]:l.slice(1,5).join(' · ');
const source=['','https://open-meteo.com/en/docs/historical-weather-api','https://science.nasa.gov/moon/daily-moon-guide/','https://data.worldbank.org/indicator/SP.DYN.CBRT.IN','','https://www.gia.edu/birthstones','https://open-meteo.com/en/docs/historical-weather-api'][i];
const grid=`<div class="bf-links">${routes.slice(1).map((r,j)=>`<a href="${href(r)}"><small>${String(j+1).padStart(2,'0')}</small>${l[j+1]}</a>`).join('')}<a href="${href('birth-weekday')}">${['Birth weekday','Dia da semana em que nasci','Día de nacimiento','Jour de naissance','Geburtswochentag','Giorno di nascita'][['en','pt','es','fr','de','it'].indexOf(lang)]}</a></div>`;
const link=`<p class="center"><a href="${href('tools')}">${l[0]}</a></p>`;
const guide=[
 [
  "Personalized gifts for someone who has everything",
  "For your partner",
  "Look up the weather on the day you met. Write the detail the forecast missed, like the café you ducked into when it started raining. Slip the note behind a print of your two snowflakes.",
  "For a family gathering",
  "Make a print with one snowflake per person. Leave the names off, then let everyone guess which one belongs to them. Write the answer key on the back.",
  "For a December birthday",
  "Give the birthday its own envelope, separate from the holiday gift. Pick a pen in the color of their birthstone and write one memory from the past year."
 ],
 [
  "Presentes personalizados para quem já tem tudo",
  "Para a namorada ou o namorado",
  "Consulte o tempo no dia em que vocês se conheceram. Escreva o detalhe que a previsão não conta, como o café onde se esconderam da chuva. Coloque o bilhete atrás da impressão dos dois flocos.",
  "Para reunir a família",
  "Faça uma arte com um floco por pessoa. Deixe os nomes de fora e peça para cada um adivinhar qual é o seu. Anote o gabarito no verso, na ordem das datas que você usou.",
  "Para quem faz aniversário em dezembro",
  "Separe o presente de aniversário do presente de Natal. Escolha uma caneta na cor da pedra do mês e escreva no cartão uma lembrança que vocês viveram neste ano."
 ],
 [
  "Regalos personalizados para quien ya lo tiene todo",
  "Para tu pareja",
  "Consulta el tiempo del día en que se conocieron. Escribe un detalle que el pronóstico no cuenta, como el café donde se refugiaron de la lluvia. Guarda la nota detrás de los dos copos impresos.",
  "Para la familia",
  "Crea un copo por persona sin poner los nombres. Cada uno debe adivinar el suyo. Escribe la solución al dorso en el orden de las fechas.",
  "Para un cumpleaños en diciembre",
  "Separa el regalo de cumpleaños del de Navidad. Escribe un recuerdo del año con tinta del color de su piedra de nacimiento."
 ],
 [
  "Cadeaux personnalisés pour quelqu’un qui a déjà tout",
  "Pour votre moitié",
  "Retrouvez la météo de votre rencontre. Écrivez ce que le bulletin ne dit pas, comme le café où vous avez attendu la fin de la pluie. Glissez ce mot derrière vos deux flocons imprimés.",
  "En famille",
  "Créez un flocon par personne sans les noms. Chacun devine le sien. Notez les réponses au dos dans l’ordre des dates.",
  "Pour un anniversaire en décembre",
  "Réservez une enveloppe distincte de Noël. Avec une encre de la couleur de la pierre de naissance, racontez un souvenir de cette année."
 ],
 [
  "Persönliche Geschenke für Menschen, die schon alles haben",
  "Für den Lieblingsmenschen",
  "Schau nach dem Wetter an eurem ersten Tag. Schreib auf, was im Wetterbericht fehlt, etwa das Café, in dem ihr vor dem Regen Schutz gesucht habt. Lege den Zettel hinter eure zwei Schneeflocken.",
  "Für die Familie",
  "Erstelle eine Schneeflocke pro Person. Lass alle raten, welche ihnen gehört. Schreibe die Namen in der Reihenfolge der Daten auf die Rückseite.",
  "Zum Geburtstag im Dezember",
  "Verpacke das Geburtstagsgeschenk getrennt vom Weihnachtsgeschenk. Schreibe eine gemeinsame Erinnerung in der Farbe des Geburtssteins auf die Karte."
 ],
 [
  "Regali personalizzati per chi ha già tutto",
  "Per la persona che ami",
  "Scopri il meteo del primo incontro. Scrivi un dettaglio che manca nelle previsioni, come il bar dove avete aspettato che smettesse di piovere. Infila il biglietto dietro i due fiocchi stampati.",
  "Per la famiglia",
  "Crea un fiocco per persona e lascia che ciascuno indovini il suo. Scrivi la soluzione sul retro in ordine di data inserita.",
  "Per un compleanno a dicembre",
  "Separa il regalo del compleanno da quello di Natale. Scrivi un ricordo di questo anno con una penna del colore della pietra di nascita."
 ]
][['en','pt','es','fr','de','it'].indexOf(lang)];
if(name===januarySlug)return januaryGift(lang,href,preview,link,l);
if(name===christmasSlug)return clueCard(lang,href,preview,link,l[1]);
const cardLink=`<p class="center"><a href="${href(januarySlug)}">${january[lang][0]}</a></p><p class="center"><a href="${href(christmasSlug)}">${christmas[lang][0]}</a></p>`;
const readGuide=`<p class="center"><a href="${href('gift-ideas')}">${guide[0]}</a></p>`;
if(name==='gift-ideas')return {title:guide[0],desc:guide[2],link,body:`<section class="first"><h1>${guide[0]}</h1>${cardLink}<div class="prose">${[[6,10],[11],[5,9]].map((ids,k)=>`<h2>${guide[k*2+1]}</h2><p>${guide[k*2+2]}</p><p>${ids.map(id=>`<a href="${href(routes[id])}">${l[id]}</a>`).join(' · ')}</p>`).join('')}</div><p class="center"><a class="btn cta" href="${href('create')}">${preview}</a></p><p class="note center">${price}</p></section>`};
if(i<0)return {link: ['gift','birthday-gift'].includes(name)?readGuide+link:link};
const weather=i===1||i===6,art=i>=9&&i<=11;
const palette='9c304b 975dc4 68c6db d6ebfd 26b78c ebdccf d83b52 9ebf48 547eff e7bbc9 f1ab54 31c7c6'.split(' ');
const gems=i===5?`<div class="bf-links">${months.map((m,j)=>`<a href="${href(m)}"><small style="color:#${palette[j]}">◆</small>${mn(j)} · ${stone[j]}</a>`).join('')}</div>`:'';
const year=new Date().getUTCFullYear(), calendar=month<0?'':Array.from({length:new Date(Date.UTC(year,month+1,0)).getUTCDate()},(_,j)=>{
  const cycle=(Date.UTC(year,month,j+1,12)-Date.UTC(2000,0,6,18,14))/(29.530588853*86400000);
  return '<tr><td>'+(j+1)+'</td><td>'+l[20].split(';')[Math.round((cycle-Math.floor(cycle))*8)%8]+'</td><td>'+Math.round(50*(1-Math.cos(cycle*2*Math.PI)))+'%</td></tr>';
}).join('');
const hints=i===5&&month>=0?`<h2 style="color:#${palette[month]}">◆ ${stone[month]}</h2><p>${mn(month)} · #${palette[month].toUpperCase()}</p>`:'';
const body=`<style>.bf-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(245px,100%),1fr));gap:12px;margin:24px 0}.bf-links a,.bf-box{padding:22px;border:1px solid #849bac55;border-radius:16px;background:#102135;color:#eff7ff;text-decoration:none}.bf-links a:hover{border-color:#acdcff}.bf-links small{display:block;color:#acdcff;margin-bottom:10px}.bf-box{min-width:0}.bf-box button,.bf-box input{margin:6px 0 12px;max-width:100%}.bf-box canvas{display:block;width:100%;max-width:320px;margin:auto;border-radius:12px}.bf-box [hidden]{display:none!important}#answer{white-space:pre-line;overflow-wrap:anywhere;font-size:1.25rem;line-height:1.6}#citylist button{display:block;width:100%;cursor:pointer;text-align:left;background:#21364c;color:white;padding:10px;border:0}</style>
<section class="first">${i?link:''}<h1>${title}</h1>${!i?readGuide+cardLink+grid:`<p class="sub">${desc}${i===6?' '+l[23]:''}</p>
<div class="grid"><form class="bf-box" id="lab">${hints}
${Array.from({length:i===11?6:i===4||i===10?2:1},(_,j)=>`<label>${i===1||i===3||i===7||i===8?t.f_date:l[13]} ${[4,10,11].includes(i)?j+1:''}<input data-day type="date" ${j<2?'required':''} min="${weather?'1940':i===3?'1960':'1583'}-01-01" ${month>=0?`value="${year}-${String(month+1).padStart(2,'0')}-01"`:''}></label>`).join('')}
${i===7?`<label>${t.f_time}<input type="time" id="clock"></label>`:''}
${weather?`<label>${l[33]}<input id="city" required autocomplete="off" maxlength="60"></label><div id="citylist"></div>`:''}
${art?`<label>${l[19]}<input id="msg" maxlength="40" value="${i===9?l[18]:''}"></label>`:''}
<button id="run-tool" class="btn">${i===4?l[34]:l[14]}</button>
${source?`<p class="note"><a href="${source}" style="color:inherit">${new URL(source).hostname}</a></p>`:''}
<button type="button" class="btn ghost" id="invite-tool">${l[15]}</button></form>
<div class="bf-box"><div id="answer" role="status"></div><canvas id="print" width="1000" height="1500" hidden></canvas>
<a class="btn ghost" download="bornflake.png" id="save" hidden>${l[16]}</a>
<button class="btn ghost" id="share-art" hidden>${l[35]}</button>
<p>${t.form_p}</p><a data-b="${t.hero_cta}" id="go-create" class="btn cta" href="${href('create')}?occasion=${routes[i]}">${preview}</a><p class="note">${price}</p></div></div>
${month<0?'':`<h2>${l[2]} · ${mn(month)} ${year}</h2><p>${l[23]}</p><table style="margin:auto;line-height:1.9;width:min(100%,520px)"><tbody>${calendar}</tbody></table>`}${gems}<script type="application/json" id="lab-data">${JSON.stringify({i,l,route:routes[i],palette,err:t.err_city}).replace(/</g,'\\u003c')}</script><script src="/lab.js" defer></script>`}</section>`;
return {link,title,desc,body};
}
module.exports={build,pages};