class DigitalClockMaster {
  constructor() {
    this.is24Hour = false;
    this.currentTimezone = "local";
    this.stopwatchInterval = null;
    this.stopwatchTime = 0;
    this.isStopwatchRunning = false;
    this.timerInterval = null;
    this.timerTime = 0;
    this.isTimerRunning = false;
    this.alarms = JSON.parse(localStorage.getItem("alarms")) || [];
    this.lapCounter = 1;

    this.initializeElements();
    this.bindEvents();
    this.startClock();
    this.loadAlarms();

    // Initial display
    this.updateClock();
    this.updateAdditionalInfo();
  }

  initializeElements() {
    // Clock elements
    this.hoursEl = document.getElementById("hours");
    this.minutesEl = document.getElementById("minutes");
    this.secondsEl = document.getElementById("seconds");
    this.ampmEl = document.getElementById("ampm");
    this.fullDateEl = document.getElementById("fullDate");
    this.dayNameEl = document.getElementById("dayName");

    // Additional info elements
    this.weekNumberEl = document.getElementById("weekNumber");
    this.dayOfYearEl = document.getElementById("dayOfYear");
    this.unixTimeEl = document.getElementById("unixTime");

    // Control elements
    this.timezoneSelect = document.getElementById("timezoneSelect");
    this.formatBtn = document.getElementById("formatBtn");
    this.fullscreenBtn = document.getElementById("fullscreenBtn");

    // Mode buttons
    this.clockBtn = document.getElementById("clockBtn");
    this.stopwatchBtn = document.getElementById("stopwatchBtn");
    this.timerBtn = document.getElementById("timerBtn");
    this.alarmBtn = document.getElementById("alarmBtn");

    // Containers
    this.additionalInfoEl = document.getElementById("additionalInfo");
    this.stopwatchEl = document.getElementById("stopwatch");
    this.timerEl = document.getElementById("timer");
    this.alarmContainer = document.getElementById("alarmContainer");

    // Stopwatch elements
    this.stopwatchDisplayEl = document.getElementById("stopwatchDisplay");
    this.startStopwatchBtn = document.getElementById("startStopwatch");
    this.pauseStopwatchBtn = document.getElementById("pauseStopwatch");
    this.resetStopwatchBtn = document.getElementById("resetStopwatch");
    this.lapStopwatchBtn = document.getElementById("lapStopwatch");
    this.lapTimesEl = document.getElementById("lapTimes");

    // Timer elements
    this.timerDisplayEl = document.getElementById("timerDisplay");
    this.timerHoursEl = document.getElementById("timerHours");
    this.timerMinutesEl = document.getElementById("timerMinutes");
    this.timerSecondsEl = document.getElementById("timerSeconds");
    this.startTimerBtn = document.getElementById("startTimer");
    this.pauseTimerBtn = document.getElementById("pauseTimer");
    this.resetTimerBtn = document.getElementById("resetTimer");

    // Alarm elements
    this.alarmTimeEl = document.getElementById("alarmTime");
    this.addAlarmBtn = document.getElementById("addAlarm");
    this.alarmListEl = document.getElementById("alarmList");
  }

