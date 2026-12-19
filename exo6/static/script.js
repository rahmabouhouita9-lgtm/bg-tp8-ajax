"use strict";

let persons = [];        // slide 64 : tableau des données reçues
let lignes = 0;
let total_points = 0;
let httpRequest;

// ---------- Tableau HTML (DOM, slide 43) ----------
function doInsertRowTable(num, nom, prenom, points) {
    const table = document.getElementsByTagName("table")[0];
    const row = document.createElement("tr");
    row.setAttribute("class", "row");

    const cols = [];
    for (let i = 0; i < 6; i++) cols.push(document.createElement("td"));
    cols[0].innerText = num;
    cols[1].innerText = nom;
    cols[2].innerText = prenom;
    cols[3].innerText = points;

    const chk = document.createElement("input");
    chk.type = "checkbox";
    cols[4].append(chk);

    // Bouton Edit : on passe le bouton lui-même pour remonter à sa ligne
    const btnEdit = document.createElement("button");
    btnEdit.innerText = "Edit";
    btnEdit.onclick = function () { editRow(btnEdit); };
    cols[5].append(btnEdit);

    cols[0].setAttribute("class", "col_number");
    cols[1].setAttribute("class", "col_text");
    cols[2].setAttribute("class", "col_text");
    cols[3].setAttribute("class", "col_number");
    cols[4].setAttribute("class", "col_chkbox");
    cols[5].setAttribute("class", "col_edit");

    row.append(...cols);
    table.append(row);   // slide 65
}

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
function actualiser() { getPersons(); }

function getPersons() {
    httpRequest = new XMLHttpRequest();                       // slide 46
    httpRequest.open('GET', '/api/persons');                  // slide 73
    httpRequest.onreadystatechange = doAfficherPersons;       // slides 74, 76
    httpRequest.send();                                       // slide 75
}

function doAfficherPersons() {
    if (httpRequest.readyState === XMLHttpRequest.DONE) {     // slide 77
        if (httpRequest.status === 200) {                     // slide 78
            const rows = document.getElementsByClassName("row");
            while (rows.length > 0) rows[0].remove();         // évite l'accumulation
            lignes = 0;
            total_points = 0;
            update_summary();
            persons = JSON.parse(httpRequest.responseText);   // slides 62, 79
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

    if (nom === "" || prenom === "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
        return;
    }
    const req = new XMLHttpRequest();
    req.open("POST", "/api/persons");
    req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    req.onreadystatechange = function () {
        if (req.readyState === XMLHttpRequest.DONE && req.status === 201) {
            const id = JSON.parse(req.responseText)[0]["id"];   // id renvoyé par le serveur
            doInsert(id, nom, prenom, points);
            persons.push({id, nom, prenom, points});
        }
    };
    req.send("valNom=" + encodeURIComponent(nom) +
             "&valPrenom=" + encodeURIComponent(prenom) +
             "&valPoints=" + points);
    elt_nom.value = ""; elt_prenom.value = ""; elt_points.value = "";
}

// ---------- DELETE : suppression (slides 121-122, 128 : DELETE / 204) ----------
function deletePerson(id) {
    const req = new XMLHttpRequest();
    req.open('DELETE', '/api/persons/' + id);   // slides 120, 127 : l'id est dans la route
    req.send();
}

function deleteRow() {
    if (!confirm('Voulez-vous vraiment supprimer les lignes ?')) return;
    const rows = document.getElementsByClassName("row");
    let i = 0;
    while (i < rows.length) {
        // La case à cocher est dans la 5e colonne (index 4) : la 6e est le bouton Edit
        if (rows[i].childNodes[4].firstChild.checked) {
            total_points -= parseInt(rows[i].childNodes[3].innerText);
            const id = parseInt(rows[i].firstChild.innerText);   // 1ère colonne = id
            deletePerson(id);       // suppression dans la base de données
            rows[i].remove();       // suppression dans le tableau HTML
            persons.splice(i, 1);   // suppression dans persons[]
            lignes--;
        } else {
            i++;                    // on n'avance que si rien n'a été supprimé
        }
    }
    alert("Ligne(s) supprimée(s) avec succès !");
    update_summary();
}

// ---------- Console Tableau ----------
function consoleTableau() {
    console.log(persons);   // affiche persons[] dans la console du navigateur (F12)
}

// ---------- PUT : édition (slides 121-122 : PUT / 200) ----------
function editRow(btnEdit) {
    // Afficher le formulaire d'édition, cacher celui d'ajout
    document.getElementById("form_edit_container").hidden = false;
    document.getElementById("form_container").hidden = true;
    // Remonter à la ligne : button -> td -> tr
    const tr = btnEdit.parentNode.parentNode;
    document.getElementById("form_edit_id").value     = tr.childNodes[0].innerText;
    document.getElementById("form_edit_nom").value    = tr.childNodes[1].innerText;
    document.getElementById("form_edit_prenom").value = tr.childNodes[2].innerText;
    document.getElementById("form_edit_points").value = tr.childNodes[3].innerText;
}

function annulerEdit() {
    document.getElementById("form_edit_container").hidden = true;
    document.getElementById("form_container").hidden = false;
}

function doEditData() {
    const id     = document.getElementById("form_edit_id").value;
    const nom    = document.getElementById("form_edit_nom").value;
    const prenom = document.getElementById("form_edit_prenom").value;
    const points = parseInt(document.getElementById("form_edit_points").value);

    if (nom === "" || prenom === "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
        return;
    }
    const req = new XMLHttpRequest();
    req.open("PUT", "/api/persons/" + id);   // slide 121 : PUT = UPDATE
    req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    // Une fois la réponse reçue (200), on recharge les données
    req.onreadystatechange = function () {
        if (req.readyState === XMLHttpRequest.DONE && req.status === 200) actualiser();
    };
    req.send("valNom=" + encodeURIComponent(nom) +
             "&valPrenom=" + encodeURIComponent(prenom) +
             "&valPoints=" + points);
    annulerEdit();   // retour au formulaire d'ajout
}

// ---------- Démarrage ----------
init();
function init() { getPersons(); }