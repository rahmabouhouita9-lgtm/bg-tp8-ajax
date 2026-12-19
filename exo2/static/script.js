var httpRequest;   // objet XMLHttpRequest (slides 67-68 : objet enfant de window / BOM)
var table;

function getData() {
    // Slides 45-47 : un événement (clic) déclenche la requête AJAX
    // Etape 1 : slide 46 - on crée un objet XMLHttpRequest
    httpRequest = new XMLHttpRequest();
    // Etape 2 : slide 73 - open() initialise la requête (méthode GET, route /getData)
    httpRequest.open('GET', '/getData');
    // Etape 3 : slides 74 et 76 - fonction appelée quand la réponse arrive
    httpRequest.onreadystatechange = doAfficherData;
    // Etape 4 : slides 47 et 75 - send() envoie la requête HTTP
    httpRequest.send();
}

function doAfficherData() {
    // Slide 77 : readyState = état de la requête (DONE = terminée)
    if (httpRequest.readyState === XMLHttpRequest.DONE) {
        // Slide 78 : status = code HTTP de la réponse (200 = OK)
        if (httpRequest.status === 200) {
            // Slide 79 : responseText = contenu de la réponse (du texte JSON)
            var reponse = httpRequest.responseText;
            // Slides 60-63 : JSON.parse transforme le texte en tableau JS
            // (analogie slide 63 : parseInt("2") transforme "2" en nombre)
            var persons = JSON.parse(reponse);
            table = createTable();
            // Slide 65 : on parcourt persons[] et on insère un tr par personne
            for (var person of persons) {
                insertRow(person, table);
            }
            // Slide 43 : AJAX utilise le DOM pour afficher les données
            document.body.append(table);
        } else {
            alert('Petit soucis');   // données non reçues
        }
    }
}

function createTable() {
    // Supprime l'ancien tableau s'il existe (évite les doublons)
    if (typeof table !== 'undefined') table.remove();
    var t = document.createElement("table");   // DOM : création d'un élément
    t.setAttribute("border", 1);
    var row = document.createElement("tr");
    for (var titre of ["Id", "Nom", "Prénom", "Points"]) {
        var th = document.createElement("th");
        th.innerText = titre;
        row.append(th);
    }
    t.append(row);
    return t;
}

function insertRow(person, table) {
    var row = document.createElement("tr");
    for (var champ of ["id", "nom", "prenom", "points"]) {
        var td = document.createElement("td");
        td.innerText = person[champ];
        row.append(td);
    }
    table.append(row);
}