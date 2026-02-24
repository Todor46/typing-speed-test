class StateMachine {
  wpm = 0;
  accuracy = 0;
  time = 0;
  difficulty = "easy";
  mode = "timed";
  duration = 0;

  wpmElement = document.getElementById("wpm");
  accuracyElement = document.getElementById("accuracy");
  timeElement = document.getElementById("time");

  currentIndex = 0;

  passages = [];
  passage = [];

  listener = null;

  modes = {
    easy: document.getElementById("easy"),
    medium: document.getElementById("medium"),
    hard: document.getElementById("hard"),
  };

  setDifficulty(value) {
    this.difficulty = value;
  }

  setMode(value) {
    console.log("Setting mode: ", value);
    this.mode = value;
    const activeModeElement = document.querySelector(".mode-active");
    if (activeModeElement) {
      activeModeElement.classList.remove("mode-active");
    }
    this.modes[value].classList.add("mode-active");
  }

  start() {
    if (this.timer) return;
    console.log("Starting timer");
    this.loadPassage();
    this.updateContent();
    this.currentIndex = 0;
    this.timeElement.innerHTML = this.duration + "s";
    this.listener = document.addEventListener(
      "keydown",
      this.handleKeystroke.bind(this),
    );
    this.timer = setInterval(() => {
      this.duration += 1;
      this.timeElement.innerHTML = this.duration + "s";
    }, 1000);
  }

  stopTimer() {
    clearInterval(this.timer);
    document.removeEventListener(this.listener);
  }

  init() {
    console.log("Initializing");
    let startButton = document.getElementById("start");
    startButton.onclick = this.start.bind(this);

    fetch("data.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Error loading json data");
        }
        console.log("Passages loaded");
        return response.json();
      })
      .then((result) => {
        this.passages = result;
      })
      .catch((err) => {
        console.log(err);
      });

    this.modes.easy.onclick = () => this.setMode("easy");
    this.modes.medium.onclick = () => this.setMode("medium");
    this.modes.hard.onclick = () => this.setMode("hard");
  }

  loadPassage() {
    console.log("Loading passage with diff: ", this.difficulty);
    let pass = this.passages[this.difficulty][0];
    this.passage = this.initPassage(pass);
    console.log("Initialized passage: ", this.passage);
  }

  handleKeystroke(e) {
    console.log("Key registered: ", e);
    if (!this.passage) return;
    if (e.key === "Shift") return;
    if (e.key === "Backspace") {
      if (this.currentIndex === 0) return;
      this.currentIndex--;
      this.passage[this.currentIndex].success = true;
      this.updateContent();
      this.updateAccuracy();
      this.updateWpm();
      return;
    }
    if (e.key !== this.passage[this.currentIndex].key) {
      this.passage[this.currentIndex].success = false;
    }
    this.currentIndex++;
    this.updateContent();
    this.updateAccuracy();
    this.updateWpm();
    if (this.currentIndex + 1 === this.passage.length) this.complete();
  }

  updateAccuracy() {
    let typedChars = this.passage.slice(0, this.currentIndex);
    let totalLenght = typedChars.length;
    let correctCount = typedChars.filter((items) => items.success).length;
    this.accuracy = (correctCount / totalLenght) * 100;
    this.accuracy = Math.floor(this.accuracy);
    this.accuracyElement.innerHTML = this.accuracy + "%";
  }

  updateWpm() {
    const completedWords = this.passage
      .slice(0, this.currentIndex)
      .map((item) => item.key)
      .join("")
      .split(" ").length;
    const wpm = (60 / this.duration) * completedWords;
    this.wpm = Math.floor(wpm);
    this.wpmElement.innerHTML = this.wpm;
  }

  complete() {
    clearInterval(this.timer);
  }

  initPassage(passage) {
    return passage.text.split("").map((key) => ({ key, success: true }));
  }

  generateContent() {
    let html = "";
    this.passage.forEach((item, index) => {
      html += `<span class="${this.currentIndex > index ? (!item.success ? "error" : "success") : ""} ${this.currentIndex === index ? "active" : ""}">${item.key}</span>`;
    });
    return html;
  }

  updateContent() {
    let content = document.getElementById("content");
    let generatedContent = this.generateContent();
    content.innerHTML = generatedContent;
  }
}

(function () {
  let state = new StateMachine();
  state.init();
})();
