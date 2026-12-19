from flask import Flask, render_template

app = Flask(__name__)

# Liste de dictionnaires simulant la table PERSON
persons = [
    {"id": 1, "nom": "JOHN",   "prenom": "DOE",     "points": 15},
    {"id": 2, "nom": "BOB",    "prenom": "CARLTON", "points": 9},
    {"id": 3, "nom": "RAYANE", "prenom": "SMITH",   "points": 13},
]

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/getData')
def getData():
    # Slides 19-21 : la réponse du serveur est toujours une page HTML (text/html)
    # Slide 38 (non SPA) : le clic provoque le rechargement complet de la page
    return render_template('data.html', persons=persons)

if __name__ == '__main__':
    app.run(port=5000)