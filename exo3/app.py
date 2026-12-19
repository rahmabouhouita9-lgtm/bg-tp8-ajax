from flask import Flask, request, jsonify, make_response, render_template
from flaskext.mysql import MySQL   # connecteur vu au TP7 et au slide 7

app = Flask(__name__)

mysql = MySQL()
app.config['MYSQL_DATABASE_HOST'] = 'localhost'
app.config['MYSQL_DATABASE_USER'] = 'root'
app.config['MYSQL_DATABASE_PASSWORD'] = 'pass_root'
app.config['MYSQL_DATABASE_DB'] = 'db_persons'
mysql.init_app(app)

# Route qui distribue la page Web (utile à partir de l'Exo5).
# Slide 123 : le service est exposé sur /api, séparé de cette route
@app.route('/')
def index():
    return render_template('index.html')

# REST règle 1 (slide 120) : route nommée d'après la ressource, au pluriel
# REST règle 2 (slide 121) : GET pour le SELECT
# REST règle 3 (slide 122) : réponse 200 OK
@app.route('/api/persons', methods=["GET"])
def selectPersons():
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("SELECT id, nom, prenom, points FROM person")
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]
    cursor.close()
    # Slides 55 et 98 : on renvoie des données brutes JSON (Content-Type application/json)
    json_data = [dict(zip(row_headers, row)) for row in data]
    return make_response(jsonify(json_data), 200)

# POST pour le INSERT, réponse 201 CREATED (slides 121-122)
@app.route('/api/persons', methods=["POST"])
def insertPerson():
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("SELECT max(id) FROM person")
    max_ID = cursor.fetchall()[0][0] or 0
    new_ID = max_ID + 1
    # Requête paramétrée (%s) : évite l'injection SQL
    cursor.execute("INSERT INTO person (id, nom, prenom, points) VALUES (%s,%s,%s,%s)",
                   (new_ID, nom, prenom, points))
    conn.commit()
    cursor.close()
    # On renvoie l'id créé : le JavaScript en a besoin pour afficher la ligne
    return make_response(jsonify([{'id': int(new_ID)}]), 201)

# Slides 127-128 : <string:id> est l'argument de la route, qui cible une ligne
# PUT pour le UPDATE, réponse 200 (slides 121-122)
@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("UPDATE person SET nom=%s, prenom=%s, points=%s WHERE id=%s",
                   (nom, prenom, points, id))
    conn.commit()
    cursor.close()
    return make_response("Record updated", 200)

# DELETE pour le DELETE, réponse 204 No Content (slides 121-122, 128)
@app.route('/api/persons/<string:id>', methods=["DELETE"])
def deletePerson(id):
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM person WHERE id=%s", (id,))
    conn.commit()
    cursor.close()
    return make_response("", 204)

if __name__ == '__main__':
    app.run(port=5000)