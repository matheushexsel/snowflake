const words={
pt:['Escolha uma cidade da lista.','Nenhuma cidade encontrada. Tente outro nome ou uma cidade próxima.','Próximo exemplo','Simulação de moldura. A compra inclui apenas o arquivo digital.','Com moldura','Sem moldura','Comparar exemplos','Veja como fica','Descubra como era o céu no dia em que você nasceu','Compartilhar no WhatsApp','Buscando cidades…','Datas disponíveis','Ver meu floco'],
en:['Choose a city from the list.','No matches. Try another spelling or a nearby city.','Next example','Frame simulation. Your purchase is a digital file only.','Framed','Unframed','Compare examples','See an example','Discover the sky on the day you were born','Share on WhatsApp','Finding cities…','Available dates','See my snowflake'],
es:['Elige una ciudad de la lista.','Sin resultados. Prueba otro nombre o una ciudad cercana.','Siguiente ejemplo','Marco simulado. La compra solo incluye el archivo digital.','Con marco','Sin marco','Comparar ejemplos','Ver un ejemplo','Descubre cómo era el cielo el día que naciste','Compartir por WhatsApp','Buscando ciudades…','Fechas disponibles','Ver mi copo'],
fr:['Sélectionnez une ville dans la liste.','Aucun résultat. Essayez une autre orthographe ou une ville proche.','Exemple suivant','Simulation avec cadre. Seul le fichier numérique est vendu.','Avec cadre','Sans cadre','Comparer les exemples','Voir un exemple','Découvrez le ciel du jour de votre naissance','Partager sur WhatsApp','Recherche de villes…','Dates disponibles','Voir mon flocon'],
de:['Wähle eine Stadt aus der Liste.','Keine Treffer. Versuche eine andere Schreibweise oder eine Stadt in der Nähe.','Nächstes Beispiel','Rahmenbeispiel. Du kaufst nur die digitale Datei.','Mit Rahmen','Ohne Rahmen','Beispiele vergleichen','Beispiel ansehen','Entdecke den Himmel an deinem Geburtstag','Auf WhatsApp teilen','Städte werden gesucht…','Verfügbare Daten','Meine Schneeflocke ansehen'],
it:['Scegli una città dalla lista.','Nessun risultato. Prova un altro nome o una città vicina.','Esempio successivo','Simulazione con cornice. Acquisti solo il file digitale.','Con cornice','Senza cornice','Confronta gli esempi','Vedi un esempio','Scopri il cielo del giorno in cui sei nato','Condividi su WhatsApp','Ricerca delle città…','Date disponibili','Vedi il mio fiocco']
};
const frameCSS=`<style>
#out .art{width:min(100%,320px);height:auto;border-radius:1px;box-sizing:border-box;transition:box-shadow .2s}
#out .art.framed{border:9px ridge #79553e;padding:4%;background:#f8f4ec;box-shadow:4px 10px 20px #0009,inset 0 2px 4px #0004}
#out .switch,#sample-jump{background:none;color:var(--accent);border:1px solid var(--line);padding:10px 14px;border-radius:24px;font:inherit;cursor:pointer;margin:8px 4px}
#out .switch[aria-pressed=true]{background:var(--accent);color:#06102c}
#out .note{max-width:400px;margin:8px auto}
#city-status,#dates{display:block;font-size:13px;margin-top:5px;color:#c8cbd5}
#sample-jump{display:none}
@media(max-width:820px){#sample-jump{display:block;margin:0 auto 14px}.grid>*{min-width:0}#out .art{max-height:48vh;width:auto;max-width:100%}}
.gallery .gallery-preview{display:flex;align-items:center;justify-content:center;min-height:44px;line-height:1.3;padding:6px;margin:8px auto;border:1px solid #51525b;border-radius:8px;text-decoration:none;font-weight:600;max-width:230px}
.gallery .gallery-preview:hover,.gallery .gallery-preview:focus-visible{color:var(--bg);background:var(--accent)}
.gallery [id^=frame-]{scroll-margin-top:108px}
#create .places button{min-height:46px;background:#151b26;color:var(--accent)}
#create .places button:hover,#create .places button:focus-visible{background:#253652}
#create #name,#create #out{scroll-margin-top:108px}
#create #dates{line-height:1.3}
#create .row{margin-top:12px}
@media(max-width:820px){
  .top{padding:8px 14px;gap:6px}
  .top .links{gap:0;scrollbar-width:none;padding:4px 0}
  .top .links::-webkit-scrollbar{display:none}
  .top .links a+a{margin-left:12px}
  main{padding:0 12px 28px}
  section#create{padding-top:14px}
  .creator-intro{display:grid;grid-template-columns:1fr 28%;align-items:center;gap:10px;padding:0 4px 6px}
  #create .creator-intro h1,.creator-intro .sub{text-align:left}
  #create .creator-intro h1{font-size:clamp(23px,6.8vw,32px);margin:0 0 7px}
  #create .creator-intro .price{white-space:nowrap}
  .creator-intro .sub{font-size:14px;line-height:1.4;margin:0;color:#c8cbd5}
  #sample-jump{border:0;padding:0;margin:0;font-size:12px;line-height:1.3}
  #sample-jump img{display:block;margin:0 auto 5px;max-width:100%;height:auto;border:1px solid #51525b}
  #create #f{padding:14px}
  #create .row{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:8px}
  #create .row>div{display:flex;flex-direction:column}
  #create .row label{flex:1}
  #create label{line-height:1.25;margin:0 0 5px;color:#d1d3db}
  #create label[for=place]{margin-top:12px}
  #create input,#create select{padding:7px}
  #create #city-status{line-height:1.35}
  #create #go{margin-top:12px;min-height:46px}
  #create .result{padding:14px}
  #create #out .switch{font-size:14px;padding:7px 10px;min-height:44px;margin:7px 3px}
  #create #out .note{margin:5px auto}
  #create #out #buy{margin-top:10px}
  #create #err:empty{display:none}
}
@media(max-width:349px){
  #create .row{grid-template-columns:1fr}
  #create .creator-intro h1{font-size:22px}
  #create .creator-intro .sub{font-size:13px}
  #create #f{padding:10px}
}
</style>`;
module.exports={words,frameCSS};
