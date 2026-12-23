// Países por continente e sub-região: "código nome"
const MAPA = {
asia: [
'af Afeganistão|bd Bangladesh|bt Butão|in Índia|ir Irã|mv Maldivas|np Nepal|pk Paquistão|lk Sri Lanka',
'sa Arábia Saudita|am Armênia|az Azerbaijão|bh Barein|qa Catar|ae Emirados Árabes Unidos|ge Geórgia|ye Iêmen|iq Iraque|il Israel|jo Jordânia|kw Kuwait|lb Líbano|om Omã|ps Palestina|sy Síria|tr Turquia',
'bn Brunei|kh Camboja|ph Filipinas|id Indonésia|la Laos|my Malásia|mm Mianmar|sg Singapura|th Tailândia|tl Timor-Leste|vn Vietnã',
'kz Cazaquistão|kg Quirguistão|tj Tadjiquistão|tm Turcomenistão|uz Uzbequistão',
'cn China|kp Coreia do Norte|kr Coreia do Sul|jp Japão|mn Mongólia',
],
africa: [
'za África do Sul|bw Botsuana|sz Essuatíni|ls Lesoto|na Namíbia',
'ao Angola|cm Camarões|td Chade|ga Gabão|gq Guiné Equatorial|cf República Centro-Africana|cd República Democrática do Congo|cg República do Congo|st São Tomé e Príncipe|ss Sudão do Sul',
'dz Argélia|eg Egito|ly Líbia|ma Marrocos|sd Sudão|tn Tunísia',
'bj Benin|bf Burquina Faso|cv Cabo Verde|ci Costa do Marfim|gm Gâmbia|gh Gana|gn Guiné|gw Guiné-Bissau|lr Libéria|ml Mali|mr Mauritânia|ne Níger|ng Nigéria|sn Senegal|sl Serra Leoa|tg Togo',
'bi Burundi|km Comores|dj Djibuti|er Eritreia|et Etiópia|mg Madagascar|mw Malaui|mu Maurício|mz Moçambique|ke Quênia|rw Ruanda|sc Seicheles|so Somália|tz Tanzânia|ug Uganda|zm Zâmbia|zw Zimbábue',
],
europa: [
'al Albânia|ba Bósnia e Herzegovina|bg Bulgária|hr Croácia|mk Macedônia do Norte|me Montenegro|ro Romênia|rs Sérvia',
'de Alemanha|be Bélgica|fr França|li Liechtenstein|lu Luxemburgo|mc Mônaco|nl Países Baixos|ch Suíça',
'ad Andorra|cy Chipre|es Espanha|gr Grécia|it Itália|mt Malta|pt Portugal|sm San Marino|va Vaticano',
'at Áustria|sk Eslováquia|si Eslovênia|hu Hungria|pl Polônia|cz República Tcheca',
'by Bielorrússia|md Moldávia|ru Rússia|ua Ucrânia',
'dk Dinamarca|ee Estônia|fi Finlândia|ie Irlanda|is Islândia|lv Letônia|lt Lituânia|no Noruega|gb Reino Unido|se Suécia',
],
americas: [
'ag Antígua e Barbuda|bs Bahamas|bb Barbados|cu Cuba|dm Dominica|gd Granada|ht Haiti|jm Jamaica|do República Dominicana|lc Santa Lúcia|kn São Cristóvão e Névis|vc São Vicente e Granadinas|tt Trinidad e Tobago',
'ar Argentina|bo Bolívia|br Brasil|cl Chile|co Colômbia|ec Equador|gy Guiana|py Paraguai|pe Peru|sr Suriname|uy Uruguai|ve Venezuela',
'bz Belize|cr Costa Rica|sv El Salvador|gt Guatemala|hn Honduras|ni Nicarágua|pa Panamá',
'ca Canadá|us Estados Unidos|mx México',
],
oceania: [
'au Austrália|nz Nova Zelândia',
'fj Fiji|sb Ilhas Salomão|pg Papua-Nova Guiné|vu Vanuatu',
'mh Ilhas Marshall|fm Micronésia|nr Nauru|pw Palau|ki Quiribati',
'ws Samoa|to Tonga|tv Tuvalu',
],
};
const PAISES = Object.entries(MAPA).flatMap(([reg, subs]) => subs.flatMap((t, s) => t.split('|').map(x => [x.slice(0, 2), x.slice(3), reg, reg + s])));
