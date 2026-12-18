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
</style>`;
module.exports={words,frameCSS};
