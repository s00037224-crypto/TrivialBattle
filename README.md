# 🏆 TrivialBattle

**Web Development Final Project — Epicode** sviluppato come progetto finale del corso di Web Development

---

## 🚀 Come avviare il progetto

1. Apri `login.html`

> ⚠️ Per il corretto funzionamento della Fetch API (Open Trivia DB), è necessaria una connessione internet attiva durante il quiz.

---

## Topic del progetto

Grazie all'API Open Trivia DB è possibile cimentarsi nel gioco **Trivial** con tantissimi categorie insolite

---

## 📄 Pagine

| Pagina  | File           | Descrizione                          |
| ------- | -------------- | ------------------------------------ |
| Login   | `login.html`   | Accesso e registrazione simulata     |
| Home    | `index.html`   | Home, spiegazione e scelta categorie |
| Quiz    | `quiz.html`    | Gioco con timer, punteggi e review   |
| Profilo | `profile.html` | modifica profilo                     |

### 🏠 Home page

Pagina introduttiva del progetto, viene mostrata una breve spiegazione del gioco ed è possibile scegliere le categorie del gioco successivo

### 🔑 Login

Pagina in cui è possibile effettuare accesso con credenziali o registrare un nuovo utente, gestendo il tutto tramite JS l'autenticazione viene simulata, nel file app.js vi è un array di utenti in cui viene salvato il nuovo utente registrato.
un volta effettuato il login, l'utenza viene salvata in localstorage in modo da mantenere l'informazione fino a logout o chiusura del tab

### Profilo

Pagina visibile una volta effettuato l'accesso, è possibile modificare i propri dati di accesso

### 🎮 Quiz

Parte centrale dell'applicazione.
Prima di iniziare a giocare vengono chiesti i seguenti dati:

1. Categoria, se non già prevalorizzata in Homepage
2. Difficoltà delle domande
3. Numero di domande
4. Tempo a Disposizione per domanda
   Una volta scelto viene richiamata l'API che estrae le N domande della Categoria selezionata e parte il timer.

#### Calcolo del punteggio

Vengono assegnati 100 punti per ogni risposta esatta più un bonus velocità calcolato 50\*(tempo rimasto domanda / tempo configurato a disposizione per domanda)

---

## 🌐 API Esterna

**Open Trivia Database** — `https://opentdb.com/api.php`

- Gratuita, no API key richiesta
- 10+ categorie, 3 livelli di difficoltà
- Domande in inglese, decode HTML entities gestito via JS

---

## 🎮 Funzionalità quiz

- Configurazione: categoria, difficoltà, numero domande (5/10/15/20), tempo per domanda (15/20/30/45s)
- Timer visivo con SVG animato e avviso rosso sotto 5 secondi
- Punteggio: 100 punti base + bonus velocità (max +50)
- Highlight risposta corretta/errata dopo ogni click
- Review completa delle risposte a fine partita