  bindEvents() {
    // Timezone change
    this.timezoneSelect.addEventListener("change", (e) => {
      this.currentTimezone = e.target.value;
      this.updateClock();
    });

    // Format toggle
    this.formatBtn.addEventListener("click", () => {
      this.is24Hour = !this.is24Hour;
      this.formatBtn.textContent = this.is24Hour ? "24 HR" : "12 HR";
      this.ampmEl.style.display = this.is24Hour ? "none" : "inline-block";
      this.updateClock();
    });

    // Fullscreen toggle
    this.fullscreenBtn.addEventListener("click", () => {
      this.toggleFullscreen();
    });

    // Mode switches
    this.clockBtn.addEventListener("click", () => this.switchMode("clock"));
    this.stopwatchBtn.addEventListener("click", () =>
      this.switchMode("stopwatch")
    );
    this.timerBtn.addEventListener("click", () => this.switchMode("timer"));
    this.alarmBtn.addEventListener("click", () => this.switchMode("alarm"));

    // Stopwatch controls
    this.startStopwatchBtn.addEventListener("click", () =>
      this.startStopwatch()
    );
    this.pauseStopwatchBtn.addEventListener("click", () =>
      this.pauseStopwatch()
    );
    this.resetStopwatchBtn.addEventListener("click", () =>
      this.resetStopwatch()
    );
    this.lapStopwatchBtn.addEventListener("click", () => this.lapStopwatch());

    // Timer controls
    this.startTimerBtn.addEventListener("click", () => this.startTimer());
    this.pauseTimerBtn.addEventListener("click", () => this.pauseTimer());
    this.resetTimerBtn.addEventListener("click", () => this.resetTimer());

    // Alarm controls
    this.addAlarmBtn.addEventListener("click", () => this.addAlarm());

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (this.stopwatchEl.style.display !== "none") {
          this.isStopwatchRunning
            ? this.pauseStopwatch()
            : this.startStopwatch();
        }
      }
      if (e.code === "KeyR") {
        this.resetStopwatch();
      }
      if (e.code === "KeyL") {
        this.lapStopwatch();
      }
    });
  }

  startClock() {
    this.clockInterval = setInterval(() => {
      this.updateClock();
      this.updateAdditionalInfo();
      this.checkAlarms();
    }, 1000);
  }

  updateClock() {
    const now =
      this.currentTimezone === "local"
        ? new Date()
        : this.currentTimezone === "UTC"
        ? new Date(new Date().toISOString())
        : new Date(
            new Date().toLocaleString("en-US", {
              timeZone: this.currentTimezone,
            })
          );

    let hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();

    let ampm = "";
    if (!this.is24Hour) {
      ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12;
      hours = hours ? hours : 12;
    }

    // Update time segments with animation
    this.updateTimeSegment(this.hoursEl, this.padZero(hours));
    this.updateTimeSegment(this.minutesEl, this.padZero(minutes));
    this.updateTimeSegment(this.secondsEl, this.padZero(seconds));

    if (!this.is24Hour) {
      this.ampmEl.textContent = ampm;
    }

    // Update date
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone:
        this.currentTimezone === "local" ? undefined : this.currentTimezone,
    };

    this.fullDateEl.textContent = now.toLocaleDateString("en-US", options);
    this.dayNameEl.textContent = now.toLocaleDateString("en-US", {
      weekday: "long",
      timeZone:
        this.currentTimezone === "local" ? undefined : this.currentTimezone,
    });
  }

  updateTimeSegment(element, newValue) {
    if (element.textContent !== newValue) {
      element.classList.add("flash");
      element.textContent = newValue;
      setTimeout(() => {
        element.classList.remove("flash");
      }, 500);
    }
  }

  updateAdditionalInfo() {
    const now = new Date();

    // Week number
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const pastDaysOfYear = (now - startOfYear) / 86400000;
    const weekNumber = Math.ceil(
      (pastDaysOfYear + startOfYear.getDay() + 1) / 7
    );
    this.weekNumberEl.textContent = weekNumber;

    // Day of year
    const dayOfYear = Math.floor(pastDaysOfYear) + 1;
    this.dayOfYearEl.textContent = dayOfYear;

    // Unix timestamp
    this.unixTimeEl.textContent = Math.floor(now.getTime() / 1000);
  }

  switchMode(mode) {
    // Remove active class from all buttons
    document.querySelectorAll(".control-btn").forEach((btn) => {
      if (
        btn.id.includes("Btn") &&
        !btn.id.includes("format") &&
        !btn.id.includes("fullscreen")
      ) {
        btn.classList.remove("active");
      }
    });

    // Hide all containers
    this.additionalInfoEl.style.display = "none";
    this.stopwatchEl.classList.remove("active");
    this.timerEl.classList.remove("active");
    this.alarmContainer.classList.remove("active");

    // Show selected mode
    switch (mode) {
      case "clock":
        this.clockBtn.classList.add("active");
        this.additionalInfoEl.style.display = "grid";
        break;
      case "stopwatch":
        this.stopwatchBtn.classList.add("active");
        this.stopwatchEl.classList.add("active");
        break;
      case "timer":
        this.timerBtn.classList.add("active");
        this.timerEl.classList.add("active");
        break;
      case "alarm":
        this.alarmBtn.classList.add("active");
        this.alarmContainer.classList.add("active");
        break;
    }
  }

  // Stopwatch Methods
  startStopwatch() {
    if (!this.isStopwatchRunning) {
      this.isStopwatchRunning = true;
      this.startStopwatchBtn.textContent = "Stop";
      this.startStopwatchBtn.classList.add("active");

      this.stopwatchInterval = setInterval(() => {
        this.stopwatchTime++;
        this.updateStopwatchDisplay();
      }, 10);
    } else {
      this.pauseStopwatch();
    }
  }

  pauseStopwatch() {
    this.isStopwatchRunning = false;
    this.startStopwatchBtn.textContent = "Start";
    this.startStopwatchBtn.classList.remove("active");
    clearInterval(this.stopwatchInterval);
  }

  resetStopwatch() {
    this.pauseStopwatch();
    this.stopwatchTime = 0;
    this.lapCounter = 1;
    this.updateStopwatchDisplay();
    this.lapTimesEl.innerHTML = "";
  }

  lapStopwatch() {
    if (this.isStopwatchRunning) {
      const lapTime = this.formatStopwatchTime(this.stopwatchTime);
      const lapDiv = document.createElement("div");
      lapDiv.style.cssText = `
                color: #4ecdc4;
                padding: 5px 10px;
                background: rgba(255,255,255,0.1);
                border-radius: 5px;
                margin-bottom: 5px;
                font-family: 'Orbitron', monospace;
            `;
      lapDiv.textContent = `Lap ${this.lapCounter++}: ${lapTime}`;
      this.lapTimesEl.insertBefore(lapDiv, this.lapTimesEl.firstChild);
    }
  }

  updateStopwatchDisplay() {
    this.stopwatchDisplayEl.textContent = this.formatStopwatchTime(
      this.stopwatchTime
    );
  }

  formatStopwatchTime(centiseconds) {
    const totalSeconds = Math.floor(centiseconds / 100);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const cs = centiseconds % 100;

    return `${this.padZero(minutes)}:${this.padZero(seconds)}.${this.padZero(
      cs
    )}`;
  }

  // Timer Methods
  startTimer() {
    if (!this.isTimerRunning) {
      if (this.timerTime === 0) {
        const hours = parseInt(this.timerHoursEl.value) || 0;
        const minutes = parseInt(this.timerMinutesEl.value) || 0;
        const seconds = parseInt(this.timerSecondsEl.value) || 0;
        this.timerTime = hours * 3600 + minutes * 60 + seconds;
      }

      if (this.timerTime > 0) {
        this.isTimerRunning = true;
        this.startTimerBtn.textContent = "Stop";
        this.startTimerBtn.classList.add("active");

        this.timerInterval = setInterval(() => {
          this.timerTime--;
          this.updateTimerDisplay();

          if (this.timerTime <= 0) {
            this.timerComplete();
          }
        }, 1000);
      } else {
        this.showNotification("Please set a valid time!", "error");
      }
    } else {
      this.pauseTimer();
    }
  }

  pauseTimer() {
    this.isTimerRunning = false;
    this.startTimerBtn.textContent = "Start";
    this.startTimerBtn.classList.remove("active");
    clearInterval(this.timerInterval);
  }

  resetTimer() {
    this.pauseTimer();
    this.timerTime = 0;
    this.updateTimerDisplay();
  }

  updateTimerDisplay() {
    const hours = Math.floor(this.timerTime / 3600);
    const minutes = Math.floor((this.timerTime % 3600) / 60);
    const seconds = this.timerTime % 60;

    this.timerDisplayEl.textContent = `${this.padZero(hours)}:${this.padZero(
      minutes
    )}:${this.padZero(seconds)}`;

    // Change color as timer gets low
    if (this.timerTime <= 10 && this.timerTime > 0) {
      this.timerDisplayEl.style.color = "#ff6b6b";
      this.timerDisplayEl.style.animation = "blink 0.5s infinite";
    } else {
      this.timerDisplayEl.style.color = "#fff";
      this.timerDisplayEl.style.animation = "none";
    }
  }

  timerComplete() {
    this.pauseTimer();
    this.timerTime = 0;
    this.updateTimerDisplay();
    this.showNotification("Timer Complete!", "success");
    this.playAlarmSound();
  }

  // Alarm Methods
  addAlarm() {
    const timeValue = this.alarmTimeEl.value;
    if (timeValue) {
      const alarm = {
        id: Date.now(),
        time: timeValue,
        active: true,
      };

      this.alarms.push(alarm);
      this.saveAlarms();
      this.renderAlarms();
      this.alarmTimeEl.value = "";
      this.showNotification("Alarm added successfully!", "success");
    } else {
      this.showNotification("Please select a time for the alarm!", "error");
    }
  }

  deleteAlarm(id) {
    this.alarms = this.alarms.filter((alarm) => alarm.id !== id);
    this.saveAlarms();
    this.renderAlarms();
    this.showNotification("Alarm deleted!", "success");
  }

  toggleAlarm(id) {
    const alarm = this.alarms.find((a) => a.id === id);
    if (alarm) {
      alarm.active = !alarm.active;
      this.saveAlarms();
      this.renderAlarms();
    }
  }

  checkAlarms() {
    const now = new Date();
    const currentTime = `${this.padZero(now.getHours())}:${this.padZero(
      now.getMinutes()
    )}`;

    this.alarms.forEach((alarm) => {
      if (
        alarm.active &&
        alarm.time === currentTime &&
        now.getSeconds() === 0
      ) {
        this.showNotification(`Alarm: ${alarm.time}`, "success");
        this.playAlarmSound();
        // Auto-disable alarm after triggering
        alarm.active = false;
        this.saveAlarms();
        this.renderAlarms();
      }
    });
  }

  renderAlarms() {
    this.alarmListEl.innerHTML = "";
    this.alarms.forEach((alarm) => {
      const alarmDiv = document.createElement("div");
      alarmDiv.className = `alarm-item ${alarm.active ? "active" : ""}`;
      alarmDiv.innerHTML = `
                <span onclick="clockMaster.toggleAlarm(${
                  alarm.id
                })" style="cursor: pointer;">
                    ${alarm.active ? "🔔" : "🔕"} ${alarm.time}
                </span>
                <button class="delete-alarm" onclick="clockMaster.deleteAlarm(${
                  alarm.id
                })">Delete</button>
            `;
      this.alarmListEl.appendChild(alarmDiv);
    });
  }

  loadAlarms() {
    this.renderAlarms();
  }

  saveAlarms() {
    localStorage.setItem("alarms", JSON.stringify(this.alarms));
  }

  // Utility Methods
  padZero(num) {
    return num.toString().padStart(2, "0");
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.log("Fullscreen not supported");
      });
      this.fullscreenBtn.textContent = "Exit Fullscreen";
    } else {
      document.exitFullscreen();
      this.fullscreenBtn.textContent = "Fullscreen";
    }
  }

  showNotification(message, type = "success") {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll(".notification");
    existingNotifications.forEach((notif) => notif.remove());

    const notification = document.createElement("div");
    notification.className = `notification ${type}`;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = "slideInRight 0.3s ease reverse";
      setTimeout(() => {
        if (notification.parentNode) {
          notification.remove();
        }
      }, 300);
    }, 3000);
  }

  playAlarmSound() {
    // Create audio context for alarm sound
    try {
      const audioContext = new (window.AudioContext ||
        window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = "sine";

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 1
      );

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 1);
    } catch (error) {
      console.log("Audio not supported");
    }
  }
}

