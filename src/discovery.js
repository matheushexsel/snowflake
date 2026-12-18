const routes='tools birth-weather moon-phase birthday-twins birthday-compatibility birthstone our-sky age-in-seconds birthday-countdown birthday-card couple-snowflakes family-snowflakes on-this-day'.split(' ');
const months=Array.from({length:12},(_,i)=>`birthstone-${String(i+1).padStart(2,'0')}`);
const pages=routes.concat(months,'gift-ideas');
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
const readGuide=`<p class="center"><a href="${href('gift-ideas')}">${guide[0]}</a></p>`;
if(name==='gift-ideas')return {title:guide[0],desc:guide[2],link,body:`<section class="first"><h1>${guide[0]}</h1><div class="prose">${[[6,10],[11],[5,9]].map((ids,k)=>`<h2>${guide[k*2+1]}</h2><p>${guide[k*2+2]}</p><p>${ids.map(id=>`<a href="${href(routes[id])}">${l[id]}</a>`).join(' · ')}</p>`).join('')}</div><p class="center"><a class="btn cta" href="${href('create')}">${preview}</a></p><p class="note center">${price}</p></section>`};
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
<section class="first">${i?link:''}<h1>${title}</h1>${!i?readGuide+grid:`<p class="sub">${desc}${i===6?' '+l[23]:''}</p>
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