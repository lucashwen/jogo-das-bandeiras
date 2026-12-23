// Capital de cada país: "código capital"
const CAPITAIS = Object.fromEntries(`af Cabul|bd Daca|bt Thimphu|in Nova Délhi|ir Teerã|mv Malé|np Katmandu|pk Islamabad|lk Sri Jayawardenapura Kotte
sa Riad|am Ierevan|az Baku|bh Manama|qa Doha|ae Abu Dhabi|ge Tbilisi|ye Sanaa|iq Bagdá|jo Amã|kw Kuwait|lb Beirute|om Mascate|sy Damasco|tr Ancara
bn Bandar Seri Begawan|kh Phnom Penh|ph Manila|id Jacarta|la Vientiane|my Kuala Lumpur|mm Naypyidaw|sg Singapura|th Bangkok|tl Díli|vn Hanói
kz Astana|kg Bishkek|tj Dushanbe|tm Ashgabat|uz Tashkent|cn Pequim|kp Pyongyang|kr Seul|jp Tóquio|mn Ulan Bator
za Pretória|bw Gaborone|sz Mbabane|ls Maseru|na Windhoek|ao Luanda|cm Iaundé|td N'Djamena|ga Libreville|gq Malabo|cf Bangui|cd Kinshasa|cg Brazzaville|st São Tomé|ss Juba
dz Argel|eg Cairo|ly Trípoli|ma Rabat|sd Cartum|tn Túnis|bj Porto Novo|bf Uagadugu|cv Praia|ci Yamoussoukro|gm Banjul|gh Acra|gn Conacri|gw Bissau|lr Monróvia|ml Bamako|mr Nouakchott|ne Niamey|ng Abuja|sn Dacar|sl Freetown|tg Lomé
bi Gitega|km Moroni|dj Djibuti|er Asmara|et Adis Abeba|mg Antananarivo|mw Lilongwe|mu Port Louis|mz Maputo|ke Nairóbi|rw Kigali|sc Vitória|so Mogadíscio|tz Dodoma|ug Kampala|zm Lusaka|zw Harare
al Tirana|ba Sarajevo|bg Sófia|hr Zagreb|mk Escópia|me Podgorica|ro Bucareste|rs Belgrado|de Berlim|be Bruxelas|fr Paris|li Vaduz|lu Luxemburgo|mc Mônaco|nl Amsterdã|ch Berna
ad Andorra-a-Velha|cy Nicósia|es Madri|gr Atenas|it Roma|mt Valeta|pt Lisboa|sm San Marino|va Cidade do Vaticano|at Viena|sk Bratislava|si Liubliana|hu Budapeste|pl Varsóvia|cz Praga
by Minsk|md Chisinau|ru Moscou|ua Kiev|dk Copenhague|ee Tallinn|fi Helsinque|ie Dublin|is Reykjavik|lv Riga|lt Vilnius|no Oslo|gb Londres|se Estocolmo
ag Saint John's|bs Nassau|bb Bridgetown|cu Havana|dm Roseau|gd Saint George's|ht Porto Príncipe|jm Kingston|do Santo Domingo|lc Castries|kn Basseterre|vc Kingstown|tt Porto da Espanha
ar Buenos Aires|bo Sucre|br Brasília|cl Santiago|co Bogotá|ec Quito|gy Georgetown|py Assunção|pe Lima|sr Paramaribo|uy Montevidéu|ve Caracas
bz Belmopan|cr San José|sv San Salvador|gt Cidade da Guatemala|hn Tegucigalpa|ni Manágua|pa Cidade do Panamá|ca Ottawa|us Washington|mx Cidade do México
au Camberra|nz Wellington|fj Suva|sb Honiara|pg Port Moresby|vu Porto Vila|mh Majuro|fm Palikir|pw Ngerulmud|ki Tarawa do Sul|ws Apia|to Nuku'alofa|tv Funafuti`
  .split(/[|\n]/).map(x => [x.slice(0, 2), x.slice(3)]));