// Initialize the clock when DOM is loaded
let clockMaster;
document.addEventListener("DOMContentLoaded", function () {
  clockMaster = new DigitalClockMaster();

  // Add some extra visual effects
  setTimeout(() => {
    console.log("🕐 Digital Clock Master initialized successfully!");
  }, 1000);

  // Add fullscreen change listener
  document.addEventListener("fullscreenchange", () => {
    const btn = document.getElementById("fullscreenBtn");
    btn.textContent = document.fullscreenElement
      ? "Exit Fullscreen"
      : "Fullscreen";
  });

  // Add visibility change listener to pause/resume when tab is not active
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      console.log("Clock paused (tab hidden)");
    } else {
      console.log("Clock resumed (tab visible)");
      clockMaster.updateClock();
      clockMaster.updateAdditionalInfo();
    }
  });
});

// Add wake lock API support to prevent screen from sleeping
let wakeLock = null;
async function requestWakeLock() {
  try {
    if ("wakeLock" in navigator) {
      wakeLock = await navigator.wakeLock.request("screen");
      console.log("Screen wake lock active");

      wakeLock.addEventListener("release", () => {
        console.log("Screen wake lock released");
      });
    }
  } catch (err) {
    console.log("Wake lock not supported");
  }
}

// Request wake lock when page becomes visible
document.addEventListener("visibilitychange", async () => {
  if (wakeLock !== null && document.visibilityState === "visible") {
    await requestWakeLock();
  }
});

// Initial wake lock request
document.addEventListener("DOMContentLoaded", requestWakeLock);

// Add performance monitoring
window.addEventListener("load", function () {
  const perfData = performance.getEntriesByType("navigation")[0];
  if (perfData) {
    console.log(
      `⚡ Page loaded in ${(
        perfData.loadEventEnd - perfData.loadEventStart
      ).toFixed(2)}ms`
    );
  }
});
