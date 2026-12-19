"use strict";

let persons = [];        // slide 64 : les données reçues sont stockées dans persons[]
let lignes = 0;          // nombre de lignes affichées
let total_points = 0;    // somme des points
let httpRequest;         // objet XMLHttpRequest (slides 67-68)

// ---------- Tableau HTML (DOM, slide 43) ----------
function doInsertRowTable(num, nom, prenom, points) {
    const table = document.getElementsByTagName("table")[0];
    const row = document.createElement("tr");
    row.setAttribute("class", "row");   // permet de retrouver les lignes sans l'en-tête

    const cols = [];
    for (let i = 0; i < 5; i++) cols.push(document.createElement("td"));
    cols[0].innerText = num;
    cols[1].innerText = nom;
    cols[2].innerText = prenom;
    cols[3].innerText = points;

    const chk = document.createElement("input");   // case à cocher
    chk.type = "checkbox";
    cols[4].append(chk);

    cols[0].setAttribute("class", "col_number");
    cols[1].setAttribute("class", "col_text");
    cols[2].setAttribute("class", "col_text");
    cols[3].setAttribute("class", "col_number");
    cols[4].setAttribute("class", "col_chkbox");

    row.append(...cols);
    table.append(row);   // slide 65 : insertion d'un tr dans le tableau HTML
}

// Le paramètre id est fourni par le serveur
function doInsert(id, nom, prenom, points) {
    lignes++;
    total_points = total_points + points;
    doInsertRowTable(id, nom, prenom, points);
    update_summary();
}

function update_summary() {
    document.getElementById("p1").innerText = lignes + " ligne(s)";
    document.getElementById("p3").innerText = "Total point(s)= " + total_points;
}

// ---------- GET : lecture (slides 71 à 79) ----------
function actualiser() {          // slide 71 : appelée par le bouton Actualiser
    getPersons();
}

function getPersons() {
    httpRequest = new XMLHttpRequest();                       // slide 46
    httpRequest.open('GET', '/api/persons');                  // slide 73
    httpRequest.onreadystatechange = doAfficherPersons;       // slides 74, 76
    httpRequest.send();                                       // slide 75
}

function doAfficherPersons() {
    if (httpRequest.readyState === XMLHttpRequest.DONE) {     // slide 77
        if (httpRequest.status === 200) {                     // slide 78
            // Vider les lignes existantes (sinon elles s'accumulent à chaque clic)
            const rows = document.getElementsByClassName("row");
            while (rows.length > 0) rows[0].remove();
            lignes = 0;
            total_points = 0;
            update_summary();
            // Slides 60-64 : on parse le JSON dans persons[]
            persons = JSON.parse(httpRequest.responseText);   // slide 79 : responseText
            for (const person of persons) {                   // slide 65
                doInsert(person.id, person.nom, person.prenom, person.points);
            }
        } else {
            alert('Petit soucis');
        }
    }
}

// ---------- POST : ajout (slides 121-122 : POST / 201) ----------
function doNewData() {
    const elt_nom = document.getElementById("form_nom");
    const elt_prenom = document.getElementById("form_prenom");
    const elt_points = document.getElementById("form_points");
    const nom = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);

    // Saisie contrôlée
    if (nom === "" || prenom === "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
        return;
    }
    const req = new XMLHttpRequest();
    req.open("POST", "/api/persons");
    req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    // Fonction anonyme exécutée quand la réponse arrive
    req.onreadystatechange = function () {
        if (req.readyState === XMLHttpRequest.DONE && req.status === 201) {
            // Le serveur renvoie l'id créé (JSON, slide 57)
            const id = JSON.parse(req.responseText)[0]["id"];
            doInsert(id, nom, prenom, points);
            persons.push({id, nom, prenom, points});
        }
    };
    req.send("valNom=" + encodeURIComponent(nom) +
             "&valPrenom=" + encodeURIComponent(prenom) +
             "&valPoints=" + points);
    elt_nom.value = ""; elt_prenom.value = ""; elt_points.value = "";
}

// ---------- Démarrage : charger les données à l'ouverture de "/" ----------
init();
function init() {
    getPersons();
}