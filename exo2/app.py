import json
from flask import Flask, render_template

app = Flask(__name__)

persons = [
    {"id": 1, "nom": "JOHN",   "prenom": "DOE",     "points": 15},
    {"id": 2, "nom": "BOB",    "prenom": "CARLTON", "points": 9},
    {"id": 3, "nom": "RAYANE", "prenom": "SMITH",   "points": 13},
]

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/getData')
def doGetData():
    # Slides 55-57 : le serveur renvoie des données brutes au format JSON
    # Slides 81-86 : "données brutes" = faciles à manipuler côté client
    return json.dumps(persons)

if __name__ == '__main__':
    app.run(port=5000)